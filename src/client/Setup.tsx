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
  const envTone = failed
    ? "warn"
    : environment?.every((x) => x === "ok")
      ? "ok"
      : undefined;
  const loginTone = signedIn ? "ok" : undefined;
  const sharingTone = signedIn
    ? "ok"
    : errorCode === "PLAN_RESIDENCY_RESTRICTED" ||
        errorCode === "PLAN_NOT_GRANTED"
      ? "warn"
      : undefined;
  const discoveryTone =
    state?.models.length && state.error !== "STALE" ? "ok" : undefined;
  const probeTone = (kind: "text" | "tool") => {
    const result = selected?.checks?.[kind];
    if (!result) return undefined;
    return result.passed ? "ok" : "warn";
  };
  return (
    <section className="cg-steps">
      <div className="cg-row">
        <h3>{complete ? t("setup.choose") : t("setup.title")}</h3>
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
      </div>
      <p className="cg-secondary">{t("setup.route")}</p>
      {selected && (
        <p className="cg-muted">
          {t("models.testModel")} · <b>{selected.id}</b>
        </p>
      )}
      <ul>
        <li data-tone={loginTone}>
          {t("diagnostics.signIn")} —{" "}
          {verifying
            ? t("setup.waiting")
            : signedIn
              ? t("setup.approved")
              : t("setup.loginRequired")}
        </li>
        <li data-tone={sharingTone}>
          {t("setup.sharing")} —{" "}
          {signedIn
            ? t("setup.approved")
            : errorCode === "PLAN_RESIDENCY_RESTRICTED" ||
                errorCode === "PLAN_NOT_GRANTED"
              ? t("setup.denied")
              : t("setup.unknown")}
        </li>
        <li data-tone={envTone}>
          {t("setup.providers")} —{" "}
          {failed
            ? t("setup.failures")
            : environment?.every((x) => x === "ok")
              ? t("setup.passed")
              : t("setup.run")}
        </li>
        <li data-tone={discoveryTone}>
          {t("setup.discovery")} — {state?.models.length ?? 0}
          {state?.error === "STALE" && t("setup.cached")}
        </li>
        <li data-tone={probeTone("text")}>
          {t("setup.response")} — {probe("text")}
        </li>
        <li data-tone={probeTone("tool")}>
          {t("models.testTool")} — {probe("tool")}
        </li>
      </ul>
      <p className="cg-note">{t("setup.cost")}</p>
    </section>
  );
}
