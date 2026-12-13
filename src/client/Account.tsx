import type { ConnectionState } from "./useConnection.ts";
export function removalWarning(t: ConnectionState["t"], id: string) {
  return (
    id +
    "\n\n" +
    t(
      "이 등록을 사용하는 모든 프로필에서 로그아웃하고 로그인 정보, 별칭, 즐겨찾기, 최근 모델, 모델 설정, 프리셋, 예산 및 로컬 사용 기록을 삭제합니다. 다른 계정은 초기화 없이 추가할 수 있어요. 삭제할까요?",
      "Sign out all profiles using this registration and delete its credentials, alias, favorites, recent models, model settings, presets, budgets and local usage history? You can add another account without deleting this one.",
    )
  );
}
export function Account({
  t,
  state,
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
            {state.prefs?.alias && state.account && (
              <small className="cg-muted"> · {state.account}</small>
            )}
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
              {new Date(state.expires).toLocaleString(t.locale)}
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
      {state?.registered && !active && !pending && (
        <p className="cg-muted">
          {t(
            "이전에 연결한 계정으로 다시 로그인하세요. 다른 계정은 아래에서 새 ID로 추가하세요.",
            "Sign in with the original account. To use a different account, add a new ID below.",
          )}
        </p>
      )}
      {(pending ||
        [
          "PLAN_RESIDENCY_RESTRICTED",
          "PLAN_NOT_GRANTED",
          "CONSENT_INCOMPLETE",
          "LOGIN_TIMEOUT",
          "ACCOUNT_MISMATCH",
          "SIGN_IN",
          "RATE_LIMIT",
        ].includes(errorCode ?? "")) && (
        <details
          className="cg-consent"
          key={pending ? "pending" : errorCode}
          open={!pending}
        >
          <summary>
            {t(
              "로그인과 플랜 공유 문제 해결",
              "Troubleshoot sign-in and plan sharing",
            )}
          </summary>
          <p>
            {t(
              "브라우저에 데이터 보관 위치 제한이 표시되면 진행 중인 로그인을 취소하고, 사용 가능한 개인 계정이나 다른 워크스페이스를 선택하세요.",
              "If the browser reports a data residency restriction, cancel any pending sign-in and choose an eligible personal or other workspace.",
            )}
          </p>
          <p>
            {t(
              "플랜 사용 승인이 필요해요. 조직에서는 관리자에게 외부 앱 권한과 공유 한도를 확인하세요. 사용 한도에 도달하면 나중에 재시도하세요.",
              "Plan access is required. Ask your admin about app permissions and sharing limits. If you reached a usage limit, retry later.",
            )}
          </p>
          <a
            href="https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("OpenAI 플랜 공유 안내", "OpenAI plan sharing guide")} ↗
          </a>
          {" · "}
          <a
            href="https://admin.openai.com/external-access?app=dynamic_agent&view=scopes"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("관리자 외부 액세스 설정", "Admin external access settings")} ↗
          </a>
        </details>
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
            {state?.registered
              ? t("다시 로그인", "Sign in again")
              : t("ChatGPT로 계속하기", "Continue with ChatGPT")}
          </button>
        )}
        {(active || state?.registered) && !pending && (
          <button
            disabled={disabled}
            className="cg-link"
            onClick={() => {
              if (confirm(removalWarning(t, state?.accountId ?? "")))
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
