import { diagnosticLabels } from "../plugin/locale.ts";
import { useState } from "react";
import { hints, publicCode } from "../plugin/errors.ts";
import type { ConnectionState } from "./useConnection.ts";
import type { Checks } from "../plugin/doctor.ts";
import manifest from "../../package.json" with { type: "json" };

export function Feedback({
  t,
  retrySeconds,
  errorCode,
  notice,
  busy,
}: ConnectionState) {
  const code = errorCode && publicCode(Error(errorCode));
  return (
    <div aria-live="polite">
      {code ? (
        <p className="cg-alert">
          <b>{code}</b> · {t(hints[code])}
          {retrySeconds && (code === "RATE_LIMIT" || code === "SERVER")
            ? t("diagnostics.retry", retrySeconds)
            : null}
        </p>
      ) : notice ? (
        <p className="cg-good">
          {notice === "tool-verified"
            ? t("diagnostics.toolPassed")
            : notice === "verified"
              ? t("diagnostics.responsePassed")
              : t("diagnostics.synced")}
        </p>
      ) : busy ? (
        <p>{t("diagnostics.working")}</p>
      ) : null}
    </div>
  );
}
export function Diagnostics({
  t,
  disabled,
  run,
  pending,
  report,
}: ConnectionState) {
  const [copy, setCopy] = useState("");
  const { labels, statuses, support } = diagnosticLabels(t);
  const features = {
    login: t("diagnostics.signIn"),
    images: t("diagnostics.images"),
    switching: t("diagnostics.switching"),
  };
  async function copyReport() {
    try {
      await navigator.clipboard.writeText(
        JSON.stringify({ version: manifest.version, ...report }, null, 2),
      );
      setCopy("ok");
    } catch {
      setCopy("failed");
    }
  }
  return (
    <div className="cg-card">
      <div className="cg-row">
        <strong>{t("diagnostics.title")}</strong>
        <button
          data-step="doctor"
          disabled={disabled || pending}
          onClick={() => {
            setCopy("");
            void run("doctor");
          }}
        >
          {t("diagnostics.run")}
        </button>
      </div>
      <p className="cg-muted">{t("diagnostics.description")}</p>
      {report && (
        <div aria-live="polite">
          {report.environment && (
            <div>
              <small>
                ChatGPT Connect {manifest.version} · {report.environment.os}{" "}
                {report.environment.arch} · Node {report.environment.node}
              </small>
            </div>
          )}
          {report.harness && (
            <small>
              DSH LLM {report.harness.version} ·{" "}
              {support[report.harness.status] ?? report.harness.status}
            </small>
          )}
          {(Object.keys(labels) as (keyof Checks)[]).map((key) => (
            <div key={key} className="cg-row cg-check">
              <span>{labels[key]}</span>
              <span
                className={
                  report.checks[key] === "ok"
                    ? "cg-good"
                    : report.checks[key] === "failed"
                      ? "cg-alert"
                      : "cg-muted"
                }
              >
                {statuses[report.checks[key]]}
                {key === "models" && report.count !== undefined
                  ? " · " + report.count
                  : ""}
              </span>
            </div>
          ))}
          {report.features && (
            <>
              <strong>{t("diagnostics.features")}</strong>
              {(Object.keys(features) as (keyof typeof features)[]).map(
                (key) => (
                  <div className="cg-row cg-feature" key={key}>
                    <span>{features[key]}</span>
                    <span>
                      {report.features?.[key]
                        ? t("diagnostics.available")
                        : t("diagnostics.unavailable")}
                    </span>
                  </div>
                ),
              )}
            </>
          )}
          {report.error && (
            <p className="cg-alert">
              <b>{report.error}</b> · {t(hints[report.error])}
            </p>
          )}
          <div className="cg-actions">
            <button onClick={copyReport}>{t("diagnostics.copy")}</button>
            <span role="status">
              {copy === "ok"
                ? t("diagnostics.copied")
                : copy === "failed"
                  ? t("diagnostics.clipboard")
                  : null}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
