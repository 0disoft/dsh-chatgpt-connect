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
