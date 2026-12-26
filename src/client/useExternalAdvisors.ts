import { useEffect, useState } from "react";
import type { ExternalAdvisor, View } from "../plugin/contract.ts";
import { send } from "./usePanelActions.ts";

export function useExternalAdvisors(view: View | undefined, open: boolean) {
  const [loaded, setLoaded] = useState<{
    view: View;
    rows: ExternalAdvisor[];
  }>();
  useEffect(() => {
    setLoaded(undefined);
    if (!open || !view?.accountId || view.pending) return;
    const reader = new AbortController();
    void send(
      "local",
      reader.signal,
      view.accountId,
      "",
      "",
      false,
      undefined,
      undefined,
      "advisors",
    )
      .then((result) => {
        if (!reader.signal.aborted && result.accountId === view.accountId)
          setLoaded({ view, rows: result.externalAdvisors ?? [] });
      })
      .catch(() => {
        if (!reader.signal.aborted) setLoaded({ view, rows: [] });
      });
    return () => reader.abort();
  }, [open, view]);
  return open && loaded && loaded.view === view ? loaded.rows : undefined;
}
