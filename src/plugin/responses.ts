import {
  LlmError,
  type ToolSchema,
  type GenerateOptions,
  type LlmResolvedModelInfo,
  type StreamChunk,
  type TokenUsage,
} from "@deepseek-ai/dsh-llm";
import { declarations, ToolStream } from "./tools.ts";
import { EventSourceParserStream } from "eventsource-parser/stream";
import { type Catalog, request, provider } from "./catalog.ts";

export function payload(options: GenerateOptions, model: LlmResolvedModelInfo) {
  if (options.provider !== provider || options.model !== model.id)
    throw new LlmError("Incorrect ChatGPT route", "INVALID_REQUEST");
  if (options.stop?.length)
    throw new LlmError("Stop sequences unavailable", "UNSUPPORTED_OPTION");
  const effort = options.reasoningEffort ?? model.reasoning?.defaultEffort;
  if (effort && !model.reasoning?.efforts.some((e) => e.id === effort))
    throw new LlmError(
      "Unsupported reasoning level",
      "UNSUPPORTED_REASONING_EFFORT",
    );
  const input: unknown[] = [];
  // The Harness projects the active schemas for every turn. Do not replay
  // removed or deferred historical capabilities as live definitions.
  if (options.tools?.length) input.push(declarations(options.tools));
  const pending = new Set<string>();
  const seen = new Set<string>();
  if (options.system)
    input.push({ role: "developer", content: options.system });
  for (const msg of options.messages) {
    if (msg.role === "tool") {
      if (!pending.delete(msg.toolCallId))
        throw new LlmError("Unmatched tool result", "INVALID_REQUEST");
      const output = msg.content
        .map((b) => {
          if (b.type !== "text")
            throw new LlmError(
              "Only text tool results are supported",
              "UNSUPPORTED_CONTENT",
            );
          return b.text;
        })
        .join("");
      input.push({
        type: "function_call_output",
        call_id: msg.toolCallId,
        output: msg.isError ? "Tool failed: " + output : output,
      });
      continue;
    }
    for (const b of msg.content) {
      if (b.type === "reasoning") continue;
      if (b.type === "text") {
        if (b.text)
          input.push({
            role: msg.role === "system" ? "developer" : msg.role,
            content: b.text,
          });
        continue;
      }
      if (msg.role === "assistant" && b.type === "tool-call") {
        if (!b.id || seen.has(b.id))
          throw new LlmError(
            "Duplicate or missing tool call ID",
            "INVALID_REQUEST",
          );
        seen.add(b.id);
        pending.add(b.id);
        input.push({
          type: "function_call",
          call_id: b.id,
          name: b.name,
          arguments: b.arguments,
        });
        continue;
      }
      throw new LlmError("Unsupported chat content", "UNSUPPORTED_CONTENT");
    }
  }
  if (pending.size)
    throw new LlmError("Missing tool result", "INVALID_REQUEST");
  return {
    model: model.id,
    input,
    store: false,
    stream: true,
    ...(effort ? { reasoning: { effort } } : {}),
  };
}

function invalid(): never {
  throw new LlmError("Malformed ChatGPT stream", "MALFORMED_RESPONSE");
}
function usage(raw: any): TokenUsage {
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

// Keep output order when a response mixes assistant text and function calls.
export async function* decode(
  res: Response,
  signal?: AbortSignal,
  offered?: readonly ToolSchema[],
): AsyncGenerator<StreamChunk> {
  if (!res.body) invalid();
  signal?.throwIfAborted();
  const stream = res.body
    .pipeThrough(new TextDecoderStream(), { signal })
    .pipeThrough(
      new EventSourceParserStream({ maxBufferSize: 16 * 1024 * 1024 }),
    );
  let index = 0;
  const tools = new ToolStream(() => index++, offered);
  const text = new Map<string, { index: number; value: string }>();
  function* append(key: string, delta: string): Generator<StreamChunk> {
    if (typeof delta !== "string") invalid();
    if (!delta) return;
    let block = text.get(key);
    if (!block) {
      block = { index: index++, value: "" };
      text.set(key, block);
      yield { type: "block-start", index: block.index, blockType: "text" };
    }
    block.value += delta;
    yield { type: "text-delta", index: block.index, text: delta };
  }
  function* close(key: string, full?: string): Generator<StreamChunk> {
    const existing = text.get(key)?.value ?? "";
    if (full !== undefined) {
      if (typeof full !== "string" || !full.startsWith(existing)) invalid();
      yield* append(key, full.slice(existing.length));
    }
    const block = text.get(key);
    if (block) {
      yield {
        type: "block-end",
        index: block.index,
        block: { type: "text", text: block.value },
      };
      text.delete(key);
    }
  }
  const ended = new Set<string>();
  function* finishItem(item: any, i: number): Generator<StreamChunk> {
    if (item.type === "message") {
      if (!Array.isArray(item.content)) invalid();
      for (const [j, part] of item.content.entries()) {
        const key = i + ":" + j;
        if (part.type === "refusal")
          throw new LlmError("ChatGPT declined the request", "CONTENT_REFUSED");
        if (part.type === "output_text" && !ended.has(key)) {
          yield* close(key, part.text);
          ended.add(key);
        }
      }
    } else if (item.type === "function_call") {
      yield* tools.item(i, item);
    } else if (item.type !== "reasoning")
      throw new LlmError("Unsupported response item", "UNSUPPORTED_CONTENT");
  }
  try {
    for await (const { data } of stream) {
      signal?.throwIfAborted();
      if (data === "[DONE]") break;
      const event = JSON.parse(data);
      const key = (event.output_index ?? 0) + ":" + (event.content_index ?? 0);
      switch (event.type) {
        case "response.output_item.added":
          if (event.item?.type === "function_call")
            yield* tools.start(event.output_index, event.item);
          break;
        case "response.function_call_arguments.delta":
          yield* tools.fragment(event.output_index, event.item_id, event.delta);
          break;
        case "response.function_call_arguments.done":
          yield* tools.fragment(
            event.output_index,
            event.item_id,
            event.arguments,
            true,
          );
          break;
        case "response.output_text.delta":
          if (ended.has(key)) invalid();
          yield* append(key, event.delta);
          break;
        case "response.output_text.done":
          if (!ended.has(key)) {
            yield* close(key, event.text);
            ended.add(key);
          }
          break;
        case "response.output_item.done":
          yield* finishItem(event.item, event.output_index ?? 0);
          break;
        case "response.failed":
        case "error":
          throw new LlmError("ChatGPT response failed", "INVALID_RESPONSE");
        case "response.completed":
        case "response.incomplete": {
          const r = event.response;
          const limited =
            event.type === "response.incomplete" &&
            r?.incomplete_details?.reason === "max_output_tokens";
          if (
            !limited &&
            (event.type !== "response.completed" || r?.status !== "completed")
          )
            invalid();
          if (!Array.isArray(r.output)) invalid();
          for (const [i, item] of r.output.entries())
            yield* finishItem(item, i);
          if (limited && tools.size) invalid();
          const counts = r.usage ? usage(r.usage) : undefined;
          yield* tools.complete(r.output);
          for (const k of text.keys()) yield* close(k);
          if (!index && !limited)
            throw new LlmError("No supported output", "EMPTY_RESPONSE");
          if (counts) yield { type: "usage", usage: counts };
          yield {
            type: "finish",
            reason: {
              kind: limited ? "max-tokens" : tools.size ? "tool-calls" : "stop",
            },
          };
          return;
        }
      }
    }
    throw new LlmError(
      "ChatGPT stream ended before completion",
      "STREAM_CLOSED",
    );
  } catch (e) {
    signal?.throwIfAborted();
    if (e instanceof LlmError) throw e;
    if (e instanceof Error && e.name === "TimeoutError")
      throw new LlmError("ChatGPT response timed out", "TIMEOUT");
    invalid();
  }
}

export async function* generate(
  catalog: Catalog,
  options: GenerateOptions,
  prepared?: { scope: string; model: LlmResolvedModelInfo },
): AsyncGenerator<StreamChunk> {
  const { model, auth } = await catalog.resolve(options.model, options.signal);
  if (prepared && auth.scope !== prepared.scope)
    throw new LlmError("ChatGPT account changed during preparation", "AUTH");
  const body = payload(options, prepared?.model ?? model);
  try {
    const res = await request(
      "responses",
      auth.access,
      catalog.send,
      options.signal,
      body,
    );
    yield* decode(res, options.signal, options.tools ?? []);
  } catch (e) {
    if (e instanceof LlmError && e.code === "AUTH") {
      // Repair the session for the next turn without replaying a billed POST.
      if (e.failure.status === 401 && !options.signal?.aborted)
        await catalog.recover(auth);
      catalog.clear(auth.scope);
    }
    throw e;
  }
}
