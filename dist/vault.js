import { join } from "node:path";
import { homedir } from "node:os";
import { mkdirSync, lstatSync, chmodSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { hostID } from "./auth.js";
export async function keyring(dir = join(homedir(), ".config", "dsh-chatgpt-connect")) {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const info = lstatSync(dir);
    if (!info.isDirectory() || (process.getuid && info.uid !== process.getuid()))
        throw Error("VAULT_INVALID");
    if (process.platform !== "win32" && info.mode & 0o077)
        chmodSync(dir, 0o700);
    const host = hostID(dir);
    const { AsyncEntry } = await import("@napi-rs/keyring");
    const entry = new AsyncEntry("dsh-chatgpt-connect", host, {
        linux: { store: "secret-service" },
    });
    return {
        host,
        async exclusive(fn) {
            // SQLite holds only a process lock. A crashed client automatically releases it.
            const { DatabaseSync } = await import("node:sqlite");
            const lock = join(dir, "session.lock");
            if (lstatSync(lock, { throwIfNoEntry: false })?.isSymbolicLink())
                throw Error("VAULT_INVALID");
            const db = new DatabaseSync(lock);
            try {
                const deadline = Date.now() + 45000;
                while (true) {
                    try {
                        db.exec("BEGIN IMMEDIATE");
                        break;
                    }
                    catch (e) {
                        if (e.errcode !== 5 ||
                            Date.now() >= deadline)
                            throw Error("SESSION_BUSY");
                        await sleep(80);
                    }
                }
                return await fn();
            }
            finally {
                db.close();
            }
        },
        async read() {
            const value = await entry.getPassword().catch(() => {
                throw Error("KEYRING");
            });
            if (value === null)
                return null;
            let r;
            try {
                r = JSON.parse(value);
            }
            catch {
                throw Error("VAULT_INVALID");
            }
            if (typeof r?.client !== "string" ||
                !r.client ||
                typeof r.subject !== "string" ||
                !r.subject ||
                typeof r.revision !== "string" ||
                !r.revision ||
                (r.grant !== undefined && (!r.grant || typeof r.grant !== "object")) ||
                (r.grant?.account !== undefined &&
                    (typeof r.grant.account !== "string" ||
                        !/^.[•]{3}@[^@\s]+$/u.test(r.grant.account))) ||
                (r.grant &&
                    (typeof r.grant.business !== "boolean" ||
                        typeof r.grant.access !== "string" ||
                        typeof r.grant.refresh !== "string" ||
                        !r.grant.access ||
                        !r.grant.refresh ||
                        !Number.isFinite(r.grant.expires))))
                throw Error("VAULT_INVALID");
            return r;
        },
        async write(data) {
            try {
                if (data)
                    await entry.setPassword(JSON.stringify(data));
                else
                    await entry.deletePassword();
            }
            catch {
                throw Error("KEYRING");
            }
        },
    };
}
