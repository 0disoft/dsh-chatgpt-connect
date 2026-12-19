import { randomUUID } from "node:crypto";
import { LlmError, } from "@deepseek-ai/dsh-llm";
import { prepareImages } from "./images.js";
import { recordDiagnostic } from "./errors.js";
import { request } from "./http.js";
import { payload } from "./payload.js";
import { monitor } from "./timing.js";
import { decode } from "./stream.js";
export { payload, decode };
function isToolResult(item) {
    return (typeof item === "object" &&
        item !== null &&
        "type" in item &&
        item.type === "function_call_output");
}
export async function* generate(catalog, options, prepared, routeId) {
    const leave = catalog.enter();
    try {
        if (prepared && options.model !== prepared.model.id)
            throw new LlmError("Prepared model mismatch", "INVALID_REQUEST");
        // Capture the same definitions for request serialization and response checks,
        // even if the next turn replaces the caller's tool registry during I/O.
        const offered = structuredClone(options.tools ?? []);
        const { model, auth } = await catalog.resolve(options.model, options.signal);
        if (prepared && auth.scope !== prepared.scope)
            throw new LlmError("ChatGPT account changed during preparation", "AUTH");
        const signal = catalog.dispatchSignal(auth.scope, options.signal);
        const urls = await prepareImages(options, model, catalog.attachments, signal, catalog.imageCache);
        signal.throwIfAborted();
        const body = payload({ ...options, tools: offered }, model, urls, prepared?.routeId ?? routeId);
        // Keep only the ID in the accounting closure during generation.
        const modelId = body.model;
        const withImage = urls.size > 0;
        let toolTurn = isToolResult(body.input.at(-1));
        urls.clear();
        const clock = monitor(signal);
        let saved = false, tokens;
        function save(outcome) {
            if (saved)
                return;
            saved = true;
            if (!prepared?.probe)
                catalog.checks.observe(auth.scope, model, outcome);
            try {
                catalog.onAttempt?.(modelId, {
                    ...(prepared?.at !== undefined ? { at: prepared.at } : {}),
                    mode: prepared?.probe
                        ? "probe"
                        : prepared?.advisor
                            ? "advisor"
                            : withImage
                                ? toolTurn
                                    ? "mixed"
                                    : "image"
                                : toolTurn
                                    ? "call"
                                    : offered.length
                                        ? "tools"
                                        : "text",
                    requestId: randomUUID(),
                    outcome,
                    tokens,
                    ...clock.snapshot(),
                });
            }
            catch (error) {
                recordDiagnostic("responses.meter", error);
            }
        }
        try {
            const res = await request("responses", auth.access, catalog.send, clock.signal, body);
            // The transport has consumed the serialized request. Drop the local input array before yielding.
            body.input.length = 0;
            clock.headers();
            for await (const chunk of decode(res, clock.signal, offered, clock.event)) {
                clock.signal.throwIfAborted();
                if (chunk.type === "text-delta")
                    clock.text();
                if (chunk.type === "block-end" && chunk.block.type === "tool-call")
                    toolTurn = true;
                if (chunk.type === "usage")
                    tokens = chunk.usage;
                if (chunk.type === "finish") {
                    save("completed");
                    clock.close();
                }
                yield chunk;
            }
        }
        catch (e) {
            save(signal.aborted
                ? "cancelled"
                : e instanceof LlmError && e.code === "RATE_LIMIT"
                    ? "limited"
                    : "failed");
            clock.close();
            if (e instanceof LlmError && e.code === "AUTH") {
                // Repair the session for the next turn without replaying a billed POST.
                const renewed = e.failure.status === 401 && !options.signal?.aborted
                    ? await catalog.recover(auth, signal)
                    : null;
                if (!renewed)
                    catalog.clear(auth.scope);
            }
            throw e;
        }
        finally {
            // Includes early consumer return. Accounting must never trigger a retry.
            clock.close();
            save("cancelled");
        }
    }
    finally {
        leave();
    }
}
