import { AdvisorMenu } from "./AdvisorMenu.tsx";
import { Transfer } from "./Transfer.tsx";
import { languages, resolveLocale } from "../plugin/locale.ts";
import { Setup } from "./Setup.tsx";
import { Usage } from "./Usage.tsx";
import { Accounts } from "./Accounts.tsx";
import type { ComponentType } from "react";
import { useConnection, type HostLocale } from "./useConnection.ts";
import { Account } from "./Account.tsx";
import { Models } from "./Models.tsx";
import { Diagnostics, Feedback } from "./Diagnostics.tsx";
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
  const connection = useConnection(compact, host);
  const { t, expanded, expand, disabled, language, preference } = connection;
  return (
    <section className="cgpc" lang={t.locale} data-compact={compact}>
      <style>{css}</style>
      <div className="cg-row">
        <strong>
          ChatGPT Connect{" "}
          <small className="cg-muted">v{manifest.version}</small>
        </strong>
        {compact ? (
          <button
            className="cg-link"
            disabled={disabled}
            aria-expanded={expanded}
            onClick={() => expand(!expanded)}
          >
            {expanded ? t("ui.collapse") : t("ui.manage")}
          </button>
        ) : (
          <div className="cg-lang">
            <button
              aria-pressed={!preference}
              onClick={() => language(undefined)}
            >
              {t("ui.auto")}
            </button>
            {Object.entries(languages).map(([id, v]) => (
              <button
                key={v}
                lang={id}
                aria-pressed={preference === id}
                onClick={() => language(resolveLocale(id))}
              >
                {v}
              </button>
            ))}
          </div>
        )}
      </div>
      {expanded && (
        <>
          {!compact && <Setup {...connection} />}
          <Account {...connection} />
          <Accounts key={connection.state?.accountId} {...connection} />
          {!compact && connection.active && connection.state?.accountId && (
            <Transfer
              key={"transfer:" + connection.state.accountId}
              account={connection.state.accountId}
              {...connection}
            />
          )}
          <Feedback {...connection} />
          {connection.active && connection.state?.accountId && (
            <Usage
              key={"usage:" + connection.state.accountId}
              account={connection.state.accountId}
              {...connection}
            />
          )}
          <Models
            key={"models:" + connection.state?.accountId}
            {...connection}
          />
          <Diagnostics {...connection} />
        </>
      )}
    </section>
  );
}
