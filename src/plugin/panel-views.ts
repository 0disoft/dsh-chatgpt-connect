import { formatAdvisorKey, type View } from "./contract.ts";
import type { Store } from "./preferences.ts";
import type { signIn } from "./signin.ts";
import type { registration } from "./registry.ts";
import { modelView, type Panel } from "./settings.ts";
import { listExternalAdvisors } from "./advisor.ts";
import { provider as route, type Catalog } from "./catalog.ts";
import { inventory } from "./vault.ts";
import { canSwitch } from "./switch.ts";
import * as runtime from "@deepseek-ai/dsh-llm";
import { inspectHarness, supported } from "./harness.ts";
import { moduleVersion } from "./platform.ts";
import type { AuthorizationService } from "@deepseek-ai/dsh-authorization";
import { checkModel } from "./check.ts";
import { credentialErrorCode, terminalAuthCodes } from "./catalog-session.ts";
import { publicCode, recordDiagnostic, retrySeconds } from "./errors.ts";
import { diagnose } from "./doctor.ts";

export function panelViews(
  auth: Pick<AuthorizationService, "begin" | "cancel">,
  catalog: Catalog,
  manager: ReturnType<typeof registration>["manager"],
  registered: () => boolean,
  flow: ReturnType<typeof signIn>,
  prefs: Store,
  panel?: Panel,
) {
  async function view(
    force = false,
    signal?: AbortSignal,
    local = false,
  ): Promise<View> {
    const { pending, adding, error: lastError } = flow;
    const revision = panel ? prefs.revision(panel.id) : undefined;
    catalog.syncPreferences(revision);
    const externalPromise = panel?.llm
      ? listExternalAdvisors(panel.llm).catch((error) => {
          recordDiagnostic("advisor.external", error);
          return [];
        })
      : Promise.resolve([]);
    const base: View = {
      revision,
      checkHost: catalog.checks.store?.host,
      connected: false,
      pending,
      models: [],
      error: lastError,
      ...(adding ? { adding } : {}),
    };
    const attachExternal = async () => {
      const external = await externalPromise;
      if (external.length) base.externalAdvisors = external;
    };
    const applyAdvisor = (authScope?: string) => {
      if (!panel) return;
      const choice = prefs.advisor(panel.id);
      if (!choice) return;
      if (!choice.provider || choice.provider === route) {
        if (authScope && choice.scope === authScope) base.advisor = choice.model;
        else base.advisorReconnect = true;
      } else if (choice.scope === "host:" + choice.provider) {
        base.advisor = formatAdvisorKey(choice.model, choice.provider);
      }
    };
    const recordMeta = (meta: {
      connected: boolean;
      account?: string;
      business?: boolean;
    }) => {
      if (!panel) return;
      try {
        prefs.saveAccountMeta(panel.id, meta);
      } catch (error) {
        recordDiagnostic("panel.accountMeta", error);
      }
    };
    try {
      const result = await catalog.snapshot(force, signal, local);
      await attachExternal();
      base.checkContext = catalog.checks.context;
      if (!result.auth) {
        applyAdvisor();
        const session = await manager();
        const registered = await session.registered();
        if (registered) recordMeta({ connected: false });
        return { ...base, registered };
      }
      base.connected = true;
      base.business = result.auth.business;
      base.expires = result.auth.expires;
      base.account = result.auth.account;
      recordMeta({
        connected: true,
        account: result.auth.account,
        business: result.auth.business,
      });
      applyAdvisor(result.auth.scope);
      Object.assign(base, modelView(catalog, prefs, panel, result.models));
      base.updated = catalog.updated;
      if (catalog.stale) base.error = "STALE";
    } catch (error) {
      if (signal?.aborted) throw error;
      await attachExternal();
      applyAdvisor();
      const credCode = credentialErrorCode(error);
      if (credCode) {
        return {
          ...base,
          connected: !terminalAuthCodes.has(credCode),
          error: credCode,
          retrySeconds: retrySeconds(error),
        };
      }
      let status;
      let session;
      try {
        session = await manager();
        status = await session.status();
      } catch (statusError) {
        return {
          ...base,
          error: publicCode(statusError),
          retrySeconds: retrySeconds(statusError),
        };
      }
      if (!status.connected) {
        const registered = await session.registered();
        if (registered) recordMeta({ connected: false });
        return { ...base, registered };
      }
      base.connected = true;
      base.business = status.business;
      base.expires = status.expires;
      base.account = status.account;
      recordMeta({
        connected: true,
        account: status.account,
        business: status.business,
      });
      base.error = publicCode(error);
      base.retrySeconds = retrySeconds(error);
    }
    return base;
  }

  async function diagnostic(signal?: AbortSignal): Promise<View> {
    const info = inspectHarness(
      moduleVersion(
        import.meta.resolve("@deepseek-ai/dsh-llm"),
        "@deepseek-ai/dsh-llm",
      ),
      runtime,
    );
    const report = await diagnose(
      {
        installation: "ok",
        compatibility: supported(info) ? "ok" : "failed",
        provider: registered() ? "ok" : "failed",
      },
      manager,
      catalog,
      signal,
    );
    return {
      connected: report.checks.login === "ok",
      pending: flow.pending,
      models: [],
      report: {
        ...report,
        harness: info,
        features: {
          login:
            typeof auth?.begin === "function" &&
            typeof auth?.cancel === "function",
          images: catalog.imageInputAvailable,
          switching: canSwitch(panel?.editor, panel?.agents),
        },
      },
    };
  }
  async function probe(
    op: "test" | "test-tool",
    model: string,
    signal?: AbortSignal,
    checkContext?: string,
  ) {
    const verified = await checkModel(
      catalog,
      model,
      op === "test-tool",
      signal,
      checkContext,
    );
    const current = await view(false, signal);
    const checkedAt =
      catalog.checks.get(model)?.[op === "test-tool" ? "tool" : "text"]?.at;
    if (checkedAt === undefined) throw Error("SESSION_CHANGED");
    return { ...current, verified, checkedAt };
  }
  return { view, diagnostic, probe };
}
const accountMetaTtlMs = 5 * 60 * 1000;
export async function completeView(
  data: View,
  id: string,
  list: boolean,
  prefs: Store,
  hasEvents = false,
  refreshAccounts = false,
  listInventory = inventory,
) {
  if (!data.switched && !data.report && !data.url) {
    if (data.connected || data.advisor || data.externalAdvisors?.length)
      data.advisorReport = prefs.advisorReport(id);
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
      const now = Date.now();
      const cached = !refreshAccounts ? prefs.accountMeta() : [];
      const cacheFresh =
        cached.length > 0 &&
        cached.every((row) => now - row.updatedAt < accountMetaTtlMs) &&
        (!data.connected || cached.some((row) => row.id === id));
      let rows: {
        id: string;
        connected: boolean;
        account?: string;
        business?: boolean;
      }[];
      if (cacheFresh) {
        rows = cached.map(({ updatedAt: _updatedAt, ...row }) => row);
      } else {
        rows = await listInventory();
        try {
          prefs.replaceAccountMeta(rows, now);
        } catch (error) {
          recordDiagnostic("panel.accountMeta", error);
        }
      }
      const otherIds = rows.map((row) => row.id).filter((rowId) => rowId !== id);
      const aliases = otherIds.length ? prefs.aliases(otherIds) : new Map<string, string>();
      data.accounts = rows.map((row) => ({
        ...row,
        alias: row.id === id ? current.alias : (aliases.get(row.id) ?? ""),
      }));
    }
  }
  data.accountId = id;
  if (hasEvents) data.events = true;

  return data;
}
