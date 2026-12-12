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
import { admitted, type WebPeer, type Connection } from "./harness.ts";
export { admitted };
export type WebContext = {
  authorization: AuthorizationService;
  get(name: "configEditor"): Editor | undefined;
  get(name: "agents"): Agents | undefined;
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
  ctx.effect(() => {
    const unregister = ctx.webServer.register({
      path,
      kind: "exact",
      auth: "required",
      async handler(req, res, peer) {
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        const rejection = admitted(ctx.connection, req, peer);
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
