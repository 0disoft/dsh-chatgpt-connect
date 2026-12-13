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
          <b>{code}</b> · {t(hints[code][0], hints[code][1])}
          {retrySeconds && (code === "RATE_LIMIT" || code === "SERVER")
            ? t(" 권장 대기 시간 {n}초", " Suggested wait {n} s", retrySeconds)
            : null}
        </p>
      ) : notice ? (
        <p className="cg-good">
          {notice === "tool-verified"
            ? t("도구 호출 검사 통과", "Tool round trip verified")
            : notice === "verified"
              ? t("응답 테스트 통과", "Response verified")
              : t("모델 목록을 동기화했어요.", "Models synced.")}
        </p>
      ) : busy ? (
        <p>{t("처리 중…", "Working…")}</p>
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
    login: t("ChatGPT 로그인", "ChatGPT sign-in"),
    images: t("이미지", "Images"),
    switching: t("프로필 계정 전환", "Profile account switching"),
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
        <strong>{t("연결 진단", "Diagnostics")}</strong>
        <button
          data-step="doctor"
          disabled={disabled || pending}
          onClick={() => {
            setCopy("");
            void run("doctor");
          }}
        >
          {t("진단 실행", "Run diagnostics")}
        </button>
      </div>
      <p className="cg-muted">
        {t(
          "추론 요청 없이 연결 상태와 모델 목록을 확인해요.",
          "Checks connectivity and model discovery without inference.",
        )}
      </p>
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
              <strong>{t("하네스 기능", "Host features")}</strong>
              {(Object.keys(features) as (keyof typeof features)[]).map(
                (key) => (
                  <div className="cg-row cg-feature" key={key}>
                    <span>{features[key]}</span>
                    <span>
                      {report.features?.[key]
                        ? t("사용 가능", "Available")
                        : t("사용 불가", "Unavailable")}
                    </span>
                  </div>
                ),
              )}
            </>
          )}
          {report.error && (
            <p className="cg-alert">
              <b>{report.error}</b> ·{" "}
              {t(hints[report.error][0], hints[report.error][1])}
            </p>
          )}
          <div className="cg-actions">
            <button onClick={copyReport}>
              {t("진단 결과 복사", "Copy diagnostics")}
            </button>
            <span role="status">
              {copy === "ok"
                ? t("복사했어요.", "Copied.")
                : copy === "failed"
                  ? t(
                      "클립보드 권한을 확인하세요.",
                      "Check clipboard permission.",
                    )
                  : null}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
