import { useCallback, useEffect, useRef, useState } from "react";
import { advisorMainProvider, type View } from "../plugin/contract.ts";
import { hints, publicCode } from "../plugin/errors.ts";
import { useLanguage, type HostLocale } from "./useLanguage.ts";
import { send } from "./usePanelActions.ts";
import { watchEvents } from "./events.ts";
import { useStylesheet } from "./styles.ts";
import styles from "./advisor-menu.css";

type Props = {
  host?: HostLocale;
  locked: boolean;
  reportFailure: (message: string) => void;
  useProjection: (
    key: "modelSelection",
  ) => { next: { provider: string } | null } | undefined;
  useSession: (
    selector: (session: { subagent: unknown }) => boolean,
  ) => boolean;
};

export function AdvisorMenu(props: Props) {
  const child = props.useSession((s) => s.subagent != null);
  const selection = props.useProjection("modelSelection");
  if (child) return null;
  return <Menu {...props} provider={selection?.next?.provider} />;
}

function Menu({
  host,
  locked,
  reportFailure,
  provider,
}: Props & { provider?: string }) {
  useStylesheet("advisor-menu", styles);
  const { t } = useLanguage(host);
  const [view, setView] = useState<View>();
  const [error, setError] = useState<string>();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<string>();
  const mounted = useRef(true);
  const refreshSeq = useRef(0);
  const errorRef = useRef<string | undefined>(undefined);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const retryDelay = useRef(2000);
  const retryController = useRef<AbortController | undefined>(undefined);
  const activeRefresh = useRef<AbortController | undefined>(undefined);
  const sseHealthy = useRef(false);
  const latestRevision = useRef<number | undefined>(undefined);
  latestRevision.current = view?.revision;
  errorRef.current = error;

  const clearRetry = useCallback(() => {
    clearTimeout(retryTimer.current);
    retryTimer.current = undefined;
    retryController.current?.abort();
    retryController.current = undefined;
  }, []);

  const refresh = useCallback(
    async (signal: AbortSignal) => {
      const seq = ++refreshSeq.current;
      clearTimeout(retryTimer.current);
      retryTimer.current = undefined;
      activeRefresh.current?.abort();
      const request = (activeRefresh.current = new AbortController());
      const merged = AbortSignal.any([signal, request.signal]);
      try {
        const data = await send("status", merged);
        if (merged.aborted || !mounted.current || seq !== refreshSeq.current)
          return;
        retryDelay.current = 2000;
        setView(data);
        setError(undefined);
      } catch (e) {
        if (merged.aborted || !mounted.current || seq !== refreshSeq.current)
          return;
        setError(t(hints[publicCode(e)]));
        if (!document.hidden) {
          const delay = retryDelay.current;
          retryDelay.current = Math.min(delay * 2, 30000);
          retryTimer.current = setTimeout(() => {
            if (!mounted.current || document.hidden) return;
            const next = new AbortController();
            retryController.current?.abort();
            retryController.current = next;
            void refresh(next.signal);
          }, delay);
        }
      } finally {
        if (activeRefresh.current === request) activeRefresh.current = undefined;
      }
    },
    [t],
  );

  useEffect(() => {
    mounted.current = true;
    const reader = new AbortController();
    void refresh(reader.signal);
    return () => {
      mounted.current = false;
      clearRetry();
      activeRefresh.current?.abort();
      reader.abort();
    };
  }, [refresh, clearRetry]);

  useEffect(() => {
    if (!open) {
      setPendingConfirm(undefined);
      return;
    }
    if (view?.events && sseHealthy.current && !errorRef.current) return;
    const reader = new AbortController();
    void refresh(reader.signal);
    return () => reader.abort();
  }, [open, refresh]);

  useEffect(() => {
    const id = view?.accountId;
    if (!view?.events || !id) return;
    let stopped = false;
    let sseFailed = false;
    let backoff = 0;
    let current: AbortController | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    function schedule(ms: number) {
      clearTimeout(timer);
      if (!stopped && !document.hidden) timer = setTimeout(sync, ms);
    }
    async function sync() {
      if (stopped || document.hidden || current) return;
      const controller = (current = new AbortController());
      const started = performance.now();
      let delay = 2000;
      try {
        if (!sseFailed) {
          sseHealthy.current = true;
          await watchEvents(id!, controller.signal, (rev) => {
            if (!controller.signal.aborted && rev !== latestRevision.current)
              refresh(controller.signal);
          });
          sseHealthy.current = false;
          backoff = 0;
        } else {
          const rev = await send(
            "revision",
            controller.signal,
            id,
            "",
            "",
            false,
            latestRevision.current,
          );
          const elapsed = performance.now() - started;
          if (rev !== latestRevision.current || elapsed >= 1000) backoff = 0;
          else backoff = Math.min(4, backoff + 1);
          delay = 2000 * 2 ** backoff;
          if (!controller.signal.aborted && rev !== latestRevision.current)
            await refresh(controller.signal);
        }
      } catch {
        sseHealthy.current = false;
        if (!controller.signal.aborted) {
          if (!sseFailed) sseFailed = true;
          else backoff = Math.min(4, backoff + 1);
          delay = 2000 * 2 ** backoff;
        }
      } finally {
        if (current === controller) {
          current = undefined;
          schedule(Math.max(0, delay - (performance.now() - started)));
        }
      }
    }
    function visibility() {
      clearTimeout(timer);
      backoff = 0;
      current?.abort();
      current = undefined;
      if (!document.hidden) {
        if (errorRef.current) {
          clearRetry();
          const next = new AbortController();
          retryController.current = next;
          void refresh(next.signal);
        }
        void sync();
      }
    }
    void sync();
    document.addEventListener("visibilitychange", visibility);
    return () => {
      stopped = true;
      sseHealthy.current = false;
      clearTimeout(timer);
      current?.abort();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [view?.events, view?.accountId, refresh]);

  const favorites = new Set(view?.prefs?.favorites);
  const chatgptChoices = (view?.models.filter((m) => favorites.has(m.id)) ?? []).map(
    (m) => ({ id: m.id, name: m.name, providerName: undefined as string | undefined }),
  );
  const externalChoices = (view?.externalAdvisors ?? []).map((m) => ({
    id: m.key,
    name: `${m.name} · ${m.providerName}`,
    providerName: m.providerName as string | undefined,
  }));
  const choices = [...chatgptChoices, ...externalChoices];
  const current = view?.advisor;
  const reviewer = choices.find((m) => m.id === current);
  const trigger = view?.advisorReport?.policy.trigger ?? "always";
  const allowAllMain = !!view?.advisorReport?.policy.allMainProviders;
  const inactive =
    provider !== undefined && !advisorMainProvider(provider, allowAllMain);
  const problem =
    error || (view?.error && t(hints[publicCode(Error(view.error))]));
  const ready =
    !!(view?.connected || choices.length || current) &&
    !!view?.accountId &&
    !view.pending &&
    !problem;
  const disabled = locked || saving || !ready;
  const summary =
    problem ||
    (!view || saving
      ? t("usage.loading")
      : !choices.length && !current
        ? t("advisor.setupMenu")
        : inactive
          ? t("advisor.selectMain")
          : current && provider
            ? t("advisor.sharedMenu") + " · " + t(`advisor.${trigger}`)
            : t("advisor.chooseMenu"));
  const confirmChoice = choices.find((m) => m.id === pendingConfirm);

  async function commit(model: string) {
    if (disabled || !view?.accountId) return;
    setPendingConfirm(undefined);
    setSaving(true);
    try {
      // Once confirmed, closing the menu must not interrupt the settings write.
      const result = await send(
        model ? "advise" : "advisor-off",
        new AbortController().signal,
        view.accountId,
        model || current,
      );
      if (mounted.current) {
        refreshSeq.current++;
        clearRetry();
        retryDelay.current = 2000;
        setView(result);
        if (!result.error) setError(undefined);
        setOpen(false);
      }
      if (result.error)
        reportFailure(t(hints[publicCode(Error(result.error))]));
    } catch (e) {
      reportFailure(t(hints[publicCode(e)]));
    } finally {
      if (mounted.current) setSaving(false);
    }
  }

  function select(model: string) {
    if (disabled || !view?.accountId) return;
    if (model === (current ?? "")) {
      setPendingConfirm(undefined);
      setOpen(false);
      return;
    }
    if (model) {
      setPendingConfirm(model);
      return;
    }
    void commit("");
  }

  return (
    <div className="cg-advisor-menu" lang={t.locale}>
      <button
        type="button"
        role="menuitem"
        disabled={disabled || (!current && !choices.length)}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span>{t("advisor.title")}</span>
        <span
          className="cg-advisor-value"
          data-on={!!provider && !inactive && !!reviewer}
        >
          {view &&
            !problem &&
            (current
              ? (reviewer?.name ?? t("account.unavailable"))
              : t("advisor.off"))}
        </span>
        <span aria-hidden="true">{open ? "▴" : "▾"}</span>
      </button>
      <div className="cg-advisor-hint" role="status">
        {summary}
      </div>
      {open && pendingConfirm && (
        <div className="cg-advisor-confirm" role="alertdialog">
          <p>
            {confirmChoice?.providerName
              ? t("advisor.confirmExternal", confirmChoice.providerName)
              : t("advisor.confirm")}
          </p>
          <div className="cg-advisor-confirm-actions">
            <button
              type="button"
              disabled={disabled}
              onClick={() => setPendingConfirm(undefined)}
            >
              {t("profiles.cancel")}
            </button>
            <button
              type="button"
              className="cg-advisor-confirm-accept"
              disabled={disabled}
              onClick={() => void commit(pendingConfirm)}
            >
              {t("ui.confirm")}
            </button>
          </div>
        </div>
      )}
      {open && !pendingConfirm && (
        <div className="cg-advisor-choices">
          {[{ id: "", name: t("advisor.off") }, ...choices].map(
            ({ id, name }) => (
              <button
                key={id}
                type="button"
                role="menuitemradio"
                disabled={disabled}
                aria-checked={id === (current ?? "")}
                onClick={() => select(id)}
              >
                <span>{name}</span>
                <span aria-hidden="true">
                  {id === (current ?? "") ? "✓" : ""}
                </span>
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
