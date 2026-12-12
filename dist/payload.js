import { LlmError, } from "@deepseek-ai/dsh-llm";
import { declarations } from "./tools.js";
import { provider } from "./catalog.js";
export function payload(options, model) {
    if (options.provider !== provider || options.model !== model.id)
        throw new LlmError("Incorrect ChatGPT route", "INVALID_REQUEST");
    if (options.stop?.length)
        throw new LlmError("Stop sequences unavailable", "UNSUPPORTED_OPTION");
    const effort = options.reasoningEffort ?? model.reasoning?.defaultEffort;
    if (effort && !model.reasoning?.efforts.some((e) => e.id === effort))
        throw new LlmError("Unsupported reasoning level", "UNSUPPORTED_REASONING_EFFORT");
    const input = [];
    // The Harness projects the active schemas for every turn. Do not replay
    // removed or deferred historical capabilities as live definitions.
    if (options.tools?.length)
        input.push(declarations(options.tools));
    const pending = new Set();
    const seen = new Set();
    if (options.system)
        input.push({ role: "developer", content: options.system });
    for (const msg of options.messages) {
        if (msg.role === "tool") {
            if (!pending.delete(msg.toolCallId))
                throw new LlmError("Unmatched tool result", "INVALID_REQUEST");
            const output = msg.content
                .map((b) => {
                if (b.type !== "text")
                    throw new LlmError("Only text tool results are supported", "UNSUPPORTED_CONTENT");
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
            if (b.type === "reasoning")
                continue;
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
                    throw new LlmError("Duplicate or missing tool call ID", "INVALID_REQUEST");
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
