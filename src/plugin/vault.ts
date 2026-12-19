import { windowsEntry } from "./windows.ts";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { homedir } from "node:os";
import { readdirSync, mkdirSync, lstatSync, chmodSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { hostID } from "./auth.ts";
import { recordDiagnostic } from "./errors.ts";

let keyringModule: Promise<typeof import("@napi-rs/keyring")> | undefined;
function loadKeyring() {
  return (keyringModule ??= import("@napi-rs/keyring").catch((error) => {
    keyringModule = undefined;
    throw error;
  }));
}

export interface Registration {
  client: string;
  subject: string;
  revision: string;
  grant?: Grant;
}
export interface Grant {
  access: string;
  refresh: string;
  expires: number;
  business: boolean;
  account?: string;
}
export interface Vault {
  readonly accountId?: string;
  host: string;
  exclusive<T>(fn: () => Promise<T>): Promise<T>;
  read(): Promise<Registration | null>;
  write(data: Registration | null): Promise<void>;
}

export function slotId(raw: unknown): string {
  if (typeof raw !== "string" || !/^[a-z][a-z0-9-]{0,47}$/.test(raw))
    throw Error("INVALID_ACCOUNT");
  return raw;
}
const baseDir = () => join(homedir(), ".config", "dsh-chatgpt-connect");
// The v0.9 slot stays byte-compatible and uses the original process lock.
// Named slots must never accept an untagged record or another slot's data.
export function decodeRegistration(value: string, id: string): Registration {
  let r;
  try {
    r = JSON.parse(value);
  } catch {
    throw Error("VAULT_INVALID");
  }
  if (id !== "default") {
    if (r?.version !== 1 || r.accountId !== id) throw Error("VAULT_INVALID");
    r = r.registration;
  } else if (r?.version !== undefined || r?.accountId !== undefined)
    throw Error("VAULT_INVALID");
  if (
    typeof r?.client !== "string" ||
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
        !Number.isFinite(r.grant.expires)))
  )
    throw Error("VAULT_INVALID");

  return r;
}
export function secureDir(dir = baseDir()) {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const info = lstatSync(dir);
  if (!info.isDirectory() || (process.getuid && info.uid !== process.getuid()))
    throw Error("VAULT_INVALID");
  if (process.platform !== "win32" && info.mode & 0o077) chmodSync(dir, 0o700);
  return dir;
}
export async function keyring(dir = baseDir(), id = "default"): Promise<Vault> {
  const accountId = slotId(id);
  const legacy = accountId === "default";
  const lock = join(
    dir,
    legacy ? "session.lock" : "session-v1-" + accountId + ".lock",
  );
  secureDir(dir);
  const host = hostID(dir);
  const { AsyncEntry } = await loadKeyring();
  const primary = new AsyncEntry(
    "dsh-chatgpt-connect",
    legacy ? host : host + "/v1/" + accountId,
    {
      linux: { store: "secret-service" },
    },
  );
  const entry =
    process.platform === "win32"
      ? windowsEntry(
          primary,
          (suffix) =>
            new AsyncEntry(
              "dsh-chatgpt-connect",
              host + "/parts/" + accountId + "/" + suffix,
            ),
        )
      : primary;
  return {
    host,
    accountId,
    async exclusive(fn) {
      // SQLite holds only a process lock. A crashed client automatically releases it.
      const info = lstatSync(lock, { throwIfNoEntry: false });
      if (info && !info.isFile()) throw Error("VAULT_INVALID");
      const db = new DatabaseSync(lock);
      try {
        const deadline = Date.now() + 45000;
        while (true) {
          try {
            db.exec("BEGIN IMMEDIATE");
            break;
          } catch (e) {
            const raw = (e as { errcode?: unknown }).errcode;
            const code = typeof raw === "number" ? raw & 255 : 0;
            if (code !== 5 && code !== 6) {
              recordDiagnostic("vault.lock", e, "VAULT_INVALID");
              throw Error("VAULT_INVALID");
            }
            if (Date.now() >= deadline) throw Error("SESSION_BUSY");
            await sleep(80);
          }
        }
        return await fn();
      } finally {
        db.close();
      }
    },
    async read() {
      const value = await entry.getPassword().catch((error) => {
        if (error?.message === "VAULT_INVALID") throw error;
        throw Error("KEYRING");
      });
      if (value === null) return null;
      return decodeRegistration(value, accountId);
    },
    async write(data) {
      const value =
        data &&
        JSON.stringify(
          legacy ? data : { version: 1, accountId, registration: data },
        );
      if (value) decodeRegistration(value, accountId);
      try {
        if (value) await entry.setPassword(value);
        else await entry.deletePassword();
      } catch (e) {
        if (e instanceof Error && e.message === "KEYRING_SIZE") throw e;
        throw Error("KEYRING");
      }
    },
  };
}

// Enumerate only on explicit request. Lock names are non-secret discovery
// hints, not proof of a registration. Never unlink locks held by other clients.
export async function inventory(dir = baseDir()): Promise<
  {
    id: string;
    connected: boolean;
    account?: string;
    business?: boolean;
  }[]
> {
  const first = await keyring(dir);
  const ids = ["default"];
  for (const file of readdirSync(dir).sort()) {
    const match = /^session-v1-([a-z][a-z0-9-]{0,47})\.lock$/.exec(file);
    if (match && match[1] !== "default") ids.push(match[1]);
  }
  const entries = await Promise.all(
    ids.map(async (id) => {
      const vault = id === "default" ? first : await keyring(dir, id);
      const record = await vault.exclusive(() => vault.read());
      if (!record) return null;
      return {
        id,
        connected: !!record.grant,
        account: record.grant?.account,
        business: record.grant?.business,
      };
    }),
  );
  return entries.filter((row): row is NonNullable<typeof row> => row !== null);
}

export async function registeredIds(dir?: string) {
  return (await inventory(dir)).map((r) => r.id);
}
