import { isUtf8 } from "node:buffer";
import { historyStart, utcDay } from "./usage-period.ts";
import { planRestore, type RestoreOptions } from "./restore.ts";
import {
  type Backup,
  format,
  backupVersion,
  tables,
  names,
  backupLimit,
  requireValid,
  validate,
} from "./backup-format.ts";
export { backupLimit };
import {
  closeSync,
  constants,
  fstatSync,
  fsyncSync,
  lstatSync,
  openSync,
  readSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import type { DatabaseSync } from "node:sqlite";
import { bump, budget, presets, preset, setBudget } from "./operations.ts";
import type { Preferences } from "./preferences.ts";

export function writeBackupFile(file: string, text: string) {
  // An exclusive open failure must never trigger cleanup of an existing file.
  const fd = openSync(file, "wx", 0o600);
  let created;
  try {
    try {
      created = fstatSync(fd, { bigint: true });
      writeFileSync(fd, text);
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
  } catch (error) {
    const current = lstatSync(file, { bigint: true, throwIfNoEntry: false });
    if (created && current?.dev === created.dev && current.ino === created.ino)
      unlinkSync(file);
    throw error;
  }
}

export function readBackupFile(file: string): unknown {
  const expected = lstatSync(file, { bigint: true });
  requireValid(expected.isFile() && expected.size <= backupLimit);
  const fd = openSync(
    file,
    constants.O_RDONLY |
      (constants.O_NOFOLLOW ?? 0) |
      (constants.O_NONBLOCK ?? 0),
  );
  try {
    // Bind the path check to the opened file, including on platforms without O_NOFOLLOW.
    const opened = fstatSync(fd, { bigint: true });
    requireValid(
      opened.isFile() &&
        opened.dev === expected.dev &&
        opened.ino === expected.ino &&
        opened.size === expected.size &&
        opened.mtimeNs === expected.mtimeNs,
    );
    const size = Number(opened.size);
    const data = Buffer.alloc(size);
    let offset = 0;
    while (offset < size) {
      const n = readSync(fd, data, offset, size - offset, offset);
      requireValid(n > 0);
      offset += n;
    }
    const final = fstatSync(fd, { bigint: true });
    requireValid(
      final.size === opened.size && final.mtimeNs === opened.mtimeNs,
    );
    requireValid(isUtf8(data));
    return JSON.parse(data.toString("utf8"));
  } finally {
    closeSync(fd);
  }
}

function readSnapshot(
  db: DatabaseSync,
  id: string,
  p: Preferences,
  withUsage: boolean,
) {
  const data = {
    format,
    version: backupVersion,
    alias: p.alias,
    favorites: p.favorites,
    models: db
      .prepare(
        "SELECT model,cap,effort FROM model_options WHERE id=? ORDER BY model",
      )
      .all(id)
      .map((r) => ({
        model: r.model,
        context: r.cap ?? undefined,
        effort: r.effort ?? undefined,
      })),
    presets: presets(db, id),
    budget: budget(db, id),
    usage: withUsage
      ? Object.fromEntries(
          names.map((t) => [
            t,
            db
              .prepare(
                "SELECT " +
                  tables[t] +
                  " FROM " +
                  t +
                  " WHERE id=? AND day BETWEEN ? AND ? ORDER BY day,model",
              )
              .all(id, historyStart(), utcDay()),
          ]),
        )
      : undefined,
  };
  return data;
}
export function snapshot(
  db: DatabaseSync,
  id: string,
  p: Preferences,
  withUsage: boolean,
): ReturnType<typeof readSnapshot> {
  return checkedSnapshot(db, id, p, withUsage);
}
export function checkedSnapshot(
  db: DatabaseSync,
  id: string,
  p: Preferences,
  withUsage: boolean,
) {
  const data = readSnapshot(db, id, p, withUsage);
  validate(data, withUsage);
  return data;
}
export function restore(
  db: DatabaseSync,
  id: string,
  input: unknown,
  apply: boolean,
  withUsage: boolean,
  current: Preferences | Backup,
  options: RestoreOptions = {},
) {
  validate(input, withUsage);
  return restoreValidated(
    db,
    id,
    input,
    apply,
    withUsage,
    "recent" in current ? readSnapshot(db, id, current, false) : current,
    options,
    historyStart(),
  );
}

// Only reuse input and destination data checked within the current transaction.
export function restoreValidated(
  db: DatabaseSync,
  id: string,
  data: Backup,
  apply: boolean,
  withUsage: boolean,
  before: Parameters<typeof planRestore>[0],
  options: RestoreOptions,
  cutoff = historyStart(),
) {
  const plan = planRestore(before, data, withUsage, options);
  const history = withUsage ? data.usage!.usage_daily : undefined;
  const usage = history
    ? {
        before: Number(
          db
            .prepare(
              "SELECT COALESCE(SUM(requests),0) AS n FROM usage_daily WHERE id=?",
            )
            .get(id)?.n,
        ),
        after: history.reduce(
          (n, r) => n + (String(r.day) >= cutoff ? Number(r.requests) : 0),
          0,
        ),
        expired: history.reduce(
          (n, r) => n + (String(r.day) < cutoff ? Number(r.requests) : 0),
          0,
        ),
      }
    : undefined;
  const summary = {
    mode: plan.mode,
    selected: plan.selected,
    changes: plan.changes,
    usage,
    applied: apply,
    favorites: data.favorites.length,
    models: data.models.length,
    presets: data.presets.length,
    replaceUsage: withUsage,
  };
  if (!apply) return summary;
  if (plan.writes("alias") || plan.writes("favorites"))
    db.prepare(
      "INSERT INTO prefs(id,alias,favorites) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET alias=excluded.alias,favorites=excluded.favorites",
    ).run(id, plan.alias, JSON.stringify(plan.favorites));
  if (plan.writes("models")) {
    if (!options.merge)
      db.prepare("DELETE FROM model_options WHERE id=?").run(id);
    const insert = db.prepare(
      "INSERT INTO model_options(id,model,cap,effort) VALUES(?,?,?,?)",
    );
    for (const m of plan.models)
      insert.run(id, m.model, m.context ?? null, m.effort ?? null);
  }
  if (plan.writes("presets")) {
    if (!options.merge)
      db.prepare("DELETE FROM model_presets WHERE id=?").run(id);
    for (const p of plan.presets) preset(db, id, p.name, p.model, p);
    if (!plan.presets.length) bump(db, id);
  }
  if (plan.writes("budget")) setBudget(db, id, plan.budget);
  if (withUsage) {
    db.prepare("DELETE FROM usage_daily WHERE id=?").run(id);
    for (const t of names) {
      const keys = tables[t].split(",");
      const stmt = db.prepare(
        "INSERT INTO " +
          t +
          "(id," +
          tables[t] +
          ") VALUES(?" +
          ",?".repeat(keys.length) +
          ")",
      );
      for (const r of data.usage![t] ?? [])
        if (String(r.day) >= cutoff) stmt.run(id, ...keys.map((k) => r[k]));
    }
    bump(db, id);
  }
  return summary;
}
