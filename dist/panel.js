import * as runtime from "@deepseek-ai/dsh-llm";
import { inspectHarness, supported } from "./harness.js";
import { moduleVersion } from "./platform.js";
import { isUsageAction, valueChannel, isAction, } from "./contract.js";
import { signIn } from "./signin.js";
import { accountActions, modelView, updateModel, usageAction, } from "./settings.js";
import { preferences } from "./preferences.js";
import { inventory, slotId } from "./vault.js";
import { assertIdle, canSwitch } from "./switch.js";
import { registration } from "./registry.js";
import { LlmError } from "@deepseek-ai/dsh-llm";
import { checkModel } from "./check.js";
import { publicCode, retrySeconds } from "./errors.js";
import { diagnose } from "./doctor.js";
const defaultBinding = registration("default");
export const credential = defaultBinding.credential;
export function controls(auth, catalog, manager = defaultBinding.manager, registered = () => true, key = credential, panel, prefs = preferences(panel?.dir)) {
    const flow = signIn(auth, key, panel);
    const accounts = panel
        ? accountActions(panel, catalog, prefs, view)
        : undefined;
    let busy = false;
    async function view(force = false, signal, local = false) {
        const { pending, adding, error: lastError } = flow;
        const revision = panel ? prefs.revision(panel.id) : undefined;
        catalog.syncPreferences(revision);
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
            Object.assign(base, modelView(catalog, prefs, panel, result.models));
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
    async function diagnostic(signal) {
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
            report: {
                ...report,
                harness: info,
                features: {
                    login: typeof auth?.begin === "function" &&
                        typeof auth?.cancel === "function",
                    images: catalog.imageInputAvailable,
                    switching: canSwitch(panel?.editor, panel?.agents),
                },
            },
        };
    }
    async function signOut(op) {
        let result;
        if (panel) {
            assertIdle(panel.agents);
            const session = await manager();
            result = await catalog.exclusiveChange(async () => {
                assertIdle(panel.agents);
                return session.logout(op === "forget");
            });
        }
        else
            result = await (await manager()).logout(op === "forget");
        catalog.clear();
        if (panel && op === "forget")
            prefs.forget(panel.id);
        return {
            connected: false,
            pending: flow.pending,
            models: [],
            registered: op === "logout",
            revoked: result.revoked,
        };
    }
    async function action(op, model, signal, target, label, settings) {
        if (!isAction(op) || isUsageAction(op) || op === "revision")
            return invalid();
        return execute({ op, model, target, label, settings }, signal);
    }
    function invalid() {
        throw new LlmError("Unexpected action", "INVALID_REQUEST");
    }
    async function execute({ op, model, target, label, settings, }, signal) {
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
            switch (op) {
                case "login":
                case "add":
                case "reconnect": {
                    if (op !== "login" && !panel)
                        return invalid();
                    const url = op === "login"
                        ? await flow.login()
                        : await flow.add(slotId(target), op === "reconnect");
                    return {
                        connected: false,
                        pending: flow.pending,
                        models: [],
                        ...(op === "login" ? {} : { adding: flow.adding }),
                        url,
                        error: flow.error,
                    };
                }
                case "rename":
                case "switch":
                case "remove":
                    if (!accounts)
                        return invalid();
                    return await accounts(op, target, label, signal);
                case "edit-preset":
                case "preset":
                case "delete-preset":
                case "repair":
                case "configure":
                case "favorite":
                case "unfavorite":
                case "recent":
                    if (!panel)
                        return invalid();
                    await updateModel(op, model, valueChannel(op) === "options" ? settings : label, panel, prefs, catalog, signal);
                    return await view(false, signal, true);
                case "logout":
                case "forget":
                    return await signOut(op);
                case "doctor":
                    return await diagnostic(signal);
                case "sync":
                    return await view(true, signal);
                case "test-tool":
                case "test": {
                    if (!model)
                        return invalid();
                    const verified = await checkModel(catalog, model, op === "test-tool", signal);
                    const current = await view(false, signal);
                    const checkedAt = catalog.checks.get(model)?.[op === "test-tool" ? "tool" : "text"]
                        ?.at;
                    if (checkedAt === undefined)
                        throw Error("SESSION_CHANGED");
                    return { ...current, verified, checkedAt };
                }
                default:
                    op;
                    return invalid();
            }
        }
        finally {
            busy = false;
        }
    }
    return {
        action,
        execute,
        dispose: () => {
            flow.cancel();
        },
    };
}
async function completeView(data, id, list, prefs) {
    if (!data.switched && !data.report && !data.url) {
        if (data.connected) {
            data.presets = prefs.presets(id);
            data.changes = prefs.changes(id);
        }
        const current = prefs.read(id);
        const available = new Set(data.models.map((m) => m.id));
        data.prefs = {
            alias: current.alias,
            favorites: current.favorites.filter((model) => available.has(model)),
            recent: current.recent.filter((model) => available.has(model)),
        };
        if (list) {
            data.accounts = (await inventory()).map((row) => ({
                ...row,
                alias: prefs.read(row.id).alias,
            }));
        }
    }
    data.accountId = id;
    return data;
}
export async function dispatch(command, signal, ui, id, prefs, revisions) {
    const { op, target, label, list } = command;
    if (op === "revision") {
        if (revisions && command.since !== undefined)
            return revisions.wait(command.since, signal);
        return prefs.revision(id);
    }
    if (isUsageAction(op)) {
        const result = usageAction(prefs, id, op, Number(target), label);
        if (op === "budget")
            revisions?.changed();
        return result;
    }
    const data = await ui.execute({ ...command, op }, signal);
    if (op !== "status" && op !== "local" && op !== "accounts")
        revisions?.changed();
    return completeView(data, id, list, prefs);
}
