import type { View } from "./contract.ts";
import type { Store } from "./preferences.ts";
import type { signIn } from "./signin.ts";
import type { registration } from "./registry.ts";
import { modelView, type Panel } from "./settings.ts";
import { inventory } from "./vault.ts";
import { canSwitch } from "./switch.ts";
import * as runtime from "@deepseek-ai/dsh-llm";
import { inspectHarness, supported } from "./harness.ts";
import { moduleVersion } from "./platform.ts";
import type { AuthorizationService } from "@deepseek-ai/dsh-authorization";
import type { Catalog } from "./catalog.ts";
import { checkModel } from "./check.ts";
import { publicCode, retrySeconds } from "./errors.ts";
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
    const session = await manager();
    const status = await session.status();
    const base: View = {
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
      if (!result.auth) return { connected: false, pending, models: [] };
      if (panel) {
        const choice = prefs.advisor(panel.id);
        if (choice?.scope === result.auth.scope) base.advisor = choice.model;
      }
      Object.assign(base, modelView(catalog, prefs, panel, result.models));
      base.updated = catalog.updated;
      if (catalog.stale) base.error = "STALE";
    } catch (error) {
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
export async function completeView(
  data: View,
  id: string,
  list: boolean,
  prefs: Store,
) {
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
