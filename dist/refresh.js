import { recordDiagnostic } from "./errors.js";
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
const localChanges = new Map();
const activeDelay = 2000;
export function watchPreferences(catalog, feed) {
    let timer, idle = activeDelay, last = performance.now();
    function schedule(ms) {
        clearTimeout(timer);
        timer = setTimeout(check, ms);
        timer.unref?.();
    }
    function check() {
        last = performance.now();
        try {
            const revision = feed?.sample();
            catalog.syncPreferences(revision);
            idle = !feed || feed.waiting ? activeDelay : Math.min(idle * 2, 15000);
        }
        catch {
            idle = activeDelay;
        }
        schedule(idle);
    }
    function wake() {
        idle = activeDelay;
        check();
    }
    // An idle profile must check external changes before using cached options.
    catalog.beforeCachedRead = () => {
        if (performance.now() - last >= activeDelay)
            wake();
    };
    if (feed)
        feed.onWait = () => {
            if (idle > activeDelay) {
                idle = activeDelay;
                schedule(idle);
            }
        };
    const key = feed?.account;
    if (key) {
        const group = localChanges.get(key) ?? new Set();
        group.add(wake);
        localChanges.set(key, group);
    }
    schedule(activeDelay);
    return () => {
        clearTimeout(timer);
        catalog.beforeCachedRead = undefined;
        if (feed)
            feed.onWait = undefined;
        if (key) {
            const group = localChanges.get(key);
            group?.delete(wake);
            if (!group?.size)
                localChanges.delete(key);
        }
    };
}
// One feed per registered profile. Waiting clients share the existing SQLite
// revision check and never hold a database transaction across an await.
export class RevisionFeed {
    read;
    listeners = new Set();
    lifetime = new AbortController();
    last;
    account;
    onWait;
    get current() {
        return this.last;
    }
    get waiting() {
        return this.listeners.size > 0;
    }
    constructor(read, account) {
        this.account = account;
        this.read = read;
    }
    sample() {
        const value = this.read();
        this.last = value;
        for (const accept of [...this.listeners]) {
            try {
                accept(value);
            }
            catch (error) {
                recordDiagnostic("revisions.listener", error);
            }
        }
        return value;
    }
    changed() {
        const group = this.account && localChanges.get(this.account);
        if (group) {
            for (const wake of group)
                wake();
            return;
        }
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
            this.onWait?.();
            signal.addEventListener("abort", abort, { once: true });
        });
    }
    subscribe(listener, caller, maxSubscribers = 16, onClose) {
        const signal = AbortSignal.any([caller, this.lifetime.signal]);
        if (signal.aborted || this.listeners.size >= maxSubscribers)
            return null;
        const listeners = this.listeners;
        listeners.add(listener);
        this.onWait?.();
        let stopped = false;
        const stop = () => {
            if (stopped)
                return;
            stopped = true;
            listeners.delete(listener);
            signal.removeEventListener("abort", onAbort);
        };
        const onAbort = () => {
            stop();
            onClose?.();
        };
        signal.addEventListener("abort", onAbort, { once: true });
        return stop;
    }
    close() {
        this.lifetime.abort();
    }
}
