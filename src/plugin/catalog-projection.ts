import type { LlmResolvedModelInfo } from "@deepseek-ai/dsh-llm";
import type { ModelOptions } from "./preferences.ts";

export function projectModels(
  models: LlmResolvedModelInfo[],
  values?: Map<string, ModelOptions>,
) {
  if (!values?.size) return models;
  return models.map((m) => {
    const setting = values.get(m.id);
    if (!setting) return m;
    const copy = structuredClone(m);
    if (
      copy.context &&
      setting.context !== undefined &&
      Number.isSafeInteger(setting.context) &&
      setting.context > 0 &&
      setting.context <= copy.context.contextWindow
    )
      copy.context.contextWindow = setting.context;
    const effort = copy.reasoning?.efforts.find((e) => e.id === setting.effort);
    if (copy.reasoning && effort) copy.reasoning.defaultEffort = effort.id;
    return copy;
  });
}
