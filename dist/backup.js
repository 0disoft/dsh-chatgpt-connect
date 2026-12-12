import { planRestore } from "./restore.js";
import { validBucket } from "./latency.js";
import { closeSync, constants, fstatSync, fsyncSync, lstatSync, openSync, readSync, unlinkSync, writeFileSync, } from "node:fs";
import { presetLimits } from "./contract.js";
import { bump, budget, presets, preset, setBudget, validBudget, } from "./operations.js";
const tables = {
    usage_daily: "day,model,requests,completed,failed,cancelled,limited,reported,input,cached,output,reasoning,elapsed",
    stream_daily: "day,model,stage,outcome,n,first_n,first_ms,text_n,text_ms,generation_ms",
    speed_daily: "day,model,n,output,ms",
    latency_daily: "day,model,kind,bucket,n",
};
const names = Object.keys(tables);
const format = "dsh-chatgpt-connect/settings";
function day(offset = 0) {
    return new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10);
}
function requireValid(ok) {
    if (!ok)
        throw Error("INVALID_BACKUP");
}
export const backupLimit = 8 * 1024 * 1024;
export function writeBackupFile(file, text) {
    // An exclusive open failure must never trigger cleanup of an existing file.
    const fd = openSync(file, "wx", 0o600);
    let created;
    try {
        try {
            created = fstatSync(fd, { bigint: true });
            writeFileSync(fd, text);
            fsyncSync(fd);
        }
        finally {
            closeSync(fd);
        }
    }
    catch (error) {
        const current = lstatSync(file, { bigint: true, throwIfNoEntry: false });
        if (created && current?.dev === created.dev && current.ino === created.ino)
            unlinkSync(file);
        throw error;
    }
}
export function readBackupFile(file) {
    const expected = lstatSync(file, { bigint: true });
    requireValid(expected.isFile() && expected.size <= backupLimit);
    const fd = openSync(file, constants.O_RDONLY |
        (constants.O_NOFOLLOW ?? 0) |
        (constants.O_NONBLOCK ?? 0));
    try {
        // Bind the path check to the opened file, including on platforms without O_NOFOLLOW.
        const opened = fstatSync(fd, { bigint: true });
        requireValid(opened.isFile() &&
            opened.dev === expected.dev &&
            opened.ino === expected.ino &&
            opened.size === expected.size &&
            opened.mtimeNs === expected.mtimeNs);
        const size = Number(opened.size);
        const data = Buffer.alloc(size);
        let offset = 0;
        while (offset < size) {
            const n = readSync(fd, data, offset, size - offset, offset);
            requireValid(n > 0);
            offset += n;
        }
        const final = fstatSync(fd, { bigint: true });
        requireValid(final.size === opened.size && final.mtimeNs === opened.mtimeNs);
        return JSON.parse(data.toString("utf8"));
    }
    finally {
        closeSync(fd);
    }
}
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
function rows(value, limit = 10000) {
    requireValid(Array.isArray(value) && value.length <= limit);
}
function validate(data, usage) {
    object(data, "format,version,alias,favorites,models,presets,budget,usage");
    requireValid(data.format === format && data.version === 1);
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
    if (data.usage !== undefined) {
        object(data.usage, names.join(","));
        const parents = new Map();
        const distributions = new Map();
        const cutoff = day(29);
        const totals = new Map();
        function add(key, amount) {
            const total = (totals.get(key) ?? 0) + amount;
            requireValid(Number.isSafeInteger(total));
            totals.set(key, total);
        }
        const stageCounts = new Map();
        for (const table of names) {
            const list = data.usage[table];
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
                    row.day <= day());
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
}
function readSnapshot(db, id, p, withUsage) {
    const data = {
        format,
        version: 1,
        alias: p.alias,
        favorites: p.favorites,
        models: db
            .prepare("SELECT model,cap,effort FROM model_options WHERE id=? ORDER BY model")
            .all(id)
            .map((r) => ({
            model: r.model,
            context: r.cap ?? undefined,
            effort: r.effort ?? undefined,
        })),
        presets: presets(db, id),
        budget: budget(db, id),
        usage: withUsage
            ? Object.fromEntries(names.map((t) => [
                t,
                db
                    .prepare("SELECT " +
                    tables[t] +
                    " FROM " +
                    t +
                    " WHERE id=? AND day BETWEEN ? AND ? ORDER BY day,model")
                    .all(id, day(29), day()),
            ]))
            : undefined,
    };
    return data;
}
export function snapshot(db, id, p, withUsage) {
    const data = readSnapshot(db, id, p, withUsage);
    validate(data, withUsage);
    return data;
}
export function restore(db, id, input, apply, withUsage, current, options = {}) {
    validate(input, withUsage);
    const data = input;
    const before = readSnapshot(db, id, current, false);
    const plan = planRestore(before, data, withUsage, options);
    const cutoff = day(29);
    const history = withUsage ? data.usage.usage_daily : undefined;
    const usage = history
        ? {
            before: Number(db
                .prepare("SELECT COALESCE(SUM(requests),0) AS n FROM usage_daily WHERE id=?")
                .get(id)?.n),
            after: history.reduce((n, r) => n + (String(r.day) >= cutoff ? Number(r.requests) : 0), 0),
            expired: history.reduce((n, r) => n + (String(r.day) < cutoff ? Number(r.requests) : 0), 0),
        }
        : undefined;
    const summary = {
        mode: plan.mode,
        selected: plan.selected,
        changes: plan.changes,
        usage,
        applied: apply,
        favorites: data.favorites.length,
        models: data.models.length,
        presets: data.presets.length,
        replaceUsage: withUsage,
    };
    if (!apply)
        return summary;
    if (plan.writes("alias") || plan.writes("favorites"))
        db.prepare("INSERT INTO prefs(id,alias,favorites) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET alias=excluded.alias,favorites=excluded.favorites").run(id, plan.alias, JSON.stringify(plan.favorites));
    if (plan.writes("models")) {
        if (!options.merge)
            db.prepare("DELETE FROM model_options WHERE id=?").run(id);
        const insert = db.prepare("INSERT INTO model_options(id,model,cap,effort) VALUES(?,?,?,?)");
        for (const m of plan.models)
            insert.run(id, m.model, m.context ?? null, m.effort ?? null);
    }
    if (plan.writes("presets")) {
        if (!options.merge)
            db.prepare("DELETE FROM model_presets WHERE id=?").run(id);
        for (const p of plan.presets)
            preset(db, id, p.name, p.model, p);
        if (!plan.presets.length)
            bump(db, id);
    }
    if (plan.writes("budget"))
        setBudget(db, id, plan.budget);
    if (withUsage) {
        db.prepare("DELETE FROM usage_daily WHERE id=?").run(id);
        for (const t of names) {
            const keys = tables[t].split(",");
            const stmt = db.prepare("INSERT INTO " +
                t +
                "(id," +
                tables[t] +
                ") VALUES(?" +
                ",?".repeat(keys.length) +
                ")");
            for (const r of data.usage[t] ?? [])
                if (String(r.day) >= cutoff)
                    stmt.run(id, ...keys.map((k) => r[k]));
        }
        bump(db, id);
    }
    return summary;
}
