import { useEffect, useState } from "react";
import { advisorMainProvider, type View } from "../plugin/contract.ts";
import { hints, publicCode } from "../plugin/errors.ts";
import { useLanguage, type HostLocale } from "./useLanguage.ts";
import { send } from "./usePanelActions.ts";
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
  const { t } = useLanguage(host);
  const [view, setView] = useState<View>();
  const [error, setError] = useState<string>();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const reader = new AbortController();
    void send("status", reader.signal).then(
      (data) => {
        if (!reader.signal.aborted) setView(data);
      },
      (e) => {
        if (!reader.signal.aborted) setError(t(hints[publicCode(e)]));
      },
    );
    return () => reader.abort();
  }, [t]);

  const favorites = new Set(view?.prefs?.favorites);
  const choices = view?.models.filter((m) => favorites.has(m.id)) ?? [];
  const current = view?.advisor;
  const reviewer = choices.find((m) => m.id === current);
  const trigger = view?.advisorReport?.policy.trigger ?? "always";
  const inactive = provider !== undefined && !advisorMainProvider(provider);
  const problem =
    error || (view?.error && t(hints[publicCode(Error(view.error))]));
  const ready =
    !!view?.connected && !!view.accountId && !view.pending && !problem;
  const disabled = locked || saving || !ready;
  const summary =
    problem ||
    (!view || saving
      ? t("usage.loading")
      : !view.connected || (!choices.length && !current)
        ? t("advisor.setupMenu")
        : inactive
          ? t("advisor.selectMain")
          : current && provider
            ? t("advisor.sharedMenu") + " · " + t(`advisor.${trigger}`)
            : t("advisor.chooseMenu"));

  async function select(model: string) {
    if (disabled || !view?.accountId) return;
    if (model === (current ?? "")) {
      setOpen(false);
      return;
    }
    if (model && !window.confirm(t("advisor.confirm"))) return;
    setSaving(true);
    try {
      // Once confirmed, closing the menu must not interrupt the settings write.
      const result = await send(
        model ? "advise" : "advisor-off",
        new AbortController().signal,
        view.accountId,
        model || current,
      );
      setView(result);
      if (result.error)
        reportFailure(t(hints[publicCode(Error(result.error))]));
      setOpen(false);
    } catch (e) {
      reportFailure(t(hints[publicCode(e)]));
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="cg-advisor-menu" lang={t.locale}>
      <style>{styles}</style>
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
      {open && (
        <div className="cg-advisor-choices">
          {[{ id: "", name: t("advisor.off") }, ...choices].map(
            ({ id, name }) => (
              <button
                key={id}
                type="button"
                role="menuitemradio"
                disabled={disabled}
                aria-checked={id === (current ?? "")}
                onClick={() => void select(id)}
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
