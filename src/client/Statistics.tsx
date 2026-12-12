import { dayMs, retentionDays } from "../plugin/usage-period.ts";
import { useState } from "react";
import { csv } from "../plugin/export.ts";
import type { UsageReport } from "../plugin/meter.ts";
import { fields, type Budget } from "../plugin/operations.ts";
import type { ConnectionState } from "./useConnection.ts";
type T = ConnectionState["t"];
export function labels(t: T) {
  return {
    dayTokens: t("오늘 토큰", "Daily tokens budget"),
    dayRequests: t("오늘 요청", "Daily requests"),
    weekTokens: t("최근 7일 토큰", "7-day tokens"),
    weekRequests: t("최근 7일 요청", "7-day requests"),
  };
}
export function Limits({
  data,
  t,
  disabled,
  save,
}: {
  data: UsageReport;
  t: T;
  disabled: boolean;
  save: (limits: Budget) => void;
}) {
  const names = labels(t);
  return (
    <>
      {data.progress.map(({ key, limit, value, percent, etaUtc }) => {
        const top = data.contributors.reduce<
          (typeof data.contributors)[number] | undefined
        >((a, b) => (!a || b[key] > a[key] ? b : a), undefined);
        return (
          <div key={key} className="cg-compare">
            <div className="cg-row">
              <span>
                {names[key]} · {percent}%
              </span>
              <progress aria-label={names[key]} max={limit} value={value} />
              <b>
                {value.toLocaleString(t.locale)} /{" "}
                {limit.toLocaleString(t.locale)}
              </b>
            </div>
            {top && value > 0 && (
              <small>
                {t("가장 많이 사용한 모델", "Top contributor")} · {top.model} (
                {Math.round((100 * top[key]) / value)}%)
              </small>
            )}
            {etaUtc && (
              <small>
                {t("예상 도달", "Estimated crossing")} · {localTime(t, etaUtc)}{" "}
                ({utcTime(etaUtc)})
              </small>
            )}
          </div>
        );
      })}
      {data.progress.length > 0 && (
        <small>
          {t("다음 UTC 날짜 시작", "Next UTC day")} ·{" "}
          {localTime(
            t,
            new Date(Date.parse(data.through) + dayMs).toISOString(),
          )}
          .{" "}
          {t(
            "직전 7일 중 3일 이상 사용한 경우 7일 평균 속도로 예산 도달 시점을 추정해요.",
            "Estimates use the preceding 7 full days at a steady rate with at least 3 active days.",
          )}
        </small>
      )}
      <details className="cg-tune">
        <summary>{t("로컬 예산 설정", "Local budgets")}</summary>
        <p className="cg-muted">
          {t(
            "UTC 기준 오늘과 오늘을 포함한 최근 7일의 예산 50%, 80%, 100%에서 알려요. 빈칸은 경고를 끕니다. 요청은 계속 허용돼요.",
            "Warnings at 50%, 80% and 100% for today and the last 7 UTC days including today. Leave blank to disable. Requests remain available.",
          )}
        </p>
        <form
          key={JSON.stringify(data.limits)}
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const limits: Budget = {};
            for (const k of fields)
              if (form.get(k)) limits[k] = Number(form.get(k));
            save(limits);
          }}
        >
          {fields.map((k) => (
            <label key={k}>
              {names[k]}
              <input
                type="number"
                min={1}
                max={Number.MAX_SAFE_INTEGER}
                name={k}
                defaultValue={data.limits[k]}
                disabled={disabled}
              />
            </label>
          ))}
          <button disabled={disabled}>{t("예산 저장", "Save budgets")}</button>
        </form>
      </details>
      <Downloads data={data} t={t} />
    </>
  );
}
function localTime(t: T, iso: string) {
  return new Date(iso).toLocaleString(t.locale, { timeZoneName: "short" });
}
function utcTime(iso: string) {
  return iso.slice(0, 16).replace("T", " ") + " UTC";
}
type Model = UsageReport["models"][number];
function Downloads({
  data,
  t,
  model,
}: {
  data: UsageReport;
  t: T;
  model?: Model;
}) {
  return (
    <div className="cg-row">
      {(["CSV", "JSON"] as const).map((kind) => (
        <button
          key={kind}
          className="cg-link"
          onClick={() => {
            const link = document.createElement("a");
            const url = URL.createObjectURL(
              new Blob(
                [
                  kind === "CSV"
                    ? csv(data, model?.model)
                    : JSON.stringify(
                        model
                          ? {
                              from: data.from,
                              through: data.through,
                              timezone: data.timezone,
                              model,
                            }
                          : data,
                        null,
                        2,
                      ),
                ],
                {
                  type:
                    kind === "CSV"
                      ? "text/csv;charset=utf-8"
                      : "application/json",
                },
              ),
            );
            link.download =
              (model ? "usage-model-" : "usage-") +
              data.from +
              "-" +
              data.through +
              "." +
              kind.toLowerCase();
            link.href = url;
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          }}
        >
          {model
            ? t("모델 {n}", "Model {n}", kind)
            : t("{n} 내보내기", "Export {n}", kind)}
        </button>
      ))}
    </div>
  );
}
function Distribution({ value, t }: { value: UsageReport["latency"]; t: T }) {
  if (!value) return null;
  return (
    <div className="cg-latency">
      {(["text", "completion"] as const).map((k) => {
        const { n, p50, p95 } = value[k];
        return (
          <div key={k}>
            <small>
              {k === "text"
                ? t("첫 텍스트", "First text")
                : t("완료", "Completion")}{" "}
              · n={n}
              {n > 0 && n < 20 ? t(" · 표본 적음", " · small sample") : ""}
            </small>
            <b>{n ? "P50 ≤ " + p50 + " ms · P95 ≤ " + p95 + " ms" : "—"}</b>
          </div>
        );
      })}
    </div>
  );
}
function change(t: T, n: number, old: number) {
  const diff = n - old;
  return (
    (diff > 0 ? "+" : "") +
    diff.toLocaleString(t.locale) +
    (old
      ? " (" + (diff > 0 ? "+" : "") + ((diff * 100) / old).toFixed(1) + "%)"
      : "")
  );
}
function Trend({
  current,
  previous,
  t,
}: {
  current: UsageReport["totals"];
  previous: Model["previous"];
  t: T;
}) {
  return (
    <small>
      {previous?.requests
        ? t("이전 대비 요청 ", "Request change ") +
          change(t, current.requests, previous.requests) +
          t(" · 토큰 ", " · Token change ") +
          change(t, current.total, previous.total)
        : t("이전 기간 기록 없음", "No previous activity recorded")}
    </small>
  );
}
export function Comparison({ data, t }: { data: UsageReport; t: T }) {
  const [order, sort] = useState("tokens");
  const models = [...data.models];
  if (order === "requests") models.sort((a, b) => b.requests - a.requests);
  if (order === "p95")
    models.sort(
      (a, b) =>
        (b.latency?.completion.p95 ?? -1) - (a.latency?.completion.p95 ?? -1),
    );
  const pct = (n: number | null) => (n === null ? "—" : n + "%");
  return (
    <>
      <div className="cg-row">
        <strong>{t("모델별 비교", "Compare models")}</strong>
        <select
          aria-label={t("비교 정렬", "Sort comparison")}
          value={order}
          onChange={(e) => sort(e.target.value)}
        >
          <option value="tokens">{t("토큰 많은 순", "Most tokens")}</option>
          <option value="requests">{t("요청 많은 순", "Most requests")}</option>
          <option value="p95">
            {t("완료 P95 높은 순", "Highest completion P95")}
          </option>
        </select>
      </div>
      {data.previous ? (
        <div className="cg-compare">
          <small>
            {t(
              "오늘은 진행 중 · 비교 기간",
              "Today is partial · Compared with",
            )}{" "}
            {data.previous.from} – {data.previous.through} UTC
          </small>
          <Trend current={data.totals} previous={data.previous.totals} t={t} />
        </div>
      ) : (
        <small>
          {t(
            "{limit}일 보관으로 이전 {n}일 비교 불가",
            "Previous {n} days outside retention",
            data.days,
            retentionDays,
          )}
        </small>
      )}
      <p className="cg-muted">
        {t(
          "전체 모델 · P50과 P95는 v0.23부터 완료된 요청의 구간 상한이에요. 표본 20건 미만은 변동이 커요. 성공률은 취소를 제외해요.",
          "All models · P50 and P95 show bucket upper bounds for completions since v0.23. Fewer than 20 samples can be noisy. Success excludes cancellations.",
        )}
      </p>
      <Distribution value={data.latency} t={t} />
      <p className="cg-muted">
        {t(
          "평균 첫 텍스트와 속도는 표본이 각각 3건 이상일 때 표시해요. 속도는 첫 텍스트 이후 시간과 추론 포함 출력 토큰으로 계산한 추정치예요.",
          "Average first text and speed require 3 samples each. Speed estimates use time after first text and output tokens including reasoning.",
        )}
      </p>
      {models.map((m) => (
        <div key={m.model} className="cg-compare">
          <div className="cg-row">
            <strong>{m.model}</strong>
            <b>
              {m.requests} {t("건", "req")} · {m.total.toLocaleString(t.locale)}{" "}
              {t("토큰", "tokens")}
            </b>
          </div>
          <small>
            {t("토큰 비중", "Token share")} {pct(m.tokenSharePct)} ·{" "}
            {t("성공률", "Success")} {pct(m.successPct)} ·{" "}
            {t("완료", "Completed")} {m.completed} · {t("실패", "Failed")}{" "}
            {m.failed} · {t("취소", "Cancelled")} {m.cancelled}
          </small>
          {data.previous && <Trend current={m} previous={m.previous} t={t} />}
          <Distribution value={m.latency} t={t} />
          <small>
            {t("평균", "Avg")} {m.avgMs} ms · {t("첫 텍스트", "First text")}{" "}
            {m.textSamples >= 3 ? m.textMs + " ms" : "—"} (n={m.textSamples}) ·{" "}
            {m.speedSamples >= 3 ? m.tps : "—"} tok/s (n={m.speedSamples})
          </small>
          <small>
            {t("캐시", "Cache")} {pct(m.cachePct)} · {t("실패", "Failed")}{" "}
            {pct(m.failurePct)} · {t("제한", "Limited")} {m.limited} (
            {pct(m.limitedPct)})
          </small>
          <Downloads data={data} t={t} model={m} />
        </div>
      ))}
    </>
  );
}
