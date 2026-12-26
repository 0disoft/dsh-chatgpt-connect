import { advisorLimits } from "./contract.ts";

type Limits = {
  calls: number;
  tokens: number;
  turn: number;
  maxWords?: number;
};
type Usage = {
  calls: number;
  input: number;
  output: number;
  pending: number;
  reserved: number;
};

export function reviewWords(
  words: number = advisorLimits.words.default,
  dual = false,
) {
  return dual
    ? Math.max(advisorLimits.words.min, Math.round(words * 0.7))
    : words;
}

export function estimateReviewTokens(
  planLength?: number,
  maxWords: number = advisorLimits.words.default,
) {
  if (planLength === undefined) return 1500;
  return Math.ceil(planLength / 3) + 250 + Math.ceil(maxWords * 1.5);
}

// A first request may exceed the remaining tokens. While another is pending,
// the reservation must fit alongside every active estimate.
export function reviewLimit(
  limits: Limits,
  usage: Usage,
  used: number | undefined,
  estimate: number,
) {
  if (used !== undefined && used >= limits.turn) return "turn";
  if (limits.calls && usage.calls >= limits.calls) return "calls";
  const tokens = usage.input + usage.output;
  if (limits.tokens && tokens >= limits.tokens) return "tokens";
  if (
    limits.tokens &&
    usage.pending &&
    tokens + usage.reserved + estimate > limits.tokens
  )
    return "pending";
  return undefined;
}

export function previewReview(
  limits: Limits,
  usage: Usage,
  dual: boolean,
  planLength?: number,
) {
  // Without a plan, only rule out slots that cannot fit even a one-character request.
  const perCall = estimateReviewTokens(
    planLength ?? 1,
    reviewWords(limits.maxWords, dual),
  );
  const blocked = reviewLimit(limits, usage, 0, perCall);
  const second =
    dual && !blocked
      ? reviewLimit(
          limits,
          {
            ...usage,
            calls: usage.calls + 1,
            pending: usage.pending + 1,
            reserved: usage.reserved + perCall,
          },
          undefined,
          perCall,
        )
      : undefined;
  const maxCalls = blocked ? 0 : dual && !second ? 2 : 1;
  return {
    blocked,
    second,
    maxCalls,
    remainingCalls: limits.calls
      ? Math.max(0, limits.calls - usage.calls)
      : null,
    remainingTokens: limits.tokens
      ? Math.max(0, limits.tokens - usage.input - usage.output)
      : null,
    estimate:
      planLength !== undefined && maxCalls ? perCall * maxCalls : undefined,
  };
}
