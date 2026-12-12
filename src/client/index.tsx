import { useEffect, useState, useRef, type ComponentType } from "react";
import type { View } from "../plugin/web.ts";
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
async function send(op: string, model = ""): Promise<View> {
  const r = await fetch("./chatgpt-connect/settings", {
    method: "POST",
    headers: {
      "x-chatgpt-connect": "1",
      "x-connect-action": op,
      "x-connect-model": encodeURIComponent(model),
    },
    cache: "no-store",
    redirect: "error",
  });
  if (
    r.status === 404 ||
    !r.headers.get("content-type")?.includes("application/json")
  )
    throw Error("UNAVAILABLE");
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "HOST");
  return data;
}
const languageKey = "dsh-chatgpt-connect.language";
function initial() {
  try {
    const saved = localStorage.getItem(languageKey);
    if (saved) return saved === "ko";
  } catch {}
  return navigator.language.startsWith("ko");
}
function Panel({ compact = false }: { compact?: boolean }) {
  const [ko, language] = useState(initial),
    [state, set] = useState<View>(),
    [busy, work] = useState(""),
    [error, fail] = useState(""),
    [notice, tell] = useState(""),
    [chosen, choose] = useState(""),
    [query, filter] = useState(""),
    [expanded, expand] = useState(!compact);
  const seq = useRef(0);
  const inFlight = useRef(false);
  const authTab = useRef<Window | null>(null);
  const t = (k: string, e: string) => (ko ? k : e);
  const selected =
    state?.models.find((m) => m.id === chosen) ??
    state?.models.find((m) => m.id === "gpt-6.3-astra") ??
    state?.models[0];
  const active = state?.connected;
  const pending = state?.pending;
  const list =
    state?.models.filter((m) =>
      (m.name + " " + m.id).toLowerCase().includes(query.trim().toLowerCase()),
    ) ?? [];
  const errorCode = error || state?.error;
  const errors: Record<string, string> = {
    UNAVAILABLE: t(
      "계정 모드에서만 사용할 수 있어요. 하네스 설정을 확인해 주세요.",
      "Account mode is required. Check your Harness configuration.",
    ),
    KEYRING: t(
      "운영체제 키링을 잠금 해제하고 다시 시도해 주세요.",
      "Unlock your OS keyring and retry.",
    ),
    SIGN_IN: t(
      "로그인을 완료하지 못했어요. 계정과 플랜 권한을 확인해 주세요.",
      "Sign-in failed. Check account and plan permissions.",
    ),
    AUTH: t("인증이 필요해요. 다시 로그인해 주세요.", "Please sign in again."),
    STALE: t(
      "동기화 실패로 마지막 모델 목록을 표시해요.",
      "Sync failed. Showing the last available models.",
    ),
    RATE_LIMIT: t(
      "사용 한도에 도달했어요. 잠시 후 다시 시도해 주세요.",
      "Rate limit reached. Try again later.",
    ),
    POPUP: t(
      "팝업을 허용한 뒤 다시 시도해 주세요.",
      "Allow pop-ups and retry.",
    ),
    REVOKE: t(
      "로컬 로그아웃 완료. ChatGPT 설정에서 앱 연결 해제를 확인해 주세요.",
      "Signed out locally. Check app access in ChatGPT settings.",
    ),
    MISMATCH: t(
      "예상한 응답을 받지 못했어요.",
      "The response did not match the test message.",
    ),
  };
  async function run(op: string, quiet = false) {
    if (quiet && inFlight.current) return;
    inFlight.current = true;
    const ticket = ++seq.current;
    if (!quiet) {
      work(op);
      tell("");
    }
    let popup: Window | null = null;
    try {
      if (op === "cancel") {
        authTab.current?.close();
        authTab.current = null;
      }
      if (op === "login") {
        popup = window.open("about:blank", "_blank");
        if (!popup) throw Error("POPUP");
        popup.opener = null;
        authTab.current = popup;
      }
      const data = await send(op, op === "test" ? selected?.id : "");
      if (ticket !== seq.current) {
        popup?.close();
        return;
      }
      if (popup) {
        if (data.url && new URL(data.url).origin === "https://auth.openai.com")
          popup.location.replace(data.url);
        else popup.close();
      }
      delete data.url;
      set(data);
      if (!quiet || data.error || !["REVOKE", "MISMATCH"].includes(error))
        fail(
          data.revoked === false
            ? "REVOKE"
            : data.verified === false
              ? "MISMATCH"
              : "",
        );
      if (quiet && state?.connected !== data.connected) {
        tell("");
        filter("");
        choose("");
        fail("");
      }
      if (data.verified) tell("verified");
      if (op === "sync" && !data.error) tell("synced");
      if (op === "logout" || op === "forget") {
        filter("");
        choose("");
      }
    } catch (e) {
      popup?.close();
      if (ticket === seq.current) fail(e instanceof Error ? e.message : "HOST");
    } finally {
      if (ticket === seq.current) {
        work("");
        inFlight.current = false;
      }
    }
  }
  useEffect(() => {
    if (expanded) void run("status");
    return () => {
      seq.current++;
    };
  }, [expanded]);
  useEffect(() => {
    if (busy || !expanded) return;
    const tick = setInterval(
      () => {
        if (!document.hidden) void run("status", true);
      },
      pending ? 1500 : 30000,
    );
    return () => clearInterval(tick);
  }, [pending, busy, expanded, active]);
  const disabled = Boolean(busy);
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
    <section className="cgpc" lang={ko ? "ko" : "en"} data-compact={compact}>
      <style>{css}</style>
      <div className="cg-row">
        <strong>ChatGPT Connect</strong>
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
            {active ? (
              <>
                <div className="cg-account">
                  {state.account || t("ChatGPT 계정", "ChatGPT account")}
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
                    {new Date(state.expires).toLocaleString(
                      ko ? "ko-KR" : "en-US",
                    )}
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
                          "이 컴퓨터의 ChatGPT Connect에서 로그아웃할까요?",
                          "Sign out of ChatGPT Connect on this computer?",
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
          <div aria-live="polite">
            {errorCode ? (
              <p className="cg-alert">
                {errors[errorCode] ||
                  t(
                    "연결을 확인할 수 없어요. 하네스와 네트워크를 확인해 주세요.",
                    "Check your Harness connection and network.",
                  )}
              </p>
            ) : notice ? (
              <p className="cg-good">
                {notice === "verified"
                  ? t("응답 테스트 통과", "Response verified")
                  : t("모델 목록을 동기화했어요.", "Models synced.")}
              </p>
            ) : busy ? (
              <p>{t("처리 중…", "Working…")}</p>
            ) : null}
          </div>
          {active && (
            <>
              <div className="cg-row">
                <strong>
                  {t("사용 가능한 모델", "Available models")} ·{" "}
                  {state.models.length}
                </strong>
                <button disabled={disabled} onClick={() => run("sync")}>
                  {t("동기화", "Sync models")}
                </button>
              </div>
              {state.updated && (
                <div className="cg-muted">
                  {t("최근 동기화", "Last synced")}{" "}
                  {new Date(state.updated).toLocaleString(
                    ko ? "ko-KR" : "en-US",
                  )}
                </div>
              )}
              {state.models.length > 0 ? (
                <>
                  <input
                    value={query}
                    type="search"
                    aria-label={t("모델 검색", "Search models")}
                    placeholder={t("모델 검색", "Search models")}
                    onChange={(e) => filter(e.target.value)}
                  />
                  <div className="cg-list">
                    {list.map((m) => (
                      <div key={m.id}>
                        <b>{m.name}</b>
                        <div className="cg-muted">
                          {[
                            m.id,
                            m.context
                              ? t(
                                  m.context.toLocaleString() + " 토큰",
                                  m.context.toLocaleString() + " tokens",
                                )
                              : null,
                            m.efforts.join(" / "),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </div>
                      </div>
                    ))}
                    {!list.length && (
                      <p>{t("검색 결과가 없어요.", "No matching models.")}</p>
                    )}
                  </div>
                  <strong>{t("연결 진단", "Connection test")}</strong>
                  <p className="cg-muted">
                    {t(
                      "요청 1회가 플랜 한도나 크레딧을 사용해요. 기본 모델은 유지돼요.",
                      "One short request uses plan allowance or credits. Your chat model stays unchanged.",
                    )}
                  </p>
                  <div className="cg-actions">
                    <select
                      aria-label={t("테스트 모델", "Test model")}
                      disabled={disabled}
                      value={selected?.id}
                      onChange={(e) => {
                        choose(e.target.value);
                        tell("");
                      }}
                    >
                      {state.models.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                    <button
                      disabled={disabled}
                      className="cg-main"
                      onClick={() => {
                        if (
                          confirm(
                            t(
                              "선택한 모델에 테스트 요청을 한 번 보낼까요?",
                              "Send one test request to the selected model?",
                            ),
                          )
                        )
                          void run("test");
                      }}
                    >
                      {t("응답 테스트", "Test response")}
                    </button>
                  </div>
                </>
              ) : (
                <p>
                  {t(
                    "사용할 수 있는 모델이 없어요. 플랜 권한을 확인해 주세요.",
                    "No models available. Check your plan access.",
                  )}
                </p>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
