import { AdvisorDock } from "./AdvisorDock.tsx";
import { AdvisorMenu } from "./AdvisorMenu.tsx";
import { AdvisorSection } from "./Advisor.tsx";
import { Transfer } from "./Transfer.tsx";
import { languages, resolveLocale } from "../plugin/locale.ts";
import { Setup } from "./Setup.tsx";
import { Usage } from "./Usage.tsx";
import { labels as budgetLabels } from "./Statistics.tsx";
import { Accounts } from "./Accounts.tsx";
import { useId, useState, type ComponentType } from "react";
import { useConnection, type HostLocale } from "./useConnection.ts";
import { Account } from "./Account.tsx";
import { Models } from "./Models.tsx";
import { Diagnostics, Feedback } from "./Diagnostics.tsx";
import { useStylesheet } from "./styles.ts";
import manifest from "../../package.json" with { type: "json" };
import css from "./style.css";
export const inject = ["slots", "locale"];
type Slots = {
  inject: (name: string, fn: () => unknown) => void;
  register: (
    options: Record<string, unknown>,
    component: ComponentType<any>,
  ) => () => void;
};
type Tab = "account" | "models" | "advisor" | "usage";
export function apply(ctx: { slots: Slots; locale?: HostLocale }) {
  function add(name: string, component: ComponentType<any>, options = {}) {
    ctx.slots.inject(name, () =>
      ctx.slots.register(
        { name, id: "chatgpt-connect", ...options },
        component,
      ),
    );
  }
  add("settings.section", () => <Panel host={ctx.locale} />, {
    label: () => "ChatGPT",
    order: 15,
  });
  add("settings.section.icon", Icon);
  add("conversation.input.model.options", (props) => (
    <AdvisorMenu {...props} host={ctx.locale} />
  ));
  add("conversation.input.dock", (props) => (
    <AdvisorDock key={props.sessionId} {...props} host={ctx.locale} />
  ));
  add("settings.models.footer", () => <Panel compact host={ctx.locale} />);
}
function Icon({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      <path d="M8 13a5 5 0 0 0 7.6.6l4-4a5 5 0 0 0-7-7l-2.2 2.2M16 11a5 5 0 0 0-7.6-.6l-4 4a5 5 0 0 0 7 7l2.2-2.2" />
    </svg>
  );
}
function Panel({
  compact = false,
  host,
}: {
  compact?: boolean;
  host?: HostLocale;
}) {
  useStylesheet("panel", css);
  const base = useId();
  const [tab, setTab] = useState<Tab>("account");
  const connection = useConnection(compact, host, tab === "usage");
  const {
    t,
    expanded,
    expand,
    disabled,
    language,
    preference,
    state,
    active,
    pending,
    usage,
  } = connection;
  const favCount = active ? (state?.prefs?.favorites.length ?? 0) : 0;
  const hasUsageAlert =
    Boolean(usage?.alerts.length) ||
    Boolean(usage?.recordingIssue) ||
    Boolean(usage?.progress.some((p) => p.stage >= 50 && p.stage < 100));
  const tabs: [Tab, string][] = [
    ["account", t("ui.tabAccount")],
    ["models", t("ui.tabModels")],
    ["advisor", t("advisor.title")],
    ["usage", t("ui.tabUsage")],
  ];
  function jumpToStep(step: string, root: Element | null) {
    const targetTab: Tab =
      step === "doctor"
        ? "usage"
        : step === "sync" || step === "test"
          ? "models"
          : "account";
    setTab(targetTab);
    setTimeout(() => {
      const button = root?.querySelector<HTMLButtonElement>(
        `button[data-step="${step}"]`,
      );
      button?.focus();
      button?.scrollIntoView({ block: "center" });
    }, 0);
  }
  return (
    <section className="cgpc" lang={t.locale} data-compact={compact}>
      <div className="cg-header">
        <div className="cg-brand">
          <strong>ChatGPT Connect</strong>
          <small className="cg-version">v{manifest.version}</small>
        </div>
        {compact ? (
          <button
            className="cg-link"
            disabled={disabled}
            aria-expanded={expanded}
            aria-controls={expanded ? base : undefined}
            onClick={() => expand(!expanded)}
          >
            {expanded ? t("ui.collapse") : t("ui.manage")}
          </button>
        ) : (
          <select
            className="cg-locale"
            aria-label={t("ui.language")}
            value={preference ?? ""}
            onChange={({ currentTarget }) =>
              language(
                currentTarget.value
                  ? resolveLocale(currentTarget.value)
                  : undefined,
              )
            }
          >
            <option value="">
              {t("ui.auto")} · {languages[t.locale]}
            </option>
            {Object.entries(languages).map(([id, label]) => (
              <option key={id} value={id} lang={id}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>
      {compact && state && (
        <div className="cg-compact-summary">
          {active ? (
            <>
              <strong>{state.prefs?.alias || state.accountId}</strong>
              <span>
                {t("transfer.favorites")} {favCount}
              </span>
              {state.advisor && (
                <span>
                  {t("advisor.title")} · {state.advisor}
                </span>
              )}
            </>
          ) : (
            <span>{t("account.disconnected")}</span>
          )}
        </div>
      )}
      {expanded && compact && (
        <div id={base} className="cg-compact-body">
          <Account {...connection} />
          <Accounts key={state?.accountId} {...connection} />
          <Feedback {...connection} />
        </div>
      )}
      {expanded && !compact && (
        <>
          <div className="cg-tabs" role="tablist" aria-label="ChatGPT Connect">
            {tabs.map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={base + id}
                tabIndex={tab === id ? 0 : -1}
                aria-controls={tab === id ? base : undefined}
                onKeyDown={(event) => {
                  const index = tabs.findIndex(([key]) => key === id);
                  const next = {
                    Home: 0,
                    End: tabs.length - 1,
                    ArrowLeft: (index + tabs.length - 1) % tabs.length,
                    ArrowRight: (index + 1) % tabs.length,
                  }[event.key];
                  if (typeof next !== "number") return;
                  event.preventDefault();
                  event.stopPropagation();
                  setTab(tabs[next][0]);
                  event.currentTarget.parentElement
                    ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
                    [next]?.focus();
                }}
                aria-selected={tab === id}
                onClick={() => setTab(id)}
              >
                {id === "account" && (active || pending) && (
                  <span
                    className="cg-tab-dot"
                    aria-hidden="true"
                    data-tone={pending ? "waiting" : "on"}
                  />
                )}
                {id === "advisor" && state?.advisor && (
                  <span
                    className="cg-tab-dot"
                    aria-hidden="true"
                    data-tone="on"
                  />
                )}
                {id === "usage" && hasUsageAlert && (
                  <span
                    className="cg-tab-dot"
                    aria-hidden="true"
                    data-tone="warn"
                  />
                )}
                <span>{label}</span>
                {id === "models" && favCount > 0 && (
                  <span className="cg-favorites-count" aria-hidden="true">
                    ★ {favCount}
                  </span>
                )}
              </button>
            ))}
          </div>
          <Feedback {...connection} />
          {tab !== "usage" && !!usage?.alerts.length && (
            <p className="cg-alert" role="status">
              {t("usage.reached")} ·{" "}
              {usage.alerts.map((k) => budgetLabels(t)[k]).join(", ")}
            </p>
          )}
          <div
            role="tabpanel"
            id={base}
            aria-labelledby={base + tab}
            tabIndex={0}
            className="cg-tabpanel"
          >
            {tab === "account" && (
              <>
                <Account {...connection} />
                <Setup {...connection} onJump={jumpToStep} />
                <Accounts key={state?.accountId} {...connection} />
                {active && state?.accountId && (
                  <Transfer
                    key={"transfer:" + state.accountId}
                    account={state.accountId}
                    {...connection}
                  />
                )}
              </>
            )}
            {tab === "models" && (
              <Models key={"models:" + state?.accountId} {...connection} />
            )}
            {tab === "advisor" && (
              <AdvisorSection
                {...connection}
                onOpenModels={() => setTab("models")}
              />
            )}
            {tab === "usage" && (
              <>
                {active && state?.accountId && (
                  <Usage
                    key={"usage:" + state.accountId}
                    account={state.accountId}
                    {...connection}
                  />
                )}
                <Diagnostics {...connection} />
              </>
            )}
          </div>
        </>
      )}
      {connection.confirmDialog}
    </section>
  );
}
