import { record, report, schema } from "./meter.js";
import { DatabaseSync } from "node:sqlite";
import { lstatSync } from "node:fs";
import { join } from "node:path";
import { slotId, secureDir } from "./vault.js";
export function preferences(dir) {
    function use(operation) {
        const path = join(secureDir(dir), "preferences.sqlite");
        const file = lstatSync(path, { throwIfNoEntry: false });
        if (file && !file.isFile())
            throw Error("VAULT_INVALID");
        const db = new DatabaseSync(path);
        try {
            db.exec(`PRAGMA busy_timeout=1000;
    ${schema}
    CREATE TABLE IF NOT EXISTS prefs(id TEXT PRIMARY KEY,alias TEXT NOT NULL DEFAULT '',favorites TEXT NOT NULL DEFAULT '[]',recent TEXT NOT NULL DEFAULT '[]');
    CREATE TABLE IF NOT EXISTS model_options(id TEXT,model TEXT,cap INTEGER,effort TEXT,PRIMARY KEY(id,model));
    CREATE TABLE IF NOT EXISTS cli(name TEXT PRIMARY KEY,account TEXT NOT NULL);`);
            return operation(db);
        }
        finally {
            db.close();
        }
    }
    function read(db, id) {
        const row = db
            .prepare("SELECT alias,favorites,recent FROM prefs WHERE id=?")
            .get(slotId(id));
        const ids = (raw) => {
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
    function edit(id, mutate) {
        return use((db) => {
            db.exec("BEGIN IMMEDIATE");
            const data = read(db, id);
            const before = JSON.stringify(data);
            mutate(data);
            if (before === JSON.stringify(data)) {
                db.exec("COMMIT");
                return data;
            }
            db.prepare("INSERT OR REPLACE INTO prefs(id,alias,favorites,recent) VALUES(?,?,?,?)").run(id, data.alias, JSON.stringify(data.favorites), JSON.stringify(data.recent));
            db.exec("COMMIT");
            return data;
        });
    }
    return {
        options: (id) => use((db) => new Map(db
            .prepare("SELECT model,cap,effort FROM model_options WHERE id=?")
            .all(slotId(id))
            .map((row) => [
            String(row.model),
            {
                context: row.cap === null ? undefined : Number(row.cap),
                effort: row.effort === null ? undefined : String(row.effort),
            },
        ]))),
        configure: (id, model, value) => use((db) => {
            if (value.context === undefined && value.effort === undefined)
                db.prepare("DELETE FROM model_options WHERE id=? AND model=?").run(slotId(id), model);
            else
                db.prepare("INSERT OR REPLACE INTO model_options VALUES(?,?,?,?)").run(slotId(id), model, value.context ?? null, value.effort ?? null);
        }),
        record: (id, model, attempt, now = Date.now()) => use((db) => {
            record(db, slotId(id), model, attempt, now);
        }),
        usage: (id, days = 7, now = Date.now()) => use((db) => report(db, slotId(id), days, now)),
        clearUsage: (id) => use((db) => {
            db.prepare("DELETE FROM usage_daily WHERE id=?").run(slotId(id));
        }),
        read: (id) => use((db) => read(db, id)),
        rename: (id, label) => edit(id, (p) => {
            if (label.length > 48 || /[\p{Cc}\p{Cf}]/u.test(label))
                throw Error("INVALID_ALIAS");
            p.alias = label.trim();
        }),
        favorite: (id, model, enabled) => edit(id, (p) => {
            p.favorites = p.favorites.filter((m) => m !== model);
            if (enabled)
                p.favorites.unshift(model);
        }),
        recent: (id, model) => edit(id, (p) => {
            p.recent = [model, ...p.recent.filter((m) => m !== model)].slice(0, 5);
        }),
        forget: (id) => use((db) => {
            db.exec("BEGIN IMMEDIATE");
            db.prepare("DELETE FROM prefs WHERE id=?").run(slotId(id));
            // A deleted override must never fall through to a different, billable account.
            db.prepare("UPDATE cli SET account='' WHERE account=?").run(id);
            db.prepare("DELETE FROM model_options WHERE id=?").run(id);
            db.prepare("DELETE FROM usage_daily WHERE id=?").run(id);
            db.exec("COMMIT");
        }),
        cli: (name) => use((db) => {
            const id = db
                .prepare("SELECT account FROM cli WHERE name=?")
                .get(name)?.account;
            if (id === "")
                throw Error("ACCOUNT_REMOVED");
            return id;
        }),
        resetCli: (name) => use((db) => {
            db.prepare("DELETE FROM cli WHERE name=?").run(name);
        }),
        selectCli: (name, id) => use((db) => {
            db.prepare("INSERT OR REPLACE INTO cli(name,account) VALUES(?,?)").run(name, slotId(id));
        }),
    };
}
