import { reviewStatus } from "../plugin/advisor-live.ts";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { LiveReview } from "../plugin/advisor-live.ts";
import { settingsFetch } from "./requests.ts";
import { useLanguage, type HostLocale } from "./useLanguage.ts";
import { useStylesheet } from "./styles.ts";
import css from "./advisor-dock.css";

const labels = {
  pending: "live.pending",
  reviewing: "live.reviewing",
  complete: "live.complete",
  partial: "live.partial",
  failed: "live.failed",
  missed: "live.missed",
} as const;

type Props = {
  sessionId: string;
  host?: HostLocale;
  useSession: (selector: (s: { running: boolean }) => boolean) => boolean;
};

const visibilityKey = "dsh-chatgpt-connect.hide-review-dock";
let temporaryVisibility: boolean | undefined;

function visible() {
  if (temporaryVisibility !== undefined) return temporaryVisibility;
  try {
    return localStorage.getItem(visibilityKey) !== "1";
  } catch {
    return true;
  }
}

function setVisible(show: boolean) {
  try {
    if (show) localStorage.removeItem(visibilityKey);
    else localStorage.setItem(visibilityKey, "1");
    temporaryVisibility = undefined;
  } catch {
    temporaryVisibility = show;
  }
  window.dispatchEvent(new Event(visibilityKey));
}

function subscribe(update: () => void) {
  window.addEventListener(visibilityKey, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(visibilityKey, update);
    window.removeEventListener("storage", update);
  };
}

export function DockPreference({ label }: { label: string }) {
  const show = useSyncExternalStore(subscribe, visible);
  return (
    <label className="cg-dock-preference">
      <input
        type="checkbox"
        checked={show}
        onChange={(event) => setVisible(event.currentTarget.checked)}
      />
      {label}
    </label>
  );
}

export function AdvisorDock(props: Props) {
  const show = useSyncExternalStore(subscribe, visible);
  return show ? <LiveDock key={props.sessionId} {...props} /> : null;
}

function LiveDock({ sessionId, host, useSession }: Props) {
  const feedbackId = useId();
  const feedbackToggle = useRef<HTMLButtonElement>(null);
  const dismissalKey = visibilityKey + "." + sessionId;
  const [dismissed, dismiss] = useState(() => {
    try {
      return sessionStorage.getItem(dismissalKey);
    } catch {
      return null;
    }
  });
  const [display, setDisplay] = useState<{ turn: number; expanded: boolean }>();
  const [hideTurn, setHideTurn] = useState<number>();
  useStylesheet("advisor-dock", css);
  const { t } = useLanguage(host);
  const running = useSession((s) => s.running);
  const [review, setReview] = useState<LiveReview | null>(null);

  useEffect(() => {
    if (!sessionId) return;
    const controller = new AbortController();
    const { signal } = controller;
    let timer: ReturnType<typeof setTimeout>;
    let revision: number | undefined;
    async function refresh() {
      try {
        const response = await settingsFetch({
          method: "POST",
          cache: "no-store",
          redirect: "error",
          signal: AbortSignal.any([signal, AbortSignal.timeout(25000)]),
          headers: {
            "x-chatgpt-connect": "1",
            "x-connect-action": "advisor-live",
            "x-connect-session": sessionId,
            ...(revision === undefined
              ? {}
              : { "x-connect-since": String(revision) }),
          },
        });
        if (!response.ok) throw Error("Unavailable");
        const data = await response.json();
        if (signal.aborted || !Number.isSafeInteger(data.revision)) return;
        if (revision !== data.revision) setReview(data.review);
        revision = data.revision;
        if (running) timer = setTimeout(refresh, 50);
        else if (data.review)
          timer = setTimeout(() => setReview(null), data.expiresIn ?? 1800000);
      } catch {
        if (signal.aborted) return;
        setReview(null);
        revision = undefined;
        if (running) timer = setTimeout(refresh, 3000);
      }
    }
    void refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [sessionId, running]);

  if (!review || dismissed === String(review.turn)) return null;
  const status =
    !running && (review.status === "pending" || review.status === "reviewing")
      ? "missed"
      : reviewStatus(review);
  const compare = review.feedback.length > 1;
  const expanded = display?.turn === review.turn ? display.expanded : compare;
  return (
    <div className="cg-dock-seat">
      <section className="cg-review-dock" lang={t.locale} data-state={status}>
        <div className="cg-dock-header">
          <div role="status">
            <strong>{t(labels[status])}</strong>
            <span>
              {t(`history.${review.stage}`)} · {review.model}
            </span>
          </div>
          {!!review.feedback.length && (
            <button
              type="button"
              className="cg-feedback-toggle"
              ref={feedbackToggle}
              aria-controls={expanded ? feedbackId : undefined}
              aria-expanded={expanded}
              onClick={() =>
                setDisplay({ turn: review.turn, expanded: !expanded })
              }
            >
              {expanded ? t("live.collapse") : t("live.feedback")} (
              {review.feedback.length})
            </button>
          )}
          <div className="cg-dock-actions">
            <label>
              <input
                type="checkbox"
                checked={hideTurn === review.turn}
                onChange={(event) =>
                  setHideTurn(
                    event.currentTarget.checked ? review.turn : undefined,
                  )
                }
              />
              {t("live.hide")}
            </label>
            <button
              type="button"
              title={t("live.close")}
              aria-label={t("live.close")}
              onClick={() => {
                if (hideTurn === review.turn) return setVisible(false);
                const turn = String(review.turn);
                dismiss(turn);
                try {
                  sessionStorage.setItem(dismissalKey, turn);
                } catch {}
              }}
            >
              ×
            </button>
          </div>
        </div>
        {review.scope && (
          <small className="cg-review-scope">
            {t(
              (
                {
                  edited: "live.scope.edited",
                  unknown: "live.scope.unknown",
                  mixed: "live.scope.mixed",
                  submitted: "live.scope.submitted",
                } as const
              )[review.scope],
            )}{" "}
            {review.scope !== "submitted" && t("live.scope.help")}
          </small>
        )}
        {expanded && !!review.feedback.length && (
          <div
            className="cg-feedback"
            data-compare={compare}
            key={review.turn}
            id={feedbackId}
            role="region"
            aria-label={t("live.feedback")}
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key !== "Escape") return;
              event.stopPropagation();
              setDisplay({ turn: review.turn, expanded: false });
              feedbackToggle.current?.focus();
            }}
          >
            {review.feedback.map(({ model, text, stage }, index) => (
              <article key={index}>
                {(review.feedback.length > 1 ||
                  stage !== review.stage ||
                  model !== review.model) && (
                  <header>
                    <span>{t(`history.${stage}`)}</span>
                    {model}
                  </header>
                )}
                {text.split(/\r?\n(?:[ \t]*\r?\n)+/).map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
