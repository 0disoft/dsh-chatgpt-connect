import { LlmError, } from "@deepseek-ai/dsh-llm";
import { createParser } from "eventsource-parser";
import { ToolStream } from "./tools.js";
import { usage } from "./usage.js";
function invalid() {
    throw new LlmError("Malformed ChatGPT stream", "MALFORMED_RESPONSE");
}
// Keep output order when a response mixes assistant text and function calls.
export async function* decode(res, signal, offered, onEvent) {
    if (!res.body)
        invalid();
    signal?.throwIfAborted();
    // Feed one network chunk at a time. Drain its events before reading again.
    const decoder = new TextDecoder("utf-8", { fatal: true });
    const frames = [];
    const parser = createParser({
        maxBufferSize: 16 * 1024 * 1024,
        onEvent: ({ data }) => frames.push(data),
        onError(error) {
            if (error.type === "max-buffer-size-exceeded")
                invalid();
        },
    });
    let index = 0;
    let visible = 0;
    const tools = new ToolStream(() => {
        visible++;
        return index++;
    }, offered);
    const text = new Map();
    const reasoning = new Map();
    function* append(map, kind, key, delta) {
        if (typeof delta !== "string")
            invalid();
        if (!delta)
            return;
        let block = map.get(key);
        if (!block) {
            block = { index: index++, pieces: [], tail: [] };
            if (kind === "text")
                visible++;
            map.set(key, block);
            yield { type: "block-start", index: block.index, blockType: kind };
        }
        yield appendDelta(block, kind, delta);
    }
    function appendDelta(block, kind, delta) {
        // Compact small deltas in bounded batches without rejoining the prefix.
        block.tail.push(delta);
        if (block.tail.length === 128) {
            block.pieces.push(block.tail.join(""));
            block.tail.length = 0;
        }
        return {
            type: kind === "text" ? "text-delta" : "reasoning-delta",
            index: block.index,
            text: delta,
        };
    }
    const ended = new Map();
    const endedReasoning = new Map();
    function* closeBlock(map, doneMap, kind, key, full) {
        if (doneMap.has(key)) {
            if (full !== undefined && full !== doneMap.get(key))
                invalid();
            return;
        }
        const current = map.get(key);
        const existing = current
            ? current.pieces.join("") + current.tail.join("")
            : "";
        if (full !== undefined) {
            if (typeof full !== "string" || !full.startsWith(existing))
                invalid();
            if (full.length > existing.length)
                yield* append(map, kind, key, full.slice(existing.length));
        }
        doneMap.set(key, full ?? existing);
        const block = map.get(key);
        if (block) {
            map.delete(key);
            yield {
                type: "block-end",
                index: block.index,
                block: { type: kind, text: full ?? existing },
            };
        }
    }
    const outputTypes = new Map();
    function trackOutput(i, type) {
        if (type !== "message" && type !== "reasoning" && type !== "function_call")
            return;
        const prior = outputTypes.get(i);
        if (prior === undefined)
            outputTypes.set(i, type);
        else if (prior !== type)
            invalid();
    }
    function* finishItem(item, i) {
        trackOutput(i, item.type);
        if (item.type === "message") {
            if (!Array.isArray(item.content))
                invalid();
            for (const [j, part] of item.content.entries()) {
                const key = i + ":" + j;
                if (part.type === "refusal")
                    throw new LlmError("ChatGPT declined the request", "CONTENT_REFUSED");
                if (part.type === "output_text")
                    yield* closeBlock(text, ended, "text", key, part.text);
            }
        }
        else if (item.type === "function_call") {
            yield* tools.item(i, item);
        }
        else if (item.type === "reasoning") {
            if (Array.isArray(item.summary)) {
                for (const [j, part] of item.summary.entries()) {
                    if (part &&
                        part.type === "summary_text" &&
                        typeof part.text === "string" &&
                        part.text)
                        yield* closeBlock(reasoning, endedReasoning, "reasoning", i + ":" + j, part.text);
                }
            }
        }
        else
            throw new LlmError("Unsupported response item", "UNSUPPORTED_CONTENT");
    }
    const reader = res.body.getReader();
    const cancel = () => {
        void reader.cancel(signal?.reason).catch(() => { });
    };
    signal?.addEventListener("abort", cancel, { once: true });
    let reading = false, eof = false, cursor = 0;
    try {
        while (true) {
            signal?.throwIfAborted();
            if (cursor === frames.length) {
                if (eof)
                    break;
                frames.length = cursor = 0;
                reading = true;
                const { done, value } = await reader.read();
                reading = false;
                signal?.throwIfAborted();
                eof = done;
                const chunk = decoder.decode(value, { stream: !done });
                if (chunk)
                    parser.feed(chunk);
                continue;
            }
            const data = frames[cursor++];
            if (data === "[DONE]")
                break;
            let event;
            try {
                event = JSON.parse(data);
            }
            catch {
                invalid();
            }
            if (!event || typeof event.type !== "string")
                invalid();
            onEvent?.();
            const key = (event.output_index ?? 0) + ":" + (event.content_index ?? 0);
            switch (event.type) {
                case "response.output_item.added":
                    if (event.output_index !== undefined)
                        trackOutput(event.output_index, event.item?.type);
                    if (event.item?.type === "function_call")
                        yield* tools.start(event.output_index, event.item);
                    break;
                case "response.function_call_arguments.delta":
                    yield* tools.fragment(event.output_index, event.item_id, event.delta);
                    break;
                case "response.function_call_arguments.done":
                    yield* tools.fragment(event.output_index, event.item_id, event.arguments, true, event.name);
                    break;
                case "response.output_text.delta": {
                    trackOutput(event.output_index ?? 0, "message");
                    const block = text.get(key);
                    if (block) {
                        if (typeof event.delta !== "string")
                            invalid();
                        if (event.delta)
                            yield appendDelta(block, "text", event.delta);
                    }
                    else {
                        if (ended.has(key))
                            invalid();
                        yield* append(text, "text", key, event.delta);
                    }
                    break;
                }
                case "response.output_text.done":
                    trackOutput(event.output_index ?? 0, "message");
                    yield* closeBlock(text, ended, "text", key, event.text);
                    break;
                case "response.reasoning_summary_text.delta": {
                    trackOutput(event.output_index ?? 0, "reasoning");
                    const rKey = (event.output_index ?? 0) + ":" + (event.summary_index ?? 0);
                    const block = reasoning.get(rKey);
                    if (block) {
                        if (typeof event.delta !== "string")
                            invalid();
                        if (event.delta)
                            yield appendDelta(block, "reasoning", event.delta);
                    }
                    else {
                        if (endedReasoning.has(rKey))
                            invalid();
                        yield* append(reasoning, "reasoning", rKey, event.delta);
                    }
                    break;
                }
                case "response.reasoning_summary_text.done": {
                    trackOutput(event.output_index ?? 0, "reasoning");
                    const rKey = (event.output_index ?? 0) + ":" + (event.summary_index ?? 0);
                    yield* closeBlock(reasoning, endedReasoning, "reasoning", rKey, event.text);
                    break;
                }
                case "response.output_item.done":
                    yield* finishItem(event.item, event.output_index ?? 0);
                    break;
                case "response.failed":
                case "error": {
                    const code = event.response?.error?.code ?? event.error?.code ?? event.code;
                    if (code === "rate_limit_exceeded" || code === "insufficient_quota")
                        throw new LlmError("ChatGPT usage limit reached", "RATE_LIMIT");
                    if (code === "server_error")
                        throw new LlmError("ChatGPT service unavailable. Review partial output before retrying.", "SERVER");
                    if (code === "invalid_request_error")
                        throw new LlmError("Check request parameters", "INVALID_REQUEST");
                    throw new LlmError("ChatGPT response failed", "INVALID_RESPONSE");
                }
                case "response.completed":
                case "response.incomplete": {
                    const r = event.response;
                    const limited = event.type === "response.incomplete" &&
                        r?.incomplete_details?.reason === "max_output_tokens";
                    if (!limited &&
                        (event.type !== "response.completed" || r?.status !== "completed"))
                        invalid();
                    if (!Array.isArray(r.output))
                        invalid();
                    for (const [i, item] of r.output.entries())
                        yield* finishItem(item, i);
                    if (limited && tools.size)
                        invalid();
                    const counts = r.usage ? usage(r.usage) : undefined;
                    yield* tools.complete(r.output);
                    for (const k of reasoning.keys())
                        yield* closeBlock(reasoning, endedReasoning, "reasoning", k);
                    for (const k of text.keys())
                        yield* closeBlock(text, ended, "text", k);
                    if (!visible && !limited)
                        throw new LlmError("No supported output", "EMPTY_RESPONSE");
                    if (counts)
                        yield { type: "usage", usage: counts };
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
        throw new LlmError("ChatGPT stream ended before completion", "STREAM_CLOSED");
    }
    catch (e) {
        signal?.throwIfAborted();
        if (e instanceof LlmError)
            throw e;
        if (e instanceof Error && e.name === "TimeoutError")
            throw new LlmError("ChatGPT response timed out", "TIMEOUT");
        if (reading)
            throw new LlmError("ChatGPT stream interrupted. Check partial output before retrying.", "STREAM_CLOSED");
        invalid();
    }
    finally {
        signal?.removeEventListener("abort", cancel);
        if (!eof && !signal?.aborted)
            cancel();
        reader.releaseLock();
    }
}
