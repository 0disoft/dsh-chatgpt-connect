import type { ConnectionState } from "./useConnection.ts";
export function removalWarning(t: ConnectionState["t"], id: string) {
  return id + "\n\n" + t("account.confirmForget");
}
export function Account({
  t,
  ask,
  state,
  pending,
  active,
  errorCode,
  disabled,
  run,
}: ConnectionState) {
  const status = pending
    ? t("account.awaiting")
    : active
      ? t("account.connected")
      : state
        ? t("account.disconnected")
        : errorCode
          ? t("account.unavailable")
          : t("account.checking");
  return (
    <div className="cg-section cg-identity">
      <div className="cg-row cg-identity-heading">
        {active && state && (
          <div className="cg-account">
            {state.prefs?.alias || state.account || t("account.title")}
            {state.prefs?.alias && state.account && (
              <small className="cg-muted"> · {state.account}</small>
            )}
          </div>
        )}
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
          {t("account.refresh")}
        </button>
      </div>
      {state?.accountId && (
        <span className="cg-muted cg-account-id">
          {t("account.id")} · <b>{state.accountId}</b>
        </span>
      )}
      {active && state ? (
        <div className="cg-account-block">
          <div className="cg-secondary">
            {state.business ? "ChatGPT Business" : t("account.planGranted")} ·{" "}
            {t("account.autoRefresh")}
          </div>
          {state.expires && (
            <div className="cg-muted">
              {t("account.expires")}{" "}
              {new Date(state.expires).toLocaleString(t.locale)}
            </div>
          )}
        </div>
      ) : (
        <p className="cg-secondary">
          {pending ? t("account.completeSignIn") : t("account.planDescription")}
        </p>
      )}
      {state?.adding && (
        <p>
          {t("account.waiting")} · {state.adding}
        </p>
      )}
      {state?.registered && !active && !pending && (
        <p className="cg-muted">{t("account.consentHelp")}</p>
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
        <section className="cg-consent" key={pending ? "pending" : errorCode}>
          <h3>{t("account.troubleshoot")}</h3>
          <p>{t("account.residency")}</p>
          <p>{t("account.planRequired")}</p>
          <div className="cg-row cg-row-start">
            <a
              href="https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("account.sharingHelp")} ↗
            </a>
            <a
              href="https://admin.openai.com/external-access?app=dynamic_agent&view=scopes"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("account.adminHelp")} ↗
            </a>
          </div>
        </section>
      )}
      <div className="cg-actions cg-identity-actions">
        {pending ? (
          <button onClick={() => run("cancel")} disabled={disabled}>
            {t("account.cancelSignIn")}
          </button>
        ) : active ? (
          <button
            disabled={disabled}
            onClick={async () => {
              if (await ask(t("account.confirmLogout"))) void run("logout");
            }}
          >
            {t("account.logout")}
          </button>
        ) : (
          <button
            data-step="login"
            disabled={disabled || !state}
            className="cg-main"
            onClick={() => run("login")}
          >
            {state?.registered ? t("account.reconnect") : t("account.signIn")}
          </button>
        )}
        {(active || state?.registered) && !pending && (
          <button
            disabled={disabled}
            className="cg-link cg-forget"
            onClick={async () => {
              if (await ask(removalWarning(t, state?.accountId ?? "")))
                void run("forget");
            }}
          >
            {t("account.forget")}
          </button>
        )}
      </div>
    </div>
  );
}
