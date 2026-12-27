import { assess, type ReviewContext } from "./advisor-history.ts";
import * as reviews from "./advisor-budget.ts";
import { transfer, history, restore } from "./transfer.ts";
import { settingsLimit, validate } from "./backup-format.ts";
import { defaultUsageDays, utcDay } from "./usage-period.ts";
import type { RestoreOptions } from "./restore.ts";
import { snapshot } from "./backup.ts";
import { recordDiagnostic } from "./errors.ts";
import * as ops from "./operations.ts";
import {
  hasExpired,
  prune,
  record,
  report,
  type Attempt,
  type RecordingIssue,
} from "./meter.ts";
import type { DatabaseSync } from "node:sqlite";
import {
  accountTables,
  lockFailure,
  readTransaction,
  transaction,
  database,
} from "./database.ts";
import { slotId } from "./vault.ts";

export type ModelOptions = { context?: number; effort?: string };
export type Preferences = {
  alias: string;
  favorites: string[];
  recent: string[];
};
export type AccountMeta = {
  id: string;
  connected: boolean;
  account?: string;
  business?: boolean;
  updatedAt: number;
};
export type Store = ReturnType<typeof preferences>;
export function preferences(dir?: string, persistent = false) {
  const issues = new Map<string, RecordingIssue>();
  const { use, close } = database(dir, persistent);
  function read(db: DatabaseSync, id: string): Preferences {
    const row = ops
      .accountingStatement(
        db,
        "SELECT alias,favorites,recent FROM prefs WHERE id=?",
      )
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
  function change(
    db: DatabaseSync,
    id: string,
    mutate: (p: Preferences) => void,
  ) {
    const data = read(db, id);
    const before = JSON.stringify(data);
    mutate(data);
    if (before === JSON.stringify(data)) {
      return data;
    }
    ops
      .accountingStatement(
        db,
        "INSERT INTO prefs(id,alias,favorites,recent) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET alias=excluded.alias,favorites=excluded.favorites,recent=excluded.recent",
      )
      .run(
        id,
        data.alias,
        JSON.stringify(data.favorites),
        JSON.stringify(data.recent),
      );

    return data;
  }
  function edit(id: string, mutate: (p: Preferences) => void) {
    return use((db) => transaction(db, () => change(db, id, mutate)));
  }
  const remember = (model: string) => (p: Preferences) => {
    p.recent = [model, ...p.recent.filter((m) => m !== model)].slice(0, 5);
  };
  return {
    close,
    reviewPolicy: (id: string) => use((db) => reviews.policy(db, slotId(id))),
    advisorReport: (id: string, now = Date.now()) =>
      use((db) => reviews.advisorReport(db, slotId(id), now)),
    advisorPolicy: (id: string, model: string, raw: string) =>
      use((db) =>
        transaction(db, () => reviews.setPolicy(db, slotId(id), model, raw)),
      ),
    assessReview: (
      id: string,
      model: string,
      ticket: reviews.Ticket,
      decision: unknown,
      source: "agent" | "user",
    ) =>
      use((db) =>
        transaction(db, () =>
          assess(db, slotId(id), model, ticket, decision, source),
        ),
      ),
    reserveReview: (
      id: string,
      choice: { model: string; scope: string; provider?: string },
      used: number,
      now = Date.now(),
      context?: ReviewContext & { planLength?: number; wordLimit?: number },
      slotModelKey?: string,
    ) =>
      use((db) =>
        transaction(db, () =>
          reviews.reserve(
            db,
            slotId(id),
            choice,
            used,
            now,
            context,
            slotModelKey,
          ),
        ),
      ),
    finishReview: (
      id: string,
      ticket: reviews.Ticket,
      result: reviews.Result,
    ) =>
      use((db) =>
        transaction(db, () => reviews.settle(db, slotId(id), ticket, result)),
      ),
    advisor: (id: string) =>
      use((db) => {
        const row = db
          .prepare("SELECT provider,model,scope FROM advisor WHERE id=?")
          .get(slotId(id));
        if (typeof row?.model !== "string" || typeof row.scope !== "string")
          return;
        const p =
          typeof row.provider === "string" && row.provider
            ? row.provider
            : "chatgpt-connect";
        if (p === "chatgpt-connect") {
          if (read(db, id).favorites.includes(row.model))
            return { model: row.model, scope: row.scope };
          return;
        }
        return { provider: p, model: row.model, scope: row.scope };
      }),
    setAdvisor: (
      id: string,
      choice?: { model: string; scope: string; provider?: string },
      expected?: { model: string; provider: string },
    ) =>
      use((db) =>
        transaction(db, () => {
          slotId(id);
          if (choice) {
            const p = choice.provider || "chatgpt-connect";
            if (p === "chatgpt-connect") {
              if (!read(db, id).favorites.includes(choice.model))
                throw Error("UNKNOWN_MODEL");
            } else if (
              p.length > 64 ||
              /[\p{Cc}\p{Cf}]/u.test(p) ||
              !choice.model.trim() ||
              /[\p{Cc}\p{Cf}]/u.test(choice.model)
            ) {
              throw Error("INVALID_REQUEST");
            }
            db.prepare(
              "INSERT OR REPLACE INTO advisor(id,provider,model,scope) VALUES(?,?,?,?)",
            ).run(id, p, choice.model, choice.scope);
          } else {
            if (expected) {
              const current = db
                .prepare("SELECT provider,model FROM advisor WHERE id=?")
                .get(id);
              if (!current) return;
              if (current.provider !== expected.provider || current.model !== expected.model)
                throw Error("SESSION_CHANGED");
            }
            if (!db.prepare("DELETE FROM advisor WHERE id=?").run(id).changes)
              return;
          }
          ops.bump(db, id);
        }),
      ),
    history: (id: string) =>
      use((db) => transaction(db, () => history(db, slotId(id)))),
    transfer: (
      id: string,
      request: Parameters<typeof transfer>[3],
      models: Parameters<typeof transfer>[4],
    ) => {
      const target = slotId(id);
      let validatedFile: Parameters<typeof transfer>[5];
      if (
        request.op === "import" &&
        typeof request.only === "string" &&
        request.only.length > 0
      ) {
        const file: unknown = request.file;
        validate(file, request.only.split(",").includes("usage"));
        validatedFile = file;
      }
      return use((db) =>
        transaction(db, () =>
          transfer(db, target, read, request, models, validatedFile),
        ),
      );
    },
    backup: (id: string, usage = false) =>
      use((db) =>
        transaction(db, () => snapshot(db, slotId(id), read(db, id), usage)),
      ),
    restore: (
      id: string,
      data: unknown,
      apply = false,
      usage = false,
      options: RestoreOptions = {},
    ) =>
      use((db) =>
        transaction(db, () =>
          restore(db, slotId(id), read, data, apply, usage, options),
        ),
      ),
    budget: (id: string, value: ops.Budget) =>
      use((db) => transaction(db, () => ops.setBudget(db, slotId(id), value))),
    presets: (id: string) => use((db) => ops.presets(db, slotId(id))),
    preset: (
      id: string,
      name: string,
      model: string,
      value?: Parameters<typeof ops.preset>[4],
      edit?: Parameters<typeof ops.preset>[5],
    ) =>
      use((db) =>
        transaction(db, () =>
          ops.preset(db, slotId(id), name, model, value, edit),
        ),
      ),
    observeCatalog: (
      id: string,
      models: Parameters<typeof ops.observeCatalog>[2],
    ) =>
      use((db) =>
        transaction(db, () => ops.observeCatalog(db, slotId(id), models)),
      ),
    changes: (id: string) => use((db) => ops.changes(db, slotId(id))),
    revision: (id: string) =>
      use((db) =>
        Number(
          db
            .prepare("SELECT revision FROM settings_revision WHERE id=?")
            .get(slotId(id))?.revision ?? 0,
        ),
      ),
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
        else {
          const result = db
            .prepare(
              `INSERT OR REPLACE INTO model_options(id,model,cap,effort)
               SELECT ?,?,?,? WHERE EXISTS (
                 SELECT 1 FROM model_options WHERE id=? AND model=?
               ) OR (SELECT COUNT(*) FROM model_options WHERE id=?) < ?`,
            )
            .run(
              slotId(id),
              model,
              value.context ?? null,
              value.effort ?? null,
              id,
              model,
              id,
              settingsLimit,
            );
          if (!result.changes) throw Error("INVALID_REQUEST");
        }
      }),
    record(
      id: string,
      model: string,
      attempt: Attempt,
      now = attempt.at ?? Date.now(),
    ) {
      slotId(id);
      const started = performance.now();
      for (let pass = 0; ; pass++) {
        try {
          return use(
            (db) =>
              transaction(db, () => {
                if (
                  attempt.requestId &&
                  !ops
                    .accountingStatement(
                      db,
                      "INSERT INTO usage_receipts(id,request,day,model) VALUES(?,?,?,?) ON CONFLICT(id,request) DO NOTHING",
                    )
                    .run(id, attempt.requestId, utcDay(now), model).changes
                )
                  return;
                record(db, id, model, attempt, now);
                if (attempt.outcome === "completed")
                  change(db, id, remember(model));
              }),
            pass === 1,
          );
        } catch (error) {
          const locked = lockFailure(error);
          if (locked && pass === 0) continue;
          issues.set(id, {
            missing: (issues.get(id)?.missing ?? 0) + 1,
            reason: locked ? "locked" : "storage",
            elapsedMs: Math.round(performance.now() - started),
          });
          throw error;
        }
      }
    },
    probeStore(
      id: string,
      host: string,
    ): import("./model-checks.ts").ProbeStore {
      slotId(id);
      return {
        host,
        load: () =>
          use((db) =>
            db
              .prepare(
                "SELECT model,kind,scope,host,raw,effective,passed,at FROM model_checks WHERE id=?",
              )
              .all(id)
              .flatMap((row) => {
                const { kind, model, scope, host, raw, effective, passed, at } =
                  row;
                if (
                  (kind !== "text" && kind !== "tool") ||
                  typeof model !== "string" ||
                  typeof host !== "string" ||
                  typeof scope !== "string" ||
                  typeof raw !== "string" ||
                  typeof effective !== "string" ||
                  typeof at !== "number" ||
                  !Number.isSafeInteger(at) ||
                  (passed !== 0 && passed !== 1)
                )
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
              }),
          ),
        save: (row) =>
          use((db) =>
            transaction(db, () => {
              db.prepare(
                "INSERT OR REPLACE INTO model_checks(id,model,kind,scope,host,raw,effective,passed,at) VALUES(?,?,?,?,?,?,?,?,?)",
              ).run(
                id,
                row.model,
                row.kind,
                row.scope,
                host,
                row.raw,
                row.effective,
                Number(row.passed),
                row.at,
              );
              ops.bump(db, id);
            }),
          ),
        discard: (rows) =>
          use((db) =>
            transaction(db, () => {
              const remove = db.prepare(
                "DELETE FROM model_checks WHERE id=? AND model=? AND kind=? AND scope=? AND host=? AND raw=? AND effective=? AND at=?",
              );
              for (const row of rows)
                remove.run(
                  id,
                  row.model,
                  row.kind,
                  row.scope,
                  row.host,
                  row.raw,
                  row.effective,
                  row.at,
                );
            }),
          ),
      };
    },
    recordingIssue: (id: string) => issues.get(id),
    usage: (
      id: string,
      days: number = defaultUsageDays,
      now = Date.now(),
      detail = true,
    ) =>
      use((db) => {
        const account = slotId(id);
        const issue = issues.get(account);
        if (hasExpired(db, now))
          return transaction(db, () => {
            prune(db, now);
            return report(db, account, days, now, detail, issue);
          });
        return readTransaction(db, () =>
          report(db, account, days, now, detail, issue),
        );
      }),
    clearUsage: (id: string) =>
      use((db) => {
        transaction(db, () => {
          db.prepare("DELETE FROM usage_daily WHERE id=?").run(slotId(id));
          if (
            db.prepare("DELETE FROM advisor_attempt WHERE id=?").run(id).changes
          )
            ops.bump(db, id);
          db.prepare(
            "DELETE FROM restore_history WHERE id=? AND sections LIKE '%usage%'",
          ).run(id);
        });
        issues.delete(id);
      }),
    read: (id: string) => use((db) => read(db, id)),
    aliases: (ids: readonly string[]) => {
      if (!ids.length) return new Map<string, string>();
      const valid = ids.map(slotId);
      const placeholders = valid.map(() => "?").join(",");
      return use(
        (db) =>
          new Map<string, string>(
            db
              .prepare(`SELECT id,alias FROM prefs WHERE id IN (${placeholders})`)
              .all(...valid)
              .map((row) => [String(row.id), String(row.alias ?? "")]),
          ),
      );
    },
    rename: (id: string, label: string) =>
      edit(id, (p) => {
        if (label.length > 48 || /[\p{Cc}\p{Cf}\p{Cs}]/u.test(label))
          throw Error("INVALID_ALIAS");
        p.alias = label.trim();
      }),
    favorite: (id: string, model: string, enabled: boolean) =>
      edit(id, (p) => {
        p.favorites = p.favorites.filter((m) => m !== model);
        if (enabled) {
          if (p.favorites.length >= settingsLimit) throw Error("INVALID_REQUEST");
          p.favorites.unshift(model);
        }
      }),
    recent: (id: string, model: string) => edit(id, remember(model)),
    forget: (id: string) =>
      use((db) => {
        transaction(db, () => {
          const removedPrefs = db
            .prepare("DELETE FROM prefs WHERE id=?")
            .run(slotId(id)).changes;
          let removedOther = false;
          for (const table of accountTables)
            if (
              db.prepare("DELETE FROM " + table + " WHERE id=?").run(id).changes
            )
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
    cli: (name: string) =>
      use((db) => {
        const id = db
          .prepare("SELECT account FROM cli WHERE name=?")
          .get(name)?.account;
        if (id === "") throw Error("ACCOUNT_REMOVED");
        return id as string | undefined;
      }),
    saveAccountMeta: (
      id: string,
      meta: { connected: boolean; account?: string; business?: boolean },
    ) =>
      use((db) =>
        transaction(db, () => {
          // Only refresh an already-cached inventory row without extending snapshot TTL.
          db.prepare(
            "UPDATE account_meta SET connected=?,account=?,business=? WHERE id=?",
          ).run(
            Number(meta.connected),
            meta.account ?? null,
            meta.business === undefined ? null : Number(meta.business),
            slotId(id),
          );
        }),
      ),
    clearAccountMeta: () =>
      use((db) =>
        transaction(db, () => {
          db.prepare("DELETE FROM account_meta").run();
        }),
      ),
    replaceAccountMeta: (
      rows: {
        id: string;
        connected: boolean;
        account?: string;
        business?: boolean;
      }[],
      now = Date.now(),
    ) =>
      use((db) =>
        transaction(db, () => {
          db.prepare("DELETE FROM account_meta").run();
          const insert = db.prepare(
            "INSERT INTO account_meta(id,connected,account,business,updated_at) VALUES(?,?,?,?,?)",
          );
          for (const row of rows)
            insert.run(
              slotId(row.id),
              Number(row.connected),
              row.account ?? null,
              row.business === undefined ? null : Number(row.business),
              now,
            );
        }),
      ),
    accountMeta: (): AccountMeta[] =>
      use((db) =>
        db
          .prepare(
            "SELECT id,connected,account,business,updated_at FROM account_meta ORDER BY id",
          )
          .all()
          .map((row) => ({
            id: String(row.id),
            connected: Number(row.connected) === 1,
            ...(typeof row.account === "string" ? { account: row.account } : {}),
            ...(row.business === null
              ? {}
              : { business: Number(row.business) === 1 }),
            updatedAt: Number(row.updated_at),
          })),
      ),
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

export function clearAccountMetaSafely(store: Store, stage: string) {
  try {
    store.clearAccountMeta();
  } catch (error) {
    recordDiagnostic(stage, error);
  }
}

// The same callback is used by the CLI and Harness. Never retry inference or
// expose raw SQLite messages, account names or paths in diagnostics.
export function recorder(
  store: Store,
  id: string,
  warn: (message: string) => void,
) {
  return (model: string, attempt: Attempt) => {
    try {
      store.record(id, model, attempt);
      return true;
    } catch {
      const issue = store.recordingIssue(id);
      warn(
        issue
          ? `USAGE_WRITE_FAILED ${issue.reason} ${issue.elapsedMs}ms missing=${issue.missing}`
          : "USAGE_WRITE_FAILED storage",
      );
      return false;
    }
  };
}
