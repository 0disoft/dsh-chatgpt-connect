import { fits, type View } from "../plugin/contract.ts";
import type { Preset } from "../plugin/operations.ts";
import type { Mode, Size, Workload } from "../plugin/workload.ts";

export const goals = [
  "speed",
  "coding",
  "image",
  "success",
  "context",
] as const;
export type Goal = (typeof goals)[number];
type Model = View["models"][number];
export type Filter = { mode?: Exclude<Mode, "probe" | "advisor">; size?: Size };
export { fits };
function empty() {
  return {
    n: 0,
    completed: 0,
    failed: 0,
    limited: 0,
    textN: 0,
    textMs: 0,
    speedN: 0,
    output: 0,
    ms: 0,
    lastSuccess: "",
    groups: new Set<string>(),
  };
}
export function evidence(rows: Workload[], filter: Filter = {}) {
  const values = new Map<string, ReturnType<typeof empty>>();
  for (const r of rows) {
    if (
      r.mode === "probe" ||
      r.mode === "advisor" ||
      (filter.mode && r.mode !== filter.mode) ||
      (filter.size && r.size !== filter.size) ||
      r.n === r.cancelled
    )
      continue;
    const a = values.get(r.model) ?? empty();
    a.n += r.n - r.cancelled;
    for (const k of [
      "completed",
      "failed",
      "limited",
      "textN",
      "textMs",
      "speedN",
      "output",
      "ms",
    ] as const)
      a[k] += r[k];
    if (r.lastSuccess && r.lastSuccess > a.lastSuccess)
      a.lastSuccess = r.lastSuccess;
    a.groups.add(r.mode + "/" + r.size);
    values.set(r.model, a);
  }
  return values;
}
export function recommend(
  models: Model[],
  values: ReturnType<typeof evidence>,
  goal: Goal,
  preset?: Preset,
) {
  const result = models.flatMap((m) => {
    if ((preset && !fits(m, preset)) || (goal === "image" && !m.image))
      return [];
    const a = values.get(m.id) ?? empty();
    const first = a.textN ? a.textMs / a.textN : null;
    const speed = a.ms ? (1000 * a.output) / a.ms : null;
    const measured =
      first !== null && speed !== null && speed > 0 && a.speedN >= 3;
    if (
      !preset &&
      ((goal === "speed" && !measured) || (goal === "success" && !a.n))
    )
      return [];
    // Smooth the completion fraction so a single lucky run does not outrank a long record.
    const reliability = a.n ? (a.completed + 1) / (a.n + 2) : 0;
    const context = preset ? (preset.context ?? m.limit) : m.context;
    const tool = m.checks?.tool?.passed;
    const text = m.checks?.text?.passed;
    const preferred = preset?.requirements?.preferredEffort;
    const effortMatch =
      !!preferred &&
      (preset?.effort
        ? preset.effort === preferred
        : m.efforts.includes(preferred));
    const priorities = {
      speed: [
        Number(measured),
        measured ? -(first + 100000 / speed) : 0,
        reliability,
      ],
      coding: [
        tool === true ? 2 : tool === false ? 0 : 1,
        reliability,
        context ?? 0,
      ],
      image: [
        text === true ? 2 : text === false ? 0 : 1,
        reliability,
        context ?? 0,
      ],
      success: [
        reliability,
        a.n ? -a.limited / a.n : 0,
        Date.parse(a.lastSuccess) || 0,
      ],
      context: [context ?? 0, reliability],
    };
    return [
      {
        m,
        a,
        context,
        first,
        speed,
        effortMatch,
        rank: [Number(effortMatch), ...priorities[goal], a.n],
      },
    ];
  });
  result.sort((x, y) => {
    for (let i = 0; i < x.rank.length; i++)
      if (x.rank[i] !== y.rank[i]) return y.rank[i] - x.rank[i];
    return x.m.id.localeCompare(y.m.id);
  });
  const groups = new Set(result.flatMap((x) => [...x.a.groups]));
  return result.map((r) => ({
    ...r,
    limitedEvidence:
      (goal === "speed" ? r.a.speedN : r.a.n) < 20 ||
      groups.size > 1 ||
      [...groups].some((g) => g.endsWith("/unknown")),
  }));
}

export const minimumAssessments = 10;

export function reviewEvidence(pair: {
  mainProvider?: string;
  applied: number;
  partial: number;
  declined: number;
}) {
  const adopted = pair.applied + pair.partial;
  const rated = adopted + pair.declined;
  return {
    adopted,
    rated,
    comparable: !!pair.mainProvider && rated >= minimumAssessments,
  };
}
