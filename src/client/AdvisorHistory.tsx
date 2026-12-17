import { useState } from "react";
import type { ConnectionState } from "./useConnection.ts";
import type { View } from "../plugin/contract.ts";
import { weekDays } from "../plugin/usage-period.ts";

type Props = Pick<ConnectionState, "t" | "disabled" | "run"> & {
  history: NonNullable<View["advisorReport"]>["history"];
};
export function AdvisorHistory({ t, disabled, run, history }: Props) {
  const [filter, setFilter] = useState("");
  const { recent } = history;
  const counts = history.byStage[filter] ?? history.counts;
  if (!recent.length) return null;
  const stages: Record<string, string> = {
    plan: t("history.plan"),
    consultation: t("history.consultation"),
    implementation: t("history.implementation"),
    diagnosis: t("history.diagnosis"),
  };
  const presets: Record<string, string> = {
    balanced: t("advisor.balanced"),
    architect: t("advisor.architect"),
    reviewer: t("advisor.reviewer"),
    performance: t("advisor.performance"),
    devil: t("advisor.devil"),
  };
  const decisions = {
    applied: t("history.applied"),
    partial: t("history.partial"),
    declined: t("history.declined"),
    unchanged: t("history.unchanged"),
  };
  const used = counts.applied + counts.partial;
  const total = used + counts.declined;
  const rows = recent.filter((row) => !filter || row.stage === filter);
  return (
    <details className="cg-history">
      <summary>
        {t("history.title")} · {t("usage.days", weekDays)} ·{" "}
        {stages[filter] ?? t("models.all")} · {t("history.rate")}{" "}
        {total
          ? (used / total).toLocaleString(t.locale, { style: "percent" })
          : "—"}{" "}
        ({used}/{total})
      </summary>
      <p className="cg-muted">{t("history.note")}</p>
      <div className="cg-row">
        {(["applied", "partial", "declined", "unchanged"] as const).map(
          (key) => (
            <span key={key}>
              {decisions[key]} {counts[key]}
            </span>
          ),
        )}
        <span>
          {t("history.unknown")} {counts.unknown}
        </span>
      </div>
      <label>
        {t("history.latest")}
        <select
          disabled={disabled}
          value={filter}
          onChange={(e) => setFilter(e.currentTarget.value)}
        >
          <option value="">{t("models.all")}</option>
          {Object.entries(stages).map(([key, title]) => (
            <option key={key} value={key}>
              {title}
            </option>
          ))}
        </select>
      </label>
      {!rows.length && <p>{t("usage.empty")}</p>}
      {rows.map((row) => (
        <div key={row.request} className="cg-compare">
          <div className="cg-row">
            <strong>
              {stages[row.stage]} · {presets[row.preset]}
            </strong>
            <time>{new Date(row.started).toLocaleString(t.locale)}</time>
          </div>
          <div className="cg-row">
            <span>
              {row.main} → {row.model}
            </span>
            <span>
              {row.tokens === null ? "—" : t("models.tokens", row.tokens)} ·{" "}
              {row.elapsed === null
                ? "—"
                : row.elapsed.toLocaleString(t.locale) + " ms"}
            </span>
          </div>
          {row.success ? (
            <div className="cg-row">
              <span>
                DeepSeek ·{" "}
                {row.reported ? decisions[row.reported] : t("history.unknown")}
              </span>
              <label>
                {t("history.override")}
                <select
                  disabled={disabled}
                  value={row.correction ?? ""}
                  onChange={(event) =>
                    void run(
                      "advisor-decision",
                      false,
                      row.model,
                      JSON.stringify({
                        day: row.day,
                        request: row.request,
                        decision: event.currentTarget.value || null,
                      }),
                    )
                  }
                >
                  <option value="">{t("history.original")}</option>
                  {Object.entries(decisions).map(([key, title]) => (
                    <option key={key} value={key}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : (
            <span>
              {row.success === false
                ? t("setup.failed")
                : t("history.unfinished")}
            </span>
          )}
        </div>
      ))}
    </details>
  );
}
