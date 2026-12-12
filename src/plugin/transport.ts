export const issuer = "https://auth.openai.com";
export const api = "https://api.openai.com/v1";

// All endpoints forbid redirects. OAuth rotation is never interrupted by a
// cancelled model subscriber after its request has reached the server.
export async function sendOnce(
  send: typeof fetch,
  url: string,
  init: RequestInit,
  ms: number | undefined,
  caller?: AbortSignal,
) {
  caller?.throwIfAborted();
  const timeout =
    ms === undefined && caller ? undefined : AbortSignal.timeout(ms ?? 20000);
  const signal =
    caller && timeout
      ? AbortSignal.any([caller, timeout])
      : (caller ?? timeout!);
  try {
    const response = await send(url, { ...init, signal, redirect: "error" });
    if (signal.aborted) {
      void response.body?.cancel().catch(() => {});
      signal.throwIfAborted();
    }
    return response;
  } catch (e) {
    caller?.throwIfAborted();
    throw Error(
      timeout?.aborted || (e instanceof Error && e.name === "TimeoutError")
        ? "TIMEOUT"
        : "TRANSPORT",
    );
  }
}
export function form(path: string, fields: Record<string, string>) {
  return sendOnce(
    fetch,
    issuer + "/api/accounts/oauth/" + path,
    { method: "POST", body: new URLSearchParams(fields) },
    20000,
  );
}
