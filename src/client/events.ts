import { settingsFetch } from "./requests.ts";

const maxEventBuffer = 64 * 1024;
const defaultIdleTimeoutMs = 60_000;

export async function watchEvents(
  accountId: string,
  signal: AbortSignal,
  onRevision: (revision: number) => void,
  idleTimeoutMs = defaultIdleTimeoutMs,
) {
  const response = await settingsFetch({
    method: "POST",
    signal,
    cache: "no-store",
    redirect: "error",
    headers: {
      accept: "text/event-stream",
      "x-chatgpt-connect": "1",
      "x-connect-action": "events",
      ...(accountId ? { "x-connect-account": accountId } : {}),
    },
  });
  if (
    !response.ok ||
    !response.headers.get("content-type")?.includes("text/event-stream") ||
    !response.body
  ) {
    void response.body?.cancel().catch(() => {});
    throw Error("SSE_UNAVAILABLE");
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let timedOut = false;
  let idleTimer: ReturnType<typeof setTimeout> | undefined;
  const resetIdle = () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      timedOut = true;
      void reader.cancel(Error("SSE_UNAVAILABLE")).catch(() => {});
    }, idleTimeoutMs);
  };
  const cancel = () => {
    void reader.cancel(signal.reason).catch(() => {});
  };
  signal.addEventListener("abort", cancel, { once: true });
  resetIdle();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (timedOut) throw Error("SSE_UNAVAILABLE");
      if (done) break;
      resetIdle();
      if (
        value.byteLength > maxEventBuffer ||
        buffer.length + value.byteLength > maxEventBuffer
      ) {
        void reader.cancel().catch(() => {});
        throw Error("SSE_UNAVAILABLE");
      }
      buffer += decoder.decode(value, { stream: true });
      if (buffer.length > maxEventBuffer) {
        void reader.cancel().catch(() => {});
        throw Error("SSE_UNAVAILABLE");
      }
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() ?? "";
      for (const block of blocks) {
        for (const line of block.split(/\r?\n/)) {
          if (!line.startsWith("data:")) continue;
          try {
            const parsed = JSON.parse(line.slice(5).trim());
            if (
              parsed &&
              typeof parsed.revision === "number" &&
              Number.isSafeInteger(parsed.revision)
            )
              onRevision(parsed.revision);
          } catch {}
        }
      }
    }
  } finally {
    clearTimeout(idleTimer);
    signal.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
}

export function startRevisionWatch(options: {
  accountId: string;
  useSse: boolean;
  getRevision: () => number | undefined;
  pollRevision: (
    signal: AbortSignal,
    since: number | undefined,
  ) => Promise<number>;
  onSseRevision: (revision: number, signal: AbortSignal) => void;
  onPollRevision: (revision: number, signal: AbortSignal) => Promise<unknown>;
  isBusy?: () => boolean;
  onSseState?: (healthy: boolean) => void;
  onReset?: () => void;
  onVisible?: () => void;
}) {
  let stopped = false;
  let sseFailed = !options.useSse;
  let backoff = 0;
  let current: AbortController | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;
  function schedule(ms: number) {
    clearTimeout(timer);
    if (!stopped && !document.hidden) timer = setTimeout(poll, ms);
  }
  async function poll() {
    if (stopped || document.hidden || current) return;
    if (options.isBusy?.()) return schedule(2000);
    const controller = (current = new AbortController());
    const started = performance.now();
    const since = options.getRevision();
    let delay = 2000;
    try {
      if (!sseFailed) {
        options.onSseState?.(true);
        await watchEvents(options.accountId, controller.signal, (value) => {
          if (!controller.signal.aborted)
            options.onSseRevision(value, controller.signal);
        });
        options.onSseState?.(false);
        backoff = 0;
      } else {
        const value = await options.pollRevision(controller.signal, since);
        const elapsed = performance.now() - started;
        if (value !== options.getRevision() || elapsed >= 1000) backoff = 0;
        else backoff = Math.min(4, backoff + 1);
        delay = 2000 * 2 ** backoff;
        if (
          !controller.signal.aborted &&
          !options.isBusy?.() &&
          value !== options.getRevision()
        )
          await options.onPollRevision(value, controller.signal);
      }
    } catch {
      options.onSseState?.(false);
      if (!controller.signal.aborted) {
        if (!sseFailed) sseFailed = true;
        else backoff = Math.min(4, backoff + 1);
        delay = 2000 * 2 ** backoff;
      }
    } finally {
      if (current === controller) {
        current = undefined;
        schedule(Math.max(0, delay - (performance.now() - started)));
      }
    }
  }
  function visibility() {
    clearTimeout(timer);
    backoff = 0;
    options.onReset?.();
    current?.abort();
    current = undefined;
    if (!document.hidden) {
      options.onVisible?.();
      void poll();
    }
  }
  void poll();
  document.addEventListener("visibilitychange", visibility);
  return () => {
    stopped = true;
    options.onSseState?.(false);
    document.removeEventListener("visibilitychange", visibility);
    clearTimeout(timer);
    backoff = 0;
    options.onReset?.();
    current?.abort();
  };
}
