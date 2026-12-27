import { settingsLimit, type Backup } from "./backup-format.ts";
import {
  presetLimits,
  restoreSettings,
  restoreSections,
  type RestoreSection,
} from "./contract.ts";
import { fields } from "./operations.ts";

type Destination = Pick<
  Backup,
  "alias" | "favorites" | "presets" | "budget" | "advisor"
> & {
  models: { model: unknown; context?: unknown; effort?: unknown }[];
};
export type RestoreOptions = { only?: string; merge?: boolean };

function selection(usage: boolean, { only, merge }: RestoreOptions) {
  const requested =
    only === undefined
      ? usage
        ? restoreSections
        : restoreSettings
      : only.split(",");
  const selected = new Set<RestoreSection>();
  for (const name of requested) {
    const key = restoreSections.find((k) => k === name);
    if (!key || selected.has(key)) throw Error("INVALID_REQUEST");
    selected.add(key);
  }
  if (selected.has("usage") !== usage || (usage && merge))
    throw Error("INVALID_REQUEST");
  return selected;
}

export function restoreFlags(command: string, args: string[]) {
  const flags = new Set<string>();
  let only: string | undefined;
  for (let i = 0; i < args.length; i++) {
    const key = args[i];
    if (flags.has(key)) throw Error("INVALID_REQUEST");
    flags.add(key);
    if (key === "--include-usage") continue;
    if (command !== "restore") throw Error("INVALID_REQUEST");
    if (key === "--only" && i + 1 < args.length) only = args[++i];
    else if (key !== "--apply" && key !== "--merge")
      throw Error("INVALID_REQUEST");
  }
  const usage = flags.has("--include-usage"),
    options = { only, merge: flags.has("--merge") };
  selection(usage, options);
  return { usage, apply: flags.has("--apply"), options };
}

// Values are compared by persisted fields, regardless of JSON property order.
function compare<T, Incoming extends T>(
  before: T[],
  incoming: Incoming[],
  key: (v: T) => string,
  value: (v: T) => unknown,
  merge: boolean,
) {
  const old = new Map(before.map((v) => [key(v), v]));
  const next = new Map(incoming.map((v) => [key(v), v]));
  let added = 0,
    changed = 0,
    removed = 0,
    keptConflicts = 0;
  for (const [k, item] of next) {
    const prior = old.get(k);
    if (prior === undefined) added++;
    else if (JSON.stringify(value(prior)) !== JSON.stringify(value(item))) {
      if (merge) keptConflicts++;
      else changed++;
    }
  }
  if (!merge) for (const k of old.keys()) if (!next.has(k)) removed++;
  const inserts = merge ? incoming.filter((v) => !old.has(key(v))) : incoming;
  const rows = merge ? [...before, ...inserts] : inserts;
  return {
    rows,
    inserts,
    counts: {
      before: old.size,
      after: rows.length,
      added,
      changed,
      removed,
      keptConflicts,
    },
  };
}
function favoritesReordered(before: string[], after: string[]) {
  const positions = new Map(before.map((id, i) => [id, i]));
  let previous = -1;
  for (const id of after) {
    const position = positions.get(id);
    if (position === undefined) continue;
    if (position < previous) return true;
    previous = position;
  }
  return false;
}

function canonical(value: unknown): unknown {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([k, v]) => [k, canonical(v)]),
  );
}
export function planRestore(
  before: Destination,
  data: Backup,
  usage: boolean,
  options: RestoreOptions,
) {
  const selected = selection(usage, options);
  const merge = !!options.merge;
  const alias = compare(
    before.alias ? [before.alias] : [],
    data.alias ? [data.alias] : [],
    () => "alias",
    (v) => v,
    merge,
  );
  const favorites = compare(
    before.favorites,
    data.favorites,
    (v) => v,
    (v) => v,
    merge,
  );
  const models = compare(
    before.models,
    data.models,
    (v) => String(v.model),
    (v) => [v.context, v.effort],
    merge,
  );
  const presets = compare(
    before.presets,
    data.presets,
    (v) => v.name,
    (v) => [
      v.model,
      v.description?.trim(),
      v.context,
      v.effort,
      v.requirements?.minContext,
      v.requirements?.image,
      v.requirements?.verifiedTool,
      v.requirements?.priority,
      v.requirements?.preferredEffort,
    ],
    merge,
  );
  const entries = (b: Backup["budget"]) =>
    fields.flatMap((key) =>
      b[key] === undefined ? [] : [{ key, value: b[key] }],
    );
  const budget = compare(
    entries(before.budget),
    entries(data.budget),
    (v) => v.key,
    (v) => v.value,
    merge,
  );
  const advisor = compare(
    before.advisor ? [before.advisor] : [],
    data.advisor ? [data.advisor] : [],
    () => "advisor",
    (v) => canonical(v),
    merge,
  );
  if (selected.has("presets") && presets.rows.length > presetLimits.count)
    throw Error("PRESET_LIMIT");
  if (
    (selected.has("favorites") && favorites.rows.length > settingsLimit) ||
    (selected.has("models") && models.rows.length > settingsLimit)
  )
    throw Error("INVALID_BACKUP");
  const comparisons = { alias, favorites, models, presets, budget, advisor };
  const changes = Object.fromEntries(
    restoreSettings
      .filter((k) => selected.has(k))
      .map((k) => [k, comparisons[k].counts]),
  );
  const reordered =
    selected.has("favorites") &&
    !merge &&
    favoritesReordered(before.favorites, favorites.rows);
  if (reordered) Object.assign(changes.favorites, { reordered: true });
  const writes = (k: (typeof restoreSettings)[number]) => {
    const c = comparisons[k].counts;
    return (
      selected.has(k) &&
      !!(c.added || c.changed || c.removed || (k === "favorites" && reordered))
    );
  };
  return {
    changes,
    writes,
    selected: [...selected],
    mode: merge ? "merge" : "replace",
    alias: writes("alias") ? (alias.rows[0] ?? "") : before.alias,
    favorites: writes("favorites") ? favorites.rows : before.favorites,
    models: models.inserts,
    presets: presets.inserts,
    budget: Object.fromEntries(budget.rows.map((v) => [v.key, v.value])),
    advisor: writes("advisor") ? advisor.rows[0] : before.advisor,
  };
}
