import { LlmError } from "@deepseek-ai/dsh-llm";
import { catalogTtl } from "./refresh.js";
import { observe } from "./catalog-session.js";
export class CatalogCache {
    updated;
    stale = false;
    models;
    until = 0;
    pending;
    get fresh() {
        return Date.now() < this.until;
    }
    store(models) {
        const different = JSON.stringify(this.models) !== JSON.stringify(models);
        this.models = models;
        this.updated = Date.now();
        this.stale = false;
        this.until = this.updated + catalogTtl;
        return different;
    }
    markStale() {
        this.stale = true;
        this.until = Date.now() + 60000;
    }
    clear() {
        this.pending?.controller.abort(new LlmError("ChatGPT account changed", "AUTH"));
        this.pending = undefined;
        this.models = undefined;
        this.updated = undefined;
        this.stale = false;
        this.until = 0;
    }
    async lookup(load, signal) {
        let task = this.pending;
        if (!task) {
            const controller = new AbortController();
            task = {
                controller,
                readers: 0,
                result: load(controller.signal).finally(() => {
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
            return result;
        }
        finally {
            if (--task.readers === 0 && this.pending === task) {
                this.pending = undefined;
                task.controller.abort();
            }
        }
    }
}
