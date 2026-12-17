import { modelView } from "./settings.js";
import { inventory } from "./vault.js";
import { canSwitch } from "./switch.js";
import * as runtime from "@deepseek-ai/dsh-llm";
import { inspectHarness, supported } from "./harness.js";
import { moduleVersion } from "./platform.js";
import { checkModel } from "./check.js";
import { publicCode, retrySeconds } from "./errors.js";
import { diagnose } from "./doctor.js";
export function panelViews(auth, catalog, manager, registered, flow, prefs, panel) {
    async function view(force = false, signal, local = false) {
        const { pending, adding, error: lastError } = flow;
        const revision = panel ? prefs.revision(panel.id) : undefined;
        catalog.syncPreferences(revision);
        const session = await manager();
        const status = await session.status();
        const base = {
            revision,
            checkHost: catalog.checks.store?.host,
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
            base.checkContext = catalog.checks.context;
            if (!result.auth)
                return { connected: false, pending, models: [] };
            if (panel) {
                const choice = prefs.advisor(panel.id);
                if (choice?.scope === result.auth.scope)
                    base.advisor = choice.model;
            }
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
    async function probe(op, model, signal, checkContext) {
        const verified = await checkModel(catalog, model, op === "test-tool", signal, checkContext);
        const current = await view(false, signal);
        const checkedAt = catalog.checks.get(model)?.[op === "test-tool" ? "tool" : "text"]?.at;
        if (checkedAt === undefined)
            throw Error("SESSION_CHANGED");
        return { ...current, verified, checkedAt };
    }
    return { view, diagnostic, probe };
}
export async function completeView(data, id, list, prefs) {
    if (!data.switched && !data.report && !data.url) {
        if (data.connected) {
            data.advisorReport = prefs.advisorReport(id);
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
