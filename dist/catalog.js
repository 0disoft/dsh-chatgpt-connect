import { setTimeout as delay } from "node:timers/promises";
import { catalogTtl as ttl } from "./refresh.js";
import { LlmError, ReasoningEffortId, } from "@deepseek-ai/dsh-llm";
import { request } from "./http.js";
export { request } from "./http.js";
import { registration } from "./registry.js";
import { provider } from "./harness.js";
export { provider };
export const session = registration("default").session;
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
// One observer can leave without interrupting a rotation or other subscribers.
function observe(task, signal) {
    if (!signal)
        return task;
    return new Promise((resolve, reject) => {
        const abort = () => reject(signal.reason);
        signal.addEventListener("abort", abort, { once: true });
        task
            .then(resolve, reject)
            .finally(() => signal.removeEventListener("abort", abort));
        if (signal.aborted)
            abort();
    });
}
export class Catalog {
    updated;
    stale = false;
    source;
    send;
    generation = 0;
    lifecycle = new AbortController();
    disposed = false;
    requests = 0;
    changing = false;
    attachments;
    options;
    onDiscovery;
    original;
    byId = new Map();
    supportsImages(id) {
        return (this.cached?.some((m) => m.id === id && m.inputModalities?.includes("image")) ?? false);
    }
    advertised(id) {
        return this.byId.get(id);
    }
    project(models, local = false) {
        let values;
        try {
            const revision = this.revision?.();
            values = this.options?.();
            this.applied = revision;
        }
        catch (error) {
            if (local)
                throw error;
            this.applied = undefined;
            return models;
        }
        if (!values?.size)
            return models;
        return models.map((m) => {
            const setting = values.get(m.id);
            if (!setting)
                return m;
            const copy = structuredClone(m);
            if (copy.context &&
                positive(setting.context) &&
                setting.context <= copy.context.contextWindow)
                copy.context.contextWindow = setting.context;
            const effort = copy.reasoning?.efforts.find((e) => e.id === setting.effort);
            if (copy.reasoning && effort)
                copy.reasoning.defaultEffort = effort.id;
            return copy;
        });
    }
    applied;
    revision;
    syncPreferences() {
        if (this.original && this.revision && this.revision() !== this.applied)
            this.reconfigure();
    }
    reconfigure() {
        if (this.original) {
            this.cached = this.project(this.original, true);
            this.notify();
        }
    }
    order;
    onAttempt;
    enter() {
        if (this.changing || this.disposed)
            throw new LlmError("Profile changing", "AUTH");
        this.requests++;
        return () => {
            this.requests--;
        };
    }
    async exclusiveChange(change) {
        if (this.changing || this.requests || this.disposed)
            throw Error("TASK_ACTIVE");
        this.changing = true;
        try {
            return await change();
        }
        finally {
            this.changing = false;
        }
    }
    dispose() {
        this.disposed = true;
        this.clear();
    }
    dispatchSignal(scope, caller) {
        if (this.disposed || this.scope !== scope)
            throw new LlmError("ChatGPT account changed", "AUTH");
        return caller
            ? AbortSignal.any([caller, this.lifecycle.signal])
            : this.lifecycle.signal;
    }
    scope;
    cached;
    until = 0;
    pending;
    reading;
    rotation;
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
    change(scope, invalidate = false) {
        if (!invalidate && scope === this.scope)
            return;
        this.generation++;
        this.lifecycle.abort(new LlmError("ChatGPT account changed", "AUTH"));
        this.lifecycle = new AbortController();
        this.scope = scope;
        this.until = 0;
        this.reading = undefined;
        this.rotation = undefined;
        this.pending?.controller.abort(new LlmError("ChatGPT account changed", "AUTH"));
        this.pending = undefined;
        const had = this.cached !== undefined;
        this.original = undefined;
        this.byId.clear();
        this.applied = undefined;
        this.cached = undefined;
        this.stale = false;
        this.updated = undefined;
        if (had && !this.disposed)
            this.notify();
    }
    credentials() {
        if (this.reading)
            return this.reading;
        const task = this.source()
            .catch(() => {
            if (this.reading === task)
                this.clear();
            throw new LlmError("ChatGPT session unavailable", "AUTH");
        })
            .finally(() => {
            if (this.reading === task)
                this.reading = undefined;
        });
        this.reading = task;
        return task;
    }
    recover(rejected, signal) {
        // A caller can stop waiting while the rotation keeps its shared slot
        // until the credential store has finished committing the replacement.
        return observe(this.rotate(rejected), signal);
    }
    async rotate(rejected) {
        if (this.scope !== rejected.scope)
            return null;
        let rotation = this.rotation;
        if (!rotation || rotation.rejected.access !== rejected.access) {
            rotation = { rejected, result: this.source(rejected).catch(() => null) };
            this.rotation = rotation;
        }
        try {
            const next = await rotation.result;
            return next?.scope === rejected.scope &&
                this.scope === rejected.scope &&
                next.access !== rejected.access
                ? next
                : null;
        }
        finally {
            if (this.rotation === rotation)
                this.rotation = undefined;
        }
    }
    async snapshot(force = false, signal, localOnly = false) {
        signal?.throwIfAborted();
        if (this.disposed)
            throw new LlmError("ChatGPT profile closed", "AUTH");
        const before = this.generation;
        const auth = await observe(this.credentials(), signal);
        signal?.throwIfAborted();
        if (before !== this.generation && auth?.scope !== this.scope)
            throw new LlmError("ChatGPT account changed", "AUTH");
        this.change(auth?.scope);
        if (!auth)
            return { auth, models: [] };
        const version = this.generation;
        if (localOnly && !this.cached)
            throw Error("STALE");
        if (!force && this.cached && (localOnly || Date.now() < this.until))
            return { auth, models: this.cached };
        let task = this.pending;
        if (!task) {
            const controller = new AbortController();
            task = {
                controller,
                readers: 0,
                result: this.load(auth, version, controller.signal).finally(() => {
                    if (this.pending === task)
                        this.pending = undefined;
                }),
            };
            this.pending = task;
        }
        task.readers++;
        try {
            const result = await observe(task.result, signal);
            signal?.throwIfAborted();
            if (version !== this.generation)
                throw new LlmError("ChatGPT account changed", "AUTH");
            return result;
        }
        finally {
            if (--task.readers === 0 && this.pending === task) {
                this.pending = undefined;
                task.controller.abort();
            }
        }
    }
    // Only metadata is reusable. generate() always reads the live account before POST.
    async prepare(id, signal) {
        signal?.throwIfAborted();
        const cached = this.cached?.find((m) => m.id === id);
        if (cached && this.scope && Date.now() < this.until && !this.stale)
            return { model: cached, scope: this.scope };
        const { auth, model } = await this.resolve(id, signal);
        return { model, scope: auth.scope };
    }
    async load(auth, version, signal) {
        try {
            let res;
            try {
                res = await request("models", auth.access, this.send, signal);
            }
            catch (e) {
                signal.throwIfAborted();
                if (!(e instanceof LlmError))
                    throw e;
                let next;
                if (e.failure.status === 401)
                    next = await this.recover(auth, signal);
                else if (["SERVER", "TRANSPORT", "TIMEOUT"].includes(e.code) &&
                    !e.failure.providerRetryAfterMs) {
                    await delay(250, undefined, { signal });
                    next = await this.credentials();
                    if (next?.scope !== auth.scope)
                        throw new LlmError("Account changed before retry", "AUTH");
                }
                else
                    throw e;
                if (!next || version !== this.generation)
                    throw e;
                res = await request("models", next.access, this.send, signal);
            }
            const data = await res.json().catch((e) => {
                signal.throwIfAborted();
                if (e?.name === "TimeoutError")
                    throw new LlmError("Catalog timed out", "TIMEOUT");
                if (e instanceof SyntaxError)
                    throw new LlmError("Invalid catalog", "INVALID_CATALOG");
                throw new LlmError("Catalog read failed", "TRANSPORT");
            });
            signal.throwIfAborted();
            const original = parseCatalog(data);
            const current = await this.credentials();
            signal.throwIfAborted();
            if (!current ||
                auth.scope !== current.scope ||
                version !== this.generation)
                throw new LlmError("ChatGPT account changed", "AUTH");
            // Local history must never interfere with a successful discovery.
            try {
                this.onDiscovery?.(original);
            }
            catch { }
            this.original = original;
            this.byId = new Map(original.map((m) => [m.id, m]));
            const models = this.project(original);
            const different = JSON.stringify(this.cached) !== JSON.stringify(models);
            this.cached = models;
            this.updated = Date.now();
            this.stale = false;
            this.until = Date.now() + ttl;
            if (different)
                this.notify();
            return { auth: current, models };
        }
        catch (error) {
            signal.throwIfAborted();
            if (version === this.generation && error instanceof LlmError) {
                if (error.code === "AUTH")
                    this.clear();
                if (this.cached &&
                    ["SERVER", "TIMEOUT", "TRANSPORT"].includes(error.code)) {
                    const current = await this.credentials();
                    signal.throwIfAborted();
                    if (version !== this.generation || current?.scope !== auth.scope) {
                        if (version === this.generation)
                            this.change();
                        throw new LlmError("Account changed during refresh", "AUTH");
                    }
                    this.stale = true;
                    this.until = Date.now() + 60000;
                    return { auth: current, models: this.cached };
                }
            }
            throw error;
        }
    }
    async resolve(id, signal, localOnly = false) {
        signal?.throwIfAborted();
        const { auth, models } = await this.snapshot(false, signal, localOnly);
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
            this.change(undefined, true);
    }
}
