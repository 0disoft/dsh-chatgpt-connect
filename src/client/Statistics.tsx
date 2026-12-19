import { dayMs, retentionDays } from "../plugin/usage-period.ts";
import { useState } from "react";
import { csv } from "../plugin/export.ts";
import type { UsageReport } from "../plugin/meter.ts";
import { fields, type Budget } from "../plugin/operations.ts";
import type { ConnectionState } from "./useConnection.ts";
type T = ConnectionState["t"];
export function labels(t: T) {
  return {
    dayTokens: t("statistics.dayTokens"),
    dayRequests: t("statistics.dayRequests"),
    weekTokens: t("statistics.weekTokens"),
    weekRequests: t("statistics.weekRequests"),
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
  save: (limits: Budget) => Promise<boolean>;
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
                {t("statistics.contributor")} · {top.model} (
                {Math.round((100 * top[key]) / value)}%)
              </small>
            )}
            {etaUtc && (
              <small>
                {t("statistics.prediction")} · {localTime(t, etaUtc)} (
                {utcTime(etaUtc)})
              </small>
            )}
          </div>
        );
      })}
      {data.progress.length > 0 && (
        <small>
          {t("statistics.nextDay")} ·{" "}
          {localTime(
            t,
            new Date(Date.parse(data.through) + dayMs).toISOString(),
          )}
          . {t("statistics.estimate")}
        </small>
      )}
      <details className="cg-tune">
        <summary>{t("statistics.limits")}</summary>
        <p className="cg-muted">{t("statistics.warnings")}</p>
        <LimitsForm
          t={t}
          limits={data.limits}
          names={names}
          disabled={disabled}
          save={save}
        />
      </details>
      <Downloads data={data} t={t} />
    </>
  );
}
function LimitsForm({
  t,
  limits,
  names,
  disabled,
  save,
}: {
  t: T;
  limits: Budget;
  names: ReturnType<typeof labels>;
  disabled: boolean;
  save: (v: Budget) => Promise<boolean>;
}) {
  const [dirty, setDirty] = useState(false);
  const serverKey = JSON.stringify(limits);
  const [lockedKey, setLockedKey] = useState(serverKey);
  if (!dirty && lockedKey !== serverKey) setLockedKey(serverKey);
  return (
    <form
      key={lockedKey}
      onChange={() => setDirty(true)}
      onSubmit={async (e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const next: Budget = {};
        for (const k of fields)
          if (form.get(k)) next[k] = Number(form.get(k));
        if (await save(next)) {
          setDirty(false);
          setLockedKey(JSON.stringify(next));
        }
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
            defaultValue={limits[k]}
            disabled={disabled}
          />
        </label>
      ))}
      <button disabled={disabled}>{t("statistics.save")}</button>
    </form>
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
          {model ? t("statistics.model", kind) : t("statistics.export", kind)}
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
                ? t("statistics.firstText")
                : t("statistics.completion")}{" "}
              · n={n}
              {n > 0 && n < 20 ? t("statistics.smallSample") : ""}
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
        ? t("statistics.requestChange") +
          change(t, current.requests, previous.requests) +
          t("statistics.tokenChange") +
          change(t, current.total, previous.total)
        : t("statistics.noPrevious")}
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
        <strong>{t("statistics.compare")}</strong>
        <select
          aria-label={t("statistics.sort")}
          value={order}
          onChange={(e) => sort(e.target.value)}
        >
          <option value="tokens">{t("statistics.mostTokens")}</option>
          <option value="requests">{t("statistics.mostRequests")}</option>
          <option value="p95">{t("statistics.highLatency")}</option>
        </select>
      </div>
      {data.previous ? (
        <div className="cg-compare">
          <small>
            {t("statistics.partial")} {data.previous.from} –{" "}
            {data.previous.through} UTC
          </small>
          <Trend current={data.totals} previous={data.previous.totals} t={t} />
        </div>
      ) : (
        <small>{t("statistics.retention", data.days, retentionDays)}</small>
      )}
      <p className="cg-muted">{t("statistics.percentiles")}</p>
      <Distribution value={data.latency} t={t} />
      <p className="cg-muted">{t("statistics.avgFirstText")}</p>
      {models.map((m) => (
        <div key={m.model} className="cg-compare">
          <div className="cg-row">
            <strong>{m.model}</strong>
            <b>
              {m.requests} {t("statistics.requests")} ·{" "}
              {m.total.toLocaleString(t.locale)} {t("statistics.tokens")}
            </b>
          </div>
          <small>
            {t("statistics.share")} {pct(m.tokenSharePct)} ·{" "}
            {t("statistics.success")} {pct(m.successPct)} ·{" "}
            {t("statistics.completed")} {m.completed} · {t("setup.failed")}{" "}
            {m.failed} · {t("statistics.cancelled")} {m.cancelled}
          </small>
          {data.previous && <Trend current={m} previous={m.previous} t={t} />}
          <Distribution value={m.latency} t={t} />
          <small>
            {t("statistics.average")} {m.avgMs} ms · {t("statistics.firstText")}{" "}
            {m.textSamples >= 3 ? m.textMs + " ms" : "—"} (n={m.textSamples}) ·{" "}
            {m.speedSamples >= 3 ? m.tps : "—"} tok/s (n={m.speedSamples})
          </small>
          <small>
            {t("statistics.cache")} {pct(m.cachePct)} · {t("setup.failed")}{" "}
            {pct(m.failurePct)} · {t("statistics.limited")} {m.limited} (
            {pct(m.limitedPct)})
          </small>
          <Downloads data={data} t={t} model={m} />
        </div>
      ))}
    </>
  );
}
