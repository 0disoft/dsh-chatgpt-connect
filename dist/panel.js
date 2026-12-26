import { externalDirectory } from "./external-advisors.js";
import { panelViews, completeView } from "./panel-views.js";
import { publicCode } from "./errors.js";
import { isUsageAction, domainCommand, isAction, } from "./contract.js";
import { signIn } from "./signin.js";
import { accountActions, updateModel, usageAction, } from "./settings.js";
import { clearAccountMetaSafely, preferences } from "./preferences.js";
import { slotId } from "./vault.js";
import { assertIdle } from "./switch.js";
import { registration } from "./registry.js";
import { LlmError } from "@deepseek-ai/dsh-llm";
const defaultBinding = registration("default");
export const credential = defaultBinding.credential;
export function controls(auth, catalog, manager = defaultBinding.manager, registered = () => true, key = credential, panel, prefs = preferences(panel?.dir), onAuthChange) {
    const directory = externalDirectory(panel, catalog);
    const flow = signIn(auth, key, panel, () => {
        clearAccountMetaSafely(prefs, "panel.accountMeta");
        onAuthChange?.();
    });
    const { view, diagnostic, probe } = panelViews(auth, catalog, manager, registered, flow, prefs, panel);
    const accounts = panel
        ? accountActions(panel, catalog, prefs, view)
        : undefined;
    let authBusy = false;
    let probeBusy = false;
    let settingsBusy = false;
    async function runSettings(task) {
        if (authBusy || settingsBusy || flow.pending)
            throw new LlmError("Busy", "INVALID_REQUEST");
        settingsBusy = true;
        try {
            return await task();
        }
        finally {
            settingsBusy = false;
        }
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
        try {
            if (panel && op === "forget")
                prefs.forget(panel.id);
            else if (panel && !prefs.advisor(panel.id)?.provider)
                prefs.setAdvisor(panel.id);
        }
        finally {
            clearAccountMetaSafely(prefs, "panel.accountMeta");
        }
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
        const command = domainCommand({
            op,
            model: model ?? "",
            target: target ?? "",
            label: label ?? "",
            settings: settings ?? "",
        });
        if (command.domain === "usage" || command.op === "revision")
            return invalid();
        return execute(command, signal);
    }
    function invalid() {
        throw new LlmError("Unexpected action", "INVALID_REQUEST");
    }
    async function execute(command, signal, mode = "full") {
        if (mode === "advisors" && command.op === "local") {
            const externalAdvisors = await directory.list(signal);
            return { connected: false, pending: false, models: [], accountId: panel?.id, externalAdvisors };
        }
        const data = await run(command, signal);
        if (mode === "full" && data.revision !== undefined) {
            const external = await directory.list(signal);
            if (external.length)
                data.externalAdvisors = external;
        }
        return data;
    }
    async function run(command, signal) {
        const { op } = command;
        if (command.op === "local")
            return view(false, signal, true);
        if (command.op === "status" || command.op === "accounts") {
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
        if (command.op === "cancel") {
            flow.cancel();
            return view();
        }
        const isAuth = [
            "login",
            "add",
            "reconnect",
            "switch",
            "remove",
            "logout",
            "forget",
        ].includes(command.op);
        const isProbe = command.op === "test" ||
            command.op === "test-tool" ||
            command.op === "doctor";
        if (flow.pending ||
            authBusy ||
            (isAuth && (probeBusy || settingsBusy)) ||
            (isProbe && probeBusy) ||
            (!isAuth && !isProbe && settingsBusy))
            throw new LlmError("Busy", "INVALID_REQUEST");
        if (isAuth)
            authBusy = true;
        else if (isProbe)
            probeBusy = true;
        else
            settingsBusy = true;
        try {
            flow.reset();
            if (command.domain === "modelSettings" || command.domain === "presets") {
                if (!panel)
                    return invalid();
                await updateModel(command, panel, prefs, catalog, signal);
                return await view(false, signal, true);
            }
            switch (command.op) {
                case "login":
                case "add":
                case "reconnect": {
                    if (op !== "login" && !panel)
                        return invalid();
                    const url = op === "login"
                        ? await flow.login()
                        : await flow.add(slotId(command.accountId), op === "reconnect");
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
                    return await accounts(command.op, command.accountId, op === "rename" ? command.alias : undefined, signal);
                case "logout":
                case "forget":
                    return await signOut(command.op);
                case "doctor":
                    return await diagnostic(signal);
                case "sync":
                    return await view(true, signal);
                case "test-tool":
                case "test": {
                    if (!command.modelId)
                        return invalid();
                    return await probe(command.op, command.modelId, signal, command.checkContext);
                }
                default:
                    command.op;
                    return invalid();
            }
        }
        finally {
            if (isAuth)
                authBusy = false;
            else if (isProbe)
                probeBusy = false;
            else
                settingsBusy = false;
        }
    }
    return {
        action,
        execute,
        runSettings,
        dispose: () => {
            directory.close();
            flow.cancel();
        },
    };
}
export async function dispatch(command, signal, ui, id, prefs, revisions, mode = "full") {
    const request = domainCommand(command);
    const { op } = request;
    if (op === "revision") {
        if (revisions && request.since !== undefined)
            return revisions.wait(request.since, signal);
        return prefs.revision(id);
    }
    if (request.domain === "usage") {
        const result = usageAction(prefs, id, request.op, request.days, request.op === "budget" ? request.budget : undefined);
        if (op === "budget")
            revisions?.changed();
        return result;
    }
    const data = await ui.execute(request, signal, mode);
    if (mode === "advisors" && op === "local")
        return data;
    if (op !== "status" && op !== "local" && op !== "accounts")
        revisions?.changed();
    const refreshAccounts = [
        "status",
        "accounts",
        "sync",
        "add",
        "reconnect",
        "remove",
        "switch",
        "logout",
        "forget",
    ].includes(op);
    return completeView(data, id, command.list, prefs, !!revisions, refreshAccounts);
}
