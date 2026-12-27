import { setTimeout as delay } from "node:timers/promises";
import { LlmError, ReasoningEffortId, } from "@deepseek-ai/dsh-llm";
import { request } from "./http.js";
import { provider } from "./harness.js";
function object(x) {
    return typeof x === "object" && x !== null;
}
function positive(x) {
    return typeof x === "number" && Number.isSafeInteger(x) && x > 0;
}
export function parseCatalog(data) {
    if (!object(data) || !Array.isArray(data.models))
        throw new LlmError("Missing ChatGPT model catalog", "INVALID_CATALOG");
    const entries = new Map();
    for (const row of data.models) {
        if (!object(row) || row.visibility !== "list")
            continue;
        const id = row.slug;
        // Model option keys must round-trip through SQLite and settings backups.
        if (typeof id !== "string" ||
            !id ||
            id.length > 512 ||
            id.trim() !== id ||
            /[\p{Cc}\p{Cf}\p{Cs}]/u.test(id) ||
            entries.has(id))
            continue;
        const info = {
            provider,
            id,
            name: typeof row.display_name === "string" && row.display_name.trim()
                ? row.display_name
                : id,
            inputModalities: Array.isArray(row.input_modalities) &&
                row.input_modalities.includes("image")
                ? ["text", "image"]
                : ["text"],
        };
        if (positive(row.context_window))
            info.context = { contextWindow: row.context_window };
        const raw = row.supported_reasoning_levels ?? row.supported_reasoning_efforts;
        if (Array.isArray(raw)) {
            const levels = new Set();
            for (const entry of raw) {
                const value = object(entry) ? entry.effort : entry;
                if (typeof value === "string" && /^[a-z0-9_-]{1,40}$/.test(value))
                    levels.add(value);
            }
            const preferred = row.default_reasoning_level ?? row.default_reasoning_effort;
            if (levels.size)
                info.reasoning = {
                    efforts: Array.from(levels, (id) => ({
                        id: ReasoningEffortId(id),
                        name: id.charAt(0).toUpperCase() + id.slice(1),
                    })),
                    ...(typeof preferred === "string" && levels.has(preferred)
                        ? { defaultEffort: ReasoningEffortId(preferred) }
                        : {}),
                };
        }
        entries.set(id, info);
    }
    return [...entries.values()];
}
export async function fetchModels(auth, version, signal, session, send) {
    async function read(access) {
        const res = await request("models", access, send, signal);
        const data = await res.json().catch((e) => {
            signal.throwIfAborted();
            if (e?.name === "TimeoutError")
                throw new LlmError("Catalog timed out", "TIMEOUT");
            if (e instanceof SyntaxError)
                throw new LlmError("Invalid catalog", "INVALID_CATALOG");
            throw new LlmError("Catalog read failed", "TRANSPORT");
        });
        signal.throwIfAborted();
        return parseCatalog(data);
    }
    try {
        return await read(auth.access);
    }
    catch (e) {
        signal.throwIfAborted();
        if (!(e instanceof LlmError))
            throw e;
        let next;
        if (e.failure.status === 401)
            next = await session.recover(auth, signal);
        else if (["SERVER", "TRANSPORT", "TIMEOUT"].includes(e.code) &&
            !e.failure.providerRetryAfterMs) {
            await delay(250, undefined, { signal });
            next = await session.credentials();
            if (next?.scope !== auth.scope)
                throw new LlmError("Account changed before retry", "AUTH");
        }
        else
            throw e;
        if (!next || version !== session.generation)
            throw e;
        return read(next.access);
    }
}
