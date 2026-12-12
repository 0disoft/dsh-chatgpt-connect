function signature(model) {
    return JSON.stringify([
        model.context?.contextWindow,
        model.inputModalities?.slice().sort(),
        model.reasoning?.defaultEffort,
        model.reasoning?.efforts.map((e) => e.id).sort(),
    ]);
}
// Keep only completed outcomes and capability signatures in this catalog's lifetime.
export class ModelChecks {
    entries = new Map();
    begin(raw, effective, kind) {
        const id = raw.id;
        const entry = this.entries.get(id) ?? {
            raw: signature(raw),
            effective: signature(effective),
            results: {},
        };
        this.entries.set(id, entry);
        return (passed) => {
            if (this.entries.get(id) !== entry)
                throw Error("SESSION_CHANGED");
            entry.results[kind] = { passed, at: Date.now() };
            return passed;
        };
    }
    get(id) {
        const entry = this.entries.get(id);
        return entry ? { ...entry.results } : undefined;
    }
    reconcile(raw, effective) {
        if (!this.entries.size)
            return;
        const projected = new Map(effective.map((m) => [m.id, m]));
        for (const [id, entry] of this.entries) {
            const model = raw.get(id), current = projected.get(id);
            if (!model ||
                !current ||
                signature(model) !== entry.raw ||
                signature(current) !== entry.effective)
                this.entries.delete(id);
        }
    }
    clear() {
        this.entries.clear();
    }
}
