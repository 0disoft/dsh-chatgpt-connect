import { historyStart, utcDay } from "./usage-period.js";
import { validBucket } from "./latency.js";
import { presetLimits } from "./contract.js";
import { validBudget } from "./operations.js";
export const tables = {
    usage_daily: "day,model,requests,completed,failed,cancelled,limited,reported,input,cached,output,reasoning,elapsed",
    stream_daily: "day,model,stage,outcome,n,first_n,first_ms,text_n,text_ms,generation_ms",
    speed_daily: "day,model,n,output,ms",
    latency_daily: "day,model,kind,bucket,n",
};
export const names = Object.keys(tables);
export const format = "dsh-chatgpt-connect/settings";
export function requireValid(ok) {
    if (!ok)
        throw Error("INVALID_BACKUP");
}
export const backupLimit = 8 * 1024 * 1024;
export const settingsLimit = 10000;
export const backupVersion = 1;
function object(value, keys) {
    requireValid(value &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        Object.keys(value).every((k) => keys.split(",").includes(k)));
}
function text(value, max = 512, empty = false) {
    requireValid(typeof value === "string" &&
        (empty || value.trim()) &&
        value.length <= max &&
        !/[\p{Cc}\p{Cf}]/u.test(value));
}
function rows(value, limit = settingsLimit) {
    requireValid(Array.isArray(value) && value.length <= limit);
}
export function validate(data, usage) {
    object(data, "format,version,alias,favorites,models,presets,budget,usage");
    requireValid(data.format === format && data.version === backupVersion);
    text(data.alias, 48, true);
    rows(data.favorites);
    for (const model of data.favorites)
        text(model);
    requireValid(new Set(data.favorites).size === data.favorites.length);
    requireValid(validBudget(data.budget));
    rows(data.models);
    rows(data.presets, presetLimits.count);
    for (const [kind, list] of [
        ["models", data.models],
        ["presets", data.presets],
    ]) {
        const seen = new Set();
        for (const row of list) {
            object(row, kind === "models"
                ? "model,context,effort"
                : "name,model,context,effort,description");
            text(row.model);
            if (row.description !== undefined)
                text(row.description, presetLimits.descriptionLength);
            const key = kind === "models" ? row.model : row.name;
            text(key, kind === "models" ? 512 : presetLimits.nameLength);
            requireValid(!seen.has(key) && key.trim() === key);
            seen.add(key);
            if (row.context !== undefined)
                requireValid(typeof row.context === "number" &&
                    Number.isSafeInteger(row.context) &&
                    row.context > 0);
            if (row.effort !== undefined)
                requireValid(typeof row.effort === "string" &&
                    /^[a-z0-9_-]{1,40}$/.test(row.effort));
        }
    }
    if (usage)
        requireValid(data.usage);
    if (data.usage !== undefined)
        validateUsage(data.usage, usage);
}
function validateUsage(history, usage) {
    object(history, names.join(","));
    const parents = new Map();
    const distributions = new Map();
    const cutoff = historyStart();
    const totals = new Map();
    function add(key, amount) {
        const total = (totals.get(key) ?? 0) + amount;
        requireValid(Number.isSafeInteger(total));
        totals.set(key, total);
    }
    const stageCounts = new Map();
    for (const table of names) {
        const list = history[table];
        if (table === "latency_daily" && list === undefined)
            continue;
        rows(list, 50000);
        const seen = new Set();
        const keys = tables[table].split(",");
        for (const row of list) {
            object(row, tables[table]);
            text(row.day, 10);
            text(row.model);
            requireValid(/^\d{4}-\d\d-\d\d$/.test(row.day) &&
                Number.isFinite(Date.parse(row.day)) &&
                new Date(row.day).toISOString().slice(0, 10) === row.day &&
                row.day <= utcDay());
            const base = JSON.stringify([row.day, row.model]);
            const key = table === "latency_daily"
                ? JSON.stringify([base, row.kind, row.bucket])
                : JSON.stringify([base, row.stage, row.outcome]);
            requireValid(!seen.has(key));
            seen.add(key);
            if (table === "stream_daily")
                requireValid(["headers", "first", "idle", "total"].some((v) => v === row.stage) &&
                    ["completed", "failed", "limited", "cancelled"].some((v) => v === row.outcome));
            for (const k of keys.slice(table === "stream_daily" ? 4 : table === "latency_daily" ? 3 : 2)) {
                const n = row[k];
                requireValid(typeof n === "number" && Number.isSafeInteger(n) && n >= 0);
            }
            // The report reads SQLite SUMs as JS numbers. Bound the retained
            // window before replacing history, including totals across models.
            if (usage && row.day >= cutoff) {
                if (table === "usage_daily") {
                    add("requests", Number(row.requests));
                    add("elapsed", Number(row.elapsed));
                    add("tokens", Number(row.input) + Number(row.cached) + Number(row.output));
                }
                else if (table === "stream_daily") {
                    for (const field of ["first_ms", "text_ms", "generation_ms"])
                        add(field, Number(row[field]));
                }
                else if (table === "speed_daily") {
                    add("output:" + row.model, Number(row.output));
                    add("ms:" + row.model, Number(row.ms));
                }
            }
            if (table === "usage_daily") {
                requireValid(Number(row.requests) > 0 &&
                    Number(row.completed) +
                        Number(row.failed) +
                        Number(row.limited) +
                        Number(row.cancelled) ===
                        row.requests &&
                    Number(row.reported) <= Number(row.requests) &&
                    Number(row.reasoning) <= Number(row.output));
                parents.set(base, row);
                continue;
            }
            const parent = parents.get(base);
            const samples = Number(row.n);
            requireValid(parent && samples > 0);
            if (table === "latency_daily") {
                requireValid((row.kind === "text" || row.kind === "completion") &&
                    validBucket(Number(row.bucket)));
                const counts = distributions.get(base) ?? { text: 0, completion: 0 };
                counts[row.kind] += samples;
                requireValid(counts[row.kind] <= Number(parent.completed));
                distributions.set(base, counts);
            }
            else if (table === "speed_daily") {
                requireValid(samples <= Number(parent.completed) &&
                    samples <= Number(parent.reported) &&
                    Number(row.ms) > 0);
            }
            else {
                // Stages partition attempts of the same outcome. Older versions
                // can contribute requests without timing samples.
                const outcome = String(row.outcome);
                const group = JSON.stringify([base, outcome]);
                const total = (stageCounts.get(group) ?? 0) + samples;
                requireValid(total <= Number(parent[outcome]) &&
                    Number(row.first_n) <= samples &&
                    Number(row.text_n) <= samples);
                stageCounts.set(group, total);
            }
        }
    }
    for (const counts of distributions.values())
        requireValid(counts.text <= counts.completion);
}
