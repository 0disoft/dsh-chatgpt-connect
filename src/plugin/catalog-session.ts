import { LlmError } from "@deepseek-ai/dsh-llm";
export type Session = {
  scope: string;
  access: string;
  expires?: number;
  business?: boolean;
  account?: string;
};
export type Source = (rejected?: Session) => Promise<Session | null>;
// One observer can leave without interrupting a rotation or other subscribers.
export function observe<T>(task: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return task;
  return new Promise((resolve, reject) => {
    const abort = () => reject(signal.reason);
    signal.addEventListener("abort", abort, { once: true });
    task
      .then(resolve, reject)
      .finally(() => signal.removeEventListener("abort", abort));
    if (signal.aborted) abort();
  });
}

export class CatalogSession {
  private readonly source: Source;
  private readonly onFailure: () => void;
  scope?: string;
  generation = 0;
  private lifecycle = new AbortController();
  private reading?: Promise<Session | null>;
  private rotation?: { rejected: Session; result: Promise<Session | null> };

  constructor(source: Source, onFailure: () => void) {
    this.source = source;
    this.onFailure = onFailure;
  }
  reset(scope?: string) {
    this.generation++;
    this.lifecycle.abort(new LlmError("ChatGPT account changed", "AUTH"));
    this.lifecycle = new AbortController();
    this.scope = scope;
    this.reading = undefined;
    this.rotation = undefined;
  }
  dispatchSignal(scope: string, caller?: AbortSignal) {
    if (this.scope !== scope)
      throw new LlmError("ChatGPT account changed", "AUTH");
    return caller
      ? AbortSignal.any([caller, this.lifecycle.signal])
      : this.lifecycle.signal;
  }
  credentials() {
    if (this.reading) return this.reading;
    const task = this.source()
      .catch(() => {
        if (this.reading === task) this.onFailure();
        throw new LlmError("ChatGPT session unavailable", "AUTH");
      })
      .finally(() => {
        if (this.reading === task) this.reading = undefined;
      });
    this.reading = task;
    return task;
  }
  recover(rejected: Session, signal?: AbortSignal) {
    // A caller can stop waiting while the rotation keeps its shared slot
    // until the credential store has finished committing the replacement.
    return observe(this.rotate(rejected), signal);
  }
  private async rotate(rejected: Session) {
    if (this.scope !== rejected.scope) return null;
    let rotation = this.rotation;
    if (!rotation || rotation.rejected.access !== rejected.access) {
      rotation = { rejected, result: this.source(rejected).catch(() => null) };
      this.rotation = rotation;
    }
    try {
      const next = await rotation.result;
      return next?.scope === rejected.scope &&
        this.scope === rejected.scope &&
        next.access !== rejected.access
        ? next
        : null;
    } finally {
      if (this.rotation === rotation) this.rotation = undefined;
    }
  }
}
