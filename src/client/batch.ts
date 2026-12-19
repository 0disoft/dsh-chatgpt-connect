import type { View, ProbeResults } from "../plugin/contract.ts";

export type CheckKind = keyof ProbeResults;
export function planChecks(
  models: View["models"],
  selected: ReadonlySet<string>,
  kind: CheckKind,
  recheck: boolean,
) {
  const ids = models
    .filter((m) => selected.has(m.id) && (recheck || !m.checks?.[kind]))
    .map((m) => m.id);
  return { ids, kind, maximum: ids.length * (kind === "tool" ? 2 : 1) };
}
export type Plan = ReturnType<typeof planChecks>;
export async function runChecks(
  plan: Plan,
  signal: AbortSignal,
  probe: (op: "test" | "test-tool", model: string) => Promise<View>,
  publish: (view: View, count: number) => void,
) {
  let count = 0;
  for (const id of plan.ids) {
    signal.throwIfAborted();
    const view = await probe(plan.kind === "tool" ? "test-tool" : "test", id);
    signal.throwIfAborted();
    if (view.error)
      throw Object.assign(Error(view.error), {
        retrySeconds: view.retrySeconds,
      });
    if (!view.connected || view.pending) throw Error("SESSION_CHANGED");
    if (typeof view.verified !== "boolean") throw Error("INVALID_RESPONSE");
    publish(view, ++count);
  }
}
