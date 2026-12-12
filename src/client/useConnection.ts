import { translator, resolveLocale, type Locale } from "../plugin/locale.ts";
import { panelRequests, confirmProfile } from "./requests.ts";
import {
  rankModels,
  requestHeaders,
  usesSelectedModel,
  type Action,
  type Reply,
  type PanelArgs,
} from "../plugin/contract.ts";
import { transition, initialState } from "./connectionState.ts";
import { useState, useReducer, useRef, useEffect } from "react";
import { publicCode } from "../plugin/errors.ts";
export async function send<A extends Action>(
  op: A,
  signal: AbortSignal,
  accountId = "",
  target = "",
  label = "",
  showAccounts = false,
  since?: number,
): Promise<Reply<A>> {
  const r = await fetch("./chatgpt-connect/settings", {
    method: "POST",
    signal,
    headers: requestHeaders(op, accountId, target, label, showAccounts, since),
    cache: "no-store",
    redirect: "error",
  });
  if (
    r.status === 404 ||
    !r.headers.get("content-type")?.includes("application/json")
  )
    throw Error("UNAVAILABLE");
  const data = await r.json();
  if (!r.ok)
    throw Object.assign(Error(data.error || "HOST"), {
      retrySeconds: data.retrySeconds,
    });
  return data;
}
const languageKey = "dsh-chatgpt-connect.language";
export type HostLocale = {
  getLocale(): { active: string; locales: readonly { id: string }[] };
  subscribe(listener: () => void): () => void;
};
function savedLanguage() {
  try {
    const saved = localStorage.getItem(languageKey);
    if (saved) return resolveLocale(saved);
  } catch {}
}
function hostLanguage(host?: HostLocale) {
  const browser = resolveLocale(navigator.language);
  const snapshot = host?.getLocale();
  if (!snapshot) return browser;
  const active = resolveLocale(snapshot.active);
  // Harness may fall back to English when no language pack covers the browser.
  return active === "en" &&
    !snapshot.locales.some(({ id }) => resolveLocale(id) === browser)
    ? browser
    : active;
}
export function useConnection(compact: boolean, host?: HostLocale) {
  const [preference, setPreference] = useState(savedLanguage);
  const [automatic, setAutomatic] = useState(() => hostLanguage(host));
  useEffect(
    () => host?.subscribe(() => setAutomatic(hostLanguage(host))),
    [host],
  );
  function language(next?: Locale) {
    setPreference(next);
    try {
      if (next) localStorage.setItem(languageKey, next);
      else localStorage.removeItem(languageKey);
    } catch {}
  }
  const listKey =
    "dsh-chatgpt-connect.accounts." + (compact ? "footer" : "panel");
  const locale = preference ?? automatic,
    [expanded, expand] = useState(!compact);
  const [
    {
      state,
      report,
      busy,
      error,
      retrySeconds,
      notice,
      chosen,
      query,
      managing,
    },
    dispatch,
  ] = useReducer(transition, initialState, (base) => {
    try {
      return { ...base, managing: sessionStorage.getItem(listKey) === "open" };
    } catch {
      return base;
    }
  });
  useEffect(() => {
    try {
      if (managing) sessionStorage.setItem(listKey, "open");
      else sessionStorage.removeItem(listKey);
    } catch {}
  }, [managing, listKey]);
  const manage = (value: boolean) => dispatch({ type: "manage", value });
  const filter = (value: string) => dispatch({ type: "query", value });
  const choose = (value: string) => dispatch({ type: "chosen", value });
  const tell = (value: string) => dispatch({ type: "notice", value });
  const [requests] = useState(panelRequests);
  const failures = useRef(0);
  const authTab = useRef<Window | null>(null);
  const t = translator(locale);
  const selected =
    state?.models.find((m) => m.id === chosen) ??
    state?.models.find((m) => m.id === state.prefs?.recent[0]) ??
    state?.models[0];
  const active = state?.connected;
  const pending = state?.pending;
  const list =
    state?.models.filter((m) =>
      (m.name + " " + m.id).toLowerCase().includes(query.trim().toLowerCase()),
    ) ?? [];
  if (state?.prefs)
    rankModels(list, [...state.prefs.favorites, ...state.prefs.recent]);
  const errorCode = error || state?.error;
  async function run(...args: PanelArgs) {
    const [op, quiet = false, target = "", label = ""] = args;
    const signal = requests.start(quiet);
    if (!signal) return;
    if (!quiet) {
      dispatch({ type: "begin", op });
    }
    let popup: Window | null = null;
    try {
      if (op === "cancel") {
        authTab.current?.close();
        authTab.current = null;
      }
      if (["login", "add", "reconnect"].includes(op)) {
        popup = window.open("about:blank", "_blank");
        if (!popup) throw Error("POPUP");
        popup.opener = null;
        authTab.current = popup;
      }
      let data = await send(
        op,
        signal,
        state?.accountId,
        usesSelectedModel(op) ? selected?.id : target,
        label,
        managing || op === "accounts",
      );
      if (data.switched) {
        data = await confirmProfile(data.switched, signal, (readSignal) =>
          send("status", readSignal, "", "", "", true),
        );
      }
      if (signal.aborted) {
        popup?.close();
        return;
      }
      failures.current = 0;
      if (popup) {
        if (data.url && new URL(data.url).origin === "https://auth.openai.com")
          popup.location.replace(data.url);
        else popup.close();
      }
      delete data.url;
      dispatch({ type: "result", op, data, quiet });
      if (op === "configure" && !data.error) choose(target);
      return true;
    } catch (e) {
      popup?.close();
      if (!signal.aborted) {
        failures.current++;
        const wait =
          e instanceof Error && "retrySeconds" in e
            ? e.retrySeconds
            : undefined;
        dispatch({
          type: "failed",
          error: publicCode(e),
          retrySeconds:
            typeof wait === "number" && Number.isSafeInteger(wait) && wait > 0
              ? wait
              : undefined,
        });
      }
    } finally {
      if (requests.finish(signal) && !quiet) dispatch({ type: "end" });
    }
  }
  useEffect(() => {
    if (expanded) void run("status");
    return () => {
      requests.dispose();
    };
  }, [expanded]);
  useEffect(() => {
    if (busy || !expanded) return;
    let stopped = false,
      timer: ReturnType<typeof setTimeout>;
    function schedule() {
      if (stopped || document.hidden) return;
      const delay = failures.current
        ? Math.min(120000, 5000 * 2 ** Math.min(5, failures.current - 1))
        : pending
          ? 1500
          : active
            ? Math.max(
                5000,
                Math.min(
                  60000,
                  (state?.expires ?? Infinity) - Date.now() - 120000,
                ),
              )
            : 30000;
      timer = setTimeout(poll, delay);
    }
    async function poll() {
      if (stopped || document.hidden) return;
      clearTimeout(timer);
      await run("status", true);
      schedule();
    }
    function visibility() {
      clearTimeout(timer);
      if (!document.hidden && !requests.busy) void poll();
    }
    schedule();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [
    pending,
    busy,
    expanded,
    active,
    state?.expires,
    state?.accountId,
    managing,
    error,
  ]);
  // Check only the registration revision while visible. A change reuses the
  // loaded catalog without moving its network refresh deadline.
  useEffect(() => {
    const id = state?.accountId,
      revision = state?.revision;
    if (
      !expanded ||
      !active ||
      pending ||
      busy ||
      !id ||
      revision === undefined
    )
      return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let current: AbortController | undefined;
    let stopped = false;
    function schedule(ms: number) {
      if (!stopped && !document.hidden) timer = setTimeout(poll, ms);
    }
    async function poll() {
      if (stopped || document.hidden || current) return;
      if (requests.busy) return schedule(2000);
      const controller = (current = new AbortController());
      const started = performance.now();
      try {
        const value = await send(
          "revision",
          controller.signal,
          id,
          "",
          "",
          false,
          revision,
        );
        if (!controller.signal.aborted && !requests.busy && value !== revision)
          await run("local", true);
      } catch {
        // Older servers may also return an immediate revision.
      } finally {
        if (current === controller) {
          current = undefined;
          schedule(Math.max(0, 2000 - (performance.now() - started)));
        }
      }
    }
    function visibility() {
      clearTimeout(timer);
      current?.abort();
      current = undefined;
      if (!document.hidden) void poll();
    }
    void poll();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", visibility);
      clearTimeout(timer);
      current?.abort();
    };
  }, [
    expanded,
    active,
    pending,
    busy,
    state?.accountId,
    state?.revision,
    managing,
  ]);
  const disabled = Boolean(busy);
  const [stats, setStats] = useState<{
    account: string;
    data?: import("../plugin/meter.ts").UsageReport;
  }>();
  const usage =
    active && stats?.account === state?.accountId ? stats?.data : undefined;

  return {
    t,
    usage,
    setStats,
    managing,
    manage,
    state,
    language,
    preference,
    disabled,
    active,
    pending,
    busy,
    run,
    expanded,
    expand,
    notice,
    errorCode,
    retrySeconds,
    query,
    filter,
    list,
    selected,
    choose,
    tell,
    report,
  };
}
export type ConnectionState = ReturnType<typeof useConnection>;
