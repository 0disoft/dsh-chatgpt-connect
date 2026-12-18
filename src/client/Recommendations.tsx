import { useMemo, useState } from "react";
import type { ConnectionState } from "./useConnection.ts";
import type { UsageReport } from "../plugin/meter.ts";
import {
  goals,
  evidence,
  recommend,
  type Goal,
  type Filter,
} from "./recommend.ts";
type T = ConnectionState["t"];
const modes = ["text", "tools", "call", "image", "mixed"] as const;
const sizes = ["small", "medium", "large", "unknown"] as const;
function labels(t: T) {
  return {
    text: t("pick.text"),
    tools: t("pick.tools"),
    call: t("pick.call"),
    image: t("pick.images"),
    mixed: t("pick.mixed"),
    probe: t("pick.probes"),
    advisor: t("advisor.title"),
    small: "< 4,096",
    medium: "4,096 – 32,767",
    large: "≥ 32,768",
    unknown: t("setup.unknown"),
  };
}
export function WorkloadBreakdown({ t, data }: { t: T; data: UsageReport }) {
  const names = labels(t);
  const groups = new Map<string, { n: number; textN: number; ms: number }>();
  let other = data.totals.requests;
  for (const row of data.workloads) {
    const label = names[row.mode] + " · " + names[row.size];
    const g = groups.get(label) ?? { n: 0, textN: 0, ms: 0 };
    g.n += row.n;
    g.textN += row.textN;
    g.ms += row.textMs;
    other -= row.n;
    groups.set(label, g);
  }
  return (
    <details className="cg-tune cg-breakdown">
      <summary>{t("pick.breakdown")}</summary>
      <small>
        {t("pick.input")} · {t("pick.toolsInfo")}
      </small>
      {Array.from(groups, ([key, g]) => (
        <div key={key} className="cg-row">
          <span>{key}</span>
          <span>
            {g.n.toLocaleString(t.locale)} {t("statistics.requests")} ·{" "}
            {t("statistics.firstText")}{" "}
            {g.textN
              ? Math.round(g.ms / g.textN).toLocaleString(t.locale) + " ms"
              : "—"}{" "}
            (n={g.textN}){g.textN < 20 ? t("statistics.smallSample") : ""}
          </span>
        </div>
      ))}
      {other > 0 && <small>{t("pick.legacy", other)}</small>}
    </details>
  );
}
export function Recommendations({
  t,
  state,
  usage,
}: {
  t: T;
  state: NonNullable<ConnectionState["state"]>;
  usage: ConnectionState["usage"];
}) {
  const [open, setOpen] = useState(false),
    [goal, setGoal] = useState<Goal>("success"),
    [filter, setFilter] = useState<Filter>({});
  const names = labels(t);
  const goalNames = {
    speed: t("pick.speed"),
    coding: t("pick.coding"),
    image: t("pick.image"),
    success: t("pick.success"),
    context: t("pick.context"),
  };
  const candidates = useMemo(
    () =>
      open
        ? recommend(
            state.models,
            evidence(usage?.workloads ?? [], filter),
            goal,
          ).slice(0, 3)
        : [],
    [state.models, usage, filter, goal, open],
  );
  const percent = (n: number, total: number) =>
    (n / total).toLocaleString(t.locale, {
      style: "percent",
      maximumFractionDigits: 1,
    });
  return (
    <details
      className="cg-tune cg-pick"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>{t("pick.title")}</summary>
      {open && (
        <>
          <p className="cg-muted">{t("pick.info")}</p>
          {usage && (
            <small>
              {usage.from} – {usage.through} UTC
            </small>
          )}
          <div className="cg-actions">
            <label>
              {t("pick.goal")}
              <select
                value={goal}
                onChange={(e) =>
                  setGoal(goals.find((g) => g === e.target.value) ?? "success")
                }
              >
                {goals.map((g) => (
                  <option key={g} value={g}>
                    {goalNames[g]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("pick.mode")}
              <select
                value={filter.mode ?? ""}
                onChange={(e) =>
                  setFilter({
                    ...filter,
                    mode: modes.find((m) => m === e.target.value),
                  })
                }
              >
                <option value="">{t("models.all")}</option>
                {modes.map((m) => (
                  <option key={m} value={m}>
                    {names[m]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("pick.input")}
              <select
                value={filter.size ?? ""}
                onChange={(e) =>
                  setFilter({
                    ...filter,
                    size: sizes.find((s) => s === e.target.value),
                  })
                }
              >
                <option value="">{t("models.all")}</option>
                {sizes.map((s) => (
                  <option key={s} value={s}>
                    {names[s]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {goal === "speed" && <small>{t("pick.speedInfo")}</small>}
          {!candidates.length && <p>{t("pick.none")}</p>}
          {candidates.map(({ m, a, first, speed, limitedEvidence }) => (
            <div className="cg-candidate" key={m.id}>
              <div className="cg-row">
                <b>{m.name}</b>
                <small>{m.id}</small>
              </div>
              <small>
                {t("batch.context")}{" "}
                {m.context?.toLocaleString(t.locale) ?? "—"} ·{" "}
                {t("batch.image")}{" "}
                {m.image ? t("batch.declared") : t("diagnostics.unavailable")}
              </small>
              <small>
                {(["text", "tool"] as const)
                  .map(
                    (k) =>
                      (k === "text" ? t("batch.text") : t("batch.tool")) +
                      " · " +
                      (!m.checks?.[k]
                        ? t("catalog.untested")
                        : m.checks[k].passed
                          ? t("catalog.passed")
                          : t("catalog.mismatch")),
                  )
                  .join(" / ")}
              </small>
              {a.n > 0 ? (
                <>
                  <small>
                    {t("statistics.completed")} {percent(a.completed, a.n)} ·{" "}
                    {t("setup.failed")} {percent(a.failed, a.n)} ·{" "}
                    {t("statistics.limited")} {percent(a.limited, a.n)} · n=
                    {a.n}
                  </small>
                  <small>
                    {t("statistics.firstText")}{" "}
                    {first === null
                      ? "—"
                      : Math.round(first).toLocaleString(t.locale) + " ms"}{" "}
                    (n={a.textN}) ·{" "}
                    {speed === null
                      ? "—"
                      : speed.toLocaleString(t.locale, {
                          maximumFractionDigits: 1,
                        }) + " tok/s"}{" "}
                    (n={a.speedN})
                  </small>
                  {a.lastSuccess && (
                    <small>
                      {t("pick.last")} {a.lastSuccess} UTC
                    </small>
                  )}
                </>
              ) : (
                <small>{t("pick.noData")}</small>
              )}
              <small className="cg-muted">
                {limitedEvidence || usage?.recordingIssue
                  ? t("pick.caution")
                  : t("pick.comparable")}
              </small>
            </div>
          ))}
        </>
      )}
    </details>
  );
}
