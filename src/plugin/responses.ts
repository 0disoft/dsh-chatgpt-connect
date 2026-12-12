import {
  LlmError,
  type GenerateOptions,
  type LlmResolvedModelInfo,
  type StreamChunk,
} from "@deepseek-ai/dsh-llm";
import type { Catalog } from "./catalog.ts";
import { request } from "./http.ts";
import { payload } from "./payload.ts";
import { decode } from "./stream.ts";
export { payload, decode };
export async function* generate(
  catalog: Catalog,
  options: GenerateOptions,
  prepared?: { scope: string; model: LlmResolvedModelInfo },
): AsyncGenerator<StreamChunk> {
  if (prepared && options.model !== prepared.model.id)
    throw new LlmError("Prepared model mismatch", "INVALID_REQUEST");
  const { model, auth } = await catalog.resolve(options.model, options.signal);
  if (prepared && auth.scope !== prepared.scope)
    throw new LlmError("ChatGPT account changed during preparation", "AUTH");
  const body = payload(options, model);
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
