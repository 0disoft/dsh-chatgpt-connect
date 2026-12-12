import type { IncomingMessage, ServerResponse } from "node:http";
import type { AuthorizationService } from "@deepseek-ai/dsh-authorization";
import { registration, type Binding } from "./registry.ts";
import { LlmError } from "@deepseek-ai/dsh-llm";

import type { Catalog } from "./catalog.ts";
import { checkModel } from "./check.ts";
import { publicCode } from "./errors.ts";
import { diagnose, type Report } from "./doctor.ts";

const defaultBinding = registration("default");
export const credential = defaultBinding.credential;
export const path = "/chatgpt-connect/settings";
export interface View {
  accountId?: string;
  connected: boolean;
  registered?: boolean;
  pending: boolean;
  expires?: number;
  business?: boolean;
  account?: string;
  models: { id: string; name: string; efforts: string[]; context?: number }[];
  updated?: number;
  error?: string;
  url?: string;
  verified?: boolean;
  report?: Report;
  revoked?: boolean | null;
}
type WebPeer = { principal?: { kind: string }; signal?: AbortSignal };
type Connection = {
  browserPeer: object;
  admit(req: IncomingMessage): { peer: object } | { rejection: number };
};
export type WebContext = {
  authorization: AuthorizationService;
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
export function admitted(
  connection: Connection,
  req: IncomingMessage,
  peer?: WebPeer,
) {
  // 0.3 provides a distinct authenticated browser peer to the route itself.
  // 0.2 requires explicit admission against the singleton browser peer.
  if (req.headers.authorization) return 403;
  if (peer !== undefined) {
    if (
      peer?.principal?.kind !== "owner" ||
      peer.signal?.aborted ||
      !req.headers.cookie
    )
      return 403;
  } else {
    const check = connection.admit(req);
    if ("rejection" in check) return check.rejection;
    if (!check.peer || check.peer !== connection.browserPeer) return 403;
  }
  if (
    !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
      req.socket.remoteAddress ?? "",
    )
  )
    return 403;
  if (req.method !== "POST") return 405;
  const scheme =
    "encrypted" in req.socket && req.socket.encrypted ? "https" : "http";
  if (
    !req.headers.host ||
    !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/i.test(
      req.headers.host,
    ) ||
    (req.headers["sec-fetch-site"] !== undefined &&
      req.headers["sec-fetch-site"] !== "same-origin") ||
    req.headers.origin !== scheme + "://" + req.headers.host ||
    req.headers["x-chatgpt-connect"] !== "1"
  )
    return 403;
  return 200;
}
export function controls(
  auth: Pick<AuthorizationService, "begin" | "cancel">,
  catalog: Catalog,
  manager = defaultBinding.manager,
  registered = () => true,
  key = credential,
) {
  let pending = false,
    busy = false,
    lastError: string | undefined;
  function login() {
    if (pending) throw new LlmError("Already signing in", "AUTH");
    pending = true;
    lastError = undefined;
    return new Promise<string | undefined>((resolve) => {
      const run = async () =>
        auth.begin({
          key,
          interaction: {
            notify(notice) {
              if (
                notice.url &&
                new URL(notice.url).origin === "https://auth.openai.com"
              )
                resolve(notice.url);
            },
            async prompt() {
              throw Error("Unexpected login prompt");
            },
          },
        });
      void run()
        .then(
          (outcome) => {
            if (outcome.status === "cancelled") lastError = "LOGIN_CANCELLED";
          },
          (e) => {
            lastError = publicCode(e, "SIGN_IN");
          },
        )
        .finally(() => {
          pending = false;
          resolve(undefined);
        });
    });
  }
  async function view(force = false, signal?: AbortSignal): Promise<View> {
    const session = await manager();
    const status = await session.status();
    const base: View = {
      connected: status.connected,
      pending,
      models: [],
      error: status.connected ? undefined : lastError,
    };
    if (!status.connected)
      return { ...base, registered: await session.registered() };
    base.business = status.business;
    base.expires = status.expires;
    base.account = status.account;
    try {
      const result = await catalog.snapshot(force, signal);
      if (!result.auth) return { connected: false, pending, models: [] };
      base.models = result.models.map((m) => ({
        id: m.id,
        name: m.name,
        efforts: m.reasoning?.efforts.map((e) => e.name) ?? [],
        context: m.context?.contextWindow,
      }));
      base.updated = catalog.updated;
      if (catalog.stale) base.error = "STALE";
    } catch (error) {
      base.error = publicCode(error);
    }
    return base;
  }
  async function action(
    op: string,
    model?: string,
    signal?: AbortSignal,
  ): Promise<View> {
    if (op === "status") return view(false, signal);
    if (op === "cancel") {
      if (pending) auth.cancel(key);
      return view();
    }
    if (busy || pending) throw new LlmError("Busy", "INVALID_REQUEST");
    busy = true;
    try {
      lastError = undefined;
      if (op === "login") {
        const url = await login();
        return { connected: false, pending, models: [], url, error: lastError };
      }
      if (op === "logout" || op === "forget") {
        const result = await (await manager()).logout(op === "forget");
        catalog.clear();
        return {
          connected: false,
          pending,
          models: [],
          registered: op === "logout",
          revoked: result.revoked,
        };
      }
      if (op === "sync") return await view(true, signal);
      if (op === "doctor") {
        const report = await diagnose(
          {
            installation: "ok",
            compatibility: "ok",
            provider: registered() ? "ok" : "failed",
          },
          manager,
          catalog,
          signal,
        );
        return {
          connected: report.checks.login === "ok",
          pending,
          models: [],
          report,
        };
      }
      if (op === "test" && model) {
        const verified = await checkModel(catalog, model, false, signal);
        return { ...(await view(false, signal)), verified };
      }
      throw new LlmError("Unexpected action", "INVALID_REQUEST");
    } finally {
      busy = false;
    }
  }
  return {
    action,
    dispose: () => {
      if (pending) auth.cancel(key);
    },
  };
}
export function mount(
  ctx: WebContext,
  catalog: Catalog,
  binding: Binding,
  registered: () => boolean,
) {
  const ui = controls(
    ctx.authorization,
    catalog,
    binding.manager,
    registered,
    binding.credential,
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
          const op = String(req.headers["x-connect-action"] ?? "");
          const model = decodeURIComponent(
            String(req.headers["x-connect-model"] ?? ""),
          );
          // A tab opened before profile reload must not act on its replacement.
          if (
            op !== "status" &&
            op !== "doctor" &&
            req.headers["x-connect-account"] !== binding.accountId
          )
            throw Error("SESSION_CHANGED");
          const data = await ui.action(op, model, signal);
          data.accountId = binding.accountId;
          if (!res.destroyed) res.end(JSON.stringify(data));
        } catch (e) {
          if (!res.destroyed)
            res.writeHead(400).end(JSON.stringify({ error: publicCode(e) }));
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
