import type { ConnectionState } from "./useConnection.ts";
export function Account({
  t,
  state,
  ko,
  pending,
  active,
  errorCode,
  disabled,
  run,
}: ConnectionState) {
  const status = pending
    ? t("승인 대기 중", "Awaiting approval")
    : active
      ? t("연결됨", "Connected")
      : state
        ? t("연결 안 됨", "Disconnected")
        : errorCode
          ? t("확인 불가", "Unavailable")
          : t("확인 중", "Checking");
  return (
    <div className="cg-card">
      <div className="cg-row">
        <span
          className="cg-status"
          data-tone={pending ? "waiting" : active ? "on" : "off"}
        >
          <i />
          {status}
        </span>
        <button
          className="cg-link"
          disabled={disabled}
          onClick={() => run("status")}
        >
          {t("상태 확인", "Refresh status")}
        </button>
      </div>
      {state?.accountId && (
        <div className="cg-muted">
          {t("계정 ID", "Account ID")} · <b>{state.accountId}</b>
        </div>
      )}
      {active && state ? (
        <>
          <div className="cg-account">
            {state.prefs?.alias ||
              state.account ||
              t("ChatGPT 계정", "ChatGPT account")}
          </div>
          <div className="cg-muted">
            {state.business
              ? "ChatGPT Business"
              : t("플랜 사용 승인됨", "Plan access granted")}{" "}
            · {t("자동 갱신", "Auto-refresh")}
          </div>
          {state.expires && (
            <div className="cg-muted">
              {t("토큰 만료", "Token expires")}{" "}
              {new Date(state.expires).toLocaleString(ko ? "ko-KR" : "en-US")}
            </div>
          )}
        </>
      ) : (
        <p>
          {pending
            ? t(
                "새 탭에서 로그인하고 사용할 워크스페이스를 선택해 주세요.",
                "Complete sign-in and select your workspace in the new tab.",
              )
            : t(
                "ChatGPT 플랜으로 하네스에서 GPT를 사용하세요. 요청은 플랜 한도나 크레딧을 사용하며 ChatGPT 설정에서 관리할 수 있어요.",
                "Use your ChatGPT plan in Harness. Requests use your allowance or credits. Manage access in ChatGPT settings.",
              )}
        </p>
      )}
      {state?.adding && (
        <p>
          {t("승인 대기 중인 계정", "Waiting for consent for")} · {state.adding}
        </p>
      )}
      <div className="cg-actions">
        {pending ? (
          <button onClick={() => run("cancel")} disabled={disabled}>
            {t("로그인 취소", "Cancel sign-in")}
          </button>
        ) : active ? (
          <button
            disabled={disabled}
            onClick={() => {
              if (
                confirm(
                  t(
                    "이 계정을 공유하는 모든 프로필에서 로그아웃할까요?",
                    "Sign out of this account in all profiles that use it?",
                  ),
                )
              )
                void run("logout");
            }}
          >
            {t("로그아웃", "Sign out")}
          </button>
        ) : (
          <button
            data-step="login"
            disabled={disabled || !state}
            className="cg-main"
            onClick={() => run("login")}
          >
            {t("ChatGPT로 계속하기", "Continue with ChatGPT")}
          </button>
        )}
        {(active || state?.registered) && !pending && (
          <button
            disabled={disabled}
            className="cg-link"
            onClick={() => {
              if (
                confirm(
                  t(
                    "저장한 계정 연결을 지울까요? 다음 로그인에서 워크스페이스를 다시 선택할 수 있어요.",
                    "Forget this registration and sign out? You can select another workspace next time.",
                  ),
                )
              )
                void run("forget");
            }}
          >
            {t("계정 연결 초기화", "Forget account")}
          </button>
        )}
      </div>
    </div>
  );
}
