import { publicCode, recentDiagnostics, } from "./errors.js";
export function environment() {
    return {
        os: process.platform,
        arch: process.arch,
        node: process.versions.node,
    };
}
export async function diagnose(host, manager, catalog, signal) {
    const checks = {
        ...host,
        keyring: "skipped",
        login: "skipped",
        models: "skipped",
    };
    const result = { checks, environment: environment() };
    if (Object.values(host).includes("failed"))
        result.error = "UNAVAILABLE";
    try {
        checks.keyring = "failed";
        const session = await manager();
        const registered = await session.registered();
        checks.keyring = "ok";
        checks.login = "failed";
        if (!registered || !(await session.status()).connected)
            throw Error("LOGIN_REQUIRED");
        checks.login = "ok";
        checks.models = "failed";
        const snap = await catalog.snapshot(true, signal);
        if (!snap.auth)
            throw Error("SESSION_CHANGED");
        if (catalog.stale)
            throw Error("STALE");
        result.count = snap.models.length;
        if (!result.count)
            throw Error("NO_MODELS");
        checks.models = "ok";
    }
    catch (e) {
        signal?.throwIfAborted();
        result.error ??= publicCode(e, checks.keyring === "failed" ? "KEYRING" : "UNKNOWN");
    }
    const recent = recentDiagnostics();
    if (recent.length)
        result.recent = recent;
    return result;
}
