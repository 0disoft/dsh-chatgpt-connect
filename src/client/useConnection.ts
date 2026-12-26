import { useEffect, useReducer, useState, useCallback } from "react";
import { transition, initialState } from "./connectionState.ts";
import { useLanguage, type HostLocale } from "./useLanguage.ts";
export type { HostLocale } from "./useLanguage.ts";
import { useModelList } from "./useModelList.ts";
import { usageCacheKey } from "./requests.ts";
import { send, usePanelActions } from "./usePanelActions.ts";
import { usePanelSync } from "./usePanelSync.ts";
import { useConfirm } from "./Confirm.tsx";
import { defaultUsageDays } from "../plugin/usage-period.ts";
export function useConnection(
  compact: boolean,
  host?: HostLocale,
  usageTabActive = false,
) {
  const { t, preference, language } = useLanguage(host);
  const { ask, dialog: confirmDialog } = useConfirm(t);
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
  const manage = useCallback(
    (value: boolean) => dispatch({ type: "manage", value }),
    [],
  );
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
  usePanelSync(actions, state, expanded, busy, error);
  const disabled = Boolean(busy);
  const [stats, setStats] = useState<{
    account: string;
    data?: import("../plugin/meter.ts").UsageReport;
    key?: string;
  }>();
  const accountId = state?.accountId;
  const summaryKey = accountId
    ? usageCacheKey(accountId, defaultUsageDays, state)
    : undefined;
  useEffect(() => {
    if (compact || !expanded || !active || !accountId || usageTabActive) return;
    if (summaryKey && stats?.key === summaryKey && stats.data && !stats.data.recordingIssue) return;
    const controller = new AbortController();
    void send(
      "usage-summary",
      controller.signal,
      accountId,
      String(defaultUsageDays),
    )
      .then((data) => {
        if (!controller.signal.aborted)
          setStats({ account: accountId, data, key: data.recordingIssue ? undefined : summaryKey });
      })
      .catch(() => {});
    return () => controller.abort();
  }, [
    compact,
    expanded,
    active,
    accountId,
    usageTabActive,
    summaryKey,
  ]);
  const usage =
    active && stats?.account === accountId ? stats?.data : undefined;
  const usageKey =
    active && stats?.account === accountId ? stats?.key : undefined;

  return {
    t,
    ask,
    confirmDialog,
    usage,
    usageKey,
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
