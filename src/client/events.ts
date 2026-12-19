import { settingsFetch } from "./requests.ts";

const maxEventBuffer = 64 * 1024;
const defaultIdleTimeoutMs = 60_000;

export async function watchEvents(
  accountId: string,
  signal: AbortSignal,
  onRevision: (revision: number) => void,
  idleTimeoutMs = defaultIdleTimeoutMs,
) {
  const response = await settingsFetch({
    method: "POST",
    signal,
    cache: "no-store",
    redirect: "error",
    headers: {
      accept: "text/event-stream",
      "x-chatgpt-connect": "1",
      "x-connect-action": "events",
      ...(accountId ? { "x-connect-account": accountId } : {}),
    },
  });
  if (
    !response.ok ||
    !response.headers.get("content-type")?.includes("text/event-stream") ||
    !response.body
  ) {
    void response.body?.cancel().catch(() => {});
    throw Error("SSE_UNAVAILABLE");
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let timedOut = false;
  let idleTimer: ReturnType<typeof setTimeout> | undefined;
  const resetIdle = () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      timedOut = true;
      void reader.cancel(Error("SSE_UNAVAILABLE")).catch(() => {});
    }, idleTimeoutMs);
  };
  const cancel = () => {
    void reader.cancel(signal.reason).catch(() => {});
  };
  signal.addEventListener("abort", cancel, { once: true });
  resetIdle();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (timedOut) throw Error("SSE_UNAVAILABLE");
      if (done) break;
      resetIdle();
      if (
        value.byteLength > maxEventBuffer ||
        buffer.length + value.byteLength > maxEventBuffer
      ) {
        void reader.cancel().catch(() => {});
        throw Error("SSE_UNAVAILABLE");
      }
      buffer += decoder.decode(value, { stream: true });
      if (buffer.length > maxEventBuffer) {
        void reader.cancel().catch(() => {});
        throw Error("SSE_UNAVAILABLE");
      }
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() ?? "";
      for (const block of blocks) {
        for (const line of block.split(/\r?\n/)) {
          if (!line.startsWith("data:")) continue;
          try {
            const parsed = JSON.parse(line.slice(5).trim());
            if (
              parsed &&
              typeof parsed.revision === "number" &&
              Number.isSafeInteger(parsed.revision)
            )
              onRevision(parsed.revision);
          } catch {}
        }
      }
    }
  } finally {
    clearTimeout(idleTimer);
    signal.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
}
