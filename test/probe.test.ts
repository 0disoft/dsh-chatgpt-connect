import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { generateKeyPair, SignJWT } from "jose";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  api,
  issuer,
  listen,
  hostID,
  verifyIdentity,
  verifyScopes,
} from "../src/auth.ts";
import { target, probe, catalog, completed } from "../src/inference.ts";

test("persistent host ID, state isolation and PKCE", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "dsh-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const host = hostID(dir);
  assert.equal(hostID(dir), host);
  const { pending: p, result } = await listen(host, 3000);
  const q = new URL(p.url).searchParams;
  assert.equal(
    q.get("code_challenge"),
    createHash("sha256").update(p.verifier).digest("base64url"),
  );
  assert.equal(q.get("ext_agent_host_id"), host);
  assert.equal((await fetch(p.redirect + "?state=wrong")).status, 400);
  assert.equal(
    (await fetch(p.redirect + "?state=" + p.state + "&state=duplicate")).status,
    400,
  );
  await fetch(p.redirect + "?state=" + p.state + "&code=mock&client_id=test");
  assert.deepEqual(await result, { code: "mock", client: "test" });
});
test("reject denied consent", async () => {
  const { pending, result } = await listen("mock", 3000);
  const check = assert.rejects(result, /CONSENT_INCOMPLETE/);
  await fetch(
    pending.redirect + "?state=" + pending.state + "&error=access_denied",
  );
  await check;
});
test("callback times out", async () => {
  await assert.rejects((await listen("mock", 20)).result, /TIMEOUT/);
});
test("verify signature, subject, expiration, issuer, audience and nonce", async () => {
  const pair = await generateKeyPair("RS256");
  const key = async () => pair.publicKey;
  const issue = (extra = {}) =>
    new SignJWT({
      sub: "test",
      iss: issuer,
      nonce: "nonce",
      aud: "client",
      exp: Math.floor(Date.now() / 1000) + 300,
      ...extra,
    })
      .setProtectedHeader({ alg: "RS256" })
      .sign(pair.privateKey);
  assert.equal(
    (await verifyIdentity(await issue(), "client", "nonce", key)).sub,
    "test",
  );
  for (const fields of [
    { nonce: "invalid" },
    { iss: "invalid" },
    { aud: "invalid" },
    { exp: 0 },
    { sub: "" },
    { azp: "other" },
  ]) {
    await assert.rejects(
      verifyIdentity(await issue(fields), "client", "nonce", key),
    );
  }
  const other = await generateKeyPair("RS256");
  await assert.rejects(
    verifyIdentity(
      await issue(),
      "client",
      "nonce",
      async () => other.publicKey,
    ),
  );
});
test("require plan permission", () => {
  assert.throws(() => verifyScopes({ scope: "openid resource.invoke" }));
  verifyScopes({ scope: "resource.invoke chatgpt.tokens.use.direct" });
});
test("hidden models excluded", () =>
  assert.deepEqual(
    catalog({ models: [{ slug: target, visibility: "hide" }] }),
    [],
  ));
test("no fallback inference when Astra absent", async () => {
  let count = 0;
  await assert.rejects(
    probe(
      "mock",
      async () => {
        count++;
        return Response.json({ models: [] });
      },
      () => {},
    ),
    /ASTRA_NOT_LISTED/,
  );
  assert.equal(count, 1);
});
function sse(output: unknown[]) {
  const bytes = new TextEncoder().encode(
    "event: response.completed\r\ndata: " +
      JSON.stringify({
        type: "response.completed",
        response: { status: "completed", output },
      }) +
      "\r\n\r\n",
  );
  return new Response(
    new ReadableStream({
      start(c) {
        for (const b of bytes) c.enqueue(Uint8Array.of(b));
        c.close();
      },
    }),
  );
}
test("chunked UTF-8 stream", async () =>
  assert.deepEqual(await completed(sse(["안녕"])), ["안녕"]));
test("reject incomplete and failed streams", async () => {
  await assert.rejects(
    completed(new Response("data: [DONE]\n\n")),
    /TRUNCATED/,
  );
  await assert.rejects(
    completed(new Response('data: {"type":"response.failed"}\n\n')),
    /FAILED/,
  );
  await assert.rejects(completed(new Response(null, { status: 429 })), /429/);
});
for (const code of ["1+1", "unexpected"]) {
  test("tool round trip with " + code, async () => {
    let n = 0;
    const run = probe(
      "mock",
      async (url, init) => {
        n++;
        assert.equal(init?.redirect, "error");
        if (n === 1) {
          assert.equal(url, api + "/models");
          return Response.json({
            models: [{ slug: target, visibility: "list" }],
          });
        }
        assert.equal(url, api + "/responses");
        const body = JSON.parse(String(init?.body));
        assert.deepEqual(Object.keys(body).sort(), [
          "input",
          "model",
          "store",
          "stream",
        ]);
        assert.equal(body.store, false);
        assert.equal(body.stream, true);
        assert.equal(body.input[0].tools[0].name, "run_code");
        if (n === 2)
          return sse([
            {
              type: "function_call",
              call_id: "id",
              name: "run_code",
              arguments: JSON.stringify({ code, description: "probe" }),
            },
          ]);
        const last = body.input.at(-1);
        assert.equal(last.type, "function_call_output");
        assert.equal(last.call_id, "id");
        return sse([
          {
            type: "message",
            content: [{ type: "output_text", text: last.output }],
          },
        ]);
      },
      () => {},
    );
    if (code === "1+1") {
      await run;
      assert.equal(n, 3);
    } else {
      await assert.rejects(run, /TOOL_ARGS/);
      assert.equal(n, 2);
    }
  });
}

import { verifySession } from "../src/session.ts";
import { authorize } from "../src/auth.ts";
for (const failure of [
  "identity",
  "permission",
  "inference",
  "revocation",
  "none",
]) {
  test("session cleanup and redaction: " + failure, async () => {
    const logs: string[] = [],
      paths: string[] = [];
    const pending = authorize("http://127.0.0.1:1234/auth/callback", "mock");
    let inferred = false;
    const check = verifySession(
      pending,
      { client: "test", code: "fake-code" },
      {
        report: (line: string) => logs.push(line),
        post: async (path, fields) => {
          paths.push(path);
          assert.equal(fields.client_id, "test");
          if (path === "token") {
            assert.equal(fields.redirect_uri, pending.redirect);
            assert.equal(fields.code_verifier, pending.verifier);
            assert.equal(fields.resource, api);
            return Response.json({
              id_token: "fake-id",
              access_token: "fake-access",
              refresh_token: "fake-refresh",
              token_type: "Bearer",
              scope:
                failure === "permission"
                  ? "openid"
                  : "resource.invoke chatgpt.tokens.use.direct",
            });
          }
          assert.equal(fields.token, "fake-refresh");
          return new Response(null, {
            status: failure === "revocation" ? 503 : 200,
          });
        },
        verify: async (id, client, nonce) => {
          assert.equal(nonce, pending.nonce);
          assert.equal(client, "test");
          assert.equal(id, "fake-id");
          if (failure === "identity") throw Error("IDENTITY");
          return { sub: "fake-user" };
        },
        runProbe: async (token) => {
          assert.equal(token, "fake-access");
          inferred = true;
          if (failure === "inference") throw Error("INFERENCE");
        },
      },
    );
    if (["none", "revocation"].includes(failure)) await check;
    else await assert.rejects(check, /IDENTITY|PLAN_NOT_GRANTED|INFERENCE/);
    assert.equal(inferred, !["identity", "permission"].includes(failure));
    assert.deepEqual(paths, ["token", "revoke"]);
    assert.equal(
      logs.at(-1),
      failure === "revocation"
        ? "revocation=unconfirmed"
        : "revocation=confirmed",
    );
    assert.ok(!logs.join("").includes("fake-"));
  });
}
