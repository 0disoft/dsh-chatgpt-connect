import { AdvisorLive } from "./advisor-live.js";
import { registerAdviceCommand, registerAdvisor, } from "./advisor.js";
import { rankModels } from "./contract.js";
import { priceImages, target } from "./images.js";
import { clearAccountMetaSafely, preferences, recorder } from "./preferences.js";
import { RevisionFeed, watchCatalog, watchPreferences } from "./refresh.js";
import { LlmAdapter, LlmError, } from "@deepseek-ai/dsh-llm";
import { mount } from "./web.js";
import { publicCode } from "./errors.js";
import { accountRoute, extraSelections, registration, selection, } from "./registry.js";
import { Catalog, provider as route } from "./catalog.js";
import { generate } from "./responses.js";
export { route };
export const name = "dsh-chatgpt-connect";
export const inject = ["llm"];
export const mockId = "chatgpt-connect-mock";
import { moduleVersion } from "./platform.js";
import { compatibility, supportsNestedAuth } from "./harness.js";
export { compatibility };
export class ConnectAdapter extends LlmAdapter {
    mock;
    catalog;
    routeId;
    displayName;
    constructor(mock = false, catalog = new Catalog(), routeId = route, displayName) {
        super();
        this.catalog = catalog;
        this.mock = mock;
        this.routeId = routeId;
        this.displayName = displayName;
    }
    routeModel(model) {
        return this.routeId === route ? model : { ...model, provider: this.routeId };
    }
    imageRequestTarget(provider, id, image) {
        return provider === this.routeId && !this.mock
            ? target(image)
            : super.imageRequestTarget(provider, id, image);
    }
    imageRequestPricing(provider, id) {
        return provider === this.routeId && this.catalog.supportsImages(id)
            ? { priceImages }
            : undefined;
    }
    providerInfo() {
        return {
            id: this.routeId,
            name: this.displayName ??
                (this.mock ? "ChatGPT Connect (mock)" : "ChatGPT Connect"),
        };
    }
    async listModels() {
        if (this.mock)
            return [
                {
                    provider: this.routeId,
                    id: mockId,
                    name: "Mock only · No OpenAI connection",
                },
            ];
        try {
            const snapshot = await this.catalog.snapshot();
            let favorites;
            try {
                favorites = this.catalog.favorites?.() ?? [];
            }
            catch {
                return [];
            }
            const ids = new Set(favorites);
            const images = this.catalog.imageInputAvailable;
            const models = snapshot.models
                .filter((m) => ids.has(m.id))
                .map((m) => this.routeModel(this.catalog.hostModel(m, images)));
            return rankModels(models, favorites);
        }
        catch (error) {
            if (error instanceof LlmError)
                return [];
            throw error;
        }
    }
    async resolveModel(provider, id, signal) {
        signal?.throwIfAborted();
        if (provider !== this.routeId)
            throw new LlmError("Unexpected provider route", "INVALID_REQUEST");
        if (!this.mock)
            return this.routeModel(this.catalog.hostModel((await this.catalog.resolve(id, signal)).model));
        if (id !== mockId)
            throw new LlmError("Unknown mock model", "UNKNOWN_MODEL");
        return { provider, id, name: "Mock only · No OpenAI connection" };
    }
    async prepareCall(provider, id, signal) {
        if (this.mock || provider !== this.routeId)
            return super.prepareCall(provider, id, signal);
        const { scope, model } = await this.catalog.prepare(id, signal);
        return {
            model: this.routeModel(this.catalog.hostModel(model)),
            stream: (options) => generate(this.catalog, options, {
                scope,
                model,
                routeId: this.routeId,
            }),
        };
    }
    async *stream(options) {
        if (!this.mock) {
            if (options.provider !== this.routeId)
                throw new LlmError("Unexpected provider route", "INVALID_REQUEST");
            return yield* generate(this.catalog, options, undefined, this.routeId);
        }
        await this.resolveModel(options.provider, options.model, options.signal);
        if (options.tools?.length ||
            options.stop?.length ||
            options.temperature !== undefined ||
            options.maxTokens !== undefined ||
            options.reasoningEffort !== undefined)
            throw new LlmError("The mock supports text probes only", "UNSUPPORTED_OPTION");
        const text = "ChatGPT Connect offline mock OK";
        const chunks = [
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
export function apply(ctx, config = {}) {
    let binding;
    let extraIds;
    try {
        const primary = selection(config);
        extraIds = extraSelections(config, primary);
        binding = registration(primary);
    }
    catch (error) {
        ctx.logger.warn(name + " disabled: " + publicCode(error));
        return;
    }
    const status = compatibility(ctx.llm);
    if (status !== "READY" || !ctx.llm?.registerAdapter) {
        ctx.logger.warn(name + " disabled: " + status);
        return;
    }
    const catalog = new Catalog(config.mode === "disconnected" ? async () => null : binding.session, undefined, () => ctx.emit?.("llm/models-updated", route));
    // Cordis owns the registration effect and releases it on plugin disposal.
    try {
        ctx.llm.registerAdapter([route], new ConnectAdapter(config.mode === "mock", catalog));
    }
    catch {
        ctx.logger.warn(name + " disabled: REGISTRATION_FAILED");
        return;
    }
    if (config.mode === "mock" || config.mode === "disconnected")
        return;
    const prefs = preferences(undefined, true);
    const clearMeta = () => clearAccountMetaSafely(prefs, "auth.accountMeta");
    const version = moduleVersion(import.meta.resolve("@deepseek-ai/dsh-llm"), "@deepseek-ai/dsh-llm");
    function wireCatalog(accountId, targetCatalog, targetRevisions) {
        if (version)
            targetCatalog.checks.store = prefs.probeStore(accountId, version);
        targetCatalog.revision = () => targetRevisions.sample();
        targetCatalog.attachments = () => ctx.get?.("attachments");
        targetCatalog.onDiscovery = (models) => prefs.observeCatalog(accountId, models);
        targetCatalog.options = () => prefs.options(accountId);
        const save = recorder(prefs, accountId, (message) => ctx.logger.warn(message));
        targetCatalog.onAttempt = (model, attempt) => {
            if (save(model, attempt) && attempt.outcome === "completed")
                targetRevisions.changed();
        };
        targetCatalog.favorites = () => prefs.read(accountId).favorites;
    }
    function registerOAuthFlow(targetBinding, targetCatalog, targetRevisions, labelPrefix, warnUnavailable) {
        ctx.inject?.(["authorization"], ({ authorization }) => {
            if (typeof authorization.registerFlow !== "function") {
                if (warnUnavailable)
                    ctx.logger.warn(warnUnavailable);
                return;
            }
            authorization.registerFlow({
                key: targetBinding.credential,
                label: "ChatGPT Connect · " + targetBinding.accountId,
                methods: [{ id: "oauth", label: "Continue with ChatGPT" }],
                async run(session) {
                    try {
                        const manager = await targetBinding.manager();
                        await manager.login((url) => session.notify({
                            message: "Continue with ChatGPT in your browser",
                            url,
                        }), session.signal, () => session.commit({
                            kind: "grant",
                            payload: { store: "os-keyring", service: name },
                        }));
                    }
                    catch (error) {
                        throw Error(publicCode(error, "SIGN_IN"));
                    }
                    clearMeta();
                    await targetCatalog
                        .snapshot(true)
                        .catch(() => ctx.logger.warn(labelPrefix + " signed in. Model discovery failed."));
                    targetRevisions.changed();
                },
            });
        });
    }
    const live = new AdvisorLive();
    const revisions = new RevisionFeed(() => prefs.revision(binding.accountId), binding.accountId);
    ctx.inject?.(["tools", "commands"], (child) => registerAdviceCommand(child, prefs, binding.accountId, catalog, ctx.llm));
    ctx.inject?.(["tools"], (child) => registerAdvisor(child, prefs, binding.accountId, catalog, revisions, ctx.llm, live));
    wireCatalog(binding.accountId, catalog, revisions);
    ctx.effect?.(() => {
        const stop = watchPreferences(catalog, revisions);
        return () => {
            stop();
            live.close();
            revisions.close();
            catalog.dispose();
            prefs.close();
        };
    });
    // Cordis requires the nested service to be declared for connection.admit().
    // Harness 0.2 exposes admission on the connection service alone.
    const webServices = ["authorization", "webServer", "connection"];
    if (supportsNestedAuth(version))
        webServices.push("connection.authentication");
    ctx.inject?.(webServices, (child) => mount(child, catalog, binding, () => ctx.llm.listProviders().some((p) => p.id === route), prefs, revisions, ctx.llm, live));
    registerOAuthFlow(binding, catalog, revisions, "ChatGPT", "ChatGPT Connect authorization service unavailable");
    ctx.effect?.(() => watchCatalog(catalog, () => ctx.logger.warn("ChatGPT Connect refresh unavailable. Check account status.")));
    // Opt-in concurrent extra accounts mounted under chatgpt-connect:<accountId>.
    for (const extraId of extraIds) {
        const extraBinding = registration(extraId);
        const extraRoute = accountRoute(extraId);
        const extraCatalog = new Catalog(extraBinding.session, undefined, () => ctx.emit?.("llm/models-updated", extraRoute));
        try {
            ctx.llm.registerAdapter([extraRoute], new ConnectAdapter(false, extraCatalog, extraRoute, "ChatGPT Connect · " + extraId));
        }
        catch {
            ctx.logger.warn(extraRoute + " disabled: REGISTRATION_FAILED");
            extraCatalog.dispose();
            continue;
        }
        const extraRevisions = new RevisionFeed(() => prefs.revision(extraId), extraId);
        wireCatalog(extraId, extraCatalog, extraRevisions);
        ctx.effect?.(() => {
            const stopPrefs = watchPreferences(extraCatalog, extraRevisions);
            const stopCatalog = watchCatalog(extraCatalog, () => ctx.logger.warn(extraRoute + " refresh unavailable. Check account status."));
            return () => {
                stopPrefs();
                stopCatalog();
                extraRevisions.close();
                extraCatalog.dispose();
            };
        });
        registerOAuthFlow(extraBinding, extraCatalog, extraRevisions, extraRoute);
    }
}
