import { ModelChecks } from "./model-checks.ts";
import { LlmError, type LlmResolvedModelInfo } from "@deepseek-ai/dsh-llm";
import { ImageCache, type Attachments } from "./images.ts";
import { recordDiagnostic } from "./errors.ts";
import type { ModelOptions } from "./preferences.ts";
export { request } from "./http.ts";
import { registration } from "./registry.ts";

import { attachmentService, provider } from "./harness.ts";
export { provider };

import {
  CatalogSession,
  credentialErrorCode,
  observe,
  terminalAuthCodes,
  type Session,
  type Source,
} from "./catalog-session.ts";
import { CatalogCache, type Snapshot } from "./catalog-cache.ts";
import { projectModels } from "./catalog-projection.ts";
import { fetchModels } from "./catalog-source.ts";
export { parseCatalog } from "./catalog-source.ts";
export type { Session, Source } from "./catalog-session.ts";
export const session: Source = registration("default").session;

export class Catalog {
  readonly checks = new ModelChecks();
  readonly imageCache = new ImageCache();
  private readonly cache = new CatalogCache();
  private readonly identity: CatalogSession;
  readonly send: typeof fetch;
  async registrationScope(signal:AbortSignal){
    return this.identity.scope ?? (await observe(this.identity.credentials(),signal))?.scope;
  }
  get registrationGeneration() { return this.identity.generation; }
  get updated() {
    return this.cache.updated;
  }
  get stale() {
    return this.cache.stale;
  }
  private disposed = false;
  private requests = 0;
  private changing = false;
  attachments?: () => Attachments | undefined;
  options?: () => Map<string, ModelOptions>;
  onDiscovery?: (models: LlmResolvedModelInfo[]) => void;
  private original?: LlmResolvedModelInfo[];
  private byId = new Map<string, LlmResolvedModelInfo>();
  get imageInputAvailable() {
    return !!attachmentService(this.attachments);
  }
  hostModel(model: LlmResolvedModelInfo, images = this.imageInputAvailable) {
    const copy = structuredClone(model);
    if (!images && copy.inputModalities)
      copy.inputModalities = copy.inputModalities.filter((m) => m !== "image");
    return copy;
  }
  supportsImages(id: string) {
    if (!this.imageInputAvailable) return false;
    return (
      this.cache.models?.some(
        (m) => m.id === id && m.inputModalities?.includes("image"),
      ) ?? false
    );
  }
  advertised(id: string) {
    return this.byId.get(id);
  }
  private project(
    models: LlmResolvedModelInfo[],
    local = false,
    knownRevision?: number,
  ) {
    let values;
    try {
      const revision = knownRevision ?? this.revision?.();
      values = this.options?.();
      this.applied = revision;
    } catch (error) {
      if (local) throw error;
      this.applied = undefined;
      return { models, preferencesLoaded: false };
    }
    return { models: projectModels(models, values), preferencesLoaded: true };
  }
  private applied?: number;
  private emittedSignature?: string;
  revision?: () => number;
  beforeCachedRead?: () => void;
  private emissionSignature(models: LlmResolvedModelInfo[]) {
    let favorites: string[] | undefined;
    try {
      favorites = this.favorites?.();
    } catch {}
    return JSON.stringify([models, favorites]);
  }
  syncPreferences(knownRevision?: number) {
    if (!this.original || !this.revision) return;
    const revision = knownRevision ?? this.revision();
    if (revision !== this.applied) this.reconfigure(revision);
  }
  reconfigure(revision?: number) {
    if (this.original) {
      const { models } = this.project(this.original, true, revision);
      this.checks.reconcile(this.byId, models, this.identity.scope);
      this.cache.models = models;
      const next = this.emissionSignature(models);
      if (next !== this.emittedSignature) {
        this.emittedSignature = next;
        this.notify();
      }
    }
  }
  favorites?: () => string[];
  onAttempt?: (model: string, attempt: import("./meter.ts").Attempt) => void;

  enter() {
    if (this.changing || this.disposed)
      throw new LlmError("Profile changing", "AUTH");
    this.requests++;
    return () => {
      this.requests--;
    };
  }
  async exclusiveChange<T>(change: () => Promise<T>) {
    if (this.changing || this.requests || this.disposed)
      throw Error("TASK_ACTIVE");
    this.changing = true;
    try {
      return await change();
    } finally {
      this.changing = false;
    }
  }
  dispose() {
    this.disposed = true;
    this.clear();
  }

  dispatchSignal(scope: string, caller?: AbortSignal) {
    return this.identity.dispatchSignal(scope, caller);
  }
  recover(rejected: Session, signal?: AbortSignal) {
    return this.identity.recover(rejected, signal);
  }
  private changed: () => void;
  constructor(
    source: Source = session,
    send: typeof fetch = (...args) => fetch(...args),
    changed = () => {},
  ) {
    this.identity = new CatalogSession(source, () => this.clear());
    this.send = send;
    this.changed = changed;
  }
  private notify() {
    // Registry observers must not invalidate a successful catalog load.
    try {
      this.changed();
    } catch (error) {
      recordDiagnostic("catalog.notify", error);
    }
  }
  private change(scope?: string, invalidate = false) {
    if (!invalidate && scope === this.identity.scope) return;

    this.identity.reset(scope);
    const had = this.cache.models !== undefined;
    this.cache.clear();
    this.checks.clear();
    this.imageCache.clear();
    this.original = undefined;
    this.byId.clear();
    this.applied = undefined;
    this.emittedSignature = undefined;

    if (had && !this.disposed) this.notify();
  }
  async snapshot(force = false, signal?: AbortSignal, localOnly = false) {
    signal?.throwIfAborted();
    if (this.disposed) throw new LlmError("ChatGPT profile closed", "AUTH");
    const before = this.identity.generation;
    const auth = await observe(this.identity.credentials(), signal);
    signal?.throwIfAborted();
    if (
      before !== this.identity.generation &&
      auth?.scope !== this.identity.scope
    )
      throw new LlmError("ChatGPT account changed", "AUTH");
    this.change(auth?.scope);
    if (!auth) return { auth, models: [] };
    const version = this.identity.generation;
    if (localOnly && !this.cache.models) throw Error("STALE");
    if (!force && this.cache.models && (localOnly || this.cache.fresh)) {
      this.beforeCachedRead?.();
      return { auth, models: this.cache.models };
    }

    const result = await this.cache.lookup(
      (s) => this.load(auth, version, s),
      signal,
    );
    signal?.throwIfAborted();
    if (version !== this.identity.generation)
      throw new LlmError("ChatGPT account changed", "AUTH");
    return result;
  }
  // Only metadata is reusable. generate() always reads the live account before POST.
  async prepare(id: string, signal?: AbortSignal) {
    signal?.throwIfAborted();
    this.beforeCachedRead?.();
    const cached = this.cache.models?.find((m) => m.id === id);
    if (cached && this.identity.scope && this.cache.fresh && !this.stale)
      return { model: cached, scope: this.identity.scope };
    const { auth, model } = await this.resolve(id, signal);
    return { model, scope: auth.scope };
  }
  private async load(
    auth: Session,
    version: number,
    signal: AbortSignal,
  ): Promise<Snapshot> {
    try {
      const original = await fetchModels(
        auth,
        version,
        signal,
        this.identity,
        this.send,
      );
      signal.throwIfAborted();
      const current = await this.identity.credentials();
      signal.throwIfAborted();
      if (
        !current ||
        auth.scope !== current.scope ||
        version !== this.identity.generation
      )
        throw new LlmError("ChatGPT account changed", "AUTH");
      // Local history must never interfere with a successful discovery.
      try {
        this.onDiscovery?.(original);
      } catch (error) {
        recordDiagnostic("catalog.discovery", error);
      }
      const { models, preferencesLoaded } = this.project(original);
      this.original = original;
      this.byId = new Map(original.map((m) => [m.id, m]));
      this.checks.reconcile(this.byId, models, this.identity.scope, preferencesLoaded);
      if (this.cache.store(models)) {
        this.emittedSignature = this.emissionSignature(models);
        this.notify();
      }
      return { auth: current, models };
    } catch (error) {
      signal.throwIfAborted();
      if (version === this.identity.generation && error instanceof LlmError) {
        const credCode = credentialErrorCode(error);
        if (credCode) {
          if (terminalAuthCodes.has(credCode)) this.clear();
          throw error;
        }
        if (error.code === "AUTH") this.clear();
        if (
          this.cache.models &&
          ["SERVER", "TIMEOUT", "TRANSPORT"].includes(error.code)
        ) {
          const current = await this.identity.credentials();
          signal.throwIfAborted();
          if (
            version !== this.identity.generation ||
            current?.scope !== auth.scope
          ) {
            if (version === this.identity.generation) this.change();
            throw new LlmError("Account changed during refresh", "AUTH");
          }
          this.cache.markStale();
          return { auth: current, models: this.cache.models };
        }
      }
      throw error;
    }
  }
  async resolve(id: string, signal?: AbortSignal, localOnly = false) {
    signal?.throwIfAborted();
    const { auth, models } = await this.snapshot(false, signal, localOnly);
    signal?.throwIfAborted();
    if (!auth) throw new LlmError("Sign in to ChatGPT Connect", "AUTH");
    const model = models.find((m) => m.id === id);
    if (!model)
      throw new LlmError("Model unavailable for this account", "UNKNOWN_MODEL");
    return { auth, model };
  }
  clear(scope?: string) {
    if (scope === undefined || this.identity.scope === scope)
      this.change(undefined, true);
  }
}
