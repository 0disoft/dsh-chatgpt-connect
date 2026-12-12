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

// Keep only completed outcomes and capability signatures in this catalog's lifetime.
export class ModelChecks {
  private entries = new Map<
    string,
    { raw: string; effective: string; results: ProbeResults }
  >();
  begin(raw: Model, effective: Model, kind: keyof ProbeResults) {
    const id = raw.id;
    const entry = this.entries.get(id) ?? {
      raw: signature(raw),
      effective: signature(effective),
      results: {},
    };
    this.entries.set(id, entry);
    return (passed: boolean) => {
      if (this.entries.get(id) !== entry) throw Error("SESSION_CHANGED");
      entry.results[kind] = { passed, at: Date.now() };
      return passed;
    };
  }
  get(id: string) {
    const entry = this.entries.get(id);
    return entry ? { ...entry.results } : undefined;
  }
  reconcile(raw: ReadonlyMap<string, Model>, effective: Model[]) {
    if (!this.entries.size) return;
    const projected = new Map(effective.map((m) => [m.id, m]));
    for (const [id, entry] of this.entries) {
      const model = raw.get(id),
        current = projected.get(id);
      if (
        !model ||
        !current ||
        signature(model) !== entry.raw ||
        signature(current) !== entry.effective
      )
        this.entries.delete(id);
    }
  }
  clear() {
    this.entries.clear();
  }
}
