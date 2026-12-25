import type { Result } from "./advisor-budget.ts";
import type { Store } from "./preferences.ts";

// Reservation and settlement each own a short SQLite transaction.
// The caller must settle even if cancellation precedes dispatch.
export function reserveAttempt(
  store: Store,
  ...args: Parameters<Store["reserveReview"]>
) {
  const started = performance.now();
  const admission = store.reserveReview(...args);
  if (admission.reason) return { ...admission, attempt: undefined };
  const { ticket, limits } = admission;
  const result: Result = { elapsed: 0, success: false };
  let dispatched = false;
  let settled = false;
  function elapsed() {
    result.elapsed = Math.round(performance.now() - started);
  }
  return {
    limits,
    reason: undefined,
    attempt: {
      ticket,
      async run(
        signal: AbortSignal,
        send: (result: Result) => Promise<string>,
      ) {
        if (dispatched || settled) throw Error("Review already dispatched");
        dispatched = true;
        try {
          signal.throwIfAborted();
          const feedback = await send(result);
          signal.throwIfAborted();
          result.success = true;
          return feedback;
        } finally {
          elapsed();
        }
      },
      settle() {
        if (settled) return;
        settled = true;
        if (!dispatched) elapsed();
        store.finishReview(args[0], ticket, result);
      },
    },
  } as const;
}
export type Attempt = NonNullable<ReturnType<typeof reserveAttempt>["attempt"]>;
