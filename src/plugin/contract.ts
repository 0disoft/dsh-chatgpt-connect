export const backupLimit = 8 * 1024 * 1024;
import { usagePeriodLabels } from "./usage-period.ts";
import type { Preferences } from "./preferences.ts";
import type { Report } from "./doctor.ts";
export const restoreSettings = [
  "alias",
  "favorites",
  "models",
  "presets",
  "budget",
  "advisor",
] as const;
export const restoreSections = [...restoreSettings, "usage"] as const;
export type RestoreSection = (typeof restoreSections)[number];

export function accountBoundSection(name: string) {
  return name === "alias" || name === "usage";
}

export function advisorMainProvider(provider: string, allowAll = false) {
  return allowAll
    ? Boolean(provider)
    : provider === "deepseek-account" || provider === "deepseek-official";
}

export function formatAdvisorKey(model: string, provider?: string) {
  return !provider || provider === "chatgpt-connect"
    ? model
    : `${provider}::${model}`;
}

export function parseAdvisorKey(ref: string) {
  const idx = ref.indexOf("::");
  if (idx > 0 && idx + 2 < ref.length)
    return { provider: ref.slice(0, idx), model: ref.slice(idx + 2) };
  return { provider: "chatgpt-connect", model: ref };
}

export function advisorRoute(
  main: { provider?: string; model?: string },
  delegated: boolean,
  allowAll: boolean,
  advisorKey?: string,
) {
  if (delegated) return "child";
  if (!main.provider) return "unknown";
  if (!advisorMainProvider(main.provider, allowAll)) return "restricted";
  if (!main.model) return "unknown";
  if (advisorKey) {
    const advisor = parseAdvisorKey(advisorKey);
    if (advisor.provider === main.provider && advisor.model === main.model)
      return "same";
  }
  return "eligible";
}

export const advisorLimits = {
  maxPerTurn: 3,
  planLength: 8000,
  calls: { min: 0, max: 10_000 },
  tokens: { min: 0, max: 1_000_000_000 },
  words: { min: 100, max: 1200, default: 400 },
} as const;

export function minimumReviews(postReview = false, onRepeat = false) {
  return 1 + Number(postReview) + Number(onRepeat);
}

export const presetLimits = {
  nameLength: 48,
  descriptionLength: 160,
  count: 32,
} as const;
export type ProbeResults = Partial<
  Record<"text" | "tool", { passed: boolean; at: number }>
>;
export type ExternalAdvisor = {
  key: string;
  provider: string;
  providerName: string;
  id: string;
  name: string;
  efforts: string[];
};
export type AdvisorReport = ReturnType<import("./preferences.ts").Store["advisorReport"]>;
export interface View {
  incompatible?: { model: string; context?: number; effort?: string }[];
  revision?: number;
  events?: boolean;
  checkHost?: string;
  checkContext?: string;
  presets?: import("./operations.ts").Preset[];
  changes?: import("./operations.ts").Changes;
  accountId?: string;
  advisor?: string;
  advisorReconnect?: boolean;
  externalAdvisors?: ExternalAdvisor[];
  advisorReport?: AdvisorReport;
  prefs?: Preferences;
  accounts?: {
    id: string;
    alias: string;
    connected: boolean;
    account?: string;
    business?: boolean;
  }[];
  switched?: string;
  adding?: string;
  connected: boolean;
  registered?: boolean;
  pending: boolean;
  expires?: number;
  business?: boolean;
  account?: string;
  models: {
    id: string;
    name: string;
    efforts: string[];
    context?: number;
    limit?: number;
    image: boolean;
    declaredImage?: boolean;
    observed?: { at: number; outcome: import("./meter.ts").Attempt["outcome"] };
    defaultEffort?: string;
    checks?: ProbeResults;
    cap?: number;
    effort?: string;
  }[];
  updated?: number;
  error?: string;
  retrySeconds?: number;
  url?: string;
  verified?: boolean;
  checkedAt?: number;
  report?: Report;
  revoked?: boolean | null;
}
// Browser-safe wire contract. The server still verifies peer ownership before parsing.
type ActionSpec = {
  target: "none" | "account" | "model" | "period";
  value?: "label" | "options";
  selected?: true;
};
const actions = {
  status: { target: "none" },
  doctor: { target: "none" },
  accounts: { target: "none" },
  login: { target: "none" },
  cancel: { target: "none" },
  logout: { target: "none" },
  forget: { target: "none" },
  sync: { target: "none" },
  local: { target: "none" },
  revision: { target: "none" },
  add: { target: "account" },
  reconnect: { target: "account" },
  remove: { target: "account" },
  switch: { target: "account" },
  rename: { target: "account", value: "label" },
  test: { target: "model", selected: true },
  "test-tool": { target: "model", selected: true },
  "edit-preset": { target: "model", value: "label" },
  configure: { target: "model", value: "options" },
  repair: { target: "model" },
  preset: { target: "model", value: "label" },
  "delete-preset": { target: "model", value: "label" },
  budget: { target: "period", value: "label" },
  "advisor-decision": { target: "model", value: "options" },
  "advisor-policy": { target: "model", value: "options" },
  advise: { target: "model" },
  "advisor-off": { target: "model" },
  favorite: { target: "model" },
  unfavorite: { target: "model" },
  recent: { target: "model" },
  usage: { target: "period" },
  "usage-summary": { target: "period" },
  "clear-usage": { target: "period" },
} as const satisfies Record<string, ActionSpec>;
export type Action = keyof typeof actions;
type ActionsFor<Spec extends Partial<ActionSpec>> = {
  [K in Action]: (typeof actions)[K] extends Spec ? K : never;
}[Action];
export type UsageAction = ActionsFor<{ target: "period" }>;
export type PanelAction = Exclude<Action, UsageAction | "revision">;
type Replies = {
  account: View;
  catalog: View;
  modelSettings: View;
  presets: View;
  diagnostics: View;
  usage: import("./meter.ts").UsageReport;
};
type DomainFor<A extends Action> = (DomainCommand & { op: A })["domain"];
export type Reply<A extends Action> = A extends "revision"
  ? number
  : Replies[DomainFor<A>];
export type Command = ReturnType<typeof parseRequest>;
export function isAction(value: string): value is Action {
  return Object.hasOwn(actions, value);
}
export function isUsageAction(op: Action): op is UsageAction {
  return actions[op].target === "period";
}
export function valueChannel(op: Action) {
  const spec = actions[op];
  return "value" in spec ? spec.value : undefined;
}
export function usesSelectedModel(op: Action) {
  return "selected" in actions[op];
}
export const rpcVersion = 1;
export const rpcBodyLimit = 64 * 1024;
export function errorStatus(code: string) {
  switch (code) {
    case "LOGIN_REQUIRED":
    case "AUTH":
    case "EXCHANGE_FAILED":
    case "REFRESH_FAILED":
    case "TOKEN_INVALID":
    case "IDENTITY":
      return 401;
    case "PLAN_NOT_GRANTED":
    case "PLAN_RESIDENCY_RESTRICTED":
    case "ACCOUNT_MISMATCH":
    case "INVALID_CLIENT":
      return 403;
    case "SESSION_CHANGED":
    case "SESSION_BUSY":
    case "TASK_ACTIVE":
    case "ALREADY_CONNECTED":
    case "PRESET_EXISTS":
    case "ACCOUNT_EXISTS":
    case "RESTORE_CHANGED":
      return 409;
    case "RATE_LIMIT":
      return 429;
    case "UNAVAILABLE":
    case "SERVER":
    case "KEYRING":
    case "STALE":
      return 503;
    case "TIMEOUT":
    case "LOGIN_TIMEOUT":
      return 504;
    default:
      return 400;
  }
}
export function requestPayload(
  op: Action,
  account: string,
  target = "",
  label = "",
  list = false,
  since?: number,
  checkContext?: string,
) {
  const model = actions[op].target === "model";
  const channel = valueChannel(op);
  return {
    v: rpcVersion,
    action: op,
    accountId: account,
    ...(model && target ? { model: target } : {}),
    ...(!model && target ? { target } : {}),
    ...(label && channel === "options" ? { options: label } : {}),
    ...(label && channel !== "options" ? { label } : {}),
    ...(list ? { list: true } : {}),
    ...(since !== undefined ? { since } : {}),
    ...(checkContext ? { checkContext } : {}),
  };
}
export type PanelView = "full" | "summary" | "advisors";
export function rpcHeaders(
  op: Action,
  list = false,
  since?: number,
  view: PanelView = "full",
): Record<string, string> {
  return {
    ...(view === "full" ? {} : { "x-connect-view": view }),
    "content-type": "application/json; charset=utf-8",
    "x-chatgpt-connect": "1",
    "x-connect-action": op,
    ...(list ? { "x-connect-list": "1" } : {}),
    ...(since !== undefined ? { "x-connect-since": String(since) } : {}),
  };
}
export function requestHeaders(
  op: Action,
  account: string,
  target = "",
  label = "",
  list = false,
  since?: number,
  checkContext?: string,
) {
  const model = actions[op].target === "model";
  return {
    "x-chatgpt-connect": "1",
    "x-connect-action": op,
    ...(checkContext ? { "x-connect-check-context": checkContext } : {}),
    ...(since === undefined ? {} : { "x-connect-since": String(since) }),
    "x-connect-account": account,
    "x-connect-model": model ? encodeURIComponent(target) : "",
    "x-connect-target": model ? "" : target,
    ...(valueChannel(op) === "options"
      ? { "x-connect-options": label }
      : { "x-connect-label": encodeURIComponent(label) }),
    "x-connect-list": list ? "1" : "0",
  };
}
function invalid(): never {
  throw Error("INVALID_REQUEST");
}
function decode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return invalid();
  }
}
function validateCommand(
  op: string,
  requestAccount: string,
  account: string,
  model: string,
  target: string,
  label: string,
  settings: string,
  list: boolean,
  checkContext: string,
  since: number | undefined,
) {
  if (!isAction(op)) invalid();
  if (op !== "status" && op !== "doctor" && requestAccount !== account)
    throw Error("SESSION_CHANGED");
  if (
    checkContext &&
    (!usesSelectedModel(op) ||
      !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(checkContext))
  )
    invalid();
  if (
    since !== undefined &&
    (op !== "revision" || !Number.isSafeInteger(since) || since < 0)
  )
    invalid();
  if (
    (label && valueChannel(op) !== "label") ||
    (settings && valueChannel(op) !== "options")
  )
    invalid();
  if (actions[op].target === "model") {
    if (!model.trim() || target || /[\p{Cc}]/u.test(model)) invalid();
  } else if (model) invalid();
  switch (actions[op].target) {
    case "none":
      if (target) invalid();
      break;
    case "period":
      if (!usagePeriodLabels.includes(target)) invalid();
      break;
    case "account":
      if (!/^[a-z][a-z0-9-]{0,47}$/.test(target))
        throw Error("INVALID_ACCOUNT");
      break;
  }
  return {
    op,
    model,
    target,
    label,
    settings,
    list,
    ...(checkContext ? { checkContext } : {}),
    ...(since !== undefined ? { since } : {}),
  };
}
const jsonFields = new Set([
  "v",
  "action",
  "accountId",
  "model",
  "target",
  "label",
  "options",
  "list",
  "since",
  "checkContext",
]);
export function parseJsonRequest(
  raw: unknown,
  account: string,
  headerAction?: string,
) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) invalid();
  const body = raw as Record<string, unknown>;
  if (
    body.v !== rpcVersion ||
    Object.keys(body).some((k) => !jsonFields.has(k))
  )
    invalid();
  const readStr = (k: string) => {
    const v = body[k];
    if (v === undefined) return "";
    if (typeof v !== "string") invalid();
    return v;
  };
  const op = readStr("action");
  if (headerAction && headerAction !== op) invalid();
  const requestAccount = readStr("accountId");
  const model = readStr("model");
  const target = readStr("target");
  const label = readStr("label");
  const settings = readStr("options");
  const checkContext = readStr("checkContext");
  const list = body.list === undefined ? false : body.list;
  if (typeof list !== "boolean") invalid();
  const since = body.since === undefined ? undefined : body.since;
  if (since !== undefined && typeof since !== "number") invalid();
  return validateCommand(
    op,
    requestAccount,
    account,
    model,
    target,
    label,
    settings,
    list,
    checkContext,
    since,
  );
}
export function parseRequest(
  headers: Record<string, string | string[] | undefined>,
  account: string,
) {
  function read(key: string) {
    const value = headers["x-connect-" + key] ?? "";
    if (typeof value !== "string") invalid();
    return value;
  }
  const op = read("action");
  const rawSince = read("since");
  if (
    rawSince &&
    (!/^(0|[1-9][0-9]{0,15})$/.test(rawSince) ||
      !Number.isSafeInteger(Number(rawSince)))
  )
    invalid();
  const list = read("list");
  if (!["", "0", "1"].includes(list)) invalid();
  return validateCommand(
    op,
    read("account"),
    account,
    decode(read("model")),
    read("target"),
    decode(read("label")),
    read("options"),
    list === "1",
    read("check-context"),
    rawSince ? Number(rawSince) : undefined,
  );
}

export function rankModels<T extends { id: string }>(
  models: T[],
  order: string[],
) {
  const ranks = new Map([...new Set(order)].map((id, index) => [id, index]));
  return models.sort(
    (a, b) => (ranks.get(a.id) ?? Infinity) - (ranks.get(b.id) ?? Infinity),
  );
}

type TargetAction = Exclude<
  ActionsFor<{ target: "model" | "account" }>,
  ActionsFor<{ selected: true }>
>;
type ValueAction = Extract<
  TargetAction,
  ActionsFor<{ value: "label" | "options" }>
>;
export type PanelArgs =
  | [op: Exclude<PanelAction, TargetAction>, quiet?: boolean]
  | [op: Exclude<TargetAction, ValueAction>, quiet: boolean, target: string]
  | [op: ValueAction, quiet: boolean, target: string, value: string];

export function filterModels(
  list: View["models"],
  stats: import("./meter.ts").UsageReport | undefined,
  image: boolean,
  min: number,
  mode: string,
  samples = new Map(stats?.models.map((m) => [m.model, m])),
) {
  const visible = list.filter((m) => {
    if ((image && !m.image) || (min > 0 && (m.context ?? 0) < min))
      return false;
    const s = samples.get(m.id);
    if (mode === "errors") return s && s.failed + s.limited > 0;
    if (mode === "clean")
      return s && s.requests > s.cancelled && !s.failed && !s.limited;
    if (mode === "fast") return s && s.textSamples >= 3;
    if (mode === "speed") return s && s.speedSamples >= 3;
    return true;
  });
  if (mode === "fast")
    visible.sort(
      (a, b) => samples.get(a.id)!.textMs! - samples.get(b.id)!.textMs!,
    );
  if (mode === "speed")
    visible.sort((a, b) => samples.get(b.id)!.tps! - samples.get(a.id)!.tps!);
  return visible;
}

export function compatibleOptions(
  model: View["models"][number] | undefined,
  saved: { context?: number; effort?: string },
) {
  const missing = !model;
  const contextConflict =
    saved.context !== undefined &&
    (!model?.limit || saved.context > model.limit);
  const effortConflict =
    saved.effort !== undefined && !model?.efforts.includes(saved.effort);
  return {
    missing,
    contextConflict,
    effortConflict,
    valid: !missing && !contextConflict && !effortConflict,
    options: {
      context: contextConflict ? undefined : saved.context,
      effort: effortConflict ? undefined : saved.effort,
    },
  };
}

// The wire fields are kept at this boundary for older Harness panels.
export function domainCommand({
  op,
  model,
  target,
  label,
  settings,
  since,
  checkContext,
}: Pick<
  Command,
  "checkContext" | "op" | "model" | "target" | "label" | "settings" | "since"
>) {
  switch (op) {
    case "revision":
      return { domain: "catalog", op, since } as const;
    case "local":
    case "sync":
      return { domain: "catalog", op } as const;
    case "usage":
    case "usage-summary":
    case "clear-usage":
      return { domain: "usage", op, days: Number(target) } as const;
    case "budget":
      return {
        domain: "usage",
        op,
        days: Number(target),
        budget: label,
      } as const;
    case "rename":
      return {
        domain: "account",
        op,
        accountId: target,
        alias: label,
      } as const;
    case "add":
    case "reconnect":
    case "switch":
    case "remove":
      return { domain: "account", op, accountId: target } as const;
    case "status":
    case "accounts":
    case "login":
    case "cancel":
    case "logout":
    case "forget":
      return { domain: "account", op } as const;
    case "advisor-decision":
    case "advisor-policy":
      return {
        domain: "modelSettings",
        op,
        modelId: model,
        options: settings,
      } as const;
    case "configure":
      return {
        domain: "modelSettings",
        op,
        modelId: model,
        options: settings,
      } as const;
    case "advise":
    case "advisor-off":
    case "favorite":
    case "unfavorite":
    case "recent":
    case "repair":
      return { domain: "modelSettings", op, modelId: model } as const;
    case "delete-preset":
      return { domain: "presets", op, modelId: model, name: label } as const;
    case "preset":
    case "edit-preset":
      return { domain: "presets", op, modelId: model, preset: label } as const;
    case "test":
    case "test-tool":
      return {
        domain: "diagnostics",
        op,
        modelId: model,
        checkContext,
      } as const;
    case "doctor":
      return { domain: "diagnostics", op } as const;
    default:
      op satisfies never;
      return invalid();
  }
}
export type DomainCommand = ReturnType<typeof domainCommand>;
export type PanelCommand = Exclude<
  DomainCommand,
  { domain: "usage" } | { op: "revision" }
>;

export function fits(
  m: View["models"][number],
  p: import("./operations.ts").Preset,
) {
  const r = p.requirements;
  return (
    compatibleOptions(m, p).valid &&
    (!r?.image || m.image) &&
    (!r?.verifiedTool || !!m.checks?.tool?.passed) &&
    (!r?.minContext || (p.context ?? m.limit ?? 0) >= r.minContext)
  );
}
