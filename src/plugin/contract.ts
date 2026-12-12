import { usagePeriodLabels } from "./usage-period.ts";
import type { Preferences } from "./preferences.ts";
import type { Report } from "./doctor.ts";
export const presetLimits = {
  nameLength: 48,
  descriptionLength: 160,
  count: 32,
} as const;
export type ProbeResults = Partial<
  Record<"text" | "tool", { passed: boolean; at: number }>
>;
export interface View {
  incompatible?: { model: string; context?: number; effort?: string }[];
  revision?: number;
  presets?: import("./operations.ts").Preset[];
  changes?: import("./operations.ts").Changes;
  accountId?: string;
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
const actions = {
  status: "none",
  doctor: "none",
  accounts: "none",
  login: "none",
  cancel: "none",
  logout: "none",
  forget: "none",
  sync: "none",
  local: "none",
  revision: "none",
  add: "account",
  reconnect: "account",
  remove: "account",
  switch: "account",
  rename: "account",
  test: "model",
  "test-tool": "model",
  "edit-preset": "model",
  configure: "model",
  repair: "model",
  preset: "model",
  "delete-preset": "model",
  budget: "period",
  favorite: "model",
  unfavorite: "model",
  recent: "model",
  usage: "period",
  "usage-summary": "period",
  "clear-usage": "period",
} as const;
export type Action = keyof typeof actions;
type ActionsFor<T extends (typeof actions)[Action]> = {
  [K in Action]: (typeof actions)[K] extends T ? K : never;
}[Action];
export type UsageAction = ActionsFor<"period">;
export type PanelAction = Exclude<Action, UsageAction | "revision">;
export type Reply<A extends Action> = A extends "revision"
  ? number
  : A extends UsageAction
    ? import("./meter.ts").UsageReport
    : View;
export type Command = ReturnType<typeof parseRequest>;
export function isAction(value: string): value is Action {
  return Object.hasOwn(actions, value);
}
export function isUsageAction(op: Action): op is UsageAction {
  return actions[op] === "period";
}
export function requestHeaders(
  op: Action,
  account: string,
  target = "",
  label = "",
  list = false,
  since?: number,
) {
  const model = actions[op] === "model";
  return {
    "x-chatgpt-connect": "1",
    "x-connect-action": op,
    ...(since === undefined ? {} : { "x-connect-since": String(since) }),
    "x-connect-account": account,
    "x-connect-model": model ? encodeURIComponent(target) : "",
    "x-connect-target": model ? "" : target,
    ...(op === "configure"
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
  if (!isAction(op)) invalid();
  if (op !== "status" && op !== "doctor" && read("account") !== account)
    throw Error("SESSION_CHANGED");
  const rawSince = read("since");
  if (
    rawSince &&
    (op !== "revision" ||
      !/^(0|[1-9][0-9]{0,15})$/.test(rawSince) ||
      !Number.isSafeInteger(Number(rawSince)))
  )
    invalid();
  const model = decode(read("model")),
    target = read("target"),
    label = decode(read("label")),
    settings = read("options"),
    list = read("list");
  if (
    !["", "0", "1"].includes(list) ||
    (label &&
      !["rename", "preset", "edit-preset", "delete-preset", "budget"].includes(
        op,
      )) ||
    (settings && op !== "configure")
  )
    invalid();
  if (actions[op] === "model") {
    if (!model.trim() || target || /[\p{Cc}]/u.test(model)) invalid();
  } else if (model) invalid();
  switch (actions[op]) {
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
    list: list === "1",
    ...(rawSince ? { since: Number(rawSince) } : {}),
  };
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

type TargetAction = ActionsFor<"model" | "account">;
export type PanelArgs =
  | [
      op: Exclude<PanelAction, TargetAction> | "test" | "test-tool",
      quiet?: boolean,
    ]
  | [
      op: Exclude<
        TargetAction,
        | "configure"
        | "preset"
        | "edit-preset"
        | "delete-preset"
        | "rename"
        | "test"
        | "test-tool"
      >,
      quiet: boolean,
      target: string,
    ]
  | [
      op: "configure" | "preset" | "edit-preset" | "delete-preset" | "rename",
      quiet: boolean,
      target: string,
      value: string,
    ];

export function filterModels(
  list: View["models"],
  stats: import("./meter.ts").UsageReport | undefined,
  image: boolean,
  min: number,
  mode: string,
) {
  const samples = new Map(stats?.models.map((m) => [m.model, m]));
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
