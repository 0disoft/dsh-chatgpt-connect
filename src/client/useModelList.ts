import { useMemo } from "react";
import { rankModels, type View } from "../plugin/contract.ts";
export function useModelList(
  state: View | undefined,
  chosen: string,
  query: string,
) {
  const models = state?.models,
    prefs = state?.prefs;
  const selected = useMemo(
    () =>
      models?.find((m) => m.id === chosen) ??
      models?.find((m) => m.id === prefs?.recent[0]) ??
      models?.[0],
    [models, chosen, prefs],
  );
  const ordered = useMemo(
    () =>
      rankModels(
        [...(models ?? [])],
        prefs ? [...prefs.favorites, ...prefs.recent] : [],
      ),
    [models, prefs],
  );
  const list = useMemo(() => {
    const text = query.trim().toLowerCase();
    return text
      ? ordered.filter((m) =>
          (m.name + " " + m.id).toLowerCase().includes(text),
        )
      : ordered;
  }, [ordered, query]);
  return { list, selected };
}
