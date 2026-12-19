import { attributionHeaders, LlmError } from "@deepseek-ai/dsh-llm";
import { api, sendOnce } from "./transport.js";
import { dayMs, weekDays } from "./usage-period.js";
// Accept delta-seconds or a canonical HTTP date. Never echo an upstream string.
export function retryDelay(raw, now = Date.now()) {
    if (!raw)
        return;
    const value = raw.trim();
    let ms;
    if (/^\d+$/.test(value))
        ms = Number(value) * 1000;
    else {
        const stamp = Date.parse(value);
        if (!Number.isFinite(stamp) || new Date(stamp).toUTCString() !== value)
            return;
        ms = stamp - now;
    }
    if (Number.isSafeInteger(ms) && ms > 0 && ms <= weekDays * dayMs)
        return ms;
}
export async function request(path, access, send, signal, body) {
    const headers = {
        ...attributionHeaders(),
        authorization: "Bearer " + access,
        "content-type": "application/json",
        accept: body ? "text/event-stream" : "application/json",
    };
    let res;
    try {
        res = await sendOnce(send, api + "/" + path, {
            method: body ? "POST" : "GET",
            headers,
            body: body ? JSON.stringify(body) : undefined,
        }, path === "models" ? 20000 : signal ? undefined : 1200000, signal);
    }
    catch (e) {
        signal?.throwIfAborted();
        throw new LlmError("ChatGPT request failed", e instanceof Error && e.message === "TIMEOUT" ? "TIMEOUT" : "TRANSPORT");
    }
    if (!res.ok) {
        void res.body?.cancel().catch(() => { });
        const s = res.status;
        const providerRetryAfterMs = s === 429 || s === 503
            ? retryDelay(res.headers.get("retry-after"))
            : undefined;
        const advice = providerRetryAfterMs
            ? " Retry after " + Math.ceil(providerRetryAfterMs / 1000) + " s."
            : s >= 500
                ? " Review the result before retrying."
                : "";
        throw new LlmError("ChatGPT " + path + " HTTP " + s + advice, s === 401 || s === 403
            ? "AUTH"
            : s === 429
                ? "RATE_LIMIT"
                : s >= 500
                    ? "SERVER"
                    : [400, 413, 422].includes(s)
                        ? "INVALID_REQUEST"
                        : `HTTP_${s}`, { status: s, providerRetryAfterMs });
    }
    return res;
}
