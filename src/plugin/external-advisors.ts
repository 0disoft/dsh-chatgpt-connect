import type { LlmResolvedModelInfo, LlmRuntime } from "@deepseek-ai/dsh-llm";
import { observe } from "./catalog-session.ts";
import { provider, type Catalog } from "./catalog.ts";
import { formatAdvisorKey, type ExternalAdvisor } from "./contract.ts";
import { recordDiagnostic } from "./errors.ts";

export type AdvisorLlm = Partial<
  Pick<
    LlmRuntime,
    "listProviders" | "listModels" | "resolveModelInfo" | "prepareCall" | "stream"
  >
>;

type Lookup = { readers: number; result: Promise<ExternalAdvisor[]> };
function providers(llm: AdvisorLlm) {
  try {
    return llm.listProviders?.().filter((p) => p.id !== provider) ?? [];
  } catch (error) {
    recordDiagnostic("advisor.providers", error);
    return [];
  }
}

export function hasExternalProvider(llm: AdvisorLlm | undefined, target: string) {
  return !!llm && providers(llm).some((p) => p.id === target);
}

export async function listExternalAdvisors(
  llm?: AdvisorLlm,
  target?: string,
  signal?: AbortSignal,
  pending = new Map<string, Lookup>(),
): Promise<ExternalAdvisor[]> {
  signal?.throwIfAborted();
  if (!llm?.listModels) return [];
  const load = llm.listModels.bind(llm);
  const selected = providers(llm).filter(
    (p) => target === undefined || p.id === target,
  );
  const lists = await Promise.all(
    selected.map(async (p) => {
      let task = pending.get(p.id);
      if (!task) {
        const result = Promise.resolve()
          .then(() => load(p.id))
          .then((models) =>
            models.map((m) => {
              const resolved: Partial<LlmResolvedModelInfo> = m;
              return {
                key: formatAdvisorKey(m.id, p.id),
                provider: p.id,
                providerName: p.name,
                id: m.id,
                name: m.name,
                efforts: resolved.reasoning?.efforts?.map((e) => e.id) ?? [],
              };
            }),
          )
          .catch((error) => {
            recordDiagnostic("advisor.providers", error);
            return [];
          })
          .finally(() => {
            if (pending.get(p.id) === task) pending.delete(p.id);
          });
        task = { result, readers: 0 };
        pending.set(p.id, task);
      }
      task.readers++;
      try {
        return await observe(task.result, signal);
      } finally {
        // DSH listModels accepts no AbortSignal. Drop abandoned lookups immediately.
        if (--task.readers === 0 && pending.get(p.id) === task)
          pending.delete(p.id);
      }
    }),
  );
  signal?.throwIfAborted();
  const current = new Set(providers(llm).map((p) => p.id));
  return lists.flat().filter((m) => current.has(m.provider));
}

// One directory per mounted profile. Never reuse settled provider lists on save.
export function externalDirectory(panel: { llm?: AdvisorLlm } | undefined, catalog: Catalog) {
  const pending = new Map<string, Lookup>();
  const lifetime = new AbortController();
  let generation = catalog.registrationGeneration;
  return {
    async list(signal?: AbortSignal) {
      const start = catalog.registrationGeneration;
      if (generation !== start) {
        pending.clear();
        generation = start;
      }
      const reader = signal
        ? AbortSignal.any([signal, lifetime.signal])
        : lifetime.signal;
      const rows = await listExternalAdvisors(
        panel?.llm,
        undefined,
        reader,
        pending,
      );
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
