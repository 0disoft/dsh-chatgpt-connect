export function nextDelay(expires, catalogDue, failures, now = Date.now()) {
    if (failures)
        return Math.min(300000, 15000 * 2 ** Math.min(failures - 1, 5));
    // Recheck external CLI changes periodically even for long-lived grants.
    const max = expires ? 180000 : 60000;
    return Math.max(5000, Math.min(max, expires === undefined ? max : expires - now - 120000, catalogDue === undefined ? max : catalogDue - now));
}
export function watchCatalog(catalog, warn) {
    const controller = new AbortController();
    let timer, failures = 0;
    function schedule(delay) {
        if (controller.signal.aborted)
            return;
        timer = setTimeout(refresh, delay);
        timer.unref?.();
    }
    async function refresh() {
        try {
            const { auth } = await catalog.snapshot(false, controller.signal);
            failures = 0;
            schedule(catalog.stale
                ? 60000
                : nextDelay(auth?.expires, catalog.updated === undefined
                    ? undefined
                    : catalog.updated + catalogTtl, 0));
        }
        catch {
            if (controller.signal.aborted)
                return;
            failures++;
            if (failures === 1)
                warn();
            schedule(nextDelay(undefined, undefined, failures));
        }
    }
    schedule(60000);
    return () => {
        clearTimeout(timer);
        controller.abort();
    };
}
export const catalogTtl = 6 * 60 * 60 * 1000;
export function watchPreferences(catalog) {
    const timer = setInterval(() => {
        try {
            catalog.syncPreferences();
        }
        catch { } // A temporary database lock should not stop future checks.
    }, 2000);
    timer.unref?.();
    return () => clearInterval(timer);
}
// One feed per registered profile. Waiting clients share the existing SQLite
// revision check and never hold a database transaction across an await.
export class RevisionFeed {
    read;
    listeners = new Set();
    lifetime = new AbortController();
    constructor(read) {
        this.read = read;
    }
    sample() {
        const value = this.read();
        for (const accept of this.listeners)
            accept(value);
        return value;
    }
    changed() {
        if (this.listeners.size) {
            try {
                this.sample();
            }
            catch {
                // The next scheduled read retries independently of the committed write.
            }
        }
    }
    async wait(since, caller) {
        const signal = AbortSignal.any([caller, this.lifetime.signal]);
        signal.throwIfAborted();
        const current = this.sample();
        // Leave HTTP connections available for interactive settings requests.
        if (current !== since || this.listeners.size >= 4)
            return current;
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => finish(since), 15000);
            const abort = () => finish();
            const accept = (value) => {
                if (value !== since)
                    finish(value);
            };
            function finish(value) {
                clearTimeout(timer);
                signal.removeEventListener("abort", abort);
                listeners.delete(accept);
                if (value === undefined)
                    reject(signal.reason);
                else
                    resolve(value);
            }
            const listeners = this.listeners;
            listeners.add(accept);
            signal.addEventListener("abort", abort, { once: true });
        });
    }
    close() {
        this.lifetime.abort();
    }
}
