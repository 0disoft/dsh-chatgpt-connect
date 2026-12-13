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
} from "../src/plugin/auth.ts";
import {
  Catalog,
  parseCatalog as catalog,
  request,
} from "../src/plugin/catalog.ts";
import { checkModel } from "../src/plugin/check.ts";
import { decode } from "../src/plugin/responses.ts";
const target = "fixture";
const completed = (res: Response) => Array.fromAsync(decode(res));
const probe = (token: string, send: typeof fetch) =>
  checkModel(
    new Catalog(async () => ({ scope: "fixture", access: token }), send),
    target,
    true,
  );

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
test("no fallback inference when model absent", async () => {
  let count = 0;
  await assert.rejects(
    probe("mock", async () => {
      count++;
      return Response.json({ models: [] });
    }),
    { code: "UNKNOWN_MODEL" },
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
  assert.ok(
    (
      await completed(
        sse([
          { type: "message", content: [{ type: "output_text", text: "안녕" }] },
        ]),
      )
    ).some((c) => c.type === "text-delta" && c.text === "안녕"),
  ));
test("reject incomplete and failed streams", async () => {
  await assert.rejects(completed(new Response("data: [DONE]\n\n")), {
    code: "STREAM_CLOSED",
  });
  await assert.rejects(
    completed(new Response('data: {"type":"response.failed"}\n\n')),
    { code: "INVALID_RESPONSE" },
  );
  await assert.rejects(
    request(
      "responses",
      "mock",
      async () => new Response(null, { status: 429 }),
    ),
    { code: "RATE_LIMIT" },
  );
});
for (const code of ["1+1", "unexpected"]) {
  test("tool round trip with " + code, async () => {
    let n = 0;
    const run = probe("mock", async (url, init) => {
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
    });
    if (code === "1+1") {
      assert.equal(await run, true);
      assert.equal(n, 3);
    } else {
      assert.equal(await run, false);
      assert.equal(n, 2);
    }
  });
}

test("only an explicit residency code on a valid sign-in callback identifies a policy block", async () => {
  const residency = "3p_plan_sharing_residency_restricted";
  for (const [params, expected] of [
    [new URLSearchParams({ error: residency }), "PLAN_RESIDENCY_RESTRICTED"],
    [
      new URLSearchParams({ error: "access_denied", error_code: residency }),
      "PLAN_RESIDENCY_RESTRICTED",
    ],
    [
      new URLSearchParams({
        error: "access_denied",
        error_description: residency,
      }),
      "CONSENT_INCOMPLETE",
    ],
    [
      new URLSearchParams({
        error_code: "private-detail",
        code: "private-code",
        client_id: "test",
      }),
      "CONSENT_INCOMPLETE",
    ],
  ] as const) {
    const { pending, result } = await listen("mock", 5000);
    const check = assert.rejects(result, { message: expected });
    const url = new URL(pending.redirect);
    url.search = new URLSearchParams({
      state: "wrong",
      error: residency,
    }).toString();
    assert.equal((await fetch(url)).status, 400);
    url.search = new URLSearchParams({
      state: pending.state,
      error_code: residency,
    }).toString();
    url.searchParams.append("error_code", residency);
    assert.equal((await fetch(url)).status, 400);
    params.set("state", pending.state);
    url.search = params.toString();
    const response = await fetch(url, {
      headers: { "Accept-Language": "ko-KR" },
    });
    assert.equal(response.status, 400);
    const text = await response.text();
    assert.doesNotMatch(text, /private-|3p_plan_sharing/);
    assert.equal(
      text.includes("데이터 보관 위치"),
      expected === "PLAN_RESIDENCY_RESTRICTED",
    );
    await check;
  }
});
