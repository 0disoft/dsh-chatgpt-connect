import { presetLimits } from "./contract.ts";
import type { DatabaseSync, StatementSync } from "node:sqlite";
import type { LlmResolvedModelInfo } from "@deepseek-ai/dsh-llm";
import type { ModelOptions } from "./preferences.ts";

// Only fixed statements used for request accounting. Bind values on every call.
const accounting = new WeakMap<DatabaseSync, Map<string, StatementSync>>();
export function accountingStatement(db: DatabaseSync, sql: string) {
  let statements = accounting.get(db);
  if (!statements) {
    statements = new Map();
    accounting.set(db, statements);
  }
  let statement = statements.get(sql);
  if (!statement) {
    statement = db.prepare(sql);
    statements.set(sql, statement);
  }
  return statement;
}

export type Requirements = {
  minContext?: number;
  image?: boolean;
  verifiedTool?: boolean;
  priority?: "speed" | "success";
  preferredEffort?: string;
};
export function validRequirements(value: unknown): value is Requirements {
  return (
    !!value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.entries(value).every(([k, v]) => {
      switch (k) {
        case "minContext":
          return typeof v === "number" && Number.isSafeInteger(v) && v > 0;
        case "image":
        case "verifiedTool":
          return typeof v === "boolean";
        case "priority":
          return v === "speed" || v === "success";
        case "preferredEffort":
          return typeof v === "string" && /^[a-z0-9_-]{1,40}$/.test(v);
        default:
          return false;
      }
    })
  );
}
export type Preset = ModelOptions & {
  requirements?: Requirements;
  name: string;
  model: string;
  description?: string;
};
export const fields = [
  "dayTokens",
  "dayRequests",
  "weekTokens",
  "weekRequests",
] as const;
export type Budget = Partial<Record<(typeof fields)[number], number>>;
type Entry = {
  id: string;
  context?: number;
  efforts: string[];
  defaultEffort?: string;
  image: boolean;
};
export type Changes = {
  added: string[];
  removed: string[];
  changed: { before: Entry; after: Entry }[];
};

export const operationalSchema = `
CREATE TABLE IF NOT EXISTS model_presets(id TEXT,name TEXT,model TEXT,cap INTEGER,effort TEXT,PRIMARY KEY(id,name)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS preset_notes(id TEXT,name TEXT,description TEXT NOT NULL,PRIMARY KEY(id,name),FOREIGN KEY(id,name) REFERENCES model_presets(id,name) ON DELETE CASCADE) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS local_limits(id TEXT PRIMARY KEY, limits TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS catalog_history(id TEXT PRIMARY KEY, current TEXT NOT NULL, previous TEXT);
CREATE TABLE IF NOT EXISTS speed_daily(id TEXT,day TEXT,model TEXT,n INTEGER,output INTEGER,ms INTEGER,PRIMARY KEY(id,day,model)) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS clear_speed AFTER DELETE ON usage_daily BEGIN
 DELETE FROM speed_daily WHERE id=OLD.id AND day=OLD.day AND model=OLD.model;
END;
`;
export function bump(db: DatabaseSync, id: string) {
  db.prepare(
    "INSERT INTO settings_revision(id,revision) VALUES(?,1) ON CONFLICT(id) DO UPDATE SET revision=revision+1",
  ).run(id);
}
export function budget(db: DatabaseSync, id: string): Budget {
  return JSON.parse(
    String(
      db.prepare("SELECT limits FROM local_limits WHERE id=?").get(id)
        ?.limits ?? "{}",
    ),
  );
}
export function validBudget(value: unknown): value is Budget {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.entries(value).every(
      ([k, v]) =>
        fields.some((f) => f === k) &&
        typeof v === "number" &&
        Number.isSafeInteger(v) &&
        v > 0,
    )
  );
}
export function setBudget(db: DatabaseSync, id: string, value: Budget) {
  if (!validBudget(value)) throw Error("INVALID_REQUEST");
  db.prepare("INSERT OR REPLACE INTO local_limits(id,limits) VALUES(?,?)").run(
    id,
    JSON.stringify(value),
  );
  bump(db, id);
}
export function presets(db: DatabaseSync, id: string): Preset[] {
  return db
    .prepare(
      "SELECT name,model,cap AS context,effort,description,requirements FROM model_presets LEFT JOIN preset_notes USING(id,name) LEFT JOIN preset_requirements USING(id,name) WHERE id=? ORDER BY name",
    )
    .all(id)
    .map((r) => ({
      name: String(r.name),
      ...(r.requirements === null
        ? {}
        : { requirements: JSON.parse(String(r.requirements)) }),
      ...(r.description === null ? {} : { description: String(r.description) }),
      model: String(r.model),
      context: r.context === null ? undefined : Number(r.context),
      effort: r.effort === null ? undefined : String(r.effort),
    }));
}
export function preset(
  db: DatabaseSync,
  id: string,
  name: string,
  model: string,
  options?: Omit<Preset, "name" | "model">,
  edit?: { source: string; copy: boolean },
) {
  if (
    !name.trim() ||
    name.length > presetLimits.nameLength ||
    /[\p{Cc}\p{Cf}\p{Cs}]/u.test(name) ||
    !model ||
    /\p{Cs}/u.test(model)
  )
    throw Error("INVALID_REQUEST");
  if (options) {
    const { description, requirements } = options;
    if (requirements !== undefined && !validRequirements(requirements))
      throw Error("INVALID_REQUEST");
    if (
      description !== undefined &&
      (typeof description !== "string" ||
        description.length > presetLimits.descriptionLength ||
        /[\p{Cc}\p{Cf}\p{Cs}]/u.test(description))
    )
      throw Error("INVALID_REQUEST");
    if (edit) {
      const all = presets(db, id);
      if (!all.some((p) => p.name === edit.source))
        throw Error("SESSION_CHANGED");
      if (edit.copy || name.trim() !== edit.source) {
        if (all.some((p) => p.name === name.trim()))
          throw Error("PRESET_EXISTS");
        if (!edit.copy)
          db.prepare("DELETE FROM model_presets WHERE id=? AND name=?").run(
            id,
            edit.source,
          );
      }
    }
    if (
      presets(db, id).length >= presetLimits.count &&
      !db
        .prepare("SELECT 1 FROM model_presets WHERE id=? AND name=?")
        .get(id, name.trim())
    )
      throw Error("INVALID_REQUEST");
    db.prepare(
      "INSERT OR REPLACE INTO model_presets(id,name,model,cap,effort) VALUES(?,?,?,?,?)",
    ).run(
      id,
      name.trim(),
      model,
      options.context ?? null,
      options.effort ?? null,
    );
    if (requirements && Object.keys(requirements).length)
      db.prepare(
        "INSERT OR REPLACE INTO preset_requirements(id,name,requirements) VALUES(?,?,?)",
      ).run(id, name.trim(), JSON.stringify(requirements));
    if (description?.trim())
      db.prepare(
        "INSERT OR REPLACE INTO preset_notes(id,name,description) VALUES(?,?,?)",
      ).run(id, name.trim(), description.trim());
  } else {
    const deleted = db
      .prepare("DELETE FROM model_presets WHERE id=? AND name=? AND model=?")
      .run(id, name.trim(), model);
    if (!deleted.changes) {
      if (
        db.prepare("SELECT 1 FROM model_presets WHERE id=? AND name=?")
          .get(id, name.trim())
      )
        throw Error("SESSION_CHANGED");
      return;
    }
  }
  bump(db, id);
}
// Compare server capabilities only. Ignore display order, preferences and favorites.
export function observeCatalog(
  db: DatabaseSync,
  id: string,
  models: LlmResolvedModelInfo[],
) {
  const entries: Entry[] = models.map((m) => ({
    id: m.id,
    context: m.context?.contextWindow,
    efforts: m.reasoning?.efforts.map((e) => e.id).sort() ?? [],
    defaultEffort: m.reasoning?.defaultEffort,
    image: !!m.inputModalities?.includes("image"),
  }));
  const current = JSON.stringify(
    entries.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)),
  );
  const result = db
    .prepare(
      `INSERT INTO catalog_history(id,current) VALUES(?,?) ON CONFLICT(id)
 DO UPDATE SET previous=current,current=excluded.current WHERE current<>excluded.current`,
    )
    .run(id, current);
  if (result.changes) bump(db, id);
}
export function changes(db: DatabaseSync, id: string): Changes | undefined {
  const row = db
    .prepare("SELECT previous,current FROM catalog_history WHERE id=?")
    .get(id);
  if (!row?.previous) return;
  const index = (json: unknown) =>
    new Map((JSON.parse(String(json)) as Entry[]).map((e) => [e.id, e]));
  const prev = index(row.previous),
    next = index(row.current);
  return {
    added: [...next.keys()].filter((k) => !prev.has(k)),
    removed: [...prev.keys()].filter((k) => !next.has(k)),
    changed: [...next.values()].flatMap((after) => {
      const before = prev.get(after.id);
      return before && JSON.stringify(before) !== JSON.stringify(after)
        ? [{ before, after }]
        : [];
    }),
  };
}
