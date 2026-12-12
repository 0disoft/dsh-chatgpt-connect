import { useState } from "react";
import { hints, publicCode } from "../plugin/errors.ts";
import type { ConnectionState } from "./useConnection.ts";
import type { Checks } from "../plugin/doctor.ts";
import manifest from "../../package.json" with { type: "json" };

export function Feedback({
  t,
  retrySeconds,
  errorCode,
  ko,
  notice,
  busy,
}: ConnectionState) {
  const code = errorCode && publicCode(Error(errorCode));
  return (
    <div aria-live="polite">
      {code ? (
        <p className="cg-alert">
          <b>{code}</b> · {hints[code][ko ? 0 : 1]}
          {retrySeconds && (code === "RATE_LIMIT" || code === "SERVER")
            ? t(
                " 권장 대기 시간 " + retrySeconds + "초",
                " Suggested wait " + retrySeconds + " s",
              )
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
  ko,
  disabled,
  run,
  pending,
  report,
}: ConnectionState) {
  const [copy, setCopy] = useState("");
  const labels: Record<keyof Checks, string> = {
    installation: t("플러그인 설치", "Plugin installation"),
    compatibility: t("하네스 연동", "Harness integration"),
    provider: t("모델 공급자 등록", "Provider registration"),
    keyring: t("운영체제 키링", "OS keyring"),
    login: t("ChatGPT 로그인", "ChatGPT sign-in"),
    models: t("모델 목록", "Model catalog"),
  };
  const statuses = {
    ok: t("정상", "Passed"),
    failed: t("확인 필요", "Failed"),
    skipped: t("건너뜀", "Skipped"),
    unknown: t("미확인", "Unknown"),
    configured: t("설정됨", "Configured"),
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
              {
                {
                  verified: t("검증 완료", "Verified"),
                  experimental: t("실험 지원", "Experimental"),
                  unverified: t("미검증", "Unverified"),
                  unsupported: t("미지원", "Unsupported"),
                }[report.harness.status]
              }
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
          {report.error && (
            <p className="cg-alert">
              <b>{report.error}</b> · {hints[report.error][ko ? 0 : 1]}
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
