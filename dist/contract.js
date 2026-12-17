export const backupLimit = 8 * 1024 * 1024;
import { usagePeriodLabels } from "./usage-period.js";
export const restoreSettings = [
    "alias",
    "favorites",
    "models",
    "presets",
    "budget",
];
export const restoreSections = [...restoreSettings, "usage"];
export function accountBoundSection(name) {
    return name === "alias" || name === "usage";
}
export function advisorMainProvider(provider) {
    return provider === "deepseek-account" || provider === "deepseek-official";
}
export const advisorLimits = {
    maxPerTurn: 3,
    calls: { min: 0, max: 10_000 },
    tokens: { min: 0, max: 1_000_000_000 },
};
export function minimumReviews(postReview = false, onRepeat = false) {
    return 1 + Number(postReview) + Number(onRepeat);
}
export const presetLimits = {
    nameLength: 48,
    descriptionLength: 160,
    count: 32,
};
const actions = {
    status: { target: "none" },
    doctor: { target: "none" },
    accounts: { target: "none" },
    login: { target: "none" },
    cancel: { target: "none" },
    logout: { target: "none" },
    forget: { target: "none" },
    sync: { target: "none" },
    local: { target: "none" },
    revision: { target: "none" },
    add: { target: "account" },
    reconnect: { target: "account" },
    remove: { target: "account" },
    switch: { target: "account" },
    rename: { target: "account", value: "label" },
    test: { target: "model", selected: true },
    "test-tool": { target: "model", selected: true },
    "edit-preset": { target: "model", value: "label" },
    configure: { target: "model", value: "options" },
    repair: { target: "model" },
    preset: { target: "model", value: "label" },
    "delete-preset": { target: "model", value: "label" },
    budget: { target: "period", value: "label" },
    "advisor-decision": { target: "model", value: "options" },
    "advisor-policy": { target: "model", value: "options" },
    advise: { target: "model" },
    "advisor-off": { target: "model" },
    favorite: { target: "model" },
    unfavorite: { target: "model" },
    recent: { target: "model" },
    usage: { target: "period" },
    "usage-summary": { target: "period" },
    "clear-usage": { target: "period" },
};
export function isAction(value) {
    return Object.hasOwn(actions, value);
}
export function isUsageAction(op) {
    return actions[op].target === "period";
}
export function valueChannel(op) {
    const spec = actions[op];
    return "value" in spec ? spec.value : undefined;
}
export function usesSelectedModel(op) {
    return "selected" in actions[op];
}
export function requestHeaders(op, account, target = "", label = "", list = false, since, checkContext) {
    const model = actions[op].target === "model";
    return {
        "x-chatgpt-connect": "1",
        "x-connect-action": op,
        ...(checkContext ? { "x-connect-check-context": checkContext } : {}),
        ...(since === undefined ? {} : { "x-connect-since": String(since) }),
        "x-connect-account": account,
        "x-connect-model": model ? encodeURIComponent(target) : "",
        "x-connect-target": model ? "" : target,
        ...(valueChannel(op) === "options"
            ? { "x-connect-options": label }
            : { "x-connect-label": encodeURIComponent(label) }),
        "x-connect-list": list ? "1" : "0",
    };
}
function invalid() {
    throw Error("INVALID_REQUEST");
}
function decode(value) {
    try {
        return decodeURIComponent(value);
    }
    catch {
        return invalid();
    }
}
export function parseRequest(headers, account) {
    function read(key) {
        const value = headers["x-connect-" + key] ?? "";
        if (typeof value !== "string")
            invalid();
        return value;
    }
    const op = read("action");
    if (!isAction(op))
        invalid();
    if (op !== "status" && op !== "doctor" && read("account") !== account)
        throw Error("SESSION_CHANGED");
    const checkContext = read("check-context");
    if (checkContext &&
        (!usesSelectedModel(op) ||
            !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(checkContext)))
        invalid();
    const rawSince = read("since");
    if (rawSince &&
        (op !== "revision" ||
            !/^(0|[1-9][0-9]{0,15})$/.test(rawSince) ||
            !Number.isSafeInteger(Number(rawSince))))
        invalid();
    const model = decode(read("model")), target = read("target"), label = decode(read("label")), settings = read("options"), list = read("list");
    if (!["", "0", "1"].includes(list) ||
        (label && valueChannel(op) !== "label") ||
        (settings && valueChannel(op) !== "options"))
        invalid();
    if (actions[op].target === "model") {
        if (!model.trim() || target || /[\p{Cc}]/u.test(model))
            invalid();
    }
    else if (model)
        invalid();
    switch (actions[op].target) {
        case "none":
            if (target)
                invalid();
            break;
        case "period":
            if (!usagePeriodLabels.includes(target))
                invalid();
            break;
        case "account":
            if (!/^[a-z][a-z0-9-]{0,47}$/.test(target))
                throw Error("INVALID_ACCOUNT");
            break;
    }
    return {
        op,
        model,
        target,
        label,
        settings,
        list: list === "1",
        ...(checkContext ? { checkContext } : {}),
        ...(rawSince ? { since: Number(rawSince) } : {}),
    };
}
export function rankModels(models, order) {
    const ranks = new Map([...new Set(order)].map((id, index) => [id, index]));
    return models.sort((a, b) => (ranks.get(a.id) ?? Infinity) - (ranks.get(b.id) ?? Infinity));
}
export function filterModels(list, stats, image, min, mode, samples = new Map(stats?.models.map((m) => [m.model, m]))) {
    const visible = list.filter((m) => {
        if ((image && !m.image) || (min > 0 && (m.context ?? 0) < min))
            return false;
        const s = samples.get(m.id);
        if (mode === "errors")
            return s && s.failed + s.limited > 0;
        if (mode === "clean")
            return s && s.requests > s.cancelled && !s.failed && !s.limited;
        if (mode === "fast")
            return s && s.textSamples >= 3;
        if (mode === "speed")
            return s && s.speedSamples >= 3;
        return true;
    });
    if (mode === "fast")
        visible.sort((a, b) => samples.get(a.id).textMs - samples.get(b.id).textMs);
    if (mode === "speed")
        visible.sort((a, b) => samples.get(b.id).tps - samples.get(a.id).tps);
    return visible;
}
export function compatibleOptions(model, saved) {
    const missing = !model;
    const contextConflict = saved.context !== undefined &&
        (!model?.limit || saved.context > model.limit);
    const effortConflict = saved.effort !== undefined && !model?.efforts.includes(saved.effort);
    return {
        missing,
        contextConflict,
        effortConflict,
        valid: !missing && !contextConflict && !effortConflict,
        options: {
            context: contextConflict ? undefined : saved.context,
            effort: effortConflict ? undefined : saved.effort,
        },
    };
}
// The wire fields are kept at this boundary for older Harness panels.
export function domainCommand({ op, model, target, label, settings, since, checkContext, }) {
    switch (op) {
        case "revision":
            return { domain: "catalog", op, since };
        case "local":
        case "sync":
            return { domain: "catalog", op };
        case "usage":
        case "usage-summary":
        case "clear-usage":
            return { domain: "usage", op, days: Number(target) };
        case "budget":
            return {
                domain: "usage",
                op,
                days: Number(target),
                budget: label,
            };
        case "rename":
            return {
                domain: "account",
                op,
                accountId: target,
                alias: label,
            };
        case "add":
        case "reconnect":
        case "switch":
        case "remove":
            return { domain: "account", op, accountId: target };
        case "status":
        case "accounts":
        case "login":
        case "cancel":
        case "logout":
        case "forget":
            return { domain: "account", op };
        case "advisor-decision":
        case "advisor-policy":
            return {
                domain: "modelSettings",
                op,
                modelId: model,
                options: settings,
            };
        case "configure":
            return {
                domain: "modelSettings",
                op,
                modelId: model,
                options: settings,
            };
        case "advise":
        case "advisor-off":
        case "favorite":
        case "unfavorite":
        case "recent":
        case "repair":
            return { domain: "modelSettings", op, modelId: model };
        case "delete-preset":
            return { domain: "presets", op, modelId: model, name: label };
        case "preset":
        case "edit-preset":
            return { domain: "presets", op, modelId: model, preset: label };
        case "test":
        case "test-tool":
            return {
                domain: "diagnostics",
                op,
                modelId: model,
                checkContext,
            };
        case "doctor":
            return { domain: "diagnostics", op };
        default:
            op;
            return invalid();
    }
}
export function fits(m, p) {
    const r = p.requirements;
    return (compatibleOptions(m, p).valid &&
        (!r?.image || m.image) &&
        (!r?.verifiedTool || !!m.checks?.tool?.passed) &&
        (!r?.minContext || (p.context ?? m.limit ?? 0) >= r.minContext));
}
