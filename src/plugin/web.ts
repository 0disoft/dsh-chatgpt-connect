import { registeredIds } from "./vault.ts";
import { readTransfer } from "./transfer.ts";
import { backupLimit } from "./backup-format.ts";
import type { RevisionFeed } from "./refresh.ts";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { AuthorizationService } from "@deepseek-ai/dsh-authorization";
import type { Editor, Agents } from "./switch.ts";
import type { Binding } from "./registry.ts";
import type { Catalog } from "./catalog.ts";
import { preferences } from "./preferences.ts";
import { publicCode, retrySeconds } from "./errors.ts";
import { parseRequest } from "./contract.ts";
import { controls, dispatch } from "./panel.ts";
export { controls, credential } from "./panel.ts";
export const path = "/chatgpt-connect/settings";
export type { View } from "./contract.ts";
import { admitted, authenticatedDesktop, type WebPeer, type Connection } from "./harness.ts";
export { admitted };
export type WebContext = {
  authorization: AuthorizationService;
  get(name: "configEditor"): Editor | undefined;
  get(name: "agents"): Agents | undefined;
  get(name: "deviceHub"):
    | {
        lookup(peer: WebPeer): { kind: string } | undefined;
      }
    | undefined;
  connection: Connection;
  webServer: {
    register(route: {
      path: string;
      kind: "exact";
      auth: "required";
      handler: (
        req: IncomingMessage,
        res: ServerResponse,
        peer?: WebPeer,
      ) => Promise<void>;
    }): () => void;
  };
  effect(fn: () => () => void): unknown;
};
export function mount(
  ctx: WebContext,
  catalog: Catalog,
  binding: Binding,
  registered: () => boolean,
  prefs = preferences(),
  revisions?: RevisionFeed,
) {
  const ui = controls(
    ctx.authorization,
    catalog,
    binding.manager,
    registered,
    binding.credential,
    {
      id: binding.accountId,
      editor: ctx.get("configEditor"),
      agents: ctx.get("agents"),
    },
    prefs,
  );
  async function handleTransfer(req: IncomingMessage, signal: AbortSignal) {
    const id = binding.accountId;
    const request = await readTransfer(req, id);
    const view = await ui.action("local", undefined, signal);
    if (!view.connected || view.pending) throw Error("SESSION_CHANGED");
    const sources =
      request.op === "copy" || request.op === "list"
        ? (await registeredIds()).filter((k) => k !== id)
        : [];
    signal.throwIfAborted();
    switch (request.op) {
      case "list":
        return { sources, history: prefs.history(id) };
      case "export": {
        const file = prefs.backup(id, request.usage);
        if (Buffer.byteLength(JSON.stringify(file)) > backupLimit)
          throw Error("INVALID_BACKUP");
        return file;
      }
      case "copy":
        if (!sources.includes(request.source)) throw Error("INVALID_ACCOUNT");
        if (view.error || !view.models.length)
          throw Error(view.error ?? "STALE");
    }
    const result = prefs.transfer(id, request, view.models);
    if (result.applied) revisions?.changed();
    return result;
  }
  ctx.effect(() => {
    const unregister = ctx.webServer.register({
      path,
      kind: "exact",
      auth: "required",
      async handler(req, res, peer) {
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        const rejection = admitted(ctx.connection, req, peer, (owner) => {
          // Desktop transport can omit Origin. Check the host-bound device,
          // never a user agent or client header alone.
          try {
            return authenticatedDesktop(ctx.connection, req, owner) ||
              ctx.get("deviceHub")?.lookup(owner)?.kind === "desktop";
          } catch {
            return false;
          }
        });
        if (rejection !== 200) {
          res.writeHead(rejection).end("{}");
          return;
        }
        const client = new AbortController();
        const close = () => client.abort();
        res.once("close", close);
        const signal = peer?.signal
          ? AbortSignal.any([client.signal, peer.signal])
          : client.signal;
        try {
          if (req.headers["x-connect-action"] === "transfer") {
            const result = await handleTransfer(req, signal);
            if (!res.destroyed) res.end(JSON.stringify(result));
            return;
          }
          const command = parseRequest(req.headers, binding.accountId);
          const data = await dispatch(
            command,
            signal,
            ui,
            binding.accountId,
            prefs,
            revisions,
          );
          if (!res.destroyed) res.end(JSON.stringify(data));
        } catch (e) {
          if (!res.destroyed)
            res.writeHead(400).end(
              JSON.stringify({
                error: publicCode(e),
                retrySeconds: retrySeconds(e),
              }),
            );
        } finally {
          res.off("close", close);
        }
      },
    });
    return () => {
      ui.dispose();
      unregister();
    };
  });
}
