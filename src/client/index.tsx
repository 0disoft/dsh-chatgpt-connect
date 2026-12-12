import { Usage } from "./Usage.tsx";
import { Accounts } from "./Accounts.tsx";
import type { ComponentType } from "react";
import { useConnection, languageKey } from "./useConnection.ts";
import { Account } from "./Account.tsx";
import { Models } from "./Models.tsx";
import { Diagnostics, Feedback } from "./Diagnostics.tsx";
import manifest from "../../package.json" with { type: "json" };
import css from "./style.css";
export const inject = ["slots"];
type Slots = {
  inject: (name: string, fn: () => unknown) => void;
  register: (
    options: Record<string, unknown>,
    component: ComponentType<any>,
  ) => () => void;
};
export function apply(ctx: { slots: Slots }) {
  function add(name: string, component: ComponentType<any>, options = {}) {
    ctx.slots.inject(name, () =>
      ctx.slots.register(
        { name, id: "chatgpt-connect", ...options },
        component,
      ),
    );
  }
  add("settings.section", Panel, { label: () => "ChatGPT", order: 15 });
  add("settings.section.icon", Icon);
  add("settings.models.footer", () => <Panel compact />);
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
function Panel({ compact = false }: { compact?: boolean }) {
  const connection = useConnection(compact);
  const { t, ko, expanded, expand, disabled, language } = connection;
  return (
    <section className="cgpc" lang={ko ? "ko" : "en"} data-compact={compact}>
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
            {expanded
              ? t("접기", "Collapse")
              : t("계정 관리", "Manage account")}
          </button>
        ) : (
          <div className="cg-lang">
            {["한국어", "EN"].map((v, i) => (
              <button
                key={v}
                aria-pressed={ko === (i === 0)}
                onClick={() => {
                  language(i === 0);
                  try {
                    localStorage.setItem(languageKey, i === 0 ? "ko" : "en");
                  } catch {}
                }}
              >
                {v}
              </button>
            ))}
          </div>
        )}
      </div>
      {expanded && (
        <>
          {!connection.active && connection.state && !connection.pending && (
            <div className="cg-steps">
              <strong>
                {t("ChatGPT 연결 시작", "Connect your ChatGPT account")}
              </strong>
              <p>
                {t(
                  "1. 로그인하고 워크스페이스 선택 → 2. 모델 동기화 → 3. 채팅에서 ChatGPT Connect 모델 선택",
                  "1. Sign in and select a workspace → 2. Sync models → 3. Choose a ChatGPT Connect model in chat",
                )}
              </p>
            </div>
          )}
          <Account {...connection} />
          <Accounts key={connection.state?.accountId} {...connection} />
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
