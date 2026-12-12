import { publicCode } from "./errors.js";
export async function diagnose(host, manager, catalog, signal) {
    const checks = {
        ...host,
        keyring: "skipped",
        login: "skipped",
        models: "skipped",
    };
    const result = { checks };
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
    return result;
}
