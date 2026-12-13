import type { LlmResolvedModelInfo } from "@deepseek-ai/dsh-llm";
import type { ProbeResults } from "./contract.ts";

type Model = LlmResolvedModelInfo;
function signature(model: Model) {
  return JSON.stringify([
    model.context?.contextWindow,
    model.inputModalities?.slice().sort(),
    model.reasoning?.defaultEffort,
    model.reasoning?.efforts.map((e) => e.id).sort(),
  ]);
}

type Entry = { raw: string; effective: string; results: ProbeResults };
type Row = Omit<Entry, "results"> & {
  scope: string;
  host: string;
  model: string;
  kind: keyof ProbeResults;
  passed: boolean;
  at: number;
};
export type ProbeStore = {
  host: string;
  load(): Row[];
  save(row: Row): void;
  discard(rows: Row[]): void;
};
type Observation = {
  at: number;
  outcome: import("./meter.ts").Attempt["outcome"];
};

export class ModelChecks {
  store?: ProbeStore;
  private scope?: string;
  private generation = crypto.randomUUID();
  get context() {
    return this.generation;
  }
  private entries = new Map<string, Entry>();
  private observations = new Map<string, Observation & { effective: string }>();
  observe(scope: string, model: Model, outcome: Observation["outcome"]) {
    if (scope === this.scope)
      this.observations.set(model.id, {
        at: Date.now(),
        outcome,
        effective: signature(model),
      });
  }
  observed(id: string) {
    const row = this.observations.get(id);
    return row && { at: row.at, outcome: row.outcome };
  }
  begin(raw: Model, effective: Model, kind: keyof ProbeResults) {
    const id = raw.id;
    const entry: Entry = this.entries.get(id) ?? {
      raw: signature(raw),
      effective: signature(effective),
      results: {},
    };
    this.entries.set(id, entry);
    return (passed: boolean) => {
      if (this.entries.get(id) !== entry) throw Error("SESSION_CHANGED");
      const at = Date.now();
      entry.results[kind] = { passed, at };
      if (this.scope && this.store) {
        try {
          this.store.save({
            scope: this.scope,
            host: this.store.host,
            model: id,
            raw: entry.raw,
            effective: entry.effective,
            kind,
            passed,
            at,
          });
        } catch {
          // Keep the completed result in memory. Never repeat a paid check.
        }
      }
      return passed;
    };
  }
  get(id: string) {
    const entry = this.entries.get(id);
    return entry ? { ...entry.results } : undefined;
  }
  reconcile(
    raw: ReadonlyMap<string, Model>,
    effective: Model[],
    scope?: string,
  ) {
    if (scope !== this.scope) this.clear();
    this.scope = scope;
    if (!this.entries.size && !this.observations.size && !this.store) return;
    const projected = new Map(effective.map((m) => [m.id, m]));
    const matches = (id: string, entry: Pick<Entry, "raw" | "effective">) => {
      const model = raw.get(id),
        current = projected.get(id);
      return (
        model &&
        current &&
        signature(model) === entry.raw &&
        signature(current) === entry.effective
      );
    };
    for (const [id, entry] of this.entries)
      if (!matches(id, entry)) this.entries.delete(id);
    for (const [id, entry] of this.observations) {
      const model = projected.get(id);
      if (!model || signature(model) !== entry.effective)
        this.observations.delete(id);
    }
    if (!scope || !this.store) return;
    try {
      const stale: Row[] = [];
      for (const row of this.store.load()) {
        if (
          row.scope !== scope ||
          row.host !== this.store.host ||
          !matches(row.model, row)
        ) {
          stale.push(row);
          continue;
        }
        const entry: Entry = this.entries.get(row.model) ?? {
          raw: row.raw,
          effective: row.effective,
          results: {},
        };
        const existing = entry.results[row.kind];
        if (!existing || row.at > existing.at)
          entry.results[row.kind] = { passed: row.passed, at: row.at };
        this.entries.set(row.model, entry);
      }
      if (stale.length) this.store.discard(stale);
    } catch {
      // A locked history store must not hide available models.
    }
  }
  clear() {
    this.entries.clear();
    this.observations.clear();
    this.scope = undefined;
    this.generation = crypto.randomUUID();
  }
}
