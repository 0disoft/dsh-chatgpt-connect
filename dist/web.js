import { registeredIds } from "./vault.js";
import { readTransfer } from "./transfer.js";
import { backupLimit } from "./backup-format.js";
import { preferences } from "./preferences.js";
import { publicCode, retrySeconds } from "./errors.js";
import { parseRequest } from "./contract.js";
import { controls, dispatch } from "./panel.js";
export { controls, credential } from "./panel.js";
export const path = "/chatgpt-connect/settings";
import { admitted, authenticatedDesktop } from "./harness.js";
export { admitted };
export function mount(ctx, catalog, binding, registered, prefs = preferences(), revisions) {
    const ui = controls(ctx.authorization, catalog, binding.manager, registered, binding.credential, {
        id: binding.accountId,
        editor: ctx.get("configEditor"),
        agents: ctx.get("agents"),
    }, prefs);
    async function handleTransfer(req, signal) {
        const id = binding.accountId;
        const request = await readTransfer(req, id);
        const view = await ui.action("local", undefined, signal);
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
                    if (req.headers["x-connect-action"] === "transfer") {
                        const result = await handleTransfer(req, signal);
                        if (!res.destroyed)
                            res.end(JSON.stringify(result));
                        return;
                    }
                    const command = parseRequest(req.headers, binding.accountId);
                    const data = await dispatch(command, signal, ui, binding.accountId, prefs, revisions);
                    if (!res.destroyed)
                        res.end(JSON.stringify(data));
                }
                catch (e) {
                    if (!res.destroyed)
                        res.writeHead(400).end(JSON.stringify({
                            error: publicCode(e),
                            retrySeconds: retrySeconds(e),
                        }));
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
