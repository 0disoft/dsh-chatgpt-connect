import { LlmError } from "@deepseek-ai/dsh-llm";
import { recordDiagnostic } from "./errors.js";
export const terminalAuthCodes = new Set([
    "LOGIN_REQUIRED",
    "VAULT_INVALID",
    "SESSION_CHANGED",
    "ACCOUNT_REMOVED",
]);
const credentialErrors = new WeakMap();
export function credentialErrorCode(error) {
    return error instanceof Error ? credentialErrors.get(error) : undefined;
}
// One observer can leave without interrupting a rotation or other subscribers.
export function observe(task, signal) {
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
export class CatalogSession {
    source;
    onFailure;
    scope;
    generation = 0;
    lifecycle = new AbortController();
    reading;
    rotation;
    constructor(source, onFailure) {
        this.source = source;
        this.onFailure = onFailure;
    }
    reset(scope) {
        this.generation++;
        this.lifecycle.abort(new LlmError("ChatGPT account changed", "AUTH"));
        this.lifecycle = new AbortController();
        this.scope = scope;
        this.reading = undefined;
        this.rotation = undefined;
    }
    dispatchSignal(scope, caller) {
        if (this.scope !== scope)
            throw new LlmError("ChatGPT account changed", "AUTH");
        return caller
            ? AbortSignal.any([caller, this.lifecycle.signal])
            : this.lifecycle.signal;
    }
    credentials() {
        if (this.reading)
            return this.reading;
        const task = this.source()
            .catch((error) => {
            const code = recordDiagnostic("catalog.credentials", error, "AUTH");
            if (terminalAuthCodes.has(code) && this.reading === task)
                this.onFailure();
            const wrapped = new LlmError(code, code === "TIMEOUT" || code === "TRANSPORT" ? code : "AUTH");
            credentialErrors.set(wrapped, code);
            throw wrapped;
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
            rotation = {
                rejected,
                result: this.source(rejected).catch((error) => {
                    recordDiagnostic("catalog.rotate", error);
                    return null;
                }),
            };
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
}
