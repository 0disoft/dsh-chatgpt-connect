import { attributionHeaders, LlmError, ReasoningEffortId, } from "@deepseek-ai/dsh-llm";
import { api } from "./auth.js";
import { account } from "./account.js";
import { keyring } from "./vault.js";
export const provider = "chatgpt-connect";
export const session = async (rejected) => account(await keyring()).session(rejected);
const ttl = 6 * 60 * 60 * 1000;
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
        if (typeof id !== "string" || !id.trim() || entries.has(id))
            continue;
        const info = {
            provider,
            id,
            name: typeof row.display_name === "string" && row.display_name.trim()
                ? row.display_name
                : id,
            inputModalities: ["text"],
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
export async function request(path, access, send, signal, body) {
    const timeout = AbortSignal.timeout(path === "models" ? 20000 : 300000);
    const headers = {
        ...attributionHeaders(),
        authorization: "Bearer " + access,
        "content-type": "application/json",
        accept: body ? "text/event-stream" : "application/json",
    };
    let res;
    try {
        res = await send(api + "/" + path, {
            method: body ? "POST" : "GET",
            headers,
            redirect: "error",
            signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
            body: body ? JSON.stringify(body) : undefined,
        });
    }
    catch {
        signal?.throwIfAborted();
        throw new LlmError("ChatGPT request failed", timeout.aborted ? "TIMEOUT" : "TRANSPORT");
    }
    if (!res.ok) {
        await res.body?.cancel().catch(() => { });
        const s = res.status;
        throw new LlmError("ChatGPT " + path + " HTTP " + s, s === 401 || s === 403
            ? "AUTH"
            : s === 429
                ? "RATE_LIMIT"
                : s >= 500
                    ? "SERVER"
                    : `HTTP_${s}`, { status: s });
    }
    return res;
}
export class Catalog {
    updated;
    stale = false;
    source;
    send;
    generation = 0;
    scope;
    cached;
    until = 0;
    pending;
    changed;
    constructor(source = session, send = (...args) => fetch(...args), changed = () => { }) {
        this.source = source;
        this.send = send;
        this.changed = changed;
    }
    notify() {
        // Registry observers must not invalidate a successful catalog load.
        try {
            this.changed();
        }
        catch { }
    }
    change(scope) {
        if (scope === this.scope)
            return;
        this.generation++;
        this.scope = scope;
        this.until = 0;
        this.pending = undefined;
        const had = this.cached !== undefined;
        this.cached = undefined;
        this.stale = false;
        this.updated = undefined;
        if (had)
            this.notify();
    }
    async credentials() {
        try {
            return await this.source();
        }
        catch {
            this.change();
            throw new LlmError("ChatGPT session unavailable", "AUTH");
        }
    }
    // A concurrent request may already have rotated the rejected credential.
    // Never force a refresh for a different registration.
    async recover(rejected) {
        if (this.scope !== rejected.scope)
            return null;
        const next = await this.source(rejected).catch(() => null);
        if (next?.scope !== rejected.scope ||
            this.scope !== rejected.scope ||
            next.access === rejected.access)
            return null;
        return next;
    }
    async snapshot(force = false) {
        const auth = await this.credentials();
        this.change(auth?.scope);
        if (!auth)
            return { auth, models: [] };
        const version = this.generation;
        if (!force && this.cached && Date.now() < this.until)
            return { auth, models: this.cached };
        const task = (this.pending ??= this.load(auth, version));
        try {
            const models = await task;
            if (version !== this.generation)
                throw new LlmError("ChatGPT account changed", "AUTH");
            const current = await this.credentials();
            if (!current ||
                current.scope !== auth.scope ||
                version !== this.generation)
                throw new LlmError("ChatGPT account changed", "AUTH");
            return { auth: current, models };
        }
        finally {
            if (this.pending === task)
                this.pending = undefined;
        }
    }
    async load(auth, version) {
        try {
            let res;
            try {
                res = await request("models", auth.access, this.send);
            }
            catch (e) {
                if (!(e instanceof LlmError) || e.failure.status !== 401)
                    throw e;
                const next = await this.recover(auth);
                if (!next || version !== this.generation)
                    throw e;
                res = await request("models", next.access, this.send);
            }
            const models = parseCatalog(await res.json().catch(() => null));
            if (auth.scope !== (await this.credentials())?.scope ||
                version !== this.generation)
                throw new LlmError("ChatGPT account changed", "AUTH");
            const different = JSON.stringify(this.cached) !== JSON.stringify(models);
            this.cached = models;
            this.updated = Date.now();
            this.stale = false;
            this.until = Date.now() + ttl;
            if (different)
                this.notify();
            return models;
        }
        catch (error) {
            if (version === this.generation && error instanceof LlmError) {
                if (error.code === "AUTH")
                    this.change();
                if (this.cached &&
                    ["SERVER", "TIMEOUT", "TRANSPORT"].includes(error.code)) {
                    const current = await this.credentials();
                    if (version !== this.generation || current?.scope !== auth.scope) {
                        if (version === this.generation)
                            this.change();
                        throw new LlmError("Account changed during refresh", "AUTH");
                    }
                    this.stale = true;
                    this.until = Date.now() + 60000;
                    return this.cached;
                }
            }
            throw error;
        }
    }
    async resolve(id, signal) {
        signal?.throwIfAborted();
        const { auth, models } = await this.snapshot();
        signal?.throwIfAborted();
        if (!auth)
            throw new LlmError("Sign in to ChatGPT Connect", "AUTH");
        const model = models.find((m) => m.id === id);
        if (!model)
            throw new LlmError("Model unavailable for this account", "UNKNOWN_MODEL");
        return { auth, model };
    }
    clear(scope) {
        if (scope === undefined || this.scope === scope)
            this.change();
    }
}
