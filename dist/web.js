import * as runtime from "@deepseek-ai/dsh-llm";
import { inspectHarness, supported } from "./harness.js";
import { moduleVersion } from "./platform.js";
import { parseRequest } from "./contract.js";
import { signIn } from "./signin.js";
import { accountActions, modelView, updateModel, usageAction, } from "./settings.js";
import { preferences } from "./preferences.js";
import { inventory, slotId } from "./vault.js";
import { assertIdle } from "./switch.js";
import { registration } from "./registry.js";
import { LlmError } from "@deepseek-ai/dsh-llm";
import { checkModel } from "./check.js";
import { publicCode, retrySeconds } from "./errors.js";
import { diagnose } from "./doctor.js";
const defaultBinding = registration("default");
export const credential = defaultBinding.credential;
export const path = "/chatgpt-connect/settings";
import { admitted } from "./harness.js";
export { admitted };
export function controls(auth, catalog, manager = defaultBinding.manager, registered = () => true, key = credential, panel, prefs = preferences(panel?.dir)) {
    const flow = signIn(auth, key, panel);
    const accounts = panel
        ? accountActions(panel, catalog, prefs, view)
        : undefined;
    let busy = false;
    async function view(force = false, signal, local = false) {
        const { pending, adding, error: lastError } = flow;
        const revision = panel ? prefs.revision(panel.id) : undefined;
        catalog.syncPreferences();
        const session = await manager();
        const status = await session.status();
        const base = {
            revision,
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
            const result = await catalog.snapshot(force, signal, local);
            if (!result.auth)
                return { connected: false, pending, models: [] };
            base.models = modelView(catalog, prefs, panel, result.models);
            base.updated = catalog.updated;
            if (catalog.stale)
                base.error = "STALE";
        }
        catch (error) {
            base.error = publicCode(error);
            base.retrySeconds = retrySeconds(error);
        }
        return base;
    }
    async function action(op, model, signal, target, label, settings) {
        if (op === "local")
            return view(false, signal, true);
        if (op === "status" || op === "accounts") {
            try {
                return await view(false, signal);
            }
            catch (e) {
                if (!panel)
                    throw e;
                return {
                    connected: false,
                    pending: flow.pending,
                    models: [],
                    error: publicCode(e),
                };
            }
        }
        if (op === "cancel") {
            flow.cancel();
            return view();
        }
        if (busy || flow.pending)
            throw new LlmError("Busy", "INVALID_REQUEST");
        busy = true;
        try {
            flow.reset();
            if (panel) {
                if (op === "add" || op === "reconnect") {
                    const url = await flow.add(slotId(target), op === "reconnect");
                    return {
                        connected: false,
                        pending: flow.pending,
                        models: [],
                        adding: flow.adding,
                        url,
                        error: flow.error,
                    };
                }
                if (accounts && (op === "switch" || op === "rename" || op === "remove"))
                    return await accounts(op, target, label, signal);
                if ([
                    "configure",
                    "preset",
                    "delete-preset",
                    "favorite",
                    "unfavorite",
                    "recent",
                ].includes(op)) {
                    await updateModel(op, model, op === "configure" ? settings : label, panel, prefs, catalog, signal);
                    return await view(false, signal, true);
                }
            }
            if (op === "login") {
                const url = await flow.login();
                return {
                    connected: false,
                    pending: flow.pending,
                    models: [],
                    url,
                    error: flow.error,
                };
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
                    pending: flow.pending,
                    models: [],
                    registered: op === "logout",
                    revoked: result.revoked,
                };
            }
            if (op === "sync")
                return await view(true, signal);
            if (op === "doctor") {
                const info = inspectHarness(moduleVersion(import.meta.resolve("@deepseek-ai/dsh-llm"), "@deepseek-ai/dsh-llm"), runtime);
                const report = await diagnose({
                    installation: "ok",
                    compatibility: supported(info) ? "ok" : "failed",
                    provider: registered() ? "ok" : "failed",
                }, manager, catalog, signal);
                return {
                    connected: report.checks.login === "ok",
                    pending: flow.pending,
                    models: [],
                    report: { ...report, harness: info },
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
            flow.cancel();
        },
    };
}
export function mount(ctx, catalog, binding, registered, prefs = preferences()) {
    const ui = controls(ctx.authorization, catalog, binding.manager, registered, binding.credential, {
        id: binding.accountId,
        editor: ctx.get("configEditor"),
        agents: ctx.get("agents"),
    }, prefs);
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
                    const { op, model, target, label, settings, list } = parseRequest(req.headers, binding.accountId);
                    if (op === "revision") {
                        res.end(JSON.stringify(prefs.revision(binding.accountId)));
                        return;
                    }
                    if (op === "usage" || op === "clear-usage" || op === "budget") {
                        res.end(JSON.stringify(usageAction(prefs, binding.accountId, op, Number(target), label)));
                        return;
                    }
                    const data = await ui.action(op, model, signal, target, label, settings);
                    if (!data.switched && !data.report && !data.url) {
                        if (data.connected) {
                            data.presets = prefs.presets(binding.accountId);
                            data.changes = prefs.changes(binding.accountId);
                        }
                        const current = prefs.read(binding.accountId);
                        const available = new Set(data.models.map((m) => m.id));
                        data.prefs = {
                            alias: current.alias,
                            favorites: current.favorites.filter((id) => available.has(id)),
                            recent: current.recent.filter((id) => available.has(id)),
                        };
                        if (list) {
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
                        res.writeHead(400).end(JSON.stringify({
                            error: publicCode(e),
                            retrySeconds: retrySeconds(e),
                        }));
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
