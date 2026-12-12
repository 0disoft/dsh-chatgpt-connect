import { LlmError, type TokenUsage } from "@deepseek-ai/dsh-llm";
function invalid(): never {
  throw new LlmError("Malformed ChatGPT stream", "MALFORMED_RESPONSE");
}
export function usage(raw: any): TokenUsage {
  const input = raw.input_tokens,
    output = raw.output_tokens,
    cached = raw.input_tokens_details?.cached_tokens ?? 0,
    reasoning = raw.output_tokens_details?.reasoning_tokens ?? 0;
  if (
    ![input, output, cached, reasoning].every(
      (n) => Number.isSafeInteger(n) && n >= 0,
    ) ||
    cached > input ||
    reasoning > output
  )
    invalid();
  return {
    inputTokens: input - cached,
    outputTokens: output,
    cacheReadTokens: cached,
    reasoningTokens: reasoning,
  };
}
