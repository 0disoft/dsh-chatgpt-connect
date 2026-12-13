import { useEffect, useReducer, useState, useCallback } from "react";
import { transition, initialState } from "./connectionState.ts";
import { useLanguage, type HostLocale } from "./useLanguage.ts";
export type { HostLocale } from "./useLanguage.ts";
import { useModelList } from "./useModelList.ts";
import { usePanelActions } from "./usePanelActions.ts";
import { usePanelSync } from "./usePanelSync.ts";
export function useConnection(compact: boolean, host?: HostLocale) {
  const { t, preference, language } = useLanguage(host);
  const listKey =
    "dsh-chatgpt-connect.accounts." + (compact ? "footer" : "panel");
  const [expanded, expand] = useState(!compact);
  const [
    {
      state,
      report,
      busy,
      error,
      retrySeconds,
      notice,
      chosen,
      query,
      managing,
    },
    dispatch,
  ] = useReducer(transition, initialState, (base) => {
    try {
      return { ...base, managing: sessionStorage.getItem(listKey) === "open" };
    } catch {
      return base;
    }
  });
  useEffect(() => {
    try {
      if (managing) sessionStorage.setItem(listKey, "open");
      else sessionStorage.removeItem(listKey);
    } catch {}
  }, [managing, listKey]);
  const manage = (value: boolean) => dispatch({ type: "manage", value });
  const filter = useCallback(
    (value: string) => dispatch({ type: "query", value }),
    [],
  );
  const choose = useCallback(
    (value: string) => dispatch({ type: "chosen", value }),
    [],
  );
  const tell = useCallback(
    (value: string) => dispatch({ type: "notice", value }),
    [],
  );
  const { list, selected } = useModelList(state, chosen, query);
  const active = state?.connected,
    pending = state?.pending,
    errorCode = error || state?.error;
  const actions = usePanelActions(
    dispatch,
    state?.accountId,
    selected?.id,
    managing,
    choose,
  );
  const { run } = actions;
  usePanelSync(actions, state, expanded, busy, managing, error);
  const disabled = Boolean(busy);
  const [stats, setStats] = useState<{
    account: string;
    data?: import("../plugin/meter.ts").UsageReport;
  }>();
  const usage =
    active && stats?.account === state?.accountId ? stats?.data : undefined;

  return {
    t,
    usage,
    setStats,
    managing,
    manage,
    state,
    language,
    preference,
    disabled,
    active,
    pending,
    busy,
    run,
    batch: actions.batch,
    expanded,
    expand,
    notice,
    errorCode,
    retrySeconds,
    query,
    filter,
    list,
    selected,
    choose,
    tell,
    report,
  };
}
export type ConnectionState = ReturnType<typeof useConnection>;
