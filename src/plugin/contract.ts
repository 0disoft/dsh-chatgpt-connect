import type { Preferences } from "./preferences.ts";
import type { Report } from "./doctor.ts";
export interface View {
  revision?: number;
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
    cap?: number;
    effort?: string;
  }[];
  updated?: number;
  error?: string;
  retrySeconds?: number;
  url?: string;
  verified?: boolean;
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
  configure: "model",
  favorite: "model",
  unfavorite: "model",
  recent: "model",
  usage: "period",
  "clear-usage": "period",
} as const;
export type Action = keyof typeof actions;
export type PanelAction = Exclude<Action, "usage" | "clear-usage" | "revision">;
export function requestHeaders(
  op: Action,
  account: string,
  target = "",
  label = "",
  list = false,
) {
  const model = actions[op] === "model";
  return {
    "x-chatgpt-connect": "1",
    "x-connect-action": op,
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
  const op = read("action") as Action;
  if (!Object.hasOwn(actions, op)) invalid();
  if (op !== "status" && op !== "doctor" && read("account") !== account)
    throw Error("SESSION_CHANGED");
  const model = decode(read("model")),
    target = read("target"),
    label = decode(read("label")),
    settings = read("options"),
    list = read("list");
  if (
    !["", "0", "1"].includes(list) ||
    (label && op !== "rename") ||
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
      if (!["1", "7", "30"].includes(target)) invalid();
      break;
    case "account":
      if (!/^[a-z][a-z0-9-]{0,47}$/.test(target))
        throw Error("INVALID_ACCOUNT");
      break;
  }
  return { op, model, target, label, settings, list: list === "1" };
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

type TargetAction = {
  [K in PanelAction]: (typeof actions)[K] extends "model" | "account"
    ? K
    : never;
}[PanelAction];
export type PanelArgs =
  | [op: Exclude<PanelAction, TargetAction> | "test", quiet?: boolean]
  | [
      op: Exclude<TargetAction, "configure" | "rename" | "test">,
      quiet: boolean,
      target: string,
    ]
  | [op: "configure" | "rename", quiet: boolean, target: string, value: string];
