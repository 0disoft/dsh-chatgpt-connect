import {
  defaultUsageDays,
  usagePeriods,
  retentionDays,
} from "../plugin/usage-period.ts";
import { useState, useEffect, useRef } from "react";
import { Comparison, Limits, labels } from "./Statistics.tsx";
import type { Budget } from "../plugin/operations.ts";
import { send, type ConnectionState } from "./useConnection.ts";

export function Usage({
  account,
  usage: data,
  setStats,
  t,
  disabled,
  state,
}: ConnectionState & { account: string }) {
  const [days, period] = useState<number>(defaultUsageDays),
    [busy, loading] = useState(false),
    [failed, fail] = useState(false);
  const expanded = useRef(false);
  const request = useRef<AbortController | null>(null);
  const format = (n: number) => n.toLocaleString(t.locale);
  const show = (data?: ConnectionState["usage"]) => setStats({ account, data });
  async function load(clear = false, limits?: Budget) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    loading(true);
    fail(false);
    try {
      const result = await send(
        clear
          ? "clear-usage"
          : limits
            ? "budget"
            : expanded.current
              ? "usage"
              : "usage-summary",
        controller.signal,
        account,
        String(days),
        limits ? JSON.stringify(limits) : "",
      );
      if (!controller.signal.aborted) show(result);
    } catch {
      if (!controller.signal.aborted) {
        show(undefined);
        fail(true);
      }
    } finally {
      if (!controller.signal.aborted) loading(false);
    }
  }
  useEffect(() => {
    void load();
    const timer = setInterval(() => {
      if (
        !document.hidden &&
        !request.current?.signal.aborted &&
        !clearing.current
      )
        void load();
    }, 60000);
    return () => {
      clearInterval(timer);
      request.current?.abort();
    };
  }, [days, state?.checkedAt, state?.revision]);
  const clearing = useRef(false);
  const v = data?.totals;
  const max = Math.max(1, ...(data?.daily.map((d) => d.total) ?? []));
  return (
    <>
      {data?.recordingIssue && (
        <p className="cg-alert" role="status">
          {t(
            "이 실행에서 요청 {n}건을 저장하지 못해 사용량과 예산 집계가 불완전할 수 있어요.",
            "Usage and budget totals may be incomplete. Requests not saved in this session: {n}",
            format(data.recordingIssue.missing),
          )}
        </p>
      )}
      {!!data?.alerts.length && (
        <p className="cg-alert" role="status">
          {t("로컬 예산 도달", "Local budget reached")} ·{" "}
          {data.alerts.map((k) => labels(t)[k]).join(", ")}
        </p>
      )}
      {data?.progress
        .filter((p) => p.stage >= 50 && p.stage < 100)
        .map((p) => (
          <p className="cg-alert" key={p.key} role="status">
            {t("로컬 예산 경고", "Local budget warning")} · {labels(t)[p.key]}{" "}
            {p.percent}%
          </p>
        ))}
      <details
        className="cg-card cg-usage"
        onToggle={(e) => {
          expanded.current = e.currentTarget.open;
          if (expanded.current && !data?.detail && !clearing.current)
            void load();
        }}
      >
        <summary>{t("로컬 사용량", "Local usage")}</summary>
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
                {n === 1 ? t("오늘", "Today") : t("{n}일", "{n} days", n)}
              </button>
            ))}
          </div>
          <button
            className="cg-link"
            disabled={busy || disabled}
            onClick={() => void load()}
          >
            {t("사용량 새로고침", "Refresh usage")}
          </button>
        </div>
        <p className="cg-muted">
          {t(
            "이 기기의 현재 계정에서 플러그인이 보낸 요청만 집계해요. 구독 잔여량은 표시되지 않아요.",
            "Only plugin requests for this registration on this device. Plan balance is unavailable.",
          )}
        </p>
        {failed && (
          <p role="alert">
            {t(
              "사용량을 읽지 못했어요. 다시 시도하세요.",
              "Usage unavailable. Please retry.",
            )}
          </p>
        )}
        {busy && !data?.detail && (
          <p role="status">{t("불러오는 중…", "Loading…")}</p>
        )}
        {data?.detail && v && (
          <>
            <small>
              {data.from} – {data.through} UTC
            </small>
            <Limits
              t={t}
              data={data}
              disabled={busy || disabled}
              save={(v) => void load(false, v)}
            />
            {v.requests === 0 ? (
              <p>
                {t("이 기간의 요청이 없어요.", "No requests in this period.")}
              </p>
            ) : (
              <>
                {data.interruptions.length > 0 && (
                  <p className="cg-muted">
                    {t("실패 단계", "Failed requests by stage")} ·{" "}
                    {data.interruptions
                      .map(
                        ({ stage, count }) =>
                          ({
                            headers: t("응답 헤더", "Headers"),
                            first: t("첫 이벤트", "First event"),
                            idle: t("스트리밍", "Streaming"),
                            total: t("전체 시간 초과", "Total timeout"),
                          })[stage] +
                          " " +
                          format(count),
                      )
                      .join(" · ")}
                  </p>
                )}
                <div className="cg-metrics">
                  {[
                    [t("총 토큰", "Total tokens"), format(v.total)],
                    [t("요청", "Requests"), format(v.requests)],
                    [
                      t("입력 캐시 비율", "Cached input"),
                      v.input + v.cached
                        ? Math.round((100 * v.cached) / (v.input + v.cached)) +
                          "%"
                        : "—",
                    ],
                    [
                      t("평균 소요 시간", "Avg duration"),
                      (v.elapsed / v.requests / 1000).toFixed(2) + " s",
                    ],
                    ...(
                      [
                        ["firstMs", t("평균 첫 이벤트", "Avg first event")],
                        ["textMs", t("평균 첫 텍스트", "Avg first text")],
                        [
                          "generationMs",
                          t("첫 텍스트 이후 평균", "Avg after first text"),
                        ],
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
                    {t(
                      "{n}건은 토큰 정보가 없어 합계에서 제외했어요.",
                      "Token counts unavailable for {n} requests.",
                      v.requests - v.reported,
                    )}
                  </p>
                )}
                <p>
                  {t("일반 입력", "Uncached input")} {format(v.input)} ·{" "}
                  {t("캐시 입력", "Cached input tokens")} {format(v.cached)} ·{" "}
                  {t("출력", "Output")} {format(v.output)} (
                  {t("추론 포함", "includes reasoning")} {format(v.reasoning)})
                </p>
                <p className="cg-muted">
                  {t("완료", "Completed")} {v.completed} · {t("실패", "Failed")}{" "}
                  {v.failed} · {t("취소", "Cancelled")} {v.cancelled} ·{" "}
                  {t("요청 제한", "Rate limited")} {v.limited}
                </p>
                {days > 1 && (
                  <details>
                    <summary>{t("일별 토큰", "Daily tokens")}</summary>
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
            )}
            <div className="cg-row">
              <small>
                {t("최대 {n}일 보관", "{n}-day history", retentionDays)}
              </small>
              <button
                className="cg-link"
                disabled={busy || disabled}
                onClick={async () => {
                  if (
                    !confirm(
                      t(
                        "이 계정의 모든 기간 로컬 사용량을 삭제할까요?",
                        "Clear all local usage history for this registration?",
                      ),
                    )
                  )
                    return;
                  clearing.current = true;
                  try {
                    await load(true);
                  } finally {
                    clearing.current = false;
                  }
                }}
              >
                {t("사용량 기록 삭제", "Clear history")}
              </button>
            </div>
          </>
        )}
      </details>
    </>
  );
}
