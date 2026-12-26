import { registeredIds } from "./vault.js";
import { readTransfer } from "./transfer.js";
import { backupLimit } from "./backup-format.js";
import { preferences } from "./preferences.js";
import { publicCode, retrySeconds } from "./errors.js";
import { errorStatus, parseJsonRequest, parseRequest, rpcBodyLimit, } from "./contract.js";
import { controls, dispatch } from "./panel.js";
export { controls, credential } from "./panel.js";
export const path = "/chatgpt-connect/settings";
import { admitted, authenticatedDesktop } from "./harness.js";
export { admitted };
async function readJsonBody(req, limit = rpcBodyLimit) {
    const chunks = [];
    let bytes = 0;
    for await (const chunk of req) {
        const buf = typeof chunk === "string" ? Buffer.from(chunk) : chunk;
        bytes += buf.byteLength;
        if (bytes > limit)
            throw Error("INVALID_REQUEST");
        chunks.push(buf);
    }
    try {
        return JSON.parse(Buffer.concat(chunks).toString("utf8"));
    }
    catch {
        throw Error("INVALID_REQUEST");
    }
}
export function mount(ctx, catalog, binding, registered, prefs = preferences(), revisions, llm, live) {
    const ui = controls(ctx.authorization, catalog, binding.manager, registered, binding.credential, {
        id: binding.accountId,
        editor: ctx.get("configEditor"),
        agents: ctx.get("agents"),
        llm,
    }, prefs, () => revisions?.changed());
    async function handleTransfer(request, signal) {
        const id = binding.accountId;
        const view = await ui.execute({ domain: "catalog", op: "local" }, signal, "summary");
        if (!view.connected || view.pending)
            throw Error("SESSION_CHANGED");
        const sources = request.op === "copy" || request.op === "list"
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
                if (!sources.includes(request.source))
                    throw Error("INVALID_ACCOUNT");
                if (view.error || !view.models.length)
                    throw Error(view.error ?? "STALE");
        }
        const result = prefs.transfer(id, request, view.models);
        if (result.applied)
            revisions?.changed();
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
                    }
                    catch {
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
                    if (req.headers["x-connect-action"] === "advisor-live") {
                        const session = req.headers["x-connect-session"];
                        if (typeof session !== "string" || !/^[a-zA-Z0-9_.:-]{1,200}$/.test(session))
                            throw Error("INVALID_REQUEST");
                        if (!live)
                            throw Error("UNAVAILABLE");
                        const since = req.headers["x-connect-since"];
                        const snapshot = await live.snapshot(session, typeof since === "string" ? since : undefined, signal);
                        if (!signal.aborted)
                            res.end(JSON.stringify(snapshot));
                        return;
                    }
                    if (req.headers["x-connect-action"] === "events" &&
                        typeof req.headers.accept === "string" &&
                        req.headers.accept.includes("text/event-stream")) {
                        if (!revisions)
                            throw Error("UNAVAILABLE");
                        if (req.headers["x-connect-account"] &&
                            req.headers["x-connect-account"] !== binding.accountId)
                            throw Error("SESSION_CHANGED");
                        let lastSent = revisions.sample();
                        let finishStream;
                        const closed = new Promise((resolve) => {
                            finishStream = resolve;
                        });
                        const writeChunk = (chunk) => {
                            if (res.destroyed || res.writableEnded) {
                                finishStream?.();
                                return false;
                            }
                            try {
                                res.write(chunk);
                                return true;
                            }
                            catch {
                                finishStream?.();
                                return false;
                            }
                        };
                        const sendRev = (rev) => {
                            if (writeChunk(`event: revision\ndata: ${JSON.stringify({ revision: rev })}\n\n`))
                                lastSent = rev;
                        };
                        const onStreamError = () => finishStream?.();
                        res.once?.("error", onStreamError);
                        const unsub = revisions.subscribe((rev) => {
                            if (rev !== lastSent)
                                sendRev(rev);
                        }, signal, undefined, () => finishStream?.());
                        if (!unsub) {
                            res.removeListener?.("error", onStreamError);
                            throw Error("UNAVAILABLE");
                        }
                        res.writeHead(200, {
                            "Cache-Control": "no-store",
                            "Content-Type": "text/event-stream; charset=utf-8",
                            Connection: "keep-alive",
                        });
                        sendRev(lastSent);
                        const ping = setInterval(() => {
                            writeChunk(": ping\n\n");
                        }, 25000);
                        ping.unref?.();
                        try {
                            await closed;
                        }
                        finally {
                            clearInterval(ping);
                            res.removeListener?.("error", onStreamError);
                            unsub();
                        }
                        if (!res.destroyed && !res.writableEnded)
                            res.end();
                        return;
                    }
                    if (req.headers["x-connect-action"] === "transfer") {
                        const request = await readTransfer(req, binding.accountId);
                        const result = request.op === "list" || request.op === "export"
                            ? await handleTransfer(request, signal)
                            : await ui.runSettings(() => handleTransfer(request, signal));
                        if (!res.destroyed)
                            res.end(JSON.stringify(result));
                        return;
                    }
                    const isJson = typeof req.headers["content-type"] === "string" &&
                        req.headers["content-type"]
                            .toLowerCase()
                            .startsWith("application/json");
                    const headerAction = typeof req.headers["x-connect-action"] === "string"
                        ? req.headers["x-connect-action"]
                        : undefined;
                    const command = isJson
                        ? parseJsonRequest(await readJsonBody(req), binding.accountId, headerAction)
                        : parseRequest(req.headers, binding.accountId);
                    const mode = req.headers["x-connect-view"];
                    const data = await dispatch(command, signal, ui, binding.accountId, prefs, revisions, mode === "summary" || mode === "advisors" ? mode : "full");
                    if (live && data && typeof data === "object" && "report" in data && data.report)
                        data.report.reviewTrace = live.diagnostics();
                    if (!res.destroyed)
                        res.end(JSON.stringify(data));
                }
                catch (e) {
                    const code = publicCode(e);
                    if (!res.destroyed && !res.writableEnded) {
                        if (res.headersSent)
                            res.end();
                        else
                            res.writeHead(errorStatus(code)).end(JSON.stringify({
                                error: code,
                                retrySeconds: retrySeconds(e),
                            }));
                    }
                }
                finally {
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
