import {
  defaultUsageDays,
  usagePeriods,
  retentionDays,
} from "../plugin/usage-period.ts";
import { WorkloadBreakdown } from "./Recommendations.tsx";
import { useState, useEffect, useRef } from "react";
import { Comparison, Limits, labels } from "./Statistics.tsx";
import type { Budget } from "../plugin/operations.ts";
import { hints, publicCode, type PublicCode } from "../plugin/errors.ts";
import { usageCacheKey } from "./requests.ts";
import { send } from "./usePanelActions.ts";
import type { ConnectionState } from "./useConnection.ts";

export function Usage({
  account,
  usage: data,
  usageKey,
  setStats,
  t,
  ask,
  disabled,
  state,
}: ConnectionState & { account: string }) {
  const [days, period] = useState<number>(defaultUsageDays),
    [busy, loading] = useState(false),
    [errorCode, setErrorCode] = useState<PublicCode | undefined>(undefined);
  const expanded = useRef(false);
  const readRequest = useRef<AbortController | null>(null);
  const writeRequest = useRef<AbortController | null>(null);
  const inFlightAction = useRef<string | undefined>(undefined);
  const mutating = useRef(false);
  const format = (n: number) => n.toLocaleString(t.locale);
  const reqKey = usageCacheKey(account, days, state);
  const show = (data?: ConnectionState["usage"], key?: string) =>
    setStats({ account, data, key });
  async function load(clear = false, limits?: Budget): Promise<boolean> {
    const writing = clear || limits !== undefined;
    if (!writing && mutating.current) return false;
    const action = clear
      ? "clear-usage"
      : limits
        ? "budget"
        : expanded.current
          ? "usage"
          : "usage-summary";
    readRequest.current?.abort();
    readRequest.current = null;
    if (writing) writeRequest.current?.abort();
    const controller = new AbortController();
    if (writing) {
      writeRequest.current = controller;
      mutating.current = true;
    } else {
      readRequest.current = controller;
    }
    inFlightAction.current = action;
    loading(true);
    setErrorCode(undefined);
    try {
      const result = await send(
        action,
        controller.signal,
        account,
        String(days),
        limits ? JSON.stringify(limits) : "",
      );
      if (!controller.signal.aborted) {
        if (action === "usage-summary" && expanded.current) {
          return await load();
        }
        show(result, reqKey);
        return true;
      }
      return false;
    } catch (error) {
      if (!controller.signal.aborted) {
        if (!writing) show(undefined);
        setErrorCode(publicCode(error));
      }
      return false;
    } finally {
      if (writing && writeRequest.current === controller) {
        writeRequest.current = null;
        inFlightAction.current = undefined;
        mutating.current = false;
      } else if (!writing && readRequest.current === controller) {
        readRequest.current = null;
        inFlightAction.current = undefined;
      }
      if (!controller.signal.aborted) loading(false);
    }
  }
  useEffect(() => {
    return () => {
      readRequest.current?.abort();
      writeRequest.current?.abort();
      mutating.current = false;
    };
  }, []);
  useEffect(() => {
    if (!mutating.current && !(usageKey === reqKey && data)) void load();
    const timer = setInterval(() => {
      if (
        !document.hidden &&
        !readRequest.current &&
        !mutating.current
      )
        void load();
    }, 60000);
    return () => {
      clearInterval(timer);
      readRequest.current?.abort();
      readRequest.current = null;
    };
  }, [reqKey]);
  const v = data?.totals;
  const max = Math.max(1, ...(data?.daily.map((d) => d.total) ?? []));
  return (
    <>
      {data?.recordingIssue && (
        <p className="cg-alert" role="status">
          {t("usage.incomplete", format(data.recordingIssue.missing))}
        </p>
      )}
      {!!data?.alerts.length && (
        <p className="cg-alert" role="status">
          {t("usage.reached")} ·{" "}
          {data.alerts.map((k) => labels(t)[k]).join(", ")}
        </p>
      )}
      {data?.progress
        .filter((p) => p.stage >= 50 && p.stage < 100)
        .map((p) => (
          <p className="cg-alert" key={p.key} role="status">
            {t("usage.warning")} · {labels(t)[p.key]} {p.percent}%
          </p>
        ))}
      <details
        className="cg-card cg-usage"
        onToggle={(e) => {
          expanded.current = e.currentTarget.open;
          if (
            expanded.current &&
            (!data?.detail || inFlightAction.current === "usage-summary") &&
            !mutating.current
          )
            void load();
        }}
      >
        <summary>{t("usage.title")}</summary>
        <div className="cg-row">
          <div className="cg-lang">
            {usagePeriods.map((n) => (
              <button
                key={n}
                disabled={busy}
                aria-pressed={n === days}
                onClick={() => {
                  if (n !== days) {
                    show(undefined);
                    period(n);
                  }
                }}
              >
                {n === 1 ? t("usage.today") : t("usage.days", n)}
              </button>
            ))}
          </div>
          <button
            className="cg-link"
            disabled={busy || disabled}
            onClick={() => void load()}
          >
            {t("usage.refresh")}
          </button>
        </div>
        <p className="cg-muted">{t("usage.description")}</p>
        {errorCode && (
          <p role="alert">
            {t("usage.unavailable")} · {errorCode} ({t(hints[errorCode])})
          </p>
        )}
        {busy && !data?.detail && <p role="status">{t("usage.loading")}</p>}
        {data?.detail && v && (
          <>
            <small>
              {data.from} – {data.through} UTC
            </small>
            <WorkloadBreakdown t={t} data={data} />
            <Limits
              t={t}
              data={data}
              disabled={busy || disabled}
              save={(v) => load(false, v)}
            />
            {(() => {
              const hasAdvisor =
                data.advisorUsage.requests > 0 || data.advisorUsage.calls > 0;
              const advisorSplit = hasAdvisor
                ? (() => {
                    const combinedTokens =
                      data.advisorUsage.mainTokens + data.advisorUsage.tokens;
                    const combinedReqs =
                      data.advisorUsage.mainRequests + data.advisorUsage.calls;
                    const mainPct = combinedTokens
                      ? Math.round(
                          (100 * data.advisorUsage.mainTokens) / combinedTokens,
                        )
                      : combinedReqs
                        ? Math.round(
                            (100 * data.advisorUsage.mainRequests) /
                              combinedReqs,
                          )
                        : 0;
                    return (
                      <div className="cg-split">
                        <div className="cg-row">
                          <span>
                            <b>{t("usage.mainChat")}</b>{" "}
                            {format(data.advisorUsage.mainRequests)}{" "}
                            {t("statistics.requests")} ·{" "}
                            {format(data.advisorUsage.mainTokens)}{" "}
                            {t("statistics.tokens")}
                          </span>
                          <span>
                            <b>{t("advisor.title")}</b>{" "}
                            {format(data.advisorUsage.calls)}{" "}
                            {t("statistics.requests")} ·{" "}
                            {format(data.advisorUsage.tokens)}{" "}
                            {t("statistics.tokens")}
                          </span>
                        </div>
                        <div className="cg-split-bar" aria-hidden="true">
                          <span
                            className="cg-split-main"
                            style={{ width: `${mainPct}%` }}
                          />
                          <span
                            className="cg-split-advisor"
                            style={{ width: `${100 - mainPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })()
                : null;
              return v.requests === 0 ? (
                advisorSplit ?? <p>{t("usage.empty")}</p>
              ) : (
                <>
                {data.interruptions.length > 0 && (
                  <p className="cg-muted">
                    {t("usage.failures")} ·{" "}
                    {data.interruptions
                      .map(
                        ({ stage, count }) =>
                          ({
                            headers: t("usage.headers"),
                            first: t("usage.first"),
                            idle: t("usage.stream"),
                            total: t("usage.timeout"),
                          })[stage] +
                          " " +
                          format(count),
                      )
                      .join(" · ")}
                  </p>
                )}
                <div className="cg-metrics">
                  {[
                    [t("usage.tokens"), format(v.total)],
                    [t("usage.requests"), format(v.requests)],
                    [
                      t("usage.cached"),
                      v.input + v.cached
                        ? Math.round((100 * v.cached) / (v.input + v.cached)) +
                          "%"
                        : "—",
                    ],
                    [
                      t("usage.duration"),
                      (v.elapsed / v.requests / 1000).toFixed(2) + " s",
                    ],
                    ...(
                      [
                        ["firstMs", t("usage.firstEvent")],
                        ["textMs", t("usage.firstText")],
                        ["generationMs", t("usage.generation")],
                      ] as const
                    ).flatMap(([key, label]) =>
                      data.timing[key] === null
                        ? []
                        : [[label, format(data.timing[key]) + " ms"]],
                    ),
                  ].map(([label, value]) => (
                    <div key={label}>
                      <small>{label}</small>
                      <b>{value}</b>
                    </div>
                  ))}
                </div>
                {v.reported < v.requests && (
                  <p role="status">
                    {t("usage.unreported", v.requests - v.reported)}
                  </p>
                )}
                <p>
                  {t("usage.uncached")} {format(v.input)} ·{" "}
                  {t("usage.cachedTokens")} {format(v.cached)} ·{" "}
                  {t("usage.output")} {format(v.output)} ({t("usage.reasoning")}{" "}
                  {format(v.reasoning)})
                </p>
                <p className="cg-muted">
                  {t("statistics.completed")} {v.completed} ·{" "}
                  {t("setup.failed")} {v.failed} · {t("statistics.cancelled")}{" "}
                  {v.cancelled} · {t("usage.limited")} {v.limited}
                </p>
                {advisorSplit}
                {days > 1 && (
                  <details>
                    <summary>{t("usage.daily")}</summary>
                    <div className="cg-days">
                      {data.daily.map((d) => (
                        <div key={d.day}>
                          <span>{d.day.slice(5)}</span>
                          <progress
                            max={max}
                            value={d.total}
                            aria-label={d.day}
                          />
                          <span>{format(d.total)}</span>
                        </div>
                      ))}
                    </div>
                  </details>
                )}
                <Comparison data={data} t={t} />
                </>
              );
            })()}
            <div className="cg-row">
              <small>{t("usage.history", retentionDays)}</small>
              <button
                className="cg-link"
                disabled={busy || disabled}
                onClick={async () => {
                  if (!(await ask(t("usage.confirmClear")))) return;
                  await load(true);
                }}
              >
                {t("usage.clear")}
              </button>
            </div>
          </>
        )}
      </details>
    </>
  );
}
