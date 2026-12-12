import {
  LlmError,
  type GenerateOptions,
  type LlmResolvedModelInfo,
  type StreamChunk,
} from "@deepseek-ai/dsh-llm";
import type { Catalog } from "./catalog.ts";
import type { Attempt } from "./meter.ts";
import { prepareImages } from "./images.ts";
import { request } from "./http.ts";
import { payload } from "./payload.ts";
import { decode } from "./stream.ts";
export { payload, decode };
export async function* generate(
  catalog: Catalog,
  options: GenerateOptions,
  prepared?: { scope: string; model: LlmResolvedModelInfo },
): AsyncGenerator<StreamChunk> {
  const leave = catalog.enter();
  try {
    if (prepared && options.model !== prepared.model.id)
      throw new LlmError("Prepared model mismatch", "INVALID_REQUEST");
    // Capture the same definitions for request serialization and response checks,
    // even if the next turn replaces the caller's tool registry during I/O.
    const offered = structuredClone(options.tools ?? []);
    const { model, auth } = await catalog.resolve(
      options.model,
      options.signal,
    );
    if (prepared && auth.scope !== prepared.scope)
      throw new LlmError("ChatGPT account changed during preparation", "AUTH");
    const signal = catalog.dispatchSignal(auth.scope, options.signal);
    const urls = await prepareImages(
      options,
      model,
      catalog.attachments,
      signal,
    );
    signal.throwIfAborted();
    const body = payload({ ...options, tools: offered }, model, urls);
    const start = performance.now();
    let saved = false,
      tokens: Attempt["tokens"];
    function save(outcome: Attempt["outcome"]) {
      if (saved) return;
      saved = true;
      try {
        catalog.onAttempt?.(body.model, {
          outcome,
          tokens,
          elapsedMs: Math.round(performance.now() - start),
        });
      } catch {}
    }
    try {
      const res = await request(
        "responses",
        auth.access,
        catalog.send,
        signal,
        body,
      );
      for await (const chunk of decode(res, signal, offered)) {
        signal.throwIfAborted();
        if (chunk.type === "usage") tokens = chunk.usage;
        if (chunk.type === "finish") {
          save("completed");
          // A local preference write must never fail a completed inference.
          try {
            catalog.onModel?.(model.id);
          } catch {}
        }
        yield chunk;
      }
    } catch (e) {
      save(
        signal.aborted
          ? "cancelled"
          : e instanceof LlmError && e.code === "RATE_LIMIT"
            ? "limited"
            : "failed",
      );
      if (e instanceof LlmError && e.code === "AUTH") {
        // Repair the session for the next turn without replaying a billed POST.
        if (e.failure.status === 401 && !options.signal?.aborted)
          await catalog.recover(auth);
        catalog.clear(auth.scope);
      }
      throw e;
    } finally {
      // Includes early consumer return. Accounting must never trigger a retry.
      save("cancelled");
    }
  } finally {
    leave();
  }
}
