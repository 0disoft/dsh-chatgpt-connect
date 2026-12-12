import { preferences } from "./preferences.js";
import { publicCode, retrySeconds } from "./errors.js";
import { parseRequest } from "./contract.js";
import { controls, dispatch } from "./panel.js";
export { controls, credential } from "./panel.js";
export const path = "/chatgpt-connect/settings";
import { admitted } from "./harness.js";
export { admitted };
export function mount(ctx, catalog, binding, registered, prefs = preferences(), revisions) {
    const ui = controls(ctx.authorization, catalog, binding.manager, registered, binding.credential, {
        id: binding.accountId,
        editor: ctx.get("configEditor"),
        agents: ctx.get("agents"),
    }, prefs);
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
