import type { ConnectionState } from "./useConnection.ts";

export function Setup({
  t,
  state,
  report,
  pending,
  disabled,
  selected,
  errorCode,
}: ConnectionState) {
  const checks = report?.checks;
  const ready =
    !!state?.connected && !!state.models.length && state.error !== "STALE";
  const environment = checks && [
    checks.installation,
    checks.compatibility,
    checks.provider,
    checks.keyring,
  ];
  const failed = environment?.includes("failed");
  const issue =
    failed || !state || errorCode === "KEYRING" || errorCode === "UNAVAILABLE";
  const [target, action] = issue
    ? ["doctor", t("진단으로 이동", "Review diagnostics")]
    : !state.connected
      ? ["login", t("로그인으로 이동", "Go to sign-in")]
      : !ready
        ? ["sync", t("모델 동기화로 이동", "Go to model sync")]
        : ["test", t("응답 테스트로 이동", "Go to response test")];
  const signedIn = !!state?.connected;
  const verifying = pending && !state?.adding;
  const probe = (kind: "text" | "tool") => {
    const result = selected?.checks?.[kind];
    if (!result) return t("미검사", "Not tested");
    return result.passed ? t("통과", "Passed") : t("실패", "Failed");
  };
  const complete = ready && !issue && !pending && !report?.error;
  return (
    <details className="cg-steps" key={String(complete)} open={!complete}>
      <summary>
        {complete ? (
          <>
            {t(
              "채팅에서 chatgpt-connect 모델을 선택하세요",
              "Choose a chatgpt-connect model in chat",
            )}{" "}
            {selected && (
              <small className="cg-probe-summary">
                {selected.id} · {t("응답 확인", "Response check")}{" "}
                {probe("text")} · {t("도구", "Tool")} {probe("tool")}
              </small>
            )}
          </>
        ) : (
          t("ChatGPT 연결 가이드", "ChatGPT setup")
        )}
      </summary>
      <p>
        {t(
          "기본 openai-codex와 로그인 설정이 달라요. 채팅에서는 chatgpt-connect 경로를 사용하세요.",
          "Use chatgpt-connect in chat. The built-in openai-codex route has separate credentials.",
        )}
      </p>
      <ol>
        <li>
          {t("하네스 · 공급자 · 키링", "Harness · provider · keyring")} —{" "}
          {failed
            ? t("진단 결과 확인 필요", "Review failed checks")
            : environment?.every((x) => x === "ok")
              ? t("진단 통과", "Checks passed")
              : t("진단에서 확인 가능", "Run diagnostics to verify")}
        </li>
        <li>
          {t("ChatGPT 로그인", "ChatGPT sign-in")} —{" "}
          {verifying
            ? t("브라우저 확인 중", "Waiting for browser")
            : signedIn
              ? t("완료", "Approved")
              : t("로그인 필요", "Sign in required")}
        </li>
        <li>
          {t("플랜 공유", "Plan sharing")} —{" "}
          {signedIn
            ? t("완료", "Approved")
            : errorCode === "PLAN_RESIDENCY_RESTRICTED" ||
                errorCode === "PLAN_NOT_GRANTED"
              ? t("승인되지 않음", "Not granted")
              : t("미확인", "Unknown")}
        </li>
        <li>
          {t("모델 탐색", "Model discovery")} — {state?.models.length ?? 0}
          {state?.error === "STALE" && t(" (이전 목록)", " (cached)")}
        </li>
        <li>
          {t("응답 확인", "Response check")} — {probe("text")}
        </li>
        <li>
          {t("도구 호출 검사", "Test tool call")} — {probe("tool")}
        </li>
      </ol>
      {selected && (
        <p>
          {t("테스트 모델", "Test model")} · <b>{selected.id}</b>
        </p>
      )}
      <p>
        {t(
          "검사는 선택 사항입니다. 응답은 플랜 요청 1회, 도구는 최대 2회를 사용해요.",
          "Optional checks use one plan request for text or up to two for tools.",
        )}
      </p>
      {!pending && (
        <button
          type="button"
          disabled={disabled}
          onClick={(event) => {
            const button = event.currentTarget
              .closest(".cgpc")
              ?.querySelector<HTMLButtonElement>(
                `button[data-step="${target}"]`,
              );
            button?.focus();
            button?.scrollIntoView({ block: "center" });
          }}
        >
          {action}
        </button>
      )}
    </details>
  );
}
