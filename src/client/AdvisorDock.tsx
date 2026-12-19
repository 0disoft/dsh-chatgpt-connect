import { useEffect, useState } from "react";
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

export function AdvisorDock({ sessionId, host, useSession }: Props) {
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

  if (!review) return null;
  const status =
    !running && (review.status === "pending" || review.status === "reviewing")
      ? "missed"
      : review.status;
  return (
    <section className="cg-review-dock" lang={t.locale} data-state={status}>
      <div role="status">
        <strong>{t(labels[status])}</strong>
        <span>
          {t(`history.${review.stage}`)} · {review.model}
        </span>
      </div>
      {!!review.feedback.length && (
        <details key={review.turn}>
          <summary>
            {t("live.feedback")} ({review.feedback.length})
          </summary>
          <div className="cg-feedback">
            {review.feedback.map(({ model, text, stage }, index) => (
              <article key={index}>
                <strong>
                  {t(`history.${stage}`)} · {model}
                </strong>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}
