import { historyStart, utcDay } from "./usage-period.ts";
import { bucketMinimum } from "./latency.ts";
import { presetLimits, restoreSections } from "./contract.ts";
import { parsePolicy, type Policy } from "./advisor-budget.ts";
import { inputRanges, modes, sizes } from "./workload.ts";
import {
  validRequirements,
  validBudget,
  type Budget,
  type Preset,
} from "./operations.ts";

function usageTable(
  dimensions: string[],
  measures: string,
  numericDimensions: string[] = [],
) {
  const numericKeys = [...numericDimensions, ...measures.split(",")];
  const columns = ["day", "model", ...dimensions, ...numericKeys];
  return {
    columns,
    numericKeys,
    groupKeys: [...dimensions, ...numericDimensions],
    sql: columns.join(","),
  };
}

export const tables = {
  usage_daily: usageTable(
    [],
    "requests,completed,failed,cancelled,limited,reported,input,cached,output,reasoning,elapsed",
  ),
  stream_daily: usageTable(
    ["stage", "outcome"],
    "n,first_n,first_ms,text_n,text_ms,generation_ms",
  ),
  speed_daily: usageTable([], "n,output,ms"),
  latency_daily: usageTable(["kind"], "n", ["bucket"]),
  workload_daily: usageTable(
    ["mode", "size"],
    "n,completed,failed,limited,cancelled,text_n,text_ms,speed_n,output,ms",
  ),
};
export const names = Object.keys(tables) as (keyof typeof tables)[];
export const format = "dsh-chatgpt-connect/settings";
export function requireValid(ok: unknown): asserts ok {
  if (!ok) throw Error("INVALID_BACKUP");
}
export { backupLimit } from "./contract.ts";

export const settingsLimit = 10000;
export const backupVersion = 1;
const optionalTables = ["latency_daily", "workload_daily"] as const;
type OptionalTable = (typeof optionalTables)[number];
type UsageRows = Record<string, string | number>[];
export type Backup = {
  format: typeof format;
  version: typeof backupVersion;
  alias: string;
  favorites: string[];
  models: { model: string; context?: number; effort?: string }[];
  presets: Preset[];
  budget: Budget;
  advisor?: Policy;
  usage?: Record<Exclude<keyof typeof tables, OptionalTable>, UsageRows> &
    Partial<Record<OptionalTable, UsageRows>>;
};

function object(
  value: unknown,
  keys: readonly string[],
): asserts value is Record<string, unknown> {
  requireValid(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.keys(value).every((k) => keys.includes(k)),
  );
}
function text(
  value: unknown,
  max = 512,
  empty = false,
): asserts value is string {
  requireValid(
    typeof value === "string" &&
      (empty || value.trim()) &&
      value.length <= max &&
      !/[\p{Cc}\p{Cf}]/u.test(value),
  );
}
function rows(
  value: unknown,
  limit = settingsLimit,
): asserts value is unknown[] {
  requireValid(Array.isArray(value) && value.length <= limit);
}
export function validate(
  data: unknown,
  usage: boolean,
): asserts data is Backup {
  object(data, ["format", "version", ...restoreSections]);
  requireValid(data.format === format && data.version === backupVersion);
  text(data.alias, 48, true);
  rows(data.favorites);
  for (const model of data.favorites) text(model);
  requireValid(new Set(data.favorites).size === data.favorites.length);
  requireValid(validBudget(data.budget));
  rows(data.models);
  rows(data.presets, presetLimits.count);
  for (const [kind, list] of [
    ["models", data.models],
    ["presets", data.presets],
  ] as const) {
    const seen = new Set<string>();
    const keys =
      kind === "models"
        ? ["model", "context", "effort"]
        : ["name", "model", "context", "effort", "description", "requirements"];
    for (const row of list) {
      object(row, keys);
      text(row.model);
      if (row.requirements !== undefined)
        requireValid(validRequirements(row.requirements));
      if (row.description !== undefined)
        text(row.description, presetLimits.descriptionLength);
      const key = kind === "models" ? row.model : row.name;
      text(key, kind === "models" ? 512 : presetLimits.nameLength);
      // SQLite encodes lone surrogates as U+FFFD, collapsing distinct names.
      if (kind === "presets") requireValid(!/\p{Cs}/u.test(key));
      requireValid(!seen.has(key) && key.trim() === key);
      seen.add(key);
      if (row.context !== undefined)
        requireValid(
          typeof row.context === "number" &&
            Number.isSafeInteger(row.context) &&
            row.context > 0,
        );
      if (row.effort !== undefined)
        requireValid(
          typeof row.effort === "string" &&
            /^[a-z0-9_-]{1,40}$/.test(row.effort),
        );
    }
  }
  if (data.advisor !== undefined) {
    try {
      parsePolicy(JSON.stringify(data.advisor));
    } catch {
      throw Error("INVALID_BACKUP");
    }
  }
  if (usage) requireValid(data.usage);
  if (data.usage !== undefined) validateUsage(data.usage, usage);
}
function* validatedUsageRows(history: unknown) {
  object(history, names);
  const validDays = new Set<string>();
  for (const table of names) {
    const list = history[table];
    if (list === undefined && optionalTables.some((name) => name === table))
      continue;
    rows(list, 50000);
    const seen = new Set<string>();
    const { columns, numericKeys, groupKeys } = tables[table];
    for (const row of list) {
      object(row, columns);
      text(row.day, 10);
      text(row.model);
      if (!validDays.has(row.day)) {
        requireValid(
          /^\d{4}-\d\d-\d\d$/.test(row.day) &&
            Number.isFinite(Date.parse(row.day)) &&
            new Date(row.day).toISOString().slice(0, 10) === row.day &&
            row.day <= utcDay(),
        );
        validDays.add(row.day);
      }
      const base = JSON.stringify([row.day, row.model]);
      const key = JSON.stringify([base, ...groupKeys.map((k) => row[k])]);
      requireValid(!seen.has(key));
      seen.add(key);
      if (table === "stream_daily")
        requireValid(
          ["headers", "first", "idle", "total"].some((v) => v === row.stage) &&
            ["completed", "failed", "limited", "cancelled"].some(
              (v) => v === row.outcome,
            ),
        );
      for (const k of numericKeys) {
        const n = row[k];
        requireValid(
          typeof n === "number" && Number.isSafeInteger(n) && n >= 0,
        );
      }
      yield { table, row, base, day: row.day };
    }
  }
}

function validateUsage(history: unknown, usage: boolean) {
  const parents = new Map<string, Record<string, unknown>>();
  const inputs = new Map<string, { min: number; max: number }>();
  const speeds = new Map<string, { n: number; output: number; ms: number }>();
  const distributions = new Map<
    string,
    {
      text: number;
      completion: number;
      minMs: number;
      maxMs: number;
      balance: Map<number, number>;
    }
  >();
  const cutoff = historyStart();
  const totals = new Map<string, number>();
  function add(key: string, amount: number) {
    const total = (totals.get(key) ?? 0) + amount;
    requireValid(Number.isSafeInteger(total));
    totals.set(key, total);
  }
  const stageCounts = new Map<string, number>();
  for (const { table, row, base, day } of validatedUsageRows(history)) {
    // The report reads SQLite SUMs as JS numbers. Bound the retained
    // window before replacing history, including totals across models.
    if (usage && day >= cutoff) {
      if (table === "usage_daily") {
        add("requests", Number(row.requests));
        add("elapsed", Number(row.elapsed));
        add(
          "tokens",
          Number(row.input) + Number(row.cached) + Number(row.output),
        );
      } else if (table === "stream_daily") {
        for (const field of ["first_ms", "text_ms", "generation_ms"])
          add(field, Number(row[field]));
      } else if (table === "speed_daily") {
        add("output:" + row.model, Number(row.output));
        add("ms:" + row.model, Number(row.ms));
      }
    }
    if (table === "usage_daily") {
      requireValid(
        Number(row.requests) > 0 &&
          Number(row.completed) +
            Number(row.failed) +
            Number(row.limited) +
            Number(row.cancelled) ===
            row.requests &&
          Number(row.reported) <= Number(row.requests) &&
          (row.reported !== 0 ||
            (row.input === 0 && row.cached === 0 && row.output === 0)) &&
          Number(row.reasoning) <= Number(row.output),
      );
      parents.set(base, row);
      continue;
    }
    const parent = parents.get(base);
    const samples = Number(row.n);
    requireValid(parent && samples > 0);
    if (table === "workload_daily") {
      const size = sizes.find((s) => s === row.size);
      requireValid(size && modes.some((m) => m === row.mode));
      let count = 0;
      for (const field of [
        "completed",
        "failed",
        "cancelled",
        "limited",
        "output",
      ]) {
        const key = "work:" + base + field;
        add(key, Number(row[field]));
        requireValid(totals.get(key)! <= Number(parent[field]));
        if (field !== "output") count += Number(row[field]);
      }
      add("work:" + base + "elapsed", Number(row.text_ms) + Number(row.ms));
      requireValid(
        totals.get("work:" + base + "elapsed")! <= Number(parent.elapsed),
      );
      requireValid(
        count === samples &&
          Number(row.text_n) <= Number(row.completed) &&
          Number(row.speed_n) <= Number(row.text_n) &&
          (row.text_n !== 0 || row.text_ms === 0) &&
          (row.speed_n === 0
            ? row.output === 0 && row.ms === 0
            : Number(row.ms) >= Number(row.speed_n)),
      );
      // Older requests can have speed samples without a workload classification.
      if (Number(row.speed_n) > 0) {
        const remaining = speeds.get(base);
        requireValid(remaining && row.size !== "unknown");
        remaining.n -= Number(row.speed_n);
        remaining.output -= Number(row.output);
        remaining.ms -= Number(row.ms);
        requireValid(
          remaining.n >= 0 &&
            remaining.output >= 0 &&
            (remaining.n === 0
              ? remaining.output === 0 && remaining.ms === 0
              : remaining.ms >= remaining.n),
        );
      }
      const field = row.size === "unknown" ? "unknown" : "reported";
      add("work:" + base + field, samples);
      requireValid(
        totals.get("work:" + base + field)! <=
          (field === "unknown"
            ? Number(parent.requests) - Number(parent.reported)
            : Number(parent.reported)),
      );
      if (size !== "unknown") {
        const range = inputs.get(base) ?? { min: 0, max: 0 };
        range.min += inputRanges[size].min * samples;
        range.max += inputRanges[size].max * samples;
        const input = Number(parent.input) + Number(parent.cached);
        requireValid(range.min <= input);
        // Older reports can contribute input without a workload row.
        if (totals.get("work:" + base + "reported") === parent.reported)
          requireValid(input <= range.max);
        inputs.set(base, range);
      }
    } else if (table === "latency_daily") {
      const bucket = Number(row.bucket);
      const minimum = bucketMinimum(bucket);
      requireValid(
        (row.kind === "text" || row.kind === "completion") &&
          minimum !== undefined,
      );
      const counts = distributions.get(base) ?? {
        text: 0,
        completion: 0,
        minMs: 0,
        maxMs: 0,
        balance: new Map<number, number>(),
      };
      counts.balance.set(
        bucket,
        (counts.balance.get(bucket) ?? 0) +
          (row.kind === "completion" ? samples : -samples),
      );
      counts[row.kind] += samples;
      requireValid(counts[row.kind] <= Number(parent.completed));
      if (row.kind === "completion") {
        counts.minMs += minimum * samples;
        counts.maxMs += bucket * samples;
        requireValid(counts.minMs <= Number(parent.elapsed));
        // Failures and older requests without bins also contribute elapsed time.
        if (counts.completion === parent.requests)
          requireValid(counts.maxMs >= Number(parent.elapsed));
      }
      distributions.set(base, counts);
    } else if (table === "speed_daily") {
      requireValid(
        samples <= Number(parent.completed) &&
          samples <= Number(parent.reported) &&
          Number(row.output) <= Number(parent.output) &&
          Number(row.ms) >= samples &&
          Number(row.ms) <= Number(parent.elapsed),
      );
      speeds.set(base, {
        n: samples,
        output: Number(row.output),
        ms: Number(row.ms),
      });
    } else {
      // Stages partition attempts of the same outcome. Older versions
      // can contribute requests without timing samples.
      const outcome = String(row.outcome);
      const group = JSON.stringify([base, outcome]);
      const total = (stageCounts.get(group) ?? 0) + samples;
      // First-event time overlaps time to first text, so bound it separately.
      const first = "first:" + base;
      const duration = "duration:" + base;
      add(first, Number(row.first_ms));
      add(duration, Number(row.text_ms) + Number(row.generation_ms));
      requireValid(
        total <= Number(parent[outcome]) &&
          totals.get(first)! <= Number(parent.elapsed) &&
          totals.get(duration)! <= Number(parent.elapsed) &&
          (row.first_n !== 0 || row.first_ms === 0) &&
          (row.text_n !== 0 ||
            (row.text_ms === 0 && row.generation_ms === 0)) &&
          Number(row.first_n) <= samples &&
          Number(row.text_n) <= samples,
      );
      stageCounts.set(group, total);
    }
  }
  // Each first text needs a distinct completion in the same or a later bin.
  for (const { balance } of distributions.values()) {
    let available = 0;
    for (const [, delta] of [...balance].sort(([a], [b]) => b - a)) {
      available += delta;
      requireValid(available >= 0);
    }
  }
}
