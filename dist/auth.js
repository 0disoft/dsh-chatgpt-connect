import { randomBytes, randomUUID, createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync, linkSync, unlinkSync, lstatSync, } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { once } from "node:events";
import { createRemoteJWKSet, jwtVerify } from "jose";
export const issuer = "https://auth.openai.com";
export const api = "https://api.openai.com/v1";
const dynamic = "dynamic_agent_client";
const required = ["resource.invoke", "chatgpt.tokens.use.direct"];
const random = () => randomBytes(32).toString("base64url");
export function hostID(dir = join(homedir(), ".config", "dsh-chatgpt-connect")) {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const file = join(dir, "host-id");
    if (!existsSync(file)) {
        // Publish a complete ID once even if the CLI and web process start together.
        const tmp = join(dir, ".host-" + randomUUID());
        writeFileSync(tmp, "urn:uuid:" + randomUUID(), { flag: "wx", mode: 0o600 });
        try {
            linkSync(tmp, file);
        }
        catch (e) {
            if (e.code !== "EEXIST")
                throw e;
        }
        finally {
            unlinkSync(tmp);
        }
    }
    if (!lstatSync(file).isFile())
        throw Error("HOST_ID");
    const id = readFileSync(file, "utf8");
    if (!/^urn:uuid:[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id))
        throw Error("HOST_ID");
    return id;
}
export function authorize(redirect, host, client) {
    const state = random(), nonce = random(), verifier = random();
    const params = new URLSearchParams({
        client_id: client ?? dynamic,
        ...(!client ? { agent_name_hint: "DSH ChatGPT Connect" } : {}),
        ext_agent_host_id: host,
        response_type: "code",
        redirect_uri: redirect,
        scope: ["openid", "profile", "email", "offline_access", ...required].join(" "),
        resource: api,
        state,
        nonce,
        code_challenge_method: "S256",
        code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    });
    return {
        url: issuer + "/api/accounts/authorize?" + params,
        state,
        nonce,
        verifier,
        redirect,
    };
}
export async function listen(host, timeout = 600000, existing, signal) {
    const server = createServer();
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string")
        throw Error("LISTEN");
    const origin = "http://127.0.0.1:" + address.port;
    const pending = authorize(origin + "/auth/callback", host, existing);
    const result = new Promise((resolve, reject) => {
        let closed = false;
        const finish = () => {
            closed = true;
            signal?.removeEventListener("abort", cancel);
            clearTimeout(timer);
            server.close();
            server.closeIdleConnections();
        };
        const timer = setTimeout(() => {
            finish();
            reject(Error("LOGIN_TIMEOUT"));
        }, timeout);
        function cancel() {
            finish();
            reject(Error("LOGIN_CANCELLED"));
        }
        signal?.addEventListener("abort", cancel, { once: true });
        if (signal?.aborted) {
            cancel();
            return;
        }
        server.on("request", (req, res) => {
            if (closed) {
                res.writeHead(410).end();
                return;
            }
            res.setHeader("Cache-Control", "no-store");
            res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
            res.setHeader("X-Content-Type-Options", "nosniff");
            res.setHeader("Referrer-Policy", "no-referrer");
            res.setHeader("Content-Type", "text/plain; charset=utf-8");
            let u;
            try {
                u = new URL(req.url, origin);
            }
            catch {
                res.writeHead(400).end();
                return;
            }
            const p = u.searchParams;
            if (req.method !== "GET" ||
                req.headers.host !== origin.slice(7) ||
                u.origin !== origin ||
                u.pathname !== "/auth/callback" ||
                p.get("state") !== pending.state ||
                ["state", "code", "client_id", "error"].some((k) => p.getAll(k).length > 1)) {
                res.writeHead(400).end("Invalid callback");
                return;
            }
            const client = p.get("client_id") ?? existing, code = p.get("code");
            if (p.has("error") ||
                !client ||
                (existing && client !== existing) ||
                client === dynamic ||
                !/^[A-Za-z0-9._-]{1,256}$/.test(client) ||
                !code) {
                res
                    .writeHead(400)
                    .end("Authorization incomplete. Return to the terminal.");
                reject(Error("CONSENT_INCOMPLETE"));
            }
            else {
                res.end("Callback received. Return to the application to confirm sign-in.");
                resolve({ client, code });
            }
            finish();
        });
    });
    return { pending, result };
}
export function verifyScopes(token) {
    const granted = token.scope?.split(/\s+/) ?? token.scopes ?? [];
    if (!Array.isArray(granted) || !required.every((s) => granted.includes(s)))
        throw Error("PLAN_NOT_GRANTED");
}
export async function verifyIdentity(id, client, nonce, key = createRemoteJWKSet(new URL(issuer + "/.well-known/jwks.json"))) {
    const { payload } = await jwtVerify(id, key, {
        issuer,
        audience: client,
        algorithms: ["RS256"],
        requiredClaims: ["exp", "sub", "nonce"],
    }).catch((e) => {
        if (e?.code === "ERR_JWKS_TIMEOUT" || e?.name === "TimeoutError")
            throw Error("TIMEOUT");
        if (e?.cause?.code &&
            ["ENOTFOUND", "ECONNRESET", "ECONNREFUSED"].includes(e.cause.code))
            throw Error("TRANSPORT");
        throw Error("IDENTITY");
    });
    if (!payload.sub ||
        typeof payload.sub !== "string" ||
        (Array.isArray(payload.aud) &&
            payload.aud.length > 1 &&
            payload.azp !== client) ||
        payload.nonce !== nonce ||
        (payload.azp !== undefined && payload.azp !== client))
        throw Error("IDENTITY");
    return payload;
}
export async function form(path, fields) {
    return fetch(issuer + "/api/accounts/oauth/" + path, {
        method: "POST",
        redirect: "error",
        body: new URLSearchParams(fields),
        signal: AbortSignal.timeout(20000),
    }).catch((e) => {
        throw Error(e?.name === "TimeoutError" ? "TIMEOUT" : "TRANSPORT");
    });
}
