import { publicCode, recentDiagnostics, } from "./errors.js";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
export async function checkTemporaryStorage(root = tmpdir()) {
    try {
        const dir = await mkdtemp(join(root, "cgpc-check-"));
        try {
            await writeFile(join(dir, "probe"), "ok", { flag: "wx", mode: 0o600 });
        }
        finally {
            await rm(dir, { force: true, recursive: true });
        }
        return true;
    }
    catch {
        return false;
    }
}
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
    const result = {
        checks,
        environment: environment(),
        temporaryStorage: await checkTemporaryStorage(),
    };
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
