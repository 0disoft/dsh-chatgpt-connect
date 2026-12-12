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
function migrate(db) {
    const version = () => Number(db.prepare("PRAGMA user_version").get()?.user_version);
    if (version() === 1)
        return;
    transaction(db, () => {
        if (version() === 1)
            return;
        if (version() !== 0)
            throw Error("DATABASE_VERSION");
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
    });
}
export function database(dir, persistent = false) {
    let connection, closed = false;
    function open() {
        const path = join(secureDir(dir), "preferences.sqlite");
        const file = lstatSync(path, { throwIfNoEntry: false });
        if (file && !file.isFile())
            throw Error("VAULT_INVALID");
        const db = new DatabaseSync(path);
        try {
            // Concurrent profile writers can hold the Windows file lock across slow disk flushes.
            db.exec(process.platform === "win32"
                ? "PRAGMA busy_timeout=15000"
                : "PRAGMA busy_timeout=1000");
            migrate(db);
            db.exec(performanceSchema + operationalSchema);
            return db;
        }
        catch (error) {
            db.close();
            throw error;
        }
    }
    function use(operation) {
        if (closed)
            throw Error("SESSION_CHANGED");
        const db = connection ?? open();
        if (persistent)
            connection = db;
        try {
            return operation(db);
        }
        finally {
            if (!persistent)
                db.close();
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
