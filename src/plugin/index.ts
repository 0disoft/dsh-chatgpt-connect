import {
  LlmAdapter,
  LlmError,
  type GenerateOptions,
  type LlmRuntime,
  type StreamChunk,
} from "@deepseek-ai/dsh-llm";

import { credential, mount, type WebContext } from "./web.ts";
import { publicCode } from "./errors.ts";
import { account } from "./account.ts";
import { keyring } from "./vault.ts";

import { Catalog, provider as route } from "./catalog.ts";
import { generate } from "./responses.ts";
export { route };
export const name = "dsh-chatgpt-connect";
export const inject = ["llm"];

export const mockId = "chatgpt-connect-mock";
type Registry = Pick<LlmRuntime, "registerAdapter" | "listProviders">;
type Host = {
  llm?: Partial<Registry>;
  emit?: (event: "llm/models-updated", provider: string) => void;
  inject?: (services: string[], callback: (ctx: WebContext) => void) => void;
  effect?: (fn: () => () => void) => unknown;
  logger: { warn: (message: string) => void };
};

export function compatibility(service: Host["llm"]) {
  if (
    typeof service?.registerAdapter !== "function" ||
    typeof service.listProviders !== "function"
  )
    return "MISSING_LLM_API";
  let providers;
  try {
    providers = service.listProviders();
  } catch {
    return "PROVIDER_LIST_UNAVAILABLE";
  }
  if (
    !Array.isArray(providers) ||
    providers.some((p) => typeof p?.id !== "string")
  )
    return "INVALID_PROVIDER_LIST";
  if (providers.some((p) => p.id === route)) return "ROUTE_OCCUPIED";
  return "READY";
}

export class ConnectAdapter extends LlmAdapter {
  private readonly mock: boolean;
  private readonly catalog: Catalog;
  constructor(mock = false, catalog = new Catalog()) {
    super();
    this.catalog = catalog;
    this.mock = mock;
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
      return structuredClone((await this.catalog.snapshot()).models);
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
      return structuredClone((await this.catalog.resolve(id, signal)).model);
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
    const { auth, model } = await this.catalog.resolve(id, signal);
    const scope = auth.scope;
    return {
      model: structuredClone(model),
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

export function apply(ctx: Host, config: { mode?: string } = {}) {
  const status =
    config.mode !== undefined &&
    !["mock", "disconnected", "account"].includes(config.mode)
      ? "INVALID_MODE"
      : compatibility(ctx.llm);
  if (status !== "READY" || !ctx.llm?.registerAdapter) {
    ctx.logger.warn(name + " disabled: " + status);
    return;
  }
  const catalog = new Catalog(
    config.mode === "disconnected" ? async () => null : undefined,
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
  ctx.inject?.(["authorization", "webServer", "connection"], (child) =>
    mount(child, catalog, () =>
      ctx.llm!.listProviders!().some((p) => p.id === route),
    ),
  );
  ctx.inject?.(["authorization"], ({ authorization }) => {
    if (typeof authorization.registerFlow !== "function") {
      ctx.logger.warn("ChatGPT Connect authorization service unavailable");
      return;
    }
    authorization.registerFlow({
      key: credential,
      label: "ChatGPT Connect",
      methods: [{ id: "oauth", label: "Continue with ChatGPT" }],
      async run(session) {
        try {
          const manager = account(await keyring());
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
  ctx.effect?.(() => {
    let busy = false;
    const timer = setInterval(async () => {
      if (busy) return;
      busy = true;
      try {
        await catalog.snapshot();
      } catch {
        ctx.logger.warn(
          "ChatGPT Connect refresh unavailable. Check account status.",
        );
      } finally {
        busy = false;
      }
    }, 60000);
    timer.unref();
    return () => clearInterval(timer);
  });
}
