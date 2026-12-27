import { dayMs, historyStart, weekDays } from "./usage-period.ts";
import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import type { IncomingMessage } from "node:http";
import {
  backupLimit,
  validate,
  requireValid,
  type Backup,
} from "./backup-format.ts";
import type { RestoreOptions } from "./restore.ts";
import { restoreValidated, checkedSnapshot, readSnapshot } from "./backup.ts";
import type { Preferences } from "./preferences.ts";
import {
  accountBoundSection,
  compatibleOptions,
  fits,
  type View,
} from "./contract.ts";

type Work =
  | { op: "undo" }
  | ({ only: string; merge: boolean } & (
      { op: "copy"; source: string } | { op: "import"; file: unknown }
    ));
export type Request =
  | { op: "list" }
  | { op: "export"; usage: boolean }
  | (Work & { confirm?: string });
export async function readTransfer(
  req: IncomingMessage,
  id: string,
): Promise<Request> {
  const limit = backupLimit + 1024;
  if (req.headers["x-connect-account"] !== id) throw Error("SESSION_CHANGED");
  requireValid(
    req.headers["content-type"] === "application/json" &&
      Number(req.headers["content-length"] ?? 0) <= limit,
  );
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > limit) {
      req.resume();
      throw Error("INVALID_BACKUP");
    }
    chunks.push(chunk);
  }
  let v;
  try {
    v = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks)),
    );
  } catch {
    throw Error("INVALID_BACKUP");
  }
  requireValid(v && typeof v === "object");
  const keys = (names: string[]) =>
    requireValid(Object.keys(v).every((k) => k === "op" || names.includes(k)));
  if (v.op === "list") keys([]);
  else if (v.op === "export") {
    keys(["usage"]);
    requireValid(typeof v.usage === "boolean");
  } else {
    requireValid(
      v.confirm === undefined ||
        (typeof v.confirm === "string" && /^[a-f0-9]{64}$/.test(v.confirm)),
    );
    if (v.op === "undo") keys(["confirm"]);
    else {
      requireValid(
        typeof v.only === "string" &&
          v.only.length <= 64 &&
          typeof v.merge === "boolean",
      );
      requireValid(
        (v.op === "copy" && typeof v.source === "string") ||
          (v.op === "import" &&
            v.file &&
            Buffer.byteLength(JSON.stringify(v.file)) <= backupLimit),
      );
      keys(["only", "merge", "confirm", v.op === "copy" ? "source" : "file"]);
    }
  }
  return v;
}
function hash(value: unknown) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}
function fingerprint(data: Backup, only: string) {
  return hash(
    only
      .split(",")
      .map((k) => Object.entries(data).find(([name]) => name === k)),
  );
}
export function history(db: DatabaseSync, id: string) {
  db.prepare("DELETE FROM restore_history WHERE at<=?").run(
    Date.now() - weekDays * dayMs,
  );
  return db
    .prepare(
      "SELECT seq,at,sections,mode FROM restore_history WHERE id=? ORDER BY seq DESC",
    )
    .all(id)
    .map((r) => ({
      seq: Number(r.seq),
      at: Number(r.at),
      sections: String(r.sections),
      mode: String(r.mode),
    }));
}
type Read = (db: DatabaseSync, id: string) => Preferences;
function capture(
  db: DatabaseSync,
  id: string,
  read: Read,
  usage: boolean,
): Backup {
  const data = checkedSnapshot(db, id, read(db, id), usage);
  requireValid(Buffer.byteLength(JSON.stringify(data)) <= backupLimit);
  return data;
}
function rememberRestore(
  db: DatabaseSync,
  id: string,
  before: Backup,
  after: Backup,
  only: string,
  mode: string,
) {
  only = only
    .split(",")
    .filter((k) => fingerprint(before, k) !== fingerprint(after, k))
    .join(",");
  if (!only) return;
  const digest = fingerprint(after, only);
  const keys = only.split(",");
  const prior: Backup = {
    format: before.format,
    version: before.version,
    alias: "",
    favorites: [],
    models: [],
    presets: [],
    budget: {},
    ...Object.fromEntries(
      Object.entries(before).filter(([key]) => keys.includes(key)),
    ),
  };
  history(db, id);
  db.prepare(
    "INSERT INTO restore_history(id,at,sections,mode,prior,digest) VALUES(?,?,?,?,?,?)",
  ).run(id, Date.now(), only, mode, JSON.stringify(prior), digest);
  db.prepare(
    "DELETE FROM restore_history WHERE id=? AND seq NOT IN (SELECT seq FROM restore_history WHERE id=? ORDER BY seq DESC LIMIT 5)",
  ).run(id, id);
}
export function restore(
  db: DatabaseSync,
  id: string,
  read: Read,
  input: unknown,
  apply: boolean,
  usage: boolean,
  options: RestoreOptions,
) {
  const before = apply ? capture(db, id, read, usage) : undefined;
  validate(input, usage);
  const action: RestoreAction = before
    ? { apply: true, before }
    : { apply: false };
  return executeRestore(db, id, read, { data: input, usage, options, action });
}

type RestoreAction =
  | { apply: false; before?: Backup }
  | { apply: true; before: Backup; undoSeq?: number };

function executeRestore(
  db: DatabaseSync,
  id: string,
  read: Read,
  {
    data,
    usage,
    options,
    action,
    cutoff,
  }: {
    data: Backup;
    usage: boolean;
    options: RestoreOptions;
    action: RestoreAction;
    cutoff?: string;
  },
) {
  const summary = restoreValidated(
    db,
    id,
    data,
    action.apply,
    usage,
    action.before ?? readSnapshot(db, id, read(db, id), false),
    options,
    cutoff,
  );
  if (!action.apply) return summary;
  if (action.undoSeq !== undefined)
    db.prepare("DELETE FROM restore_history WHERE id=? AND seq=?").run(
      id,
      action.undoSeq,
    );
  else
    rememberRestore(
      db,
      id,
      action.before,
      capture(db, id, read, usage),
      summary.selected.join(","),
      summary.mode,
    );
  return summary;
}

function warnings(data: Backup, only: string, models: View["models"]) {
  const available = new Map(models.map((m) => [m.id, m]));
  const missing = new Set<string>(),
    invalid = new Set<string>();
  for (const section of only.split(",")) {
    if (section === "favorites")
      for (const id of data.favorites) if (!available.has(id)) missing.add(id);
    if (section === "models" || section === "presets")
      for (const row of data[section]) {
        const m = available.get(row.model);
        if (!m) missing.add(row.model);
        else if (
          "name" in row ? !fits(m, row) : !compatibleOptions(m, row).valid
        )
          invalid.add(
            "name" in row ? row.name + " (" + row.model + ")" : row.model,
          );
      }
  }
  return { missing: [...missing], invalid: [...invalid] };
}
// Called under one BEGIN IMMEDIATE, including the second read on confirmation.
export function transfer(
  db: DatabaseSync,
  id: string,
  read: Read,
  request: Work & { confirm?: string },
  models: View["models"],
  validatedFile?: Backup,
) {
  const last = request.op === "undo" ? history(db, id)[0] : undefined;
  const only = request.op === "undo" ? last?.sections : request.only;
  if (!only) throw Error("RESTORE_CHANGED");
  const sections = only.split(","),
    usage = sections.includes("usage");
  // Undo consumes a saved snapshot without exporting or saving the current one.
  const before = request.op === "undo"
    ? checkedSnapshot(db, id, read(db, id), usage)
    : capture(db, id, read, usage);
  let data: Backup;
  if (request.op === "undo") {
    const row = db
      .prepare("SELECT prior,digest FROM restore_history WHERE id=? AND seq=?")
      .get(id, last!.seq);
    if (row?.digest !== fingerprint(before, only))
      throw Error("RESTORE_CHANGED");
    const prior: unknown = JSON.parse(String(row.prior));
    validate(prior, usage);
    data = prior;
  } else if (request.op === "copy") {
    requireValid(request.source !== id && !sections.some(accountBoundSection));
    data = capture(db, request.source, read, false);
  } else if (validatedFile) {
    data = validatedFile;
  } else {
    validate(request.file, usage);
    data = request.file;
  }
  const merge = request.op !== "undo" && request.merge;
  const issues = warnings(data, only, models);
  const revision = db
    .prepare("SELECT revision FROM settings_revision WHERE id=?")
    .get(id)?.revision;
  const cutoff = usage ? historyStart() : undefined;
  const token = hash([
    cutoff,
    id,
    revision,
    before,
    request.op,
    request.op === "copy" ? request.source : last?.seq,
    only,
    merge,
    data,
    issues,
  ]);
  const applied = request.confirm !== undefined;
  if (applied && token !== request.confirm) throw Error("RESTORE_CHANGED");
  const summary = executeRestore(db, id, read, {
    data,
    usage,
    options: { only, merge },
    cutoff,
    action: applied
      ? { apply: true, before, undoSeq: last?.seq }
      : { apply: false, before },
  });
  return { ...summary, ...issues, token, undo: !!last };
}
export type Preview = ReturnType<typeof transfer>;
