import {
  rankModels,
  requestHeaders,
  type Action,
  type PanelArgs,
} from "../plugin/contract.ts";
import { transition, initialState } from "./connectionState.ts";
import { useState, useReducer, useRef, useEffect } from "react";
import type { View } from "../plugin/contract.ts";
import { publicCode } from "../plugin/errors.ts";
type Reply<A extends Action> = A extends "revision"
  ? number
  : A extends "usage" | "clear-usage" | "budget"
    ? import("../plugin/meter.ts").UsageReport
    : View;
export async function send<A extends Action>(
  op: A,
  signal: AbortSignal,
  accountId = "",
  target = "",
  label = "",
  showAccounts = false,
): Promise<Reply<A>> {
  const r = await fetch("./chatgpt-connect/settings", {
    method: "POST",
    signal,
    headers: requestHeaders(op, accountId, target, label, showAccounts),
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
export const languageKey = "dsh-chatgpt-connect.language";
function initial() {
  try {
    const saved = localStorage.getItem(languageKey);
    if (saved) return saved === "ko";
  } catch {}
  return navigator.language.startsWith("ko");
}
export function useConnection(compact: boolean) {
  const [ko, language] = useState(initial),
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
  ] = useReducer(transition, initialState);
  const manage = (value: boolean) => dispatch({ type: "manage", value });
  const filter = (value: string) => dispatch({ type: "query", value });
  const choose = (value: string) => dispatch({ type: "chosen", value });
  const tell = (value: string) => dispatch({ type: "notice", value });
  const seq = useRef(0);
  const inFlight = useRef(false);
  const request = useRef<AbortController | null>(null);
  const failures = useRef(0);
  const authTab = useRef<Window | null>(null);
  const t = (k: string, e: string) => (ko ? k : e);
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
    if (quiet && inFlight.current) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    inFlight.current = true;
    const ticket = ++seq.current;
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
        controller.signal,
        state?.accountId,
        op === "test" ? selected?.id : target,
        label,
        managing || op === "accounts",
      );
      if (data.switched) {
        const id = data.switched;
        // The settings owner is replaced when DSH reconciles the profile.
        for (let i = 0; i < 12; i++) {
          if (controller.signal.aborted) return;
          try {
            const next = await send(
              "status",
              controller.signal,
              "",
              "",
              "",
              true,
            );
            if (next.accountId === id) {
              data = next;
              break;
            }
          } catch {}
          await new Promise((r) => setTimeout(r, 250));
        }
        if (data.switched) throw Error("SESSION_CHANGED");
      }
      if (ticket !== seq.current) {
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
    } catch (e) {
      popup?.close();
      if (ticket === seq.current) {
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
      if (ticket === seq.current) {
        request.current = null;
        dispatch({ type: "end" });
        inFlight.current = false;
      }
    }
  }
  useEffect(() => {
    if (expanded) void run("status");
    return () => {
      seq.current++;
      request.current?.abort();
      inFlight.current = false;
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
      if (!document.hidden && !inFlight.current) void poll();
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
    const controller = new AbortController();
    let checking = false;
    async function poll() {
      if (document.hidden || checking || inFlight.current) return;
      checking = true;
      try {
        const current = await send("revision", controller.signal, id);
        if (!controller.signal.aborted && current !== revision)
          await run("local", true);
      } catch {
      } finally {
        checking = false;
      }
    }
    const timer = setInterval(poll, 2000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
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
    ko,
    language,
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
