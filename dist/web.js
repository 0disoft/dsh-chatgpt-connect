import { LlmError } from "@deepseek-ai/dsh-llm";
import { account } from "./account.js";
import { keyring } from "./vault.js";
import { provider } from "./catalog.js";
import { generate } from "./responses.js";
export const credential = "dsh-chatgpt-connect/default";
export const path = "/chatgpt-connect/settings";
function safeError(error) {
    if (error instanceof LlmError)
        return error.code;
    return "KEYRING";
}
export function admitted(connection, req, peer) {
    // 0.3 provides a distinct authenticated browser peer to the route itself.
    // 0.2 requires explicit admission against the singleton browser peer.
    if (req.headers.authorization)
        return 403;
    if (peer !== undefined) {
        if (peer?.principal?.kind !== "owner" ||
            peer.signal?.aborted ||
            !req.headers.cookie)
            return 403;
    }
    else {
        const check = connection.admit(req);
        if ("rejection" in check)
            return check.rejection;
        if (!check.peer || check.peer !== connection.browserPeer)
            return 403;
    }
    if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress ?? ""))
        return 403;
    if (req.method !== "POST")
        return 405;
    const scheme = "encrypted" in req.socket && req.socket.encrypted ? "https" : "http";
    if (!req.headers.host ||
        !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/i.test(req.headers.host) ||
        (req.headers["sec-fetch-site"] !== undefined &&
            req.headers["sec-fetch-site"] !== "same-origin") ||
        req.headers.origin !== scheme + "://" + req.headers.host ||
        req.headers["x-chatgpt-connect"] !== "1")
        return 403;
    return 200;
}
export function controls(auth, catalog, manager = async () => account(await keyring())) {
    let pending = false, busy = false, lastError;
    function login() {
        if (pending)
            throw new LlmError("Already signing in", "AUTH");
        pending = true;
        lastError = undefined;
        return new Promise((resolve) => {
            const run = async () => auth.begin({
                key: credential,
                interaction: {
                    notify(notice) {
                        if (notice.url &&
                            new URL(notice.url).origin === "https://auth.openai.com")
                            resolve(notice.url);
                    },
                    async prompt() {
                        throw Error("Unexpected login prompt");
                    },
                },
            });
            void run()
                .then(() => { }, () => {
                lastError = "SIGN_IN";
            })
                .finally(() => {
                pending = false;
                resolve(undefined);
            });
        });
    }
    async function view(force = false) {
        const session = await manager();
        const status = await session.status();
        const base = {
            connected: status.connected,
            pending,
            models: [],
            error: lastError,
        };
        if (!status.connected)
            return { ...base, registered: await session.registered() };
        base.business = status.business;
        base.expires = status.expires;
        base.account = status.account;
        try {
            const result = await catalog.snapshot(force);
            if (!result.auth)
                return { connected: false, pending, models: [] };
            base.models = result.models.map((m) => ({
                id: m.id,
                name: m.name,
                efforts: m.reasoning?.efforts.map((e) => e.name) ?? [],
                context: m.context?.contextWindow,
            }));
            base.updated = catalog.updated;
            if (catalog.stale)
                base.error = "STALE";
        }
        catch (error) {
            base.error = safeError(error);
        }
        return base;
    }
    async function action(op, model) {
        if (op === "status")
            return view();
        if (op === "cancel") {
            if (pending)
                auth.cancel(credential);
            return view();
        }
        if (busy || pending)
            throw new LlmError("Busy", "INVALID_REQUEST");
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
            if (op === "sync")
                return await view(true);
            if (op === "test" && model) {
                const marker = "OK-" + crypto.randomUUID().slice(0, 8);
                let answer = "", ok = false;
                for await (const c of generate(catalog, {
                    provider,
                    model,
                    signal: AbortSignal.timeout(60000),
                    messages: [
                        {
                            role: "user",
                            content: [{ type: "text", text: "Reply only with " + marker }],
                        },
                    ],
                })) {
                    if (c.type === "text-delta")
                        answer += c.text;
                    if (c.type === "finish")
                        ok = c.reason.kind === "stop";
                }
                return { ...(await view()), verified: ok && answer.trim() === marker };
            }
            throw new LlmError("Unexpected action", "INVALID_REQUEST");
        }
        finally {
            busy = false;
        }
    }
    return {
        action,
        dispose: () => {
            if (pending)
                auth.cancel(credential);
        },
    };
}
export function mount(ctx, catalog) {
    const ui = controls(ctx.authorization, catalog);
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
                try {
                    const op = String(req.headers["x-connect-action"] ?? "");
                    const model = decodeURIComponent(String(req.headers["x-connect-model"] ?? ""));
                    res.end(JSON.stringify(await ui.action(op, model)));
                }
                catch (e) {
                    res.writeHead(400).end(JSON.stringify({ error: safeError(e) }));
                }
            },
        });
        return () => {
            ui.dispose();
            unregister();
        };
    });
}
