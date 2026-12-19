import { historySchema } from "./advisor-history.js";
import { reviewSchema } from "./advisor-budget.js";
import { workloadSchema } from "./workload.js";
import { operationalSchema } from "./operations.js";
import { DatabaseSync } from "node:sqlite";
import { constants, copyFileSync, lstatSync } from "node:fs";
import { join } from "node:path";
import { secureDir } from "./vault.js";
import { schema, performanceSchema } from "./meter.js";
export const currentSchemaVersion = 5;
export const accountTables = [
    "account_meta",
    "advisor_policy",
    "advisor_attempt",
    "advisor",
    "restore_history",
    "local_limits",
    "model_presets",
    "catalog_history",
    "model_checks",
    "usage_daily",
];
export function readTransaction(db, read) {
    db.exec("BEGIN DEFERRED");
    try {
        const result = read();
        db.exec("COMMIT");
        return result;
    }
    catch (error) {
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
            const event = table === "prefs" && action === "UPDATE"
                ? "UPDATE OF alias, favorites"
                : action;
            const condition = table === "prefs" && action === "UPDATE"
                ? "\nWHEN NEW.alias IS NOT OLD.alias OR NEW.favorites IS NOT OLD.favorites"
                : "";
            db.exec(`CREATE TRIGGER IF NOT EXISTS revision_${table}_${action} AFTER ${event} ON ${table}${condition}
BEGIN
 INSERT INTO settings_revision(id,revision) VALUES(${ref}.id,1)
 ON CONFLICT(id) DO UPDATE SET revision=revision+1;
END;`);
        }
    db.exec("PRAGMA user_version=1");
}
const migrations = [
    { version: 1, up: installBase },
    {
        version: 2,
        up(db) {
            db.exec(performanceSchema +
                operationalSchema +
                `
CREATE TABLE IF NOT EXISTS usage_receipts(
 id TEXT NOT NULL, request TEXT NOT NULL, day TEXT NOT NULL, model TEXT NOT NULL,
 PRIMARY KEY(id,request)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS receipt_expiry ON usage_receipts(id,day,model);
CREATE TRIGGER IF NOT EXISTS clear_receipts AFTER DELETE ON usage_daily BEGIN
 DELETE FROM usage_receipts WHERE id=OLD.id AND day=OLD.day AND model=OLD.model;
END;
CREATE TABLE IF NOT EXISTS connect_schema(version INTEGER PRIMARY KEY);
DELETE FROM connect_schema;
INSERT INTO connect_schema(version) VALUES(2);`);
        },
    },
    {
        version: 3,
        up(db) {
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
      PRIMARY KEY(id,model,kind)) WITHOUT ROWID;
    DROP TRIGGER IF EXISTS revision_prefs_UPDATE;
    CREATE TRIGGER revision_prefs_UPDATE AFTER UPDATE OF alias, favorites ON prefs
    WHEN NEW.alias IS NOT OLD.alias OR NEW.favorites IS NOT OLD.favorites
    BEGIN
     INSERT INTO settings_revision(id,revision) VALUES(NEW.id,1)
     ON CONFLICT(id) DO UPDATE SET revision=revision+1;
    END;
    CREATE TABLE IF NOT EXISTS schema_migrations(
      version INTEGER PRIMARY KEY,
      applied_at INTEGER NOT NULL
    ) WITHOUT ROWID;`);
            db.prepare("INSERT OR REPLACE INTO schema_migrations(version,applied_at) VALUES(?,?)").run(3, Date.now());
        },
    },
    {
        version: 4,
        up(db) {
            const advisorCols = db
                .prepare("PRAGMA table_info(advisor)")
                .all()
                .map((c) => String(c.name));
            if (!advisorCols.includes("provider"))
                db.exec("ALTER TABLE advisor ADD COLUMN provider TEXT NOT NULL DEFAULT 'chatgpt-connect'");
            const attemptCols = db
                .prepare("PRAGMA table_info(advisor_attempt)")
                .all()
                .map((c) => String(c.name));
            if (!attemptCols.includes("reserved"))
                db.exec("ALTER TABLE advisor_attempt ADD COLUMN reserved INTEGER NOT NULL DEFAULT 0");
            db.exec(`
        DROP TRIGGER IF EXISTS advisor_insert;
        DROP TRIGGER IF EXISTS advisor_update;
        CREATE TRIGGER advisor_insert AFTER INSERT ON prefs BEGIN
          DELETE FROM advisor WHERE id=NEW.id AND provider='chatgpt-connect' AND model NOT IN (SELECT value FROM json_each(NEW.favorites));
        END;
        CREATE TRIGGER advisor_update AFTER UPDATE OF favorites ON prefs BEGIN
          DELETE FROM advisor WHERE id=NEW.id AND provider='chatgpt-connect' AND model NOT IN (SELECT value FROM json_each(NEW.favorites));
        END;`);
            db.prepare("INSERT OR REPLACE INTO schema_migrations(version,applied_at) VALUES(?,?)").run(4, Date.now());
        },
    },
    {
        version: 5,
        up(db) {
            db.exec(`
        CREATE TABLE IF NOT EXISTS account_meta(
          id TEXT PRIMARY KEY,
          connected INTEGER NOT NULL CHECK(connected IN (0,1)),
          account TEXT,
          business INTEGER,
          updated_at INTEGER NOT NULL
        ) WITHOUT ROWID;`);
            const workloadSql = String(db
                .prepare("SELECT sql FROM sqlite_schema WHERE type='table' AND name='workload_daily'")
                .get()?.sql ?? "");
            if (workloadSql && !workloadSql.includes("'advisor'")) {
                db.exec(`
          CREATE TABLE workload_daily_v5(
            id TEXT NOT NULL,day TEXT NOT NULL,model TEXT NOT NULL,
            mode TEXT NOT NULL CHECK(mode IN ('text','tools','call','image','mixed','probe','advisor')),
            size TEXT NOT NULL CHECK(size IN ('small','medium','large','unknown')),
            n INTEGER NOT NULL,completed INTEGER NOT NULL,failed INTEGER NOT NULL,limited INTEGER NOT NULL,cancelled INTEGER NOT NULL,
            text_n INTEGER NOT NULL,text_ms INTEGER NOT NULL,speed_n INTEGER NOT NULL,output INTEGER NOT NULL,ms INTEGER NOT NULL,
            PRIMARY KEY(id,day,model,mode,size)) WITHOUT ROWID;
          INSERT INTO workload_daily_v5(id,day,model,mode,size,n,completed,failed,limited,cancelled,text_n,text_ms,speed_n,output,ms)
          SELECT id,day,model,mode,size,n,completed,failed,limited,cancelled,text_n,text_ms,speed_n,output,ms FROM workload_daily;
          DROP TRIGGER IF EXISTS clear_workload;
          DROP TABLE workload_daily;
          ALTER TABLE workload_daily_v5 RENAME TO workload_daily;
          CREATE TRIGGER clear_workload AFTER DELETE ON usage_daily BEGIN
            DELETE FROM workload_daily WHERE id=OLD.id AND day=OLD.day AND model=OLD.model;
          END;`);
            }
            // Keep connect_schema at 2 so 0.28–0.38 profiles remain rollback-compatible;
            // additive schema versions are tracked in schema_migrations.
            db.exec(`
        DELETE FROM connect_schema;
        INSERT INTO connect_schema(version) VALUES(2);`);
            db.prepare("INSERT OR REPLACE INTO schema_migrations(version,applied_at) VALUES(?,?)").run(5, Date.now());
        },
    },
];
function readSchemaVersion(db) {
    const base = db.prepare("PRAGMA user_version").get()?.user_version;
    if (base === 0)
        return 0;
    if (base !== 1)
        throw Error("DATABASE_VERSION");
    if (!db
        .prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name='connect_schema'")
        .get())
        return 1;
    const version = db.prepare("SELECT version FROM connect_schema").get()?.version;
    if (typeof version !== "number" ||
        !Number.isSafeInteger(version) ||
        version < 2 ||
        version > currentSchemaVersion)
        throw Error("DATABASE_VERSION");
    if (!db
        .prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name='schema_migrations'")
        .get())
        return version;
    const applied = db
        .prepare("SELECT MAX(version) AS version FROM schema_migrations")
        .get()?.version;
    if (applied === null || applied === undefined)
        return version;
    if (typeof applied !== "number" ||
        !Number.isSafeInteger(applied) ||
        applied < 2 ||
        applied > currentSchemaVersion)
        throw Error("DATABASE_VERSION");
    return Math.max(version, applied);
}
function backupBeforeUpgrade(path) {
    try {
        copyFileSync(path, path + ".v39.bak", constants.COPYFILE_EXCL);
    }
    catch {
        // Existing backup or transient copy failure must not block migration.
    }
}
function migrate(db, path) {
    const initial = readSchemaVersion(db);
    if (initial === currentSchemaVersion)
        return;
    if (path && initial > 0 && initial < 3)
        backupBeforeUpgrade(path);
    transaction(db, () => {
        let version = readSchemaVersion(db);
        if (version === currentSchemaVersion)
            return;
        for (const step of migrations) {
            if (step.version <= version)
                continue;
            step.up(db);
            version = step.version;
        }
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
            migrate(db, file ? path : undefined);
            db.exec("PRAGMA foreign_keys=ON");
            if (db.prepare("PRAGMA journal_mode").get()?.journal_mode !== "wal")
                db.exec("PRAGMA journal_mode=WAL");
            db.exec("PRAGMA synchronous=NORMAL");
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
