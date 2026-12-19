import { createHash, randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { api, form, listen, verifyIdentity, verifyScopes } from "./auth.js";
import { recordDiagnostic } from "./errors.js";
const terminalErrors = new Set([
    "invalid_grant",
    "invalid_refresh_token",
    "token_expired",
    "refresh_token_expired",
    "refresh_token_invalidated",
    "refresh_token_reused",
]);
async function tokenResponse(response) {
    const tokens = await response.json().catch((error) => {
        if (error instanceof SyntaxError)
            throw Error("TOKEN_INVALID");
        if (error instanceof Error && error.name === "TimeoutError")
            throw Error("TIMEOUT");
        throw Error("TRANSPORT");
    });
    if (!tokens || typeof tokens !== "object" || Array.isArray(tokens))
        throw Error("TOKEN_INVALID");
    return tokens;
}
function grant(t, client, business, previous) {
    if (!previous || t.scope !== undefined || t.scopes !== undefined)
        verifyScopes(t);
    const refresh = t.refresh_token === undefined ? previous?.refresh : t.refresh_token;
    if (typeof refresh !== "string" ||
        !refresh ||
        typeof t.access_token !== "string" ||
        !t.access_token ||
        t.token_type?.toLowerCase() !== "bearer" ||
        (t.client_id !== undefined && t.client_id !== client) ||
        !Number.isSafeInteger(t.expires_in) ||
        t.expires_in <= 0)
        throw Error("TOKEN_INVALID");
    return {
        access: t.access_token,
        refresh,
        expires: Date.now() + t.expires_in * 1000,
        business,
        account: previous?.account,
    };
}
const digest = (sub) => createHash("sha256").update(sub).digest("hex");
function disconnected(r) {
    return { client: r.client, subject: r.subject, revision: randomUUID() };
}
export function account(store, { post = form, verify = verifyIdentity, delay = () => sleep(500) } = {}) {
    async function revoke(client, token) {
        for (let i = 0; i < 2; i++) {
            try {
                const r = await post("revoke", {
                    token,
                    token_type_hint: "refresh_token",
                    client_id: client,
                });
                void r.body?.cancel().catch(() => { });
                if (r.status === 200)
                    return true;
                if (r.status < 500)
                    return false;
            }
            catch { }
            if (!i)
                await delay();
        }
        return false;
    }
    async function login(open, signal, commit) {
        signal?.throwIfAborted();
        const before = await store.exclusive(() => store.read());
        if (signal?.aborted)
            throw Error("LOGIN_CANCELLED");
        if (before?.grant)
            throw Error("ALREADY_CONNECTED");
        const controller = new AbortController();
        const combined = signal
            ? AbortSignal.any([signal, controller.signal])
            : controller.signal;
        const { pending, result } = await listen(store.host, 600000, before?.client, combined);
        let callback;
        try {
            const [, value] = await Promise.all([
                Promise.resolve().then(() => {
                    if (combined.aborted)
                        throw Error("LOGIN_CANCELLED");
                    return open(pending.url);
                }),
                result,
            ]);
            callback = value;
        }
        finally {
            controller.abort();
        }
        const { client, code } = callback;
        return store.exclusive(async () => {
            if ((await store.read())?.revision !== before?.revision)
                throw Error("SESSION_CHANGED");
            signal?.throwIfAborted();
            const response = await post("token", {
                grant_type: "authorization_code",
                client_id: client,
                code,
                code_verifier: pending.verifier,
                redirect_uri: pending.redirect,
                resource: api,
            });
            if (!response.ok) {
                void response.body?.cancel().catch(() => { });
                throw Error("EXCHANGE_FAILED");
            }
            const t = await tokenResponse(response);
            try {
                const id = await verify(t.id_token, client, pending.nonce);
                const subject = digest(id.sub);
                if (before && before.subject !== subject)
                    throw Error("ACCOUNT_MISMATCH");
                const claim = id["https://api.openai.com/auth"];
                const business = ["business", "team"].includes(String(claim?.chatgpt_plan_type));
                const next = grant(t, client, business);
                if (typeof id.email === "string" && /^[^@\s]+@[^@\s]+$/.test(id.email))
                    next.account = id.email[0] + "•••@" + id.email.split("@")[1];
                signal?.throwIfAborted();
                await store.write({
                    subject,
                    client,
                    revision: randomUUID(),
                    grant: next,
                });
                try {
                    signal?.throwIfAborted();
                    await commit?.();
                }
                catch (e) {
                    try {
                        await store.write(before);
                    }
                    catch (rollbackError) {
                        recordDiagnostic("account.rollback", rollbackError);
                        recordDiagnostic("account.commit", e);
                        // Keep the still-persisted grant valid instead of revoking it.
                        return Promise.reject(e);
                    }
                    throw e;
                }
                return { connected: true, business, expires: next.expires };
            }
            catch (error) {
                if (t.refresh_token && !(await revoke(client, t.refresh_token)))
                    throw Error("REVOCATION_UNCONFIRMED");
                throw error;
            }
        });
    }
    async function current(optional = false, rejected) {
        return store.exclusive(async () => {
            const r = await store.read();
            if (!r?.grant) {
                if (optional)
                    return null;
                throw Error("LOGIN_REQUIRED");
            }
            const scope = digest(JSON.stringify([
                store.host,
                store.accountId ?? "default",
                r.client,
                r.subject,
                r.revision,
            ]));
            if (rejected && scope !== rejected.scope)
                throw Error("SESSION_CHANGED");
            if (r.grant.access !== rejected?.access &&
                r.grant.expires > Date.now() + 120000)
                return { ...r.grant, scope };
            const response = await post("token", {
                grant_type: "refresh_token",
                refresh_token: r.grant.refresh,
                client_id: r.client,
                resource: api,
            });
            if (!response.ok) {
                const failure = await response.json().catch(() => null);
                const code = failure?.error?.code ?? failure?.code ?? failure?.error;
                if ([400, 401, 403].includes(response.status) &&
                    terminalErrors.has(code)) {
                    await store.write(disconnected(r));
                    throw Error("LOGIN_REQUIRED");
                }
                throw Error(code === "invalid_client" ? "INVALID_CLIENT" : "REFRESH_FAILED");
            }
            const t = await tokenResponse(response);
            try {
                const next = grant(t, r.client, r.grant.business, r.grant);
                await store.write({ ...r, grant: next });
                return { ...next, scope };
            }
            catch (e) {
                const ok = await revoke(r.client, typeof t.refresh_token === "string" && t.refresh_token
                    ? t.refresh_token
                    : r.grant.refresh);
                await store.write(disconnected(r));
                if (!ok)
                    throw Error("REVOCATION_UNCONFIRMED");
                throw e;
            }
        });
    }
    async function status() {
        const live = await current(true);
        if (!live)
            return { connected: false };
        const { expires, business } = live;
        return { connected: true, expires, business, account: live.account };
    }
    async function logout(forget = false) {
        return store.exclusive(async () => {
            const r = await store.read();
            if (!r)
                return { connected: false, revoked: null };
            const revoked = r.grant ? await revoke(r.client, r.grant.refresh) : null;
            await store.write(forget ? null : disconnected(r));
            return { connected: false, revoked };
        });
    }
    return {
        login,
        status,
        registered: () => store.exclusive(async () => Boolean(await store.read())),
        logout,
        session: async (rejected) => {
            const grant = await current(true, rejected);
            return grant
                ? {
                    access: grant.access,
                    scope: grant.scope,
                    expires: grant.expires,
                    business: grant.business,
                    account: grant.account,
                }
                : null;
        },
        access: async () => (await current()).access,
    };
}
