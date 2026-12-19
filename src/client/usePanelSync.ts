import { useEffect, useRef } from "react";
import { send, type usePanelActions } from "./usePanelActions.ts";
import { watchEvents } from "./events.ts";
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
    pending = state?.pending,
    hasRevision = state?.revision !== undefined;
  const revisionRef = useRef<number | undefined>(undefined);
  const busyRef = useRef("");
  revisionRef.current = state?.revision;
  busyRef.current = busy;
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
    error,
  ]);
  // Prefer SSE push when supported by the server; fall back to revision long-poll.
  useEffect(() => {
    const id = state?.accountId,
      useSse = state?.events === true;
    if (
      !expanded ||
      !active ||
      pending ||
      !id ||
      !hasRevision
    )
      return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let pendingRev: number | undefined;
    let current: AbortController | undefined;
    let stopped = false;
    let sseFailed = !useSse;
    function schedule(ms: number) {
      if (!stopped && !document.hidden) timer = setTimeout(poll, ms);
    }
    function flushRevision(value: number) {
      if (stopped || value === revisionRef.current) return;
      if (busyRef.current || requests.busy) {
        pendingRev = value;
        clearTimeout(retryTimer);
        retryTimer = setTimeout(() => {
          if (pendingRev !== undefined) flushRevision(pendingRev);
        }, 250);
        return;
      }
      pendingRev = undefined;
      clearTimeout(retryTimer);
      void run("local", true);
    }
    async function poll() {
      if (stopped || document.hidden || current) return;
      if (busyRef.current || requests.busy) return schedule(2000);
      const controller = (current = new AbortController());
      const started = performance.now();
      const since = revisionRef.current;
      try {
        if (!sseFailed) {
          await watchEvents(id!, controller.signal, (value) => {
            if (!controller.signal.aborted) flushRevision(value);
          });
        } else {
          const value = await send(
            "revision",
            controller.signal,
            id,
            "",
            "",
            false,
            since,
          );
          if (
            !controller.signal.aborted &&
            !busyRef.current &&
            !requests.busy &&
            value !== revisionRef.current
          )
            await run("local", true);
        }
      } catch {
        if (!controller.signal.aborted && !sseFailed) sseFailed = true;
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
      clearTimeout(retryTimer);
      pendingRev = undefined;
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
      clearTimeout(retryTimer);
      pendingRev = undefined;
      current?.abort();
    };
  }, [
    expanded,
    active,
    pending,
    state?.accountId,
    hasRevision,
    state?.events,
  ]);
}
