import type { CredentialKey } from "@deepseek-ai/dsh-credentials";
import { account } from "./account.ts";
import { keyring, slotId } from "./vault.ts";

export type ProfileConfig = {
  mode?: string;
  accountId?: string;
  extraAccounts?: string[];
};

export function extraSelections(config: ProfileConfig, primary: string) {
  if (config.extraAccounts === undefined) return [];
  if (
    !Array.isArray(config.extraAccounts) ||
    config.extraAccounts.length > 8 ||
    config.mode === "mock" ||
    config.mode === "disconnected"
  )
    throw Error("INVALID_ACCOUNT");
  const seen = new Set<string>([primary]);
  const list: string[] = [];
  for (const raw of config.extraAccounts) {
    const id = slotId(raw);
    if (seen.has(id)) throw Error("INVALID_ACCOUNT");
    seen.add(id);
    list.push(id);
  }
  return list;
}

export function accountRoute(accountId: string) {
  return "chatgpt-connect:" + slotId(accountId);
}

// A named account requires a distinct mode so older plugins disable the route
// on rollback instead of silently spending the default account's allowance.
export function selection(config: ProfileConfig) {
  const mode = config.mode === undefined ? "account" : config.mode;
  if (mode === "profile") {
    const id = slotId(config.accountId);
    if (id === "default") throw Error("INVALID_ACCOUNT");
    return id;
  }
  if (
    typeof mode !== "string" ||
    !["account", "mock", "disconnected"].includes(mode)
  )
    throw Error("INVALID_MODE");
  if (config.accountId !== undefined) throw Error("INVALID_ACCOUNT");
  return "default";
}

// Bind once per plugin activation. No mutable process-wide current account.
export function registration(id: string, dir?: string) {
  const accountId = slotId(id);
  let active: Promise<ReturnType<typeof account>> | undefined;
  const manager = () => {
    if (!active) {
      const pending = keyring(dir, accountId).then(
        (store) => account(store),
        (error) => {
          if (active === pending) active = undefined;
          throw error;
        },
      );
      active = pending;
    }
    return active;
  };
  return Object.freeze({
    accountId,
    credential: ("dsh-chatgpt-connect/" + accountId) as CredentialKey,
    manager,
    session: async (rejected?: { scope: string; access: string }) =>
      (await manager()).session(rejected),
  });
}
export type Binding = ReturnType<typeof registration>;
