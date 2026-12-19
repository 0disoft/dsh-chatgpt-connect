import { useState } from "react";
import type { ConnectionState } from "./useConnection.ts";
import type { View } from "../plugin/contract.ts";
import type { PairRoi } from "../plugin/advisor-history.ts";
import { retentionDays, weekDays } from "../plugin/usage-period.ts";

function csvCell(value: string | number | null) {
  const s = value === null ? "" : String(value);
  const safe = /^\s*[=+@-]|^[\t\r\n]/.test(s) ? "'" + s : s;
  return /[",\r\n']/.test(safe) ? '"' + safe.replaceAll('"', '""') + '"' : safe;
}

function roiCsv(rows: PairRoi[]) {
  const header = [
    "main",
    "advisor",
    "calls",
    "success",
    "applied",
    "partial",
    "declined",
    "unchanged",
    "unknown",
    "adoption_pct",
    "avg_elapsed_ms",
    "total_tokens",
    "avg_tokens",
  ];
  return (
    [
      header.join(","),
      ...rows.map((r) =>
        [
          r.main,
          r.advisor,
          r.calls,
          r.success,
          r.applied,
          r.partial,
          r.declined,
          r.unchanged,
          r.unknown,
          r.adoptionPct,
          r.avgElapsedMs,
          r.totalTokens,
          r.avgTokens,
        ]
          .map(csvCell)
          .join(","),
      ),
    ].join("\n") + "\n"
  );
}

function downloadBlob(filename: string, text: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

type Props = Pick<ConnectionState, "t" | "disabled" | "run"> & {
  history: NonNullable<View["advisorReport"]>["history"];
};
export function AdvisorHistory({ t, disabled, run, history }: Props) {
  const [filter, setFilter] = useState("");
  const [roiDays, setRoiDays] = useState<7 | 30>(() =>
    history.byPair.length > 0 ? 7 : 30,
  );
  const { recent } = history;
  const counts = history.byStage[filter] ?? history.counts;
  const hasAnyPairs =
    history.byPair.length > 0 || history.byPair30d.length > 0;
  const pairs = roiDays === 30 ? history.byPair30d : history.byPair;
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
      {hasAnyPairs && (
        <details className="cg-tune">
          <summary>{t("history.roi")}</summary>
          <div className="cg-row">
            <div className="cg-lang">
              <button
                type="button"
                aria-pressed={roiDays === 7}
                onClick={() => setRoiDays(7)}
              >
                {t("usage.days", weekDays)}
              </button>
              <button
                type="button"
                aria-pressed={roiDays === 30}
                onClick={() => setRoiDays(30)}
              >
                {t("usage.days", retentionDays)}
              </button>
            </div>
            <div className="cg-actions">
              <button
                type="button"
                className="cg-link"
                disabled={!pairs.length}
                onClick={() =>
                  downloadBlob(
                    `advisor-roi-${roiDays}d.csv`,
                    roiCsv(pairs),
                    "text/csv;charset=utf-8",
                  )
                }
              >
                {t("statistics.export", "CSV")}
              </button>
              <button
                type="button"
                className="cg-link"
                disabled={!pairs.length}
                onClick={() =>
                  downloadBlob(
                    `advisor-roi-${roiDays}d.json`,
                    JSON.stringify(pairs, null, 2),
                    "application/json",
                  )
                }
              >
                {t("statistics.export", "JSON")}
              </button>
            </div>
          </div>
          {!pairs.length && <p>{t("usage.empty")}</p>}
          {pairs.map((pair) => (
            <div key={pair.main + "->" + pair.advisor} className="cg-compare">
              <div className="cg-row">
                <strong>
                  {pair.main} → {pair.advisor}
                </strong>
                <span>
                  {t("usage.requests")} {pair.calls.toLocaleString(t.locale)} ·{" "}
                  {t("history.rate")}{" "}
                  {pair.adoptionPct === null ? "—" : `${pair.adoptionPct}%`}
                </span>
              </div>
              {pair.adoptionPct !== null && (
                <div className="cg-roi-bar" aria-hidden="true">
                  <span
                    className="cg-roi-fill"
                    style={{ width: `${Math.min(100, Math.max(0, pair.adoptionPct))}%` }}
                  />
                </div>
              )}
              <div className="cg-row">
                <span>
                  {t("usage.duration")}{" "}
                  {pair.avgElapsedMs === null
                    ? "—"
                    : `${pair.avgElapsedMs.toLocaleString(t.locale)} ms`}
                </span>
                <span>
                  {t("history.avgTokens")}{" "}
                  {pair.avgTokens === null
                    ? "—"
                    : pair.avgTokens.toLocaleString(t.locale)}{" "}
                  ({pair.totalTokens.toLocaleString(t.locale)}{" "}
                  {t("statistics.tokens")})
                </span>
              </div>
            </div>
          ))}
        </details>
      )}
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
