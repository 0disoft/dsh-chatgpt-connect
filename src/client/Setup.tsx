import type { ConnectionState } from "./useConnection.ts";

export function Setup({
  t,
  state,
  report,
  pending,
  disabled,
  selected,
  errorCode,
  onJump,
}: ConnectionState & {
  onJump?: (step: string, root: Element | null) => void;
}) {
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
    ? ["doctor", t("setup.review")]
    : !state.connected
      ? ["login", t("setup.signIn")]
      : !ready
        ? ["sync", t("setup.sync")]
        : ["test", t("setup.test")];
  const signedIn = !!state?.connected;
  const verifying = pending && !state?.adding;
  const probe = (kind: "text" | "tool") => {
    const result = selected?.checks?.[kind];
    if (!result) return t("catalog.untested");
    return result.passed ? t("catalog.passed") : t("setup.failed");
  };
  const complete = ready && !issue && !pending && !report?.error;
  return (
    <details className="cg-steps" key={String(complete)} open={!complete}>
      <summary>
        {complete ? (
          <>
            {t("setup.choose")}{" "}
            {selected && (
              <small className="cg-probe-summary">
                {selected.id} · {t("setup.response")} {probe("text")} ·{" "}
                {t("catalog.tool")} {probe("tool")}
              </small>
            )}
          </>
        ) : (
          t("setup.title")
        )}
      </summary>
      <p>{t("setup.route")}</p>
      <ol>
        <li>
          {t("setup.providers")} —{" "}
          {failed
            ? t("setup.failures")
            : environment?.every((x) => x === "ok")
              ? t("setup.passed")
              : t("setup.run")}
        </li>
        <li>
          {t("diagnostics.signIn")} —{" "}
          {verifying
            ? t("setup.waiting")
            : signedIn
              ? t("setup.approved")
              : t("setup.loginRequired")}
        </li>
        <li>
          {t("setup.sharing")} —{" "}
          {signedIn
            ? t("setup.approved")
            : errorCode === "PLAN_RESIDENCY_RESTRICTED" ||
                errorCode === "PLAN_NOT_GRANTED"
              ? t("setup.denied")
              : t("setup.unknown")}
        </li>
        <li>
          {t("setup.discovery")} — {state?.models.length ?? 0}
          {state?.error === "STALE" && t("setup.cached")}
        </li>
        <li>
          {t("setup.response")} — {probe("text")}
        </li>
        <li>
          {t("models.testTool")} — {probe("tool")}
        </li>
      </ol>
      {selected && (
        <p>
          {t("models.testModel")} · <b>{selected.id}</b>
        </p>
      )}
      <p>{t("setup.cost")}</p>
      {!pending && (
        <button
          type="button"
          disabled={disabled}
          onClick={(event) => {
            const root = event.currentTarget.closest(".cgpc");
            if (onJump) {
              onJump(target, root);
              return;
            }
            const button = root?.querySelector<HTMLButtonElement>(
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
