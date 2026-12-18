import { selection, type ProfileConfig } from "./registry.ts";
import { slotId } from "./vault.ts";
import type { Catalog } from "./catalog.ts";

type Entry = { options: { id: string; name: string } };
type Config = ProfileConfig & Record<string, unknown>;
export type Editor = {
  entries(): Entry[];
  edit(entry: Entry, change: (raw: Config) => Config): Promise<void>;
};
export type Agents = {
  list(): {
    status: string;
    session?: { requestContext?(): { provider?: string } | undefined };
  }[];
};
export function assertIdle(agents?: Agents) {
  if (!agents) throw Error("SWITCH_UNAVAILABLE");
  if (
    agents.list().some((agent) => {
      if (agent.status !== "running") return false;
      const route = agent.session?.requestContext?.()?.provider;
      return (
        !route ||
        route === "chatgpt-connect" ||
        route.startsWith("chatgpt-connect:")
      );
    })
  )
    throw Error("TASK_ACTIVE");
}
function profileEntry(editor?: Editor) {
  if (typeof editor?.edit !== "function") return;
  try {
    return editor
      ?.entries()
      .find(
        (e) =>
          e.options.id === "chatgpt-connect" &&
          e.options.name === "@0disoft/dsh-chatgpt-connect",
      );
  } catch {
    return;
  }
}
export function canSwitch(editor?: Editor, agents?: Agents) {
  return typeof agents?.list === "function" && !!profileEntry(editor);
}
export async function switchProfile(
  editor: Editor | undefined,
  agents: Agents | undefined,
  catalog: Catalog,
  from: string,
  to: string,
) {
  slotId(to);
  const entry = profileEntry(editor);
  if (!editor || !entry) throw Error("SWITCH_UNAVAILABLE");
  assertIdle(agents);
  await catalog.exclusiveChange(async () => {
    await editor.edit(entry, (raw) => {
      assertIdle(agents);
      if (selection(raw) !== from) throw Error("SESSION_CHANGED");
      const next = { ...raw, mode: to === "default" ? "account" : "profile" };
      if (to === "default") delete next.accountId;
      else next.accountId = to;
      if (Array.isArray(next.extraAccounts)) {
        const remaining = next.extraAccounts.filter((id) => id !== to);
        if (remaining.length) next.extraAccounts = remaining;
        else delete next.extraAccounts;
      }
      return next;
    });
  });
}
