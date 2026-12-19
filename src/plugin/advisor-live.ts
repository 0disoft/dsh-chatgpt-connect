import type { Stage } from "./advisor-followup.ts";

export type LiveReview = {
  turn: number;
  stage: Stage | "consultation";
  status:
    "pending" | "reviewing" | "complete" | "partial" | "failed" | "missed";
  model: string;
  feedback: { model: string; text: string; stage: Stage | "consultation" }[];
};

// One active turn per session. Never write plans or feedback to preferences.
export class AdvisorLive {
  private sequence = 0;
  private watchers = new Map<string, Set<() => void>>();
  private entries = new Map<
    string,
    {
      revision: number;
      value: LiveReview;
      expires: number;
      timer: NodeJS.Timeout;
    }
  >();

  read(session: string) {
    return this.entries.get(session)?.value;
  }

  async snapshot(
    session: string,
    since: string | undefined,
    signal: AbortSignal,
  ) {
    const revision = () => this.entries.get(session)?.revision ?? 0;
    if (since === String(revision()) && !signal.aborted) {
      await new Promise<void>((resolve) => {
        const waiting = this.watchers.get(session) ?? new Set<() => void>();
        this.watchers.set(session, waiting);
        const done = () => {
          clearTimeout(timer);
          waiting.delete(done);
          if (!waiting.size) this.watchers.delete(session);
          signal.removeEventListener("abort", done);
          resolve();
        };
        const timer = setTimeout(done, 15000);
        waiting.add(done);
        signal.addEventListener("abort", done, { once: true });
      });
    }
    const entry = this.entries.get(session);
    return {
      revision: revision(),
      review: entry?.value ?? null,
      expiresIn: entry ? Math.max(0, entry.expires - Date.now()) : 0,
    };
  }

  clear(session: string) {
    clearTimeout(this.entries.get(session)?.timer);
    this.entries.delete(session);
    this.watchers.get(session)?.forEach((done) => done());
  }

  publish(session: string, update: LiveReview) {
    const previous = this.read(session);
    if (previous && previous.turn > update.turn) return;
    const value = {
      ...update,
      feedback: [
        ...(previous?.turn === update.turn ? previous.feedback : []),
        ...update.feedback,
      ].slice(-6),
    };
    this.clear(session);
    const oldest = this.entries.keys().next().value;
    if (this.entries.size >= 32 && oldest !== undefined) this.clear(oldest);
    const ttl = 30 * 60_000;
    const timer = setTimeout(() => this.clear(session), ttl);
    timer.unref();
    this.entries.set(session, {
      revision: ++this.sequence,
      value,
      expires: Date.now() + ttl,
      timer,
    });
  }

  close() {
    for (const session of this.entries.keys()) this.clear(session);
    for (const session of this.watchers.keys()) this.clear(session);
  }
}
