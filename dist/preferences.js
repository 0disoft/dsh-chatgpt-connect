import { assess } from "./advisor-history.js";
import * as reviews from "./advisor-budget.js";
import { transfer, history, restore } from "./transfer.js";
import { settingsLimit, validate } from "./backup-format.js";
import { defaultUsageDays, utcDay } from "./usage-period.js";
import { snapshot } from "./backup.js";
import { recordDiagnostic } from "./errors.js";
import * as ops from "./operations.js";
import { hasExpired, prune, record, report, } from "./meter.js";
import { accountTables, lockFailure, readTransaction, transaction, database, } from "./database.js";
import { slotId } from "./vault.js";
export function preferences(dir, persistent = false) {
    const issues = new Map();
    const { use, close } = database(dir, persistent);
    function read(db, id) {
        const row = ops
            .accountingStatement(db, "SELECT alias,favorites,recent FROM prefs WHERE id=?")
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
    function change(db, id, mutate) {
        const data = read(db, id);
        const before = JSON.stringify(data);
        mutate(data);
        if (before === JSON.stringify(data)) {
            return data;
        }
        ops
            .accountingStatement(db, "INSERT INTO prefs(id,alias,favorites,recent) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET alias=excluded.alias,favorites=excluded.favorites,recent=excluded.recent")
            .run(id, data.alias, JSON.stringify(data.favorites), JSON.stringify(data.recent));
        return data;
    }
    function edit(id, mutate) {
        return use((db) => transaction(db, () => change(db, id, mutate)));
    }
    const remember = (model) => (p) => {
        p.recent = [model, ...p.recent.filter((m) => m !== model)].slice(0, 5);
    };
    return {
        close,
        reviewPolicy: (id) => use((db) => reviews.policy(db, slotId(id))),
        advisorReport: (id, now = Date.now()) => use((db) => reviews.advisorReport(db, slotId(id), now)),
        advisorPolicy: (id, model, raw) => use((db) => transaction(db, () => reviews.setPolicy(db, slotId(id), model, raw))),
        assessReview: (id, model, ticket, decision, source) => use((db) => transaction(db, () => assess(db, slotId(id), model, ticket, decision, source))),
        reserveReview: (id, choice, used, now = Date.now(), context, slotModelKey) => use((db) => transaction(db, () => reviews.reserve(db, slotId(id), choice, used, now, context, slotModelKey))),
        finishReview: (id, ticket, result) => use((db) => transaction(db, () => reviews.settle(db, slotId(id), ticket, result))),
        advisor: (id) => use((db) => {
            const row = db
                .prepare("SELECT provider,model,scope FROM advisor WHERE id=?")
                .get(slotId(id));
            if (typeof row?.model !== "string" || typeof row.scope !== "string")
                return;
            const p = typeof row.provider === "string" && row.provider
                ? row.provider
                : "chatgpt-connect";
            if (p === "chatgpt-connect") {
                if (read(db, id).favorites.includes(row.model))
                    return { model: row.model, scope: row.scope };
                return;
            }
            return { provider: p, model: row.model, scope: row.scope };
        }),
        setAdvisor: (id, choice, expected) => use((db) => transaction(db, () => {
            slotId(id);
            if (choice) {
                const p = choice.provider || "chatgpt-connect";
                if (p === "chatgpt-connect") {
                    if (!read(db, id).favorites.includes(choice.model))
                        throw Error("UNKNOWN_MODEL");
                }
                else if (p.length > 64 ||
                    /[\p{Cc}\p{Cf}]/u.test(p) ||
                    !choice.model.trim() ||
                    /[\p{Cc}\p{Cf}]/u.test(choice.model)) {
                    throw Error("INVALID_REQUEST");
                }
                db.prepare("INSERT OR REPLACE INTO advisor(id,provider,model,scope) VALUES(?,?,?,?)").run(id, p, choice.model, choice.scope);
            }
            else {
                if (expected) {
                    const current = db
                        .prepare("SELECT provider,model FROM advisor WHERE id=?")
                        .get(id);
                    if (!current)
                        return;
                    if (current.provider !== expected.provider || current.model !== expected.model)
                        throw Error("SESSION_CHANGED");
                }
                if (!db.prepare("DELETE FROM advisor WHERE id=?").run(id).changes)
                    return;
            }
            ops.bump(db, id);
        })),
        history: (id) => use((db) => transaction(db, () => history(db, slotId(id)))),
        transfer: (id, request, models) => {
            const target = slotId(id);
            let validatedFile;
            if (request.op === "import" &&
                typeof request.only === "string" &&
                request.only.length > 0) {
                const file = request.file;
                validate(file, request.only.split(",").includes("usage"));
                validatedFile = file;
            }
            return use((db) => transaction(db, () => transfer(db, target, read, request, models, validatedFile)));
        },
        backup: (id, usage = false) => use((db) => transaction(db, () => snapshot(db, slotId(id), read(db, id), usage))),
        restore: (id, data, apply = false, usage = false, options = {}) => use((db) => transaction(db, () => restore(db, slotId(id), read, data, apply, usage, options))),
        budget: (id, value) => use((db) => transaction(db, () => ops.setBudget(db, slotId(id), value))),
        presets: (id) => use((db) => ops.presets(db, slotId(id))),
        preset: (id, name, model, value, edit) => use((db) => transaction(db, () => ops.preset(db, slotId(id), name, model, value, edit))),
        observeCatalog: (id, models) => use((db) => transaction(db, () => ops.observeCatalog(db, slotId(id), models))),
        changes: (id) => use((db) => ops.changes(db, slotId(id))),
        revision: (id) => use((db) => Number(db
            .prepare("SELECT revision FROM settings_revision WHERE id=?")
            .get(slotId(id))?.revision ?? 0)),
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
            else {
                const result = db
                    .prepare(`INSERT OR REPLACE INTO model_options(id,model,cap,effort)
               SELECT ?,?,?,? WHERE EXISTS (
                 SELECT 1 FROM model_options WHERE id=? AND model=?
               ) OR (SELECT COUNT(*) FROM model_options WHERE id=?) < ?`)
                    .run(slotId(id), model, value.context ?? null, value.effort ?? null, id, model, id, settingsLimit);
                if (!result.changes)
                    throw Error("INVALID_REQUEST");
            }
        }),
        record(id, model, attempt, now = attempt.at ?? Date.now()) {
            slotId(id);
            const started = performance.now();
            for (let pass = 0;; pass++) {
                try {
                    return use((db) => transaction(db, () => {
                        if (attempt.requestId &&
                            !ops
                                .accountingStatement(db, "INSERT INTO usage_receipts(id,request,day,model) VALUES(?,?,?,?) ON CONFLICT(id,request) DO NOTHING")
                                .run(id, attempt.requestId, utcDay(now), model).changes)
                            return;
                        record(db, id, model, attempt, now);
                        if (attempt.outcome === "completed")
                            change(db, id, remember(model));
                    }), pass === 1);
                }
                catch (error) {
                    const locked = lockFailure(error);
                    if (locked && pass === 0)
                        continue;
                    issues.set(id, {
                        missing: (issues.get(id)?.missing ?? 0) + 1,
                        reason: locked ? "locked" : "storage",
                        elapsedMs: Math.round(performance.now() - started),
                    });
                    throw error;
                }
            }
        },
        probeStore(id, host) {
            slotId(id);
            return {
                host,
                load: () => use((db) => db
                    .prepare("SELECT model,kind,scope,host,raw,effective,passed,at FROM model_checks WHERE id=?")
                    .all(id)
                    .flatMap((row) => {
                    const { kind, model, scope, host, raw, effective, passed, at } = row;
                    if ((kind !== "text" && kind !== "tool") ||
                        typeof model !== "string" ||
                        typeof host !== "string" ||
                        typeof scope !== "string" ||
                        typeof raw !== "string" ||
                        typeof effective !== "string" ||
                        typeof at !== "number" ||
                        !Number.isSafeInteger(at) ||
                        (passed !== 0 && passed !== 1))
                        return [];
                    return [
                        {
                            kind,
                            model,
                            scope,
                            host,
                            raw,
                            effective,
                            passed: passed === 1,
                            at,
                        },
                    ];
                })),
                save: (row) => use((db) => transaction(db, () => {
                    db.prepare("INSERT OR REPLACE INTO model_checks(id,model,kind,scope,host,raw,effective,passed,at) VALUES(?,?,?,?,?,?,?,?,?)").run(id, row.model, row.kind, row.scope, host, row.raw, row.effective, Number(row.passed), row.at);
                    ops.bump(db, id);
                })),
                discard: (rows) => use((db) => transaction(db, () => {
                    const remove = db.prepare("DELETE FROM model_checks WHERE id=? AND model=? AND kind=? AND scope=? AND host=? AND raw=? AND effective=? AND at=?");
                    for (const row of rows)
                        remove.run(id, row.model, row.kind, row.scope, row.host, row.raw, row.effective, row.at);
                })),
            };
        },
        recordingIssue: (id) => issues.get(id),
        usage: (id, days = defaultUsageDays, now = Date.now(), detail = true) => use((db) => {
            const account = slotId(id);
            const issue = issues.get(account);
            if (hasExpired(db, now))
                return transaction(db, () => {
                    prune(db, now);
                    return report(db, account, days, now, detail, issue);
                });
            return readTransaction(db, () => report(db, account, days, now, detail, issue));
        }),
        clearUsage: (id) => use((db) => {
            transaction(db, () => {
                db.prepare("DELETE FROM usage_daily WHERE id=?").run(slotId(id));
                if (db.prepare("DELETE FROM advisor_attempt WHERE id=?").run(id).changes)
                    ops.bump(db, id);
                db.prepare("DELETE FROM restore_history WHERE id=? AND sections LIKE '%usage%'").run(id);
            });
            issues.delete(id);
        }),
        read: (id) => use((db) => read(db, id)),
        aliases: (ids) => {
            if (!ids.length)
                return new Map();
            const valid = ids.map(slotId);
            const placeholders = valid.map(() => "?").join(",");
            return use((db) => new Map(db
                .prepare(`SELECT id,alias FROM prefs WHERE id IN (${placeholders})`)
                .all(...valid)
                .map((row) => [String(row.id), String(row.alias ?? "")])));
        },
        rename: (id, label) => edit(id, (p) => {
            if (label.length > 48 || /[\p{Cc}\p{Cf}\p{Cs}]/u.test(label))
                throw Error("INVALID_ALIAS");
            p.alias = label.trim();
        }),
        favorite: (id, model, enabled) => edit(id, (p) => {
            p.favorites = p.favorites.filter((m) => m !== model);
            if (enabled) {
                if (p.favorites.length >= settingsLimit)
                    throw Error("INVALID_REQUEST");
                p.favorites.unshift(model);
            }
        }),
        recent: (id, model) => edit(id, remember(model)),
        forget: (id) => use((db) => {
            transaction(db, () => {
                const removedPrefs = db
                    .prepare("DELETE FROM prefs WHERE id=?")
                    .run(slotId(id)).changes;
                let removedOther = false;
                for (const table of accountTables)
                    if (db.prepare("DELETE FROM " + table + " WHERE id=?").run(id).changes)
                        removedOther = true;
                // A deleted override must never fall through to a different, billable account.
                db.prepare("UPDATE cli SET account='' WHERE account=?").run(id);
                const removedOptions = db
                    .prepare("DELETE FROM model_options WHERE id=?")
                    .run(id).changes;
                // Only prefs and model_options have automatic revision triggers.
                if (removedOther && !removedPrefs && !removedOptions)
                    ops.bump(db, id);
            });
            issues.delete(id);
        }),
        cli: (name) => use((db) => {
            const id = db
                .prepare("SELECT account FROM cli WHERE name=?")
                .get(name)?.account;
            if (id === "")
                throw Error("ACCOUNT_REMOVED");
            return id;
        }),
        saveAccountMeta: (id, meta) => use((db) => transaction(db, () => {
            // Only refresh an already-cached inventory row without extending snapshot TTL.
            db.prepare("UPDATE account_meta SET connected=?,account=?,business=? WHERE id=?").run(Number(meta.connected), meta.account ?? null, meta.business === undefined ? null : Number(meta.business), slotId(id));
        })),
        clearAccountMeta: () => use((db) => transaction(db, () => {
            db.prepare("DELETE FROM account_meta").run();
        })),
        replaceAccountMeta: (rows, now = Date.now()) => use((db) => transaction(db, () => {
            db.prepare("DELETE FROM account_meta").run();
            const insert = db.prepare("INSERT INTO account_meta(id,connected,account,business,updated_at) VALUES(?,?,?,?,?)");
            for (const row of rows)
                insert.run(slotId(row.id), Number(row.connected), row.account ?? null, row.business === undefined ? null : Number(row.business), now);
        })),
        accountMeta: () => use((db) => db
            .prepare("SELECT id,connected,account,business,updated_at FROM account_meta ORDER BY id")
            .all()
            .map((row) => ({
            id: String(row.id),
            connected: Number(row.connected) === 1,
            ...(typeof row.account === "string" ? { account: row.account } : {}),
            ...(row.business === null
                ? {}
                : { business: Number(row.business) === 1 }),
            updatedAt: Number(row.updated_at),
        }))),
        resetCli: (name) => use((db) => {
            db.prepare("DELETE FROM cli WHERE name=?").run(name);
        }),
        selectCli: (name, id) => use((db) => {
            db.prepare("INSERT OR REPLACE INTO cli(name,account) VALUES(?,?)").run(name, slotId(id));
        }),
    };
}
export function clearAccountMetaSafely(store, stage) {
    try {
        store.clearAccountMeta();
    }
    catch (error) {
        recordDiagnostic(stage, error);
    }
}
// The same callback is used by the CLI and Harness. Never retry inference or
// expose raw SQLite messages, account names or paths in diagnostics.
export function recorder(store, id, warn) {
    return (model, attempt) => {
        try {
            store.record(id, model, attempt);
            return true;
        }
        catch {
            const issue = store.recordingIssue(id);
            warn(issue
                ? `USAGE_WRITE_FAILED ${issue.reason} ${issue.elapsedMs}ms missing=${issue.missing}`
                : "USAGE_WRITE_FAILED storage");
            return false;
        }
    };
}
