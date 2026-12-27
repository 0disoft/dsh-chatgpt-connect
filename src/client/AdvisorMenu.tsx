import { useExternalAdvisors } from "./useExternalAdvisors.ts";
import { useCallback, useEffect, useRef, useState } from "react";
import { menuRoute } from "./advisor-route.ts";
import type { View } from "../plugin/contract.ts";
import { hints, publicCode } from "../plugin/errors.ts";
import { useLanguage, type HostLocale } from "./useLanguage.ts";
import { send } from "./usePanelActions.ts";
import { startRevisionWatch } from "./events.ts";
import { useStylesheet } from "./styles.ts";
import styles from "./advisor-menu.css";

type Props = {
  host?: HostLocale;
  locked: boolean;
  reportFailure: (message: string) => void;
  useProjection: (
    key: "modelSelection",
  ) => { next: { provider: string; model?: string } | null } | undefined;
  useSession: (
    selector: (session: { subagent: unknown }) => boolean,
  ) => boolean;
};

export function AdvisorMenu(props: Props) {
  const child = props.useSession((s) => s.subagent != null);
  const selection = props.useProjection("modelSelection");
  if (child) return null;
  return (
    <Menu
      {...props}
      provider={selection?.next?.provider}
      model={selection?.next?.model}
    />
  );
}

function Menu({
  host,
  locked,
  reportFailure,
  provider,
  model,
}: Props & { provider?: string; model?: string }) {
  useStylesheet("advisor-menu", styles);
  const { t } = useLanguage(host);
  const [view, setView] = useState<View>();
  const [error, setError] = useState<string>();
  const [query, setQuery] = useState("");
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<string>();
  const mounted = useRef(true);
  const refreshSeq = useRef(0);
  const errorRef = useRef<string | undefined>(undefined);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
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
        if (activeRefresh.current === request)
          activeRefresh.current = undefined;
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
    return startRevisionWatch({
      accountId: id,
      useSse: true,
      getRevision: () => latestRevision.current,
      pollRevision: (signal, since) =>
        send("revision", signal, id, "", "", false, since),
      onSseRevision: (rev, signal) => {
        if (rev !== latestRevision.current) void refresh(signal);
      },
      onPollRevision: (_, signal) => refresh(signal),
      onSseState: (healthy) => {
        sseHealthy.current = healthy;
      },
      onVisible: () => {
        if (errorRef.current) {
          clearRetry();
          const next = new AbortController();
          retryController.current = next;
          void refresh(next.signal);
        }
      },
    });
  }, [view?.events, view?.accountId, refresh]);

  const favorites = new Set(view?.prefs?.favorites);
  const chatgptChoices = (
    view?.models.filter((m) => favorites.has(m.id)) ?? []
  ).map((m) => ({
    id: m.id,
    name: m.name,
    label: m.name,
    providerName: undefined,
  }));
  const external = useExternalAdvisors(view, open);
  const externalChoices = (external ?? []).map((m) => ({
    id: m.key,
    label: m.name,
    name: `${m.name} · ${m.providerName}`,
    providerName: m.providerName,
  }));
  const choices = [...chatgptChoices, ...externalChoices];
  const searchable = choices.length > 6;
  const needle = searchable ? query.trim().toLowerCase() : "";
  const groups = new Map<string, typeof choices>();
  if (open && !pendingConfirm) {
    for (const choice of choices) {
      const group = choice.providerName ?? "ChatGPT Connect";
      if (
        needle &&
        ![group, choice.label, choice.id].some((value) =>
          value.toLowerCase().includes(needle),
        )
      )
        continue;
      const entries = groups.get(group);
      if (entries) entries.push(choice);
      else groups.set(group, [choice]);
    }
  }
  const current = view?.advisor;
  const reviewer = choices.find((m) => m.id === current);
  const unresolved = current?.includes("::") && external === undefined;
  const secondaryKey = view?.advisorReport?.policy.secondary?.model;
  const secondaryReviewer = secondaryKey
    ? choices.find((m) => m.id === secondaryKey)
    : undefined;
  const trigger = view?.advisorReport?.policy.trigger ?? "always";
  const allowAllMain = !!view?.advisorReport?.policy.allMainProviders;
  const { route, hint } = menuRoute(
    { provider, model },
    allowAllMain,
    current,
    !!reviewer || !!unresolved,
    !!view?.advisorReconnect,
  );
  const problem =
    error || (view?.error && t(hints[publicCode(Error(view.error))]));
  const ready =
    !!(view?.connected || choices.length || current || !open) &&
    !!view?.accountId &&
    !view.pending &&
    !problem;
  const disabled = locked || saving || !ready;
  const summary =
    problem ||
    (!view || saving
      ? t("usage.loading")
      : hint
        ? t(hint)
        : open && !external
          ? t("usage.loading")
          : open && !choices.length && !current
            ? t("advisor.setupMenu")
            : current && provider
              ? provider +
                " / " +
                model +
                " · " +
                t("advisor.sharedMenu") +
                " · " +
                t(`advisor.${trigger}`) +
                (secondaryKey ? " · " + t("advisor.dualBadge") : "")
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
    <div
      className="cg-advisor-menu"
      lang={t.locale}
      onKeyDown={(event) => {
        if (
          open &&
          !pendingConfirm &&
          (event.key === "ArrowDown" || event.key === "ArrowUp")
        ) {
          const options = Array.from(
            event.currentTarget.querySelectorAll<HTMLButtonElement>(
              '[role="menuitemradio"]:enabled',
            ),
          );
          if (!options.length) return;
          event.preventDefault();
          event.stopPropagation();
          const currentIndex = options.findIndex(
            (item) => item === event.target,
          );
          const next =
            event.key === "ArrowDown"
              ? currentIndex + 1
              : currentIndex < 0
                ? -1
                : currentIndex - 1;
          options[(next + options.length) % options.length].focus();
        }
        if (open && event.key === "Escape") {
          event.stopPropagation();
          event.preventDefault();
          if (pendingConfirm) setPendingConfirm(undefined);
          else if (needle) setQuery("");
          else setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <button
        type="button"
        role="menuitem"
        ref={toggle}
        disabled={
          locked || saving || !view?.accountId || view.pending || !!problem
        }
        aria-expanded={open}
        onClick={() => {
          setQuery("");
          setPendingConfirm(undefined);
          setOpen(!open);
        }}
      >
        <span>{t("advisor.title")}</span>
        <span
          className="cg-advisor-value"
          data-on={
            route === "eligible" && !hint && !!reviewer && !problem && !saving
          }
        >
          {view &&
            !problem &&
            (current
              ? (reviewer?.name ??
                  (unresolved ? current : t("account.unavailable"))) +
                (secondaryKey
                  ? " + " + (secondaryReviewer?.name ?? secondaryKey)
                  : "")
              : t("advisor.off"))}
        </span>
      </button>
      <div className="cg-advisor-hint" role="status">
        {summary}
      </div>
      {open && pendingConfirm && (
        <div
          className="cg-advisor-confirm"
          role="alertdialog"
          aria-label={t("advisor.title")}
        >
          <strong>{confirmChoice?.name ?? pendingConfirm}</strong>
          <p>
            {confirmChoice?.providerName
              ? t("advisor.confirmExternal", confirmChoice.providerName)
              : t("advisor.confirm")}
          </p>
          <div className="cg-advisor-confirm-actions">
            <button
              type="button"
              disabled={disabled}
              autoFocus
              onClick={() => {
                setPendingConfirm(undefined);
                toggle.current?.focus();
              }}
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
        <>
          {searchable && (
            <input
              type="search"
              aria-label={t("models.search")}
              placeholder={t("models.search")}
              value={query}
              onChange={(e) => setQuery(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key.length === 1 || e.key === "Enter")
                  e.stopPropagation();
              }}
            />
          )}
          <div
            className="cg-advisor-choices"
            role="menu"
            aria-label={t("advisor.title")}
          >
            <button
              type="button"
              role="menuitemradio"
              disabled={disabled}
              aria-checked={!current}
              onClick={() => select("")}
            >
              {t("advisor.off")}
            </button>
            {Array.from(groups, ([group, items]) => (
              <div key={group} role="group" aria-label={group}>
                <strong>{group}</strong>
                {items.map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    role="menuitemradio"
                    disabled={disabled}
                    aria-checked={id === current}
                    onClick={() => select(id)}
                  >
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
          {needle && !groups.size && <p role="status">{t("models.noMatch")}</p>}
        </>
      )}
    </div>
  );
}
