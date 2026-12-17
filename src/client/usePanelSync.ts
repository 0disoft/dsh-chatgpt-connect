import { useEffect } from "react";
import { send, type usePanelActions } from "./usePanelActions.ts";
import type { View } from "../plugin/contract.ts";
export function usePanelSync(
  { requests, failures, run }: ReturnType<typeof usePanelActions>,
  state: View | undefined,
  expanded: boolean,
  busy: string,
  managing: boolean,
  error: string,
) {
  const active = state?.connected,
    pending = state?.pending;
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
      clearTimeout(timer);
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
      if (document.hidden) return;
      if (requests.busy) schedule();
      else void poll();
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
}
