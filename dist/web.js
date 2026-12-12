import { preferences } from "./preferences.js";
import { inventory, slotId } from "./vault.js";
import { assertIdle, switchProfile, } from "./switch.js";
import { registration } from "./registry.js";
import { LlmError } from "@deepseek-ai/dsh-llm";
import { Catalog } from "./catalog.js";
import { checkModel } from "./check.js";
import { publicCode } from "./errors.js";
import { diagnose } from "./doctor.js";
const defaultBinding = registration("default");
export const credential = defaultBinding.credential;
export const path = "/chatgpt-connect/settings";
export function admitted(connection, req, peer) {
    // 0.3 provides a distinct authenticated browser peer to the route itself.
    // 0.2 requires explicit admission against the singleton browser peer.
    if (req.headers.authorization)
        return 403;
    if (peer !== undefined) {
        if (peer?.principal?.kind !== "owner" ||
            peer.signal?.aborted ||
            !req.headers.cookie)
            return 403;
    }
    else {
        const check = connection.admit(req);
        if ("rejection" in check)
            return check.rejection;
        if (!check.peer || check.peer !== connection.browserPeer)
            return 403;
    }
    if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress ?? ""))
        return 403;
    if (req.method !== "POST")
        return 405;
    const scheme = "encrypted" in req.socket && req.socket.encrypted ? "https" : "http";
    if (!req.headers.host ||
        !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/i.test(req.headers.host) ||
        (req.headers["sec-fetch-site"] !== undefined &&
            req.headers["sec-fetch-site"] !== "same-origin") ||
        req.headers.origin !== scheme + "://" + req.headers.host ||
        req.headers["x-chatgpt-connect"] !== "1")
        return 403;
    return 200;
}
export function controls(auth, catalog, manager = defaultBinding.manager, registered = () => true, key = credential, panel) {
    const prefs = preferences(panel?.dir);
    let additional;
    let adding;
    function cancel() {
        if (additional)
            additional.abort();
        else if (pending)
            auth.cancel(key);
    }
    async function add(id, reconnect) {
        if (!panel || panel.id === id)
            throw Error("INVALID_ACCOUNT");
        const other = await registration(id, panel.dir).manager();
        if ((await other.registered()) !== reconnect)
            throw Error(reconnect ? "SESSION_CHANGED" : "ACCOUNT_EXISTS");
        pending = true;
        adding = id;
        const controller = (additional = new AbortController());
        return new Promise((resolve) => {
            void other
                .login((url) => {
                resolve(url);
            }, controller.signal)
                .catch((e) => {
                lastError = publicCode(e, "SIGN_IN");
            })
                .finally(() => {
                additional = undefined;
                adding = undefined;
                pending = false;
                resolve(undefined);
            });
        });
    }
    let pending = false, busy = false, lastError;
    function login() {
        if (pending)
            throw new LlmError("Already signing in", "AUTH");
        pending = true;
        lastError = undefined;
        return new Promise((resolve) => {
            const run = async () => auth.begin({
                key,
                interaction: {
                    notify(notice) {
                        if (notice.url &&
                            new URL(notice.url).origin === "https://auth.openai.com")
                            resolve(notice.url);
                    },
                    async prompt() {
                        throw Error("Unexpected login prompt");
                    },
                },
            });
            void run()
                .then((outcome) => {
                if (outcome.status === "cancelled")
                    lastError = "LOGIN_CANCELLED";
            }, (e) => {
                lastError = publicCode(e, "SIGN_IN");
            })
                .finally(() => {
                pending = false;
                resolve(undefined);
            });
        });
    }
    async function view(force = false, signal) {
        const session = await manager();
        const status = await session.status();
        const base = {
            connected: status.connected,
            pending,
            models: [],
            error: lastError,
            ...(adding ? { adding } : {}),
        };
        if (!status.connected)
            return { ...base, registered: await session.registered() };
        base.business = status.business;
        base.expires = status.expires;
        base.account = status.account;
        try {
            const result = await catalog.snapshot(force, signal);
            if (!result.auth)
                return { connected: false, pending, models: [] };
            const values = panel ? prefs.options(panel.id) : undefined;
            base.models = result.models.map((m) => {
                const raw = catalog.advertised(m.id);
                const opt = values?.get(m.id);
                return {
                    limit: raw?.context?.contextWindow,
                    image: m.inputModalities?.includes("image") ?? false,
                    defaultEffort: raw?.reasoning?.defaultEffort,
                    cap: opt?.context === m.context?.contextWindow
                        ? opt?.context
                        : undefined,
                    effort: opt?.effort === m.reasoning?.defaultEffort
                        ? opt?.effort
                        : undefined,
                    id: m.id,
                    name: m.name,
                    efforts: m.reasoning?.efforts.map((e) => e.id) ?? [],
                    context: m.context?.contextWindow,
                };
            });
            base.updated = catalog.updated;
            if (catalog.stale)
                base.error = "STALE";
        }
        catch (error) {
            base.error = publicCode(error);
        }
        return base;
    }
    async function action(op, model, signal, target, label, settings) {
        if (op === "status" || op === "accounts") {
            try {
                return await view(false, signal);
            }
            catch (e) {
                if (!panel)
                    throw e;
                return { connected: false, pending, models: [], error: publicCode(e) };
            }
        }
        if (op === "cancel") {
            cancel();
            return view();
        }
        if (busy || pending)
            throw new LlmError("Busy", "INVALID_REQUEST");
        busy = true;
        try {
            lastError = undefined;
            if (panel) {
                if (op === "add" || op === "reconnect") {
                    const url = await add(slotId(target), op === "reconnect");
                    return {
                        connected: false,
                        pending,
                        models: [],
                        adding,
                        url,
                        error: lastError,
                    };
                }
                if (op === "switch") {
                    const id = slotId(target);
                    if (id === panel.id)
                        throw Error("SESSION_CHANGED");
                    assertIdle(panel.agents);
                    const other = registration(id, panel.dir);
                    const candidate = new Catalog(other.session);
                    const { auth: session, models } = await candidate.snapshot(true, signal);
                    if (!session)
                        throw Error("LOGIN_REQUIRED");
                    if (!models.length)
                        throw Error("NO_MODELS");
                    if ((await other.session())?.scope !== session.scope)
                        throw Error("SESSION_CHANGED");
                    signal?.throwIfAborted();
                    await switchProfile(panel.editor, panel.agents, catalog, panel.id, id);
                    return { connected: false, pending: false, models: [], switched: id };
                }
                if (op === "rename" || op === "remove") {
                    const id = slotId(target);
                    const other = await registration(id, panel.dir).manager();
                    if (!(await other.registered()))
                        throw Error("SESSION_CHANGED");
                    if (op === "rename")
                        prefs.rename(id, label ?? "");
                    else {
                        if (id === panel.id)
                            throw Error("INVALID_ACCOUNT");
                        const result = await other.logout(true);
                        prefs.forget(id);
                        return { ...(await view(false, signal)), revoked: result.revoked };
                    }
                    return view(false, signal);
                }
                if (op === "configure") {
                    if (!model)
                        throw Error("UNKNOWN_MODEL");
                    await catalog.resolve(model, signal);
                    const raw = catalog.advertised(model);
                    let value;
                    try {
                        value = JSON.parse(settings ?? "");
                    }
                    catch {
                        throw Error("INVALID_MODEL_OPTIONS");
                    }
                    if (!raw ||
                        !value ||
                        typeof value !== "object" ||
                        Array.isArray(value) ||
                        Object.keys(value).some((k) => !["context", "effort"].includes(k)))
                        throw Error("INVALID_MODEL_OPTIONS");
                    const { context, effort } = value;
                    if (context !== undefined &&
                        (!Number.isSafeInteger(context) ||
                            context < 1 ||
                            !raw.context ||
                            context > raw.context.contextWindow))
                        throw Error("INVALID_MODEL_OPTIONS");
                    if (effort !== undefined &&
                        !raw.reasoning?.efforts.some((e) => e.id === effort))
                        throw Error("INVALID_MODEL_OPTIONS");
                    prefs.configure(panel.id, model, { context, effort });
                    catalog.reconfigure();
                    return view(false, signal);
                }
                if (["favorite", "unfavorite", "recent"].includes(op)) {
                    if (!model)
                        throw Error("UNKNOWN_MODEL");
                    await catalog.resolve(model, signal);
                    if (op === "recent")
                        prefs.recent(panel.id, model);
                    else
                        prefs.favorite(panel.id, model, op === "favorite");
                    return view(false, signal);
                }
            }
            if (op === "login") {
                const url = await login();
                return { connected: false, pending, models: [], url, error: lastError };
            }
            if (op === "logout" || op === "forget") {
                let result;
                if (panel) {
                    assertIdle(panel.agents);
                    const session = await manager();
                    result = await catalog.exclusiveChange(async () => {
                        assertIdle(panel.agents);
                        return session.logout(op === "forget");
                    });
                    if (op === "forget")
                        prefs.forget(panel.id);
                }
                else
                    result = await (await manager()).logout(op === "forget");
                catalog.clear();
                return {
                    connected: false,
                    pending,
                    models: [],
                    registered: op === "logout",
                    revoked: result.revoked,
                };
            }
            if (op === "sync")
                return await view(true, signal);
            if (op === "doctor") {
                const report = await diagnose({
                    installation: "ok",
                    compatibility: "ok",
                    provider: registered() ? "ok" : "failed",
                }, manager, catalog, signal);
                return {
                    connected: report.checks.login === "ok",
                    pending,
                    models: [],
                    report,
                };
            }
            if (op === "test" && model) {
                const verified = await checkModel(catalog, model, false, signal);
                return { ...(await view(false, signal)), verified };
            }
            throw new LlmError("Unexpected action", "INVALID_REQUEST");
        }
        finally {
            busy = false;
        }
    }
    return {
        action,
        dispose: () => {
            cancel();
        },
    };
}
export function mount(ctx, catalog, binding, registered) {
    const ui = controls(ctx.authorization, catalog, binding.manager, registered, binding.credential, {
        id: binding.accountId,
        editor: ctx.get("configEditor"),
        agents: ctx.get("agents"),
    });
    const prefs = preferences();
    ctx.effect(() => {
        const unregister = ctx.webServer.register({
            path,
            kind: "exact",
            auth: "required",
            async handler(req, res, peer) {
                res.setHeader("Cache-Control", "no-store");
                res.setHeader("Content-Type", "application/json; charset=utf-8");
                const rejection = admitted(ctx.connection, req, peer);
                if (rejection !== 200) {
                    res.writeHead(rejection).end("{}");
                    return;
                }
                const client = new AbortController();
                const close = () => client.abort();
                res.once("close", close);
                const signal = peer?.signal
                    ? AbortSignal.any([client.signal, peer.signal])
                    : client.signal;
                try {
                    const op = String(req.headers["x-connect-action"] ?? "");
                    const model = decodeURIComponent(String(req.headers["x-connect-model"] ?? ""));
                    // A tab opened before profile reload must not act on its replacement.
                    if (op !== "status" &&
                        op !== "doctor" &&
                        req.headers["x-connect-account"] !== binding.accountId)
                        throw Error("SESSION_CHANGED");
                    const target = String(req.headers["x-connect-target"] ?? "");
                    if (op === "usage" || op === "clear-usage") {
                        if (!["1", "7", "30"].includes(target))
                            throw Error("INVALID_REQUEST");
                        if (op === "clear-usage")
                            prefs.clearUsage(binding.accountId);
                        res.end(JSON.stringify(prefs.usage(binding.accountId, Number(target))));
                        return;
                    }
                    const label = decodeURIComponent(String(req.headers["x-connect-label"] ?? ""));
                    const data = await ui.action(op, model, signal, target, label, String(req.headers["x-connect-options"] ?? ""));
                    if (!data.switched && !data.report && !data.url) {
                        const current = prefs.read(binding.accountId);
                        const available = new Set(data.models.map((m) => m.id));
                        data.prefs = {
                            alias: current.alias,
                            favorites: current.favorites.filter((id) => available.has(id)),
                            recent: current.recent.filter((id) => available.has(id)),
                        };
                        if (req.headers["x-connect-list"] === "1") {
                            data.accounts = (await inventory()).map((row) => ({
                                ...row,
                                alias: prefs.read(row.id).alias,
                            }));
                        }
                    }
                    data.accountId = binding.accountId;
                    if (!res.destroyed)
                        res.end(JSON.stringify(data));
                }
                catch (e) {
                    if (!res.destroyed)
                        res.writeHead(400).end(JSON.stringify({ error: publicCode(e) }));
                }
                finally {
                    res.off("close", close);
                }
            },
        });
        return () => {
            ui.dispose();
            unregister();
        };
    });
}
