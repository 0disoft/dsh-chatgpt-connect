import { utcDay } from "../plugin/usage-period.ts";
import type { Action, View } from "../plugin/contract.ts";

export function isDesktop() {
  const boot = Reflect.get(globalThis, "dshDesktopBoot");
  return typeof boot?.ready === "function" && typeof boot?.failed === "function";
}

export function settingsFetch(init: RequestInit) {
  const headers = new Headers(init.headers);
  if (isDesktop()) headers.set("x-chatgpt-desktop", "1");
  return fetch("./chatgpt-connect/settings", { ...init, headers });
}

// Keep the deadline active until the response body has been consumed.
export async function withPanelDeadline<T>(
  op: Action | "transfer",
  owner: AbortSignal,
  request: (signal: AbortSignal) => Promise<T>,
) {
  owner.throwIfAborted();
  const deadline = new AbortController();
  const signal = AbortSignal.any([owner, deadline.signal]);
  // Allow the host's 15s revision wait and 60s/120s model checks to finish.
  const ms =
    op === "revision"
      ? 30000
      : op === "test-tool" || op === "test"
        ? 180000
        : 90000;
  const timer = setTimeout(() => deadline.abort(Error("TIMEOUT")), ms);
  try {
    return await request(signal);
  } catch (error) {
    signal.throwIfAborted();
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

// The signal identifies one request, including its read-only reconciliation.
export function panelRequests() {
  let current: { controller: AbortController; quiet: boolean } | undefined;
  return {
    get busy() {
      return !!current;
    },
    start(quiet: boolean) {
      if (current && (quiet || !current.quiet)) return;
      current?.controller.abort();
      current = { controller: new AbortController(), quiet };
      return current.controller.signal;
    },
    finish(signal: AbortSignal) {
      if (signal !== current?.controller.signal) return false;
      current = undefined;
      return true;
    },
    dispose() {
      current?.controller.abort();
      current = undefined;
    },
  };
}

export async function confirmProfile(
  id: string,
  owner: AbortSignal,
  status: (signal: AbortSignal) => Promise<View>,
  timeout = 12000,
) {
  const signal = AbortSignal.any([owner, AbortSignal.timeout(timeout)]);
  // A successful write can precede the new Harness settings handler.
  while (!signal.aborted) {
    try {
      const view = await status(signal);
      if (!signal.aborted && view.accountId === id) return view;
    } catch (error) {
      if (
        !signal.aborted &&
        (!(error instanceof Error) ||
          !["UNAVAILABLE", "SESSION_CHANGED"].includes(error.message)) &&
        !(error instanceof TypeError)
      )
        throw error;
    }
    if (signal.aborted) break;
    await new Promise<void>((resolve) => {
      function done() {
        clearTimeout(timer);
        signal.removeEventListener("abort", done);
        resolve();
      }
      const timer = setTimeout(done, 250);
      signal.addEventListener("abort", done, { once: true });
    });
  }
  owner.throwIfAborted();
  throw Error("SESSION_CHANGED");
}

function statusFallbackCode(status: number) {
  if (status === 401 || status === 403) return "AUTH";
  if (status === 404 || status === 503) return "UNAVAILABLE";
  if (status === 429) return "RATE_LIMIT";
  if (status === 504) return "TIMEOUT";
  return "SERVER";
}

export async function readJsonReply(response: Response) {
  if (
    response.status === 404 ||
    !response.headers.get("content-type")?.includes("application/json")
  )
    throw Error("UNAVAILABLE");
  let data;
  try {
    data = await response.json();
  } catch {
    throw Error(response.ok ? "MALFORMED_RESPONSE" : "UNAVAILABLE");
  }
  if (!response.ok) {
    const code =
      data && typeof data === "object" && typeof data.error === "string" && data.error
        ? data.error
        : statusFallbackCode(response.status);
    const retrySeconds =
      data && typeof data === "object" ? data.retrySeconds : undefined;
    throw Object.assign(Error(code), { retrySeconds });
  }
  return data;
}

export function downloadBlob(filename: string, text: string, type: string) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([text], { type }));
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function usageCacheKey(
  account: string,
  days: number,
  state?: Pick<View, "revision" | "checkedAt">,
) {
  return `${account}:${days}:${utcDay(Date.now())}:${state?.revision ?? ""}:${state?.checkedAt ?? ""}`;
}
