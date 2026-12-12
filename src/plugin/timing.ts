import { LlmError } from "@deepseek-ai/dsh-llm";

// Fetch settles at headers, not at TCP connect. The first SSE event and
// subsequent progress have independent budgets under a fixed overall limit.
export const limits = {
  headers: 90000,
  first: 180000,
  idle: 180000,
  total: 1200000,
};
export type Phase = keyof typeof limits;
export function monitor(caller: AbortSignal, ms = limits) {
  const start = performance.now();
  const elapsed = () => Math.round(performance.now() - start);
  const control = new AbortController();
  const signal = AbortSignal.any([caller, control.signal]);
  let stage: Phase = "headers",
    firstMs: number | undefined,
    textMs: number | undefined;
  function expire(phase: Phase) {
    if (signal.aborted) return;
    stage = phase;
    control.abort(
      new LlmError(
        "ChatGPT timeout (" +
          phase +
          "). Review partial output before retrying.",
        "TIMEOUT",
      ),
    );
  }
  const total = setTimeout(() => expire("total"), ms.total);
  let timer = setTimeout(() => expire("headers"), ms.headers);
  function arm(next: "first" | "idle") {
    if (signal.aborted) return;
    if (stage === next) {
      timer.refresh();
      return;
    }
    clearTimeout(timer);
    stage = next;
    timer = setTimeout(() => expire(next), ms[next]);
  }
  function close() {
    clearTimeout(timer);
    clearTimeout(total);
    signal.removeEventListener("abort", close);
  }
  if (signal.aborted) close();
  else signal.addEventListener("abort", close, { once: true });
  return {
    signal,
    close,
    headers() {
      arm("first");
    },
    event() {
      firstMs ??= elapsed();
      arm("idle");
    },
    text() {
      textMs ??= elapsed();
    },
    snapshot() {
      return { stage, firstMs, textMs, elapsedMs: elapsed() };
    },
  };
}
