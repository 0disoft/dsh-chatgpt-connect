import {
  registerAdviceCommand,
  type CommandHost,
  registerAdvisor,
  type AdvisorHost,
} from "./advisor.ts";
import { rankModels } from "./contract.ts";
import { type Attachments, priceImages, target } from "./images.ts";
import { preferences, recorder } from "./preferences.ts";
import { RevisionFeed, watchCatalog, watchPreferences } from "./refresh.ts";
import {
  LlmAdapter,
  LlmError,
  type GenerateOptions,
  type LlmRuntime,
  type StreamChunk,
} from "@deepseek-ai/dsh-llm";

import { mount, type WebContext } from "./web.ts";
import { publicCode } from "./errors.ts";
import { registration, selection, type ProfileConfig } from "./registry.ts";

import { Catalog, provider as route } from "./catalog.ts";
import { generate } from "./responses.ts";
export { route };
export const name = "dsh-chatgpt-connect";
export const inject = ["llm"];

export const mockId = "chatgpt-connect-mock";
type Registry = Pick<LlmRuntime, "registerAdapter" | "listProviders">;
type Host = {
  get?: (key: "attachments") => Attachments | undefined;
  llm?: Partial<Registry>;
  emit?: (event: "llm/models-updated", provider: string) => void;
  inject?: {
    (
      services: ["tools", "commands"],
      callback: (ctx: CommandHost) => void,
    ): void;
    (services: ["tools"], callback: (ctx: AdvisorHost) => void): void;
    (services: string[], callback: (ctx: WebContext) => void): void;
  };
  effect?: (fn: () => () => void) => unknown;
  logger: { warn: (message: string) => void };
};

import { moduleVersion } from "./platform.ts";
import { compatibility } from "./harness.ts";
export { compatibility };
export class ConnectAdapter extends LlmAdapter {
  private readonly mock: boolean;
  private readonly catalog: Catalog;
  constructor(mock = false, catalog = new Catalog()) {
    super();
    this.catalog = catalog;
    this.mock = mock;
  }
  override imageRequestTarget(
    provider: string,
    id: string,
    image: Parameters<typeof target>[0],
  ) {
    return provider === route && !this.mock
      ? target(image)
      : super.imageRequestTarget(provider, id, image);
  }
  override imageRequestPricing(provider: string, id: string) {
    return provider === route && this.catalog.supportsImages(id)
      ? { priceImages }
      : undefined;
  }
  override providerInfo() {
    return {
      id: route,
      name: this.mock ? "ChatGPT Connect (mock)" : "ChatGPT Connect",
    };
  }
  override async listModels() {
    if (this.mock)
      return [
        {
          provider: route,
          id: mockId,
          name: "Mock only · No OpenAI connection",
        },
      ];
    try {
      const snapshot = await this.catalog.snapshot();
      let favorites: string[];
      try {
        favorites = this.catalog.favorites?.() ?? [];
      } catch {
        return [];
      }
      const ids = new Set(favorites);
      const images = this.catalog.imageInputAvailable;
      const models = snapshot.models
        .filter((m) => ids.has(m.id))
        .map((m) => this.catalog.hostModel(m, images));
      return rankModels(models, favorites);
    } catch (error) {
      if (error instanceof LlmError) return [];
      throw error;
    }
  }
  override async resolveModel(
    provider: string,
    id: string,
    signal?: AbortSignal,
  ) {
    signal?.throwIfAborted();
    if (provider !== route)
      throw new LlmError("Unexpected provider route", "INVALID_REQUEST");
    if (!this.mock)
      return this.catalog.hostModel(
        (await this.catalog.resolve(id, signal)).model,
      );
    if (id !== mockId)
      throw new LlmError("Unknown mock model", "UNKNOWN_MODEL");
    return { provider, id, name: "Mock only · No OpenAI connection" };
  }
  override async prepareCall(
    provider: string,
    id: string,
    signal?: AbortSignal,
  ) {
    if (this.mock || provider !== route)
      return super.prepareCall(provider, id, signal);
    const { scope, model } = await this.catalog.prepare(id, signal);
    return {
      model: this.catalog.hostModel(model),
      stream: (options: GenerateOptions) =>
        generate(this.catalog, options, { scope, model }),
    };
  }
  override async *stream(
    options: GenerateOptions,
  ): AsyncGenerator<StreamChunk> {
    if (!this.mock) return yield* generate(this.catalog, options);
    await this.resolveModel(options.provider, options.model, options.signal);
    if (
      options.tools?.length ||
      options.stop?.length ||
      options.temperature !== undefined ||
      options.maxTokens !== undefined ||
      options.reasoningEffort !== undefined
    )
      throw new LlmError(
        "The mock supports text probes only",
        "UNSUPPORTED_OPTION",
      );
    const text = "ChatGPT Connect offline mock OK";
    const chunks: StreamChunk[] = [
      { type: "block-start", blockType: "text", index: 0 },
      { type: "text-delta", text, index: 0 },
      { type: "block-end", index: 0, block: { type: "text", text } },
      { type: "usage", usage: { inputTokens: 0, outputTokens: 0 } },
      { type: "finish", reason: { kind: "stop" } },
    ];
    for (const chunk of chunks) {
      options.signal?.throwIfAborted();
      yield chunk;
    }
  }
}

export function apply(ctx: Host, config: ProfileConfig = {}) {
  let binding;
  try {
    binding = registration(selection(config));
  } catch (error) {
    ctx.logger.warn(name + " disabled: " + publicCode(error));
    return;
  }
  const status = compatibility(ctx.llm);
  if (status !== "READY" || !ctx.llm?.registerAdapter) {
    ctx.logger.warn(name + " disabled: " + status);
    return;
  }
  const catalog = new Catalog(
    config.mode === "disconnected" ? async () => null : binding.session,
    undefined,
    () => ctx.emit?.("llm/models-updated", route),
  );
  // Cordis owns the registration effect and releases it on plugin disposal.
  try {
    ctx.llm.registerAdapter(
      [route],
      new ConnectAdapter(config.mode === "mock", catalog),
    );
  } catch {
    ctx.logger.warn(name + " disabled: REGISTRATION_FAILED");
    return;
  }

  if (config.mode === "mock" || config.mode === "disconnected") return;
  const prefs = preferences(undefined, true);
  ctx.inject?.(["tools", "commands"], (child) =>
    registerAdviceCommand(child, prefs, binding.accountId, catalog),
  );
  ctx.inject?.(["tools"], (child) =>
    registerAdvisor(child, prefs, binding.accountId, catalog),
  );
  const version = moduleVersion(
    import.meta.resolve("@deepseek-ai/dsh-llm"),
    "@deepseek-ai/dsh-llm",
  );
  if (version)
    catalog.checks.store = prefs.probeStore(binding.accountId, version);
  const revisions = new RevisionFeed(
    () => prefs.revision(binding.accountId),
    binding.accountId,
  );
  catalog.revision = () => revisions.sample();
  catalog.attachments = () => ctx.get?.("attachments");
  catalog.onDiscovery = (models) =>
    prefs.observeCatalog(binding.accountId, models);
  catalog.options = () => prefs.options(binding.accountId);
  const save = recorder(prefs, binding.accountId, (message) =>
    ctx.logger.warn(message),
  );
  catalog.onAttempt = (model, attempt) => {
    if (save(model, attempt) && attempt.outcome === "completed")
      revisions.changed();
  };
  catalog.favorites = () => prefs.read(binding.accountId).favorites;
  ctx.effect?.(() => {
    const stop = watchPreferences(catalog, revisions);
    return () => {
      stop();
      revisions.close();
      catalog.dispose();
      prefs.close();
    };
  });
  // Cordis requires the nested service to be declared for connection.admit().
  // Harness 0.2 exposes admission on the connection service alone.
  const webServices = ["authorization", "webServer", "connection"];
  if (version?.startsWith("0.3.")) webServices.push("connection.authentication");
  ctx.inject?.(webServices, (child) =>
    mount(
      child,
      catalog,
      binding,
      () => ctx.llm!.listProviders!().some((p) => p.id === route),
      prefs,
      revisions,
    ),
  );
  ctx.inject?.(["authorization"], ({ authorization }) => {
    if (typeof authorization.registerFlow !== "function") {
      ctx.logger.warn("ChatGPT Connect authorization service unavailable");
      return;
    }
    authorization.registerFlow({
      key: binding.credential,
      label: "ChatGPT Connect · " + binding.accountId,
      methods: [{ id: "oauth", label: "Continue with ChatGPT" }],
      async run(session) {
        try {
          const manager = await binding.manager();
          await manager.login(
            (url) =>
              session.notify({
                message: "Continue with ChatGPT in your browser",
                url,
              }),
            session.signal,
            () =>
              session.commit({
                kind: "grant",
                payload: { store: "os-keyring", service: name },
              }),
          );
        } catch (error) {
          throw Error(publicCode(error, "SIGN_IN"));
        }
        await catalog
          .snapshot(true)
          .catch(() =>
            ctx.logger.warn("ChatGPT signed in. Model discovery failed."),
          );
      },
    });
  });
  ctx.effect?.(() =>
    watchCatalog(catalog, () =>
      ctx.logger.warn(
        "ChatGPT Connect refresh unavailable. Check account status.",
      ),
    ),
  );
}
