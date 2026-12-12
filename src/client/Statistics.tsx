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
      {fields.map((k) => {
        const max = data.limits[k];
        if (!max) return null;
        return (
          <div key={k} className="cg-row">
            <span>{names[k]}</span>
            <progress aria-label={names[k]} max={max} value={data.used[k]} />
            <b>
              {data.used[k].toLocaleString()} / {max.toLocaleString()}
            </b>
          </div>
        );
      })}
      <details className="cg-tune">
        <summary>{t("로컬 예산 설정", "Local budgets")}</summary>
        <p className="cg-muted">
          {t(
            "UTC 기준 오늘과 오늘을 포함한 최근 7일의 경고 기준이에요. 빈칸은 경고를 끕니다. 요청은 계속 허용돼요.",
            "Warnings only, for today and the last 7 UTC days including today. Leave blank to disable. Requests remain available.",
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
      <div className="cg-row">
        {(["CSV", "JSON"] as const).map((kind) => (
          <button
            key={kind}
            className="cg-link"
            onClick={() => {
              const link = document.createElement("a");
              const url = URL.createObjectURL(
                new Blob(
                  [kind === "CSV" ? csv(data) : JSON.stringify(data, null, 2)],
                  {
                    type:
                      kind === "CSV"
                        ? "text/csv;charset=utf-8"
                        : "application/json",
                  },
                ),
              );
              link.download =
                "usage-" +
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
            {t(kind + " 내보내기", "Export " + kind)}
          </button>
        ))}
      </div>
    </>
  );
}
export function Comparison({ data, t }: { data: UsageReport; t: T }) {
  const pct = (n: number | null) => (n === null ? "—" : n + "%");
  return (
    <>
      <strong>{t("모델별 비교", "Compare models")}</strong>
      <p className="cg-muted">
        {t(
          "첫 텍스트와 속도는 표본이 각각 3건 이상일 때 표시해요. 속도는 첫 텍스트 이후 시간과 추론 포함 출력 토큰으로 계산한 추정치예요.",
          "First text and speed require 3 samples each. Speed estimates use time after first text and output tokens including reasoning.",
        )}
      </p>
      {data.models.map((m) => (
        <div key={m.model} className="cg-compare">
          <div className="cg-row">
            <strong>{m.model}</strong>
            <b>
              {m.requests} {t("건", "req")} · {m.total.toLocaleString()}{" "}
              {t("토큰", "tokens")}
            </b>
          </div>
          <small>
            {t("평균", "Avg")} {m.avgMs} ms · {t("첫 텍스트", "First text")}{" "}
            {m.textSamples >= 3 ? m.textMs + " ms" : "—"} (n={m.textSamples}) ·{" "}
            {m.speedSamples >= 3 ? m.tps : "—"} tok/s (n={m.speedSamples})
          </small>
          <small>
            {t("캐시", "Cache")} {pct(m.cachePct)} · {t("실패", "Failed")}{" "}
            {pct(m.failurePct)} · {t("제한", "Limited")} {m.limited}
          </small>
        </div>
      ))}
    </>
  );
}
