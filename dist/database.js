import { historySchema } from "./advisor-history.js";
import { reviewSchema } from "./advisor-budget.js";
import { workloadSchema } from "./workload.js";
import { operationalSchema } from "./operations.js";
import { DatabaseSync } from "node:sqlite";
import { lstatSync } from "node:fs";
import { join } from "node:path";
import { secureDir } from "./vault.js";
import { schema, performanceSchema } from "./meter.js";
export function transaction(db, write) {
    db.exec("BEGIN IMMEDIATE");
    try {
        const result = write();
        db.exec("COMMIT");
        return result;
    }
    catch (error) {
        // SQLite can end a transaction itself. Older Node runtimes without
        // isTransaction still need an explicit rollback for ordinary failures.
        if (db.isTransaction !== false) {
            try {
                db.exec("ROLLBACK");
            }
            catch (rollbackError) {
                if (!(rollbackError instanceof Error) ||
                    !rollbackError.message.includes("no transaction is active"))
                    throw new AggregateError([error, rollbackError], "Rollback failed", {
                        cause: error,
                    });
            }
        }
        throw error;
    }
}
function installBase(db) {
    // v0.15 and earlier shipped without a version. Keep their tables and row layouts.
    db.exec(`${schema}
CREATE TABLE IF NOT EXISTS prefs(id TEXT PRIMARY KEY,alias TEXT NOT NULL DEFAULT '',favorites TEXT NOT NULL DEFAULT '[]',recent TEXT NOT NULL DEFAULT '[]');
CREATE TABLE IF NOT EXISTS model_options(id TEXT,model TEXT,cap INTEGER,effort TEXT,PRIMARY KEY(id,model));
CREATE TABLE IF NOT EXISTS cli(name TEXT PRIMARY KEY,account TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS settings_revision(id TEXT PRIMARY KEY,revision INTEGER NOT NULL);`);
    // Triggers also catch edits from profiles still running the prior plugin.
    for (const table of ["prefs", "model_options"])
        for (const action of ["INSERT", "UPDATE", "DELETE"]) {
            const ref = action === "DELETE" ? "OLD" : "NEW";
            db.exec(`CREATE TRIGGER IF NOT EXISTS revision_${table}_${action} AFTER ${action} ON ${table}
BEGIN
 INSERT INTO settings_revision(id,revision) VALUES(${ref}.id,1)
 ON CONFLICT(id) DO UPDATE SET revision=revision+1;
END;`);
        }
    db.exec("PRAGMA user_version=1");
}
// Keep user_version at 1 so 0.16–0.27 profiles can still open this file.
// Extensions are additive and committed with their version marker.
function migrate(db) {
    function current() {
        const base = db.prepare("PRAGMA user_version").get()?.user_version;
        if (base === 0)
            return 0;
        if (base !== 1)
            throw Error("DATABASE_VERSION");
        if (!db
            .prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name='connect_schema'")
            .get())
            return 1;
        const version = db
            .prepare("SELECT version FROM connect_schema")
            .get()?.version;
        if (version !== 2)
            throw Error("DATABASE_VERSION");
        // Additive tables leave the version marker readable by older profiles.
        const installed = db
            .prepare("SELECT count(*) AS n FROM sqlite_schema WHERE type='table' AND name IN ('model_checks','workload_daily','preset_requirements','restore_history','advisor','advisor_policy','advisor_attempt','advisor_history')")
            .get()?.n;
        return installed === 8 ? 5 : 2;
    }
    if (current() === 5)
        return;
    transaction(db, () => {
        const version = current();
        if (version === 5)
            return;
        if (version === 0)
            installBase(db);
        if (version < 2)
            db.exec(performanceSchema +
                operationalSchema +
                `
CREATE TABLE usage_receipts(
 id TEXT NOT NULL, request TEXT NOT NULL, day TEXT NOT NULL, model TEXT NOT NULL,
 PRIMARY KEY(id,request)) WITHOUT ROWID;
CREATE INDEX receipt_expiry ON usage_receipts(id,day,model);
CREATE TRIGGER clear_receipts AFTER DELETE ON usage_daily BEGIN
 DELETE FROM usage_receipts WHERE id=OLD.id AND day=OLD.day AND model=OLD.model;
END;
CREATE TABLE connect_schema(version INTEGER PRIMARY KEY);
INSERT INTO connect_schema VALUES(2);`);
        db.exec(reviewSchema +
            historySchema +
            workloadSchema +
            `CREATE TABLE IF NOT EXISTS preset_requirements(
      id TEXT,name TEXT,requirements TEXT NOT NULL,PRIMARY KEY(id,name),
      FOREIGN KEY(id,name) REFERENCES model_presets(id,name) ON DELETE CASCADE) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS advisor(id TEXT PRIMARY KEY,model TEXT NOT NULL,scope TEXT NOT NULL) WITHOUT ROWID;
    CREATE TRIGGER IF NOT EXISTS advisor_insert AFTER INSERT ON prefs BEGIN
      DELETE FROM advisor WHERE id=NEW.id AND model NOT IN (SELECT value FROM json_each(NEW.favorites)); END;
    CREATE TRIGGER IF NOT EXISTS advisor_update AFTER UPDATE OF favorites ON prefs BEGIN
      DELETE FROM advisor WHERE id=NEW.id AND model NOT IN (SELECT value FROM json_each(NEW.favorites)); END;
    CREATE TABLE IF NOT EXISTS restore_history(
      seq INTEGER PRIMARY KEY AUTOINCREMENT,id TEXT NOT NULL,at INTEGER NOT NULL,
      sections TEXT NOT NULL,mode TEXT NOT NULL,prior TEXT NOT NULL,digest TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS restore_account ON restore_history(id,seq);
    CREATE TABLE IF NOT EXISTS model_checks(
      id TEXT NOT NULL, model TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('text','tool')),
      scope TEXT NOT NULL, host TEXT NOT NULL, raw TEXT NOT NULL, effective TEXT NOT NULL,
      passed INTEGER NOT NULL CHECK(passed IN (0,1)), at INTEGER NOT NULL,
      PRIMARY KEY(id,model,kind)) WITHOUT ROWID;`);
    });
}
export function lockFailure(error) {
    if (!(error instanceof Error) ||
        !("errcode" in error) ||
        typeof error.errcode !== "number")
        return false;
    const code = error.errcode & 255;
    return code === 5 || code === 6;
}
export function database(dir, persistent = false) {
    let connection, closed = false;
    const timeout = process.platform === "win32" ? 15000 : 1000;
    function open(wait) {
        const path = join(secureDir(dir), "preferences.sqlite");
        const file = lstatSync(path, { throwIfNoEntry: false });
        if (file && !file.isFile())
            throw Error("VAULT_INVALID");
        const db = new DatabaseSync(path);
        try {
            // Concurrent profile writers can hold the Windows file lock across slow disk flushes.
            db.exec("PRAGMA busy_timeout=" + wait);
            migrate(db);
            return db;
        }
        catch (error) {
            db.close();
            throw error;
        }
    }
    function use(operation, retry = false) {
        if (closed)
            throw Error("SESSION_CHANGED");
        // A retry gets only a short grace period, including on a new connection.
        const wait = retry ? 50 : timeout;
        const db = connection ?? open(wait);
        if (retry && connection)
            db.exec("PRAGMA busy_timeout=" + wait);
        if (persistent)
            connection = db;
        try {
            return operation(db);
        }
        finally {
            if (!persistent)
                db.close();
            else if (retry)
                db.exec("PRAGMA busy_timeout=" + timeout);
        }
    }
    return {
        use,
        close() {
            closed = true;
            connection?.close();
            connection = undefined;
        },
    };
}
