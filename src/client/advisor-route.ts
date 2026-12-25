import { advisorRoute } from "../plugin/contract.ts";

export { advisorRoute };

export function menuRoute(
  main: { provider?: string; model?: string },
  allowAll: boolean,
  current: string | undefined,
  available: boolean,
  reconnect: boolean,
) {
  const route = advisorRoute(main, false, allowAll, current);
  const hint = reconnect
    ? "advisor.reconnect"
    : !current
      ? undefined
      : route === "restricted"
        ? "advisor.selectMain"
        : route === "same"
          ? "advisor.same"
          : current && !available
            ? "advisor.reselect"
            : current && route === "unknown"
              ? "advisor.unknown"
              : undefined;
  return { route, hint } as const;
}
