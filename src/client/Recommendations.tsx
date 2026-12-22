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
    <section className="cg-tune cg-breakdown">
      <h3>{t("pick.breakdown")}</h3>
      <small className="cg-muted">
        {t("pick.input")} · {t("pick.toolsInfo")}
      </small>
      {groups.size > 0 && (
        <div className="cg-table">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("pick.mode")}</th>
                <th scope="col" className="cg-num">{t("usage.requests")}</th>
                <th scope="col" className="cg-num">{t("statistics.firstText")}</th>
                <th scope="col" className="cg-num">n</th>
              </tr>
            </thead>
            <tbody>
              {Array.from(groups, ([key, g]) => (
                <tr key={key}>
                  <th scope="row">{key}</th>
                  <td className="cg-num">
                    {g.n.toLocaleString(t.locale)} {t("statistics.requests")}
                  </td>
                  <td className="cg-num">
                    {g.textN
                      ? Math.round(g.ms / g.textN).toLocaleString(t.locale) +
                        " ms"
                      : "—"}
                  </td>
                  <td className="cg-num">
                    {g.textN}
                    {g.textN < 20 && (
                      <small>{t("statistics.smallSample").replace(/^\s*·\s*/, "")}</small>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {other > 0 && <small className="cg-muted">{t("pick.legacy", other)}</small>}
    </section>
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
  const [goal, setGoal] = useState<Goal>("success"),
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
      recommend(
        state.models,
        evidence(usage?.workloads ?? [], filter),
        goal,
      ).slice(0, 3),
    [state.models, usage, filter, goal],
  );
  const percent = (n: number, total: number) =>
    (n / total).toLocaleString(t.locale, {
      style: "percent",
      maximumFractionDigits: 1,
    });
  return (
    <section className="cg-tune cg-pick">
      <h3>{t("pick.title")}</h3>
      <p className="cg-secondary">{t("pick.info")}</p>
      {usage && (
        <small className="cg-muted">
          {usage.from} – {usage.through} UTC
        </small>
      )}
      <div className="cg-pick-controls">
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
      {goal === "speed" && (
        <small className="cg-muted">{t("pick.speedInfo")}</small>
      )}
      {!candidates.length && <p className="cg-muted">{t("pick.none")}</p>}
      {candidates.map(({ m, a, first, speed, limitedEvidence }) => (
        <div className="cg-candidate" key={m.id}>
          <div className="cg-row cg-row-start">
            <b>{m.name}</b>
            <small className="cg-muted">{m.id}</small>
          </div>
          <div className="cg-stat-row">
            <span>
              {t("batch.context")}{" "}
              <b>{m.context?.toLocaleString(t.locale) ?? "—"}</b>
            </span>
            <span>
              {t("batch.image")}{" "}
              <b>
                {m.image ? t("batch.declared") : t("diagnostics.unavailable")}
              </b>
            </span>
            <span>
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
            </span>
          </div>
          {a.n > 0 ? (
            <div className="cg-stat-row">
              <span>
                {t("statistics.completed")} <b>{percent(a.completed, a.n)}</b>
              </span>
              <span>
                {t("setup.failed")} <b>{percent(a.failed, a.n)}</b>
              </span>
              <span>
                {t("statistics.limited")} <b>{percent(a.limited, a.n)}</b>
              </span>
              <span>
                {t("statistics.firstText")}{" "}
                <b>
                  {first === null
                    ? "—"
                    : Math.round(first).toLocaleString(t.locale) + " ms"}
                </b>{" "}
                (n={a.textN})
              </span>
              <span>
                <b>
                  {speed === null
                    ? "—"
                    : speed.toLocaleString(t.locale, {
                        maximumFractionDigits: 1,
                      }) + " tok/s"}
                </b>{" "}
                (n={a.speedN})
              </span>
              <span className="cg-muted">n={a.n}</span>
            </div>
          ) : (
            <small className="cg-muted">{t("pick.noData")}</small>
          )}
          <small className="cg-muted">
            {[
              a.lastSuccess ? `${t("pick.last")} ${a.lastSuccess} UTC` : null,
              limitedEvidence || usage?.recordingIssue
                ? t("pick.caution")
                : t("pick.comparable"),
            ]
              .filter(Boolean)
              .join(" · ")}
          </small>
        </div>
      ))}
    </section>
  );
}
