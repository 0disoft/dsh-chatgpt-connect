import { LlmError, } from "@deepseek-ai/dsh-llm";
import { request } from "./http.js";
import { payload } from "./payload.js";
import { decode } from "./stream.js";
export { payload, decode };
export async function* generate(catalog, options, prepared) {
    const leave = catalog.enter();
    try {
        if (prepared && options.model !== prepared.model.id)
            throw new LlmError("Prepared model mismatch", "INVALID_REQUEST");
        const { model, auth } = await catalog.resolve(options.model, options.signal);
        if (prepared && auth.scope !== prepared.scope)
            throw new LlmError("ChatGPT account changed during preparation", "AUTH");
        const signal = catalog.dispatchSignal(auth.scope, options.signal);
        const body = payload(options, model);
        try {
            const res = await request("responses", auth.access, catalog.send, signal, body);
            for await (const chunk of decode(res, signal, options.tools ?? [])) {
                signal.throwIfAborted();
                if (chunk.type === "finish") {
                    // A local preference write must never fail a completed inference.
                    try {
                        catalog.onModel?.(model.id);
                    }
                    catch { }
                }
                yield chunk;
            }
        }
        catch (e) {
            if (e instanceof LlmError && e.code === "AUTH") {
                // Repair the session for the next turn without replaying a billed POST.
                if (e.failure.status === 401 && !options.signal?.aborted)
                    await catalog.recover(auth);
                catalog.clear(auth.scope);
            }
            throw e;
        }
    }
    finally {
        leave();
    }
}
