import { useEffect, useRef } from "react";
import { send, type usePanelActions } from "./usePanelActions.ts";
import { startRevisionWatch } from "./events.ts";
import type { View } from "../plugin/contract.ts";
export function usePanelSync(
  { requests, failures, run }: ReturnType<typeof usePanelActions>,
  state: View | undefined,
  expanded: boolean,
  busy: string,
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
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let pendingRev: number | undefined;
    let disposed = false;
    function clearDeferred() {
      clearTimeout(retryTimer);
      pendingRev = undefined;
    }
    function flushRevision(value: number) {
      if (disposed || value === revisionRef.current) return;
      if (busyRef.current || requests.busy) {
        pendingRev = value;
        clearTimeout(retryTimer);
        retryTimer = setTimeout(() => {
          if (pendingRev !== undefined) flushRevision(pendingRev);
        }, 250);
        return;
      }
      clearDeferred();
      void run("local", true);
    }
    const stop = startRevisionWatch({
      accountId: id,
      useSse,
      getRevision: () => revisionRef.current,
      pollRevision: (signal, since) =>
        send("revision", signal, id, "", "", false, since),
      onSseRevision: (value) => flushRevision(value),
      onPollRevision: () => run("local", true),
      isBusy: () => Boolean(busyRef.current || requests.busy),
      onReset: clearDeferred,
    });
    return () => {
      disposed = true;
      stop();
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
