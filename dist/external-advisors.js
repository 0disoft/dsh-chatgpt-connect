import { observe } from "./catalog-session.js";
import { provider } from "./catalog.js";
import { formatAdvisorKey } from "./contract.js";
import { recordDiagnostic } from "./errors.js";
function providers(llm) {
    try {
        return llm.listProviders?.().filter((p) => p.id !== provider) ?? [];
    }
    catch (error) {
        recordDiagnostic("advisor.providers", error);
        return [];
    }
}
export function hasExternalProvider(llm, target) {
    return !!llm && providers(llm).some((p) => p.id === target);
}
export async function listExternalAdvisors(llm, target, signal, pending = new Map()) {
    signal?.throwIfAborted();
    if (!llm?.listModels)
        return [];
    const load = llm.listModels.bind(llm);
    const selected = providers(llm).filter((p) => target === undefined || p.id === target);
    const lists = await Promise.all(selected.map(async (p) => {
        let task = pending.get(p.id);
        if (!task) {
            const result = Promise.resolve()
                .then(() => load(p.id))
                .then((models) => models.map((m) => {
                const resolved = m;
                return {
                    key: formatAdvisorKey(m.id, p.id),
                    provider: p.id,
                    providerName: p.name,
                    id: m.id,
                    name: m.name,
                    efforts: resolved.reasoning?.efforts?.map((e) => e.id) ?? [],
                };
            }))
                .catch((error) => {
                recordDiagnostic("advisor.providers", error);
                return [];
            })
                .finally(() => {
                if (pending.get(p.id) === task)
                    pending.delete(p.id);
            });
            task = { result, readers: 0 };
            pending.set(p.id, task);
        }
        task.readers++;
        try {
            return await observe(task.result, signal);
        }
        finally {
            // DSH listModels accepts no AbortSignal. Drop abandoned lookups immediately.
            if (--task.readers === 0 && pending.get(p.id) === task)
                pending.delete(p.id);
        }
    }));
    signal?.throwIfAborted();
    const current = new Set(providers(llm).map((p) => p.id));
    return lists.flat().filter((m) => current.has(m.provider));
}
// One directory per mounted profile. Never reuse settled provider lists on save.
export function externalDirectory(panel, catalog) {
    const pending = new Map();
    const lifetime = new AbortController();
    let generation = catalog.registrationGeneration;
    return {
        async list(signal) {
            const start = catalog.registrationGeneration;
            if (generation !== start) {
                pending.clear();
                generation = start;
            }
            const reader = signal
                ? AbortSignal.any([signal, lifetime.signal])
                : lifetime.signal;
            const rows = await listExternalAdvisors(panel?.llm, undefined, reader, pending);
            reader.throwIfAborted();
            if (start !== catalog.registrationGeneration)
                throw Error("SESSION_CHANGED");
            return rows;
        },
        close() {
            pending.clear();
            lifetime.abort();
        },
    };
}
