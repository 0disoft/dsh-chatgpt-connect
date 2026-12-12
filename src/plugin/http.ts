import { attributionHeaders, LlmError } from "@deepseek-ai/dsh-llm";
import { api, sendOnce } from "./transport.ts";
export async function request(
  path: "models" | "responses",
  access: string,
  send: typeof fetch,
  signal?: AbortSignal,
  body?: unknown,
) {
  const headers = {
    ...attributionHeaders(),
    authorization: "Bearer " + access,
    "content-type": "application/json",
    accept: body ? "text/event-stream" : "application/json",
  };
  let res: Response;
  try {
    res = await sendOnce(
      send,
      api + "/" + path,
      {
        method: body ? "POST" : "GET",
        headers,

        body: body ? JSON.stringify(body) : undefined,
      },
      path === "models" ? 20000 : 300000,
      signal,
    );
  } catch (e) {
    signal?.throwIfAborted();
    throw new LlmError(
      "ChatGPT request failed",
      e instanceof Error && e.message === "TIMEOUT" ? "TIMEOUT" : "TRANSPORT",
    );
  }
  if (!res.ok) {
    void res.body?.cancel().catch(() => {});
    const s = res.status;
    throw new LlmError(
      "ChatGPT " + path + " HTTP " + s,
      s === 401 || s === 403
        ? "AUTH"
        : s === 429
          ? "RATE_LIMIT"
          : s >= 500
            ? "SERVER"
            : `HTTP_${s}`,
      { status: s },
    );
  }
  return res;
}
