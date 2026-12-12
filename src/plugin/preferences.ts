import { record, report, schema, type Attempt } from "./meter.ts";
import { DatabaseSync } from "node:sqlite";
import { lstatSync } from "node:fs";
import { join } from "node:path";
import { slotId, secureDir } from "./vault.ts";

export type ModelOptions = { context?: number; effort?: string };
export type Preferences = {
  alias: string;
  favorites: string[];
  recent: string[];
};
export function preferences(dir?: string) {
  function use<T>(operation: (db: DatabaseSync) => T) {
    const path = join(secureDir(dir), "preferences.sqlite");
    const file = lstatSync(path, { throwIfNoEntry: false });
    if (file && !file.isFile()) throw Error("VAULT_INVALID");
    const db = new DatabaseSync(path);
    try {
      db.exec(`PRAGMA busy_timeout=1000;
    ${schema}
    CREATE TABLE IF NOT EXISTS prefs(id TEXT PRIMARY KEY,alias TEXT NOT NULL DEFAULT '',favorites TEXT NOT NULL DEFAULT '[]',recent TEXT NOT NULL DEFAULT '[]');
    CREATE TABLE IF NOT EXISTS model_options(id TEXT,model TEXT,cap INTEGER,effort TEXT,PRIMARY KEY(id,model));
    CREATE TABLE IF NOT EXISTS cli(name TEXT PRIMARY KEY,account TEXT NOT NULL);`);
      return operation(db);
    } finally {
      db.close();
    }
  }
  function read(db: DatabaseSync, id: string): Preferences {
    const row = db
      .prepare("SELECT alias,favorites,recent FROM prefs WHERE id=?")
      .get(slotId(id));
    const ids = (raw: unknown): string[] => {
      const list = JSON.parse(String(raw ?? "[]"));
      if (!Array.isArray(list) || list.some((id) => typeof id !== "string"))
        throw Error("INVALID_ACCOUNT");
      return list;
    };
    return {
      alias: String(row?.alias ?? ""),
      favorites: ids(row?.favorites),
      recent: ids(row?.recent),
    };
  }
  function edit(id: string, mutate: (p: Preferences) => void) {
    return use((db) => {
      db.exec("BEGIN IMMEDIATE");
      const data = read(db, id);
      const before = JSON.stringify(data);
      mutate(data);
      if (before === JSON.stringify(data)) {
        db.exec("COMMIT");
        return data;
      }
      db.prepare(
        "INSERT OR REPLACE INTO prefs(id,alias,favorites,recent) VALUES(?,?,?,?)",
      ).run(
        id,
        data.alias,
        JSON.stringify(data.favorites),
        JSON.stringify(data.recent),
      );
      db.exec("COMMIT");
      return data;
    });
  }
  return {
    options: (id: string) =>
      use(
        (db) =>
          new Map<string, ModelOptions>(
            db
              .prepare("SELECT model,cap,effort FROM model_options WHERE id=?")
              .all(slotId(id))
              .map((row) => [
                String(row.model),
                {
                  context: row.cap === null ? undefined : Number(row.cap),
                  effort: row.effort === null ? undefined : String(row.effort),
                },
              ]),
          ),
      ),
    configure: (id: string, model: string, value: ModelOptions) =>
      use((db) => {
        if (value.context === undefined && value.effort === undefined)
          db.prepare("DELETE FROM model_options WHERE id=? AND model=?").run(
            slotId(id),
            model,
          );
        else
          db.prepare(
            "INSERT OR REPLACE INTO model_options VALUES(?,?,?,?)",
          ).run(slotId(id), model, value.context ?? null, value.effort ?? null);
      }),
    record: (id: string, model: string, attempt: Attempt, now = Date.now()) =>
      use((db) => {
        record(db, slotId(id), model, attempt, now);
      }),
    usage: (id: string, days = 7, now = Date.now()) =>
      use((db) => report(db, slotId(id), days, now)),
    clearUsage: (id: string) =>
      use((db) => {
        db.prepare("DELETE FROM usage_daily WHERE id=?").run(slotId(id));
      }),
    read: (id: string) => use((db) => read(db, id)),
    rename: (id: string, label: string) =>
      edit(id, (p) => {
        if (label.length > 48 || /[\p{Cc}\p{Cf}]/u.test(label))
          throw Error("INVALID_ALIAS");
        p.alias = label.trim();
      }),
    favorite: (id: string, model: string, enabled: boolean) =>
      edit(id, (p) => {
        p.favorites = p.favorites.filter((m) => m !== model);
        if (enabled) p.favorites.unshift(model);
      }),
    recent: (id: string, model: string) =>
      edit(id, (p) => {
        p.recent = [model, ...p.recent.filter((m) => m !== model)].slice(0, 5);
      }),
    forget: (id: string) =>
      use((db) => {
        db.exec("BEGIN IMMEDIATE");
        db.prepare("DELETE FROM prefs WHERE id=?").run(slotId(id));
        // A deleted override must never fall through to a different, billable account.
        db.prepare("UPDATE cli SET account='' WHERE account=?").run(id);
        db.prepare("DELETE FROM model_options WHERE id=?").run(id);
        db.prepare("DELETE FROM usage_daily WHERE id=?").run(id);
        db.exec("COMMIT");
      }),
    cli: (name: string) =>
      use((db) => {
        const id = db
          .prepare("SELECT account FROM cli WHERE name=?")
          .get(name)?.account;
        if (id === "") throw Error("ACCOUNT_REMOVED");
        return id as string | undefined;
      }),
    resetCli: (name: string) =>
      use((db) => {
        db.prepare("DELETE FROM cli WHERE name=?").run(name);
      }),
    selectCli: (name: string, id: string) =>
      use((db) => {
        db.prepare("INSERT OR REPLACE INTO cli(name,account) VALUES(?,?)").run(
          name,
          slotId(id),
        );
      }),
  };
}
