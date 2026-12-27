import { usagePeriods } from "./usage-period.js";
import { Catalog, provider as route } from "./catalog.js";
import { listExternalAdvisors } from "./external-advisors.js";
import { parsePolicy } from "./advisor-budget.js";
import { clearAccountMetaSafely } from "./preferences.js";
import { registration } from "./registry.js";
import { slotId } from "./vault.js";
import { assertIdle, switchProfile, } from "./switch.js";
import { compatibleOptions, parseAdvisorKey, } from "./contract.js";
export function accountActions(panel, catalog, prefs, view) {
    return async (op, target, label, signal) => {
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
            if (op === "rename") {
                if (!(await other.registered()))
                    throw Error("SESSION_CHANGED");
                prefs.rename(id, label ?? "");
            }
            else {
                if (id === panel.id)
                    throw Error("INVALID_ACCOUNT");
                const result = await other.logout(true);
                try {
                    prefs.forget(id);
                }
                finally {
                    clearAccountMetaSafely(prefs, "settings.accountMeta");
                }
                return { ...(await view(false, signal)), revoked: result.revoked };
            }
            return view(false, signal);
        }
        throw Error("INVALID_REQUEST");
    };
}
export function modelView(catalog, prefs, panel, models) {
    const values = panel ? prefs.options(panel.id) : undefined;
    const images = catalog.imageInputAvailable;
    const rows = models.map((m) => {
        const raw = catalog.advertised(m.id);
        const opt = values?.get(m.id);
        return {
            checks: catalog.checks.get(m.id),
            declaredImage: !!raw?.inputModalities?.includes("image"),
            observed: catalog.checks.observed(m.id),
            limit: raw?.context?.contextWindow,
            image: images && !!m.inputModalities?.includes("image"),
            defaultEffort: raw?.reasoning?.defaultEffort,
            cap: opt?.context === m.context?.contextWindow ? opt?.context : undefined,
            effort: opt?.effort === m.reasoning?.defaultEffort ? opt?.effort : undefined,
            id: m.id,
            name: m.name,
            efforts: m.reasoning?.efforts.map((e) => e.id) ?? [],
            context: m.context?.contextWindow,
        };
    });
    const byId = new Map(rows.map((row) => [row.id, row]));
    const incompatible = Array.from(values ?? []).flatMap(([model, saved]) => compatibleOptions(byId.get(model), saved).valid
        ? []
        : [{ model, ...saved }]);
    return { models: rows, incompatible };
}
export async function updateModel(command, panel, prefs, catalog, signal) {
    const { op, modelId: model } = command;
    if (!model)
        throw Error("UNKNOWN_MODEL");
    if (op === "advisor-decision") {
        let data;
        try {
            data = JSON.parse(command.options);
        }
        catch {
            throw Error("INVALID_REQUEST");
        }
        if (typeof data?.day !== "string" ||
            typeof data.request !== "string" ||
            Object.keys(data).length !== 3)
            throw Error("INVALID_REQUEST");
        prefs.assessReview(panel.id, model, data, data.decision, "user");
        return;
    }
    async function validateExternal(target, key) {
        const generation = catalog.registrationGeneration;
        const list = await listExternalAdvisors(panel.llm, target, signal);
        signal?.throwIfAborted();
        if (generation !== catalog.registrationGeneration)
            throw Error("SESSION_CHANGED");
        if (!list.some(item => item.key === key))
            throw Error("UNKNOWN_MODEL");
    }
    if (op === "advisor-policy") {
        const secondary = parsePolicy(command.options).secondary?.model;
        if (secondary && secondary !== prefs.reviewPolicy(panel.id).secondary?.model) {
            const target = parseAdvisorKey(secondary);
            if (target.provider !== route)
                await validateExternal(target.provider, secondary);
        }
        prefs.advisorPolicy(panel.id, model, command.options);
        return;
    }
    if (op === "advisor-off") {
        prefs.setAdvisor(panel.id, undefined, parseAdvisorKey(model));
        return;
    }
    if (op === "advise") {
        const { provider: targetProvider, model: targetModel } = parseAdvisorKey(model);
        if (targetProvider === route) {
            const { auth } = await catalog.resolve(targetModel, signal, true);
            prefs.setAdvisor(panel.id, { model: targetModel, scope: auth.scope });
            return;
        }
        await validateExternal(targetProvider, model);
        prefs.setAdvisor(panel.id, {
            provider: targetProvider,
            model: targetModel,
            scope: "host:" + targetProvider,
        });
        return;
    }
    if (op === "delete-preset") {
        prefs.preset(panel.id, command.name, model);
        return;
    }
    if (op === "repair") {
        const snapshot = await catalog.snapshot(false, signal, true);
        if (!snapshot.auth || catalog.stale)
            throw Error("STALE");
        const { models, incompatible } = modelView(catalog, prefs, panel, snapshot.models);
        const saved = incompatible.find((x) => x.model === model);
        if (!saved)
            throw Error("SESSION_CHANGED");
        const plan = compatibleOptions(models.find((x) => x.id === model), saved);
        prefs.configure(panel.id, model, plan.options);
        catalog.reconfigure();
        return;
    }
    await catalog.resolve(model, signal, true);
    if (op === "configure" || op === "preset" || op === "edit-preset") {
        const raw = catalog.advertised(model);
        let value;
        try {
            value = JSON.parse(op === "configure" ? command.options : command.preset);
        }
        catch {
            throw Error("INVALID_MODEL_OPTIONS");
        }
        if (!raw ||
            !value ||
            typeof value !== "object" ||
            Array.isArray(value) ||
            Object.keys(value).some((k) => !["context", "effort"].includes(k) &&
                !(op !== "configure" &&
                    ["name", "description", "requirements"].includes(k)) &&
                !(op === "edit-preset" && ["source", "copy"].includes(k))))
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
        if (op === "preset" || op === "edit-preset") {
            if (typeof value.name !== "string")
                throw Error("INVALID_REQUEST");
            if (op === "edit-preset" &&
                (typeof value.source !== "string" || typeof value.copy !== "boolean"))
                throw Error("INVALID_REQUEST");
            prefs.preset(panel.id, value.name, model, {
                context,
                effort,
                description: value.description,
                requirements: value.requirements,
            }, op === "edit-preset"
                ? { source: value.source, copy: value.copy }
                : undefined);
            return;
        }
        prefs.configure(panel.id, model, { context, effort });
        catalog.reconfigure();
        return;
    }
    if (["favorite", "unfavorite", "recent"].includes(op)) {
        if (op === "recent")
            prefs.recent(panel.id, model);
        else
            prefs.favorite(panel.id, model, op === "favorite");
        return;
    }
    throw Error("INVALID_REQUEST");
}
export function usageAction(prefs, id, op, days, label) {
    if (!usagePeriods.includes(days))
        throw Error("INVALID_REQUEST");
    if (op === "budget") {
        let value;
        try {
            value = JSON.parse(label ?? "");
        }
        catch {
            throw Error("INVALID_REQUEST");
        }
        prefs.budget(id, value);
    }
    if (op === "clear-usage")
        prefs.clearUsage(id);
    return prefs.usage(id, days, Date.now(), op !== "usage-summary");
}
