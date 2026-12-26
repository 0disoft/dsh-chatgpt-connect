export function reviewStatus(review) {
    if ((review.status === "complete" || review.status === "partial") &&
        !review.feedback.some(f => f.stage === review.stage && f.text.trim()))
        return "missed";
    return review.status;
}
// One active turn per session. Never write plans or feedback to preferences.
export class AdvisorLive {
    latest;
    observe(trace) {
        this.latest = { trace, expires: Date.now() + 30 * 60_000 };
    }
    diagnostics() {
        if (this.latest && this.latest.expires > Date.now())
            return { ...this.latest.trace };
    }
    sequence = 0;
    watchers = new Map();
    entries = new Map();
    read(session) {
        return this.entries.get(session)?.value;
    }
    async snapshot(session, since, signal) {
        const revision = () => this.entries.get(session)?.revision ?? 0;
        if (since === String(revision()) && !signal.aborted) {
            await new Promise((resolve) => {
                const waiting = this.watchers.get(session) ?? new Set();
                this.watchers.set(session, waiting);
                const done = () => {
                    clearTimeout(timer);
                    waiting.delete(done);
                    if (!waiting.size)
                        this.watchers.delete(session);
                    signal.removeEventListener("abort", done);
                    resolve();
                };
                const timer = setTimeout(done, 15000);
                waiting.add(done);
                signal.addEventListener("abort", done, { once: true });
            });
        }
        const entry = this.entries.get(session);
        return {
            revision: revision(),
            review: entry?.value ?? null,
            expiresIn: entry ? Math.max(0, entry.expires - Date.now()) : 0,
        };
    }
    clear(session) {
        clearTimeout(this.entries.get(session)?.timer);
        this.entries.delete(session);
        this.watchers.get(session)?.forEach((done) => done());
    }
    updateScope(session, turn, scope) {
        const entry = this.entries.get(session);
        if (!entry || entry.value.turn !== turn || entry.value.scope === scope)
            return;
        // A tool observation is not a new review result. Keep the original expiry.
        entry.value = { ...entry.value, scope };
        entry.revision = ++this.sequence;
        this.watchers.get(session)?.forEach((done) => done());
    }
    publish(session, update) {
        const previous = this.read(session);
        if (previous && previous.turn > update.turn)
            return;
        const value = {
            ...update,
            status: reviewStatus(update),
            feedback: [
                ...(previous?.turn === update.turn ? previous.feedback : []),
                ...update.feedback,
            ].slice(-6),
        };
        this.clear(session);
        const oldest = this.entries.keys().next().value;
        if (this.entries.size >= 32 && oldest !== undefined)
            this.clear(oldest);
        const ttl = 30 * 60_000;
        const timer = setTimeout(() => this.clear(session), ttl);
        timer.unref();
        this.entries.set(session, {
            revision: ++this.sequence,
            value,
            expires: Date.now() + ttl,
            timer,
        });
    }
    close() {
        this.latest = undefined;
        for (const session of this.entries.keys())
            this.clear(session);
        for (const session of this.watchers.keys())
            this.clear(session);
    }
}
