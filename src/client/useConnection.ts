import { useState, useRef, useEffect } from "react";
import type { View } from "../plugin/web.ts";
import { publicCode } from "../plugin/errors.ts";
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
    [state, set] = useState<View>(),
    [report, setReport] = useState<View["report"]>(),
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
    state?.models.find((m) => m.id === chosen) ?? state?.models[0];
  const active = state?.connected;
  const pending = state?.pending;
  const list =
    state?.models.filter((m) =>
      (m.name + " " + m.id).toLowerCase().includes(query.trim().toLowerCase()),
    ) ?? [];
  const errorCode = error || state?.error;
  async function run(op: string, quiet = false) {
    if (quiet && inFlight.current) return;
    inFlight.current = true;
    const ticket = ++seq.current;
    if (!quiet) {
      setReport(undefined);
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
      if (op === "doctor") {
        setReport(data.report);
        fail("");
        return;
      }
      if (!quiet || state?.connected !== data.connected) setReport(undefined);
      set(data);
      if (
        !quiet ||
        data.error ||
        !["REVOCATION_UNCONFIRMED", "MISMATCH"].includes(error)
      )
        fail(
          data.revoked === false
            ? "REVOCATION_UNCONFIRMED"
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
      if (ticket === seq.current) fail(publicCode(e));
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

  return {
    t,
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
