// Loaded only in the disposable CLI process created by smoke.mjs.
import { fixture, advisorProbe, response, textResult } from "./agents.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
export const inject = [
  "llm",
  "authorization",
  "agents",
  "agentTeams",
  "commands",
];
export function apply(ctx) {
  const expected = readFileSync(new URL("./expected", import.meta.url), "utf8");
  const provider = "chatgpt-connect";
  const model = "chatgpt-connect-mock";
  async function verify() {
    const matches = ctx.llm.listProviders().filter((p) => p.id === provider);
    assert.equal(matches.length, expected === "removed" ? 0 : 1);
    const key =
      "dsh-chatgpt-connect/" +
      (process.env.PTC_PROBE === "1" ? "work" : "default");
    const flow = ctx.authorization.describe(key);
    if (process.env.PTC_PROBE === "1")
      assert.equal(
        ctx.authorization.describe("dsh-chatgpt-connect/default")?.methods[0]
          ?.id,
        undefined,
      );
    assert.equal(
      flow?.methods[0].id,
      expected === "account" ? "oauth" : undefined,
    );
    if (expected === "account" && process.env.TEST_KEYRING === "1") {
      let callback;
      const outcome = await ctx.authorization.begin({
        key,
        interaction: {
          notify(notice) {
            const auth = new URL(notice.url);
            assert.equal(auth.origin, "https://auth.openai.com");
            callback = auth.searchParams.get("redirect_uri");
            ctx.authorization.cancel(key);
          },
          prompt() {
            throw Error("Unexpected prompt");
          },
        },
      });
      assert.equal(outcome.status, "cancelled");
      assert.equal(new URL(callback).hostname, "127.0.0.1");
      await assert.rejects(fetch(callback));
      assert.equal(ctx.authorization.describe(key).inFlight, false);
      console.log("PASS login cancellation");
      await signedSession(ctx, key);
    }
    if (expected === "removed") return;
    const models = await ctx.llm.listModels(provider);
    assert.deepEqual(
      models.map((m) => m.id),
      expected === "mock" ? [model] : [],
    );
    if (expected === "mock") {
      const chunks = await Array.fromAsync(
        ctx.llm.stream({
          provider,
          model,
          messages: [
            { role: "user", content: [{ type: "text", text: "probe" }] },
          ],
        }),
      );
      assert.deepEqual(
        chunks.map((c) => c.type),
        ["block-start", "text-delta", "block-end", "usage", "finish"],
      );
      assert.equal(chunks[1].text, "ChatGPT Connect offline mock OK");
      assert.equal(chunks.at(-1).reason.kind, "stop");
    }
  }
  // Let peer plugins finish activation before reading the registry.
  setTimeout(
    () =>
      verify().then(
        () => {
          console.log("PASS " + expected);
          process.exit(0);
        },
        (e) => {
          console.error(e);
          process.exit(1);
        },
      ),
    1500,
  );
}

// This fixture runs only in the temporary profile. No network transport from
// the fixture can reach an identity provider or the user's real keyring entry.
async function signedSession(ctx, key) {
  const { homedir } = await import("node:os");
  const { resolve } = await import("node:path");
  const { generateKeyPairSync, sign, createHash } = await import("node:crypto");
  assert.equal(homedir(), resolve(process.env.DSH_HOME, ".."));
  assert.match(homedir(), /dsh-chatgpt-smoke-/);
  const { account } =
    await import("./node_modules/@0disoft/dsh-chatgpt-connect/dist/account.js");
  const { keyring } =
    await import("./node_modules/@0disoft/dsh-chatgpt-connect/dist/vault.js");
  const store = await keyring(undefined, key.split("/")[1]);
  assert.equal(await store.read(), null);
  const { publicKey, privateKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  const original = globalThis.fetch;
  const issuer = "https://auth.openai.com";
  const encode = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
  let params, callback;
  const calls = [];
  const agents = fixture(process.env.PTC_PROBE === "1");
  let testing = false,
    advising = false,
    reviews = 0;
  globalThis.fetch = async (url, init) => {
    const target = new URL(url);
    if (target.origin === "https://api.openai.com") {
      assert.equal(init.headers.authorization, "Bearer fixture-second");
      assert.ok(init.headers["user-agent"]);
      if (target.pathname === "/v1/models") {
        calls.push("catalog");
        return Response.json({
          models: [
            {
              slug: "gpt-6.3-astra",
              visibility: "list",
              display_name: "Astra fixture",
              context_window: 272000,
              input_modalities: ["text", "image"],
              supported_reasoning_levels: [
                { effort: "medium" },
                { effort: "high" },
              ],
              default_reasoning_level: "medium",
            },
          ],
        });
      }
      assert.equal(target.pathname, "/v1/responses");
      if (advising) {
        const body = JSON.parse(init.body);
        assert.equal(body.input.length, 2);
        assert.equal(body.model, "gpt-6.3-astra");
        assert.equal(body.reasoning.effort, "medium");
        assert.equal(body.input[0].role, "developer");
        assert.equal(
          body.input[1].content,
          reviews === 9
            ? "Separate calculation and display logic."
            : reviews === 7
            ? "The same file lookup failed twice."
            : reviews === 8
              ? "Implemented the change and verified the result."
              : reviews === 3
                ? "Revised design with verification."
                : "Create a file and check its contents.",
        );
        assert.ok(!init.body.includes("LOCAL_ONLY_REQUEST"));
        if (reviews === 4)
          assert.match(body.input[0].content, /algorithmic complexity/);
        if (reviews === 5)
          assert.match(body.input[0].content, /module boundaries/);
        assert.ok(!init.body.includes("PRIVATE_QUESTION"));
        assert.doesNotMatch(
          init.body,
          /LOCAL_CODE_SAMPLE|MISSING_PRIVATE_FILE/,
        );
        if (reviews === 7)
          assert.match(
            body.input[0].content,
            /Diagnose a repeated tool failure/,
          );
        if (reviews === 8)
          assert.match(body.input[0].content, /Review implemented changes/);
        reviews++;
        if (reviews === 8) return response(textResult("DIAGNOSIS_OK"));
        if (reviews === 10) return response(textResult("DESIGN_REVIEW_OK"));
        if (reviews === 9) return response(textResult("POST_REVIEW_OK"));
        if (reviews === 2 || reviews === 3) return response(textResult(""));
        if (reviews === 4) return response(textResult("REVISED_PLAN_OK"));
        return response(textResult("REVIEW_FIXTURE_OK"));
      }
      if (testing) return agents.request(JSON.parse(init.body));
      calls.push("responses");
      const body = JSON.parse(init.body);
      assert.equal(body.model, "gpt-6.3-astra");
      assert.equal(body.reasoning.effort, "high");
      assert.equal(body.input[0].role, "developer");
      const parts = body.input.at(-1).content;
      assert.equal(parts[0].text, "Hello");
      assert.equal(parts[1].type, "input_image");
      assert.match(parts[1].image_url, /^data:image\/(png|jpeg|webp);base64,/);
      assert.equal(body.store, false);
      assert.equal(body.stream, true);
      const events = [
        { type: "response.output_text.delta", delta: "Hello " },
        { type: "response.output_text.delta", delta: "Astra" },
        {
          type: "response.completed",
          response: {
            status: "completed",
            output: [
              {
                type: "message",
                content: [{ type: "output_text", text: "Hello Astra" }],
              },
            ],
            usage: { input_tokens: 20, output_tokens: 4 },
          },
        },
      ];
      return new Response(
        events.map((e) => "data: " + JSON.stringify(e) + "\n\n").join(""),
        { headers: { "content-type": "text/event-stream" } },
      );
    }
    assert.equal(target.origin, issuer);
    if (target.pathname === "/.well-known/jwks.json")
      return Response.json({
        keys: [
          { ...publicKey.export({ format: "jwk" }), alg: "RS256", kid: "test" },
        ],
      });
    const form = init.body;
    assert.equal(form.get("client_id"), "fixture-client");
    if (target.pathname === "/api/accounts/oauth/revoke") {
      assert.equal(form.get("token"), "fixture-rotated");
      calls.push("revoke");
      return new Response(null, { status: 200 });
    }
    assert.equal(target.pathname, "/api/accounts/oauth/token");
    const type = form.get("grant_type");
    calls.push(type);
    if (type === "refresh_token") {
      assert.equal(form.get("refresh_token"), "fixture-refresh");
      return Response.json({
        token_type: "Bearer",
        access_token: "fixture-second",
        refresh_token: "fixture-rotated",
        expires_in: 3600,
      });
    }
    assert.equal(type, "authorization_code");
    assert.equal(
      createHash("sha256")
        .update(form.get("code_verifier"))
        .digest("base64url"),
      params.get("code_challenge"),
    );
    const body =
      encode({ alg: "RS256", kid: "test" }) +
      "." +
      encode({
        iss: issuer,
        sub: "fixture",
        aud: "fixture-client",
        nonce: params.get("nonce"),
        exp: Math.floor(Date.now() / 1000) + 300,
      });
    const jwt =
      body +
      "." +
      sign("RSA-SHA256", Buffer.from(body), privateKey).toString("base64url");
    return Response.json({
      id_token: jwt,
      token_type: "Bearer",
      access_token: "fixture-first",
      refresh_token: "fixture-refresh",
      scope: params.get("scope"),
      expires_in: 60,
    });
  };
  try {
    const outcome = await ctx.authorization.begin({
      key,
      interaction: {
        notify({ url }) {
          params = new URL(url).searchParams;
          const cb = new URL(params.get("redirect_uri"));
          assert.equal(cb.hostname, "127.0.0.1");
          cb.search = new URLSearchParams({
            state: params.get("state"),
            code: "fixture",
            client_id: "fixture-client",
          }).toString();
          callback = original(cb, { redirect: "error" });
        },
        prompt() {
          throw Error("unexpected prompt");
        },
      },
    });
    assert.equal((await callback).status, 200);
    assert.equal(outcome.status, "authorized");
    const data = readFileSync(
      resolve(process.env.DSH_HOME, ".credentials.yaml"),
      "utf8",
    );
    assert.ok(data.includes("os-keyring"));
    assert.ok(!data.includes("fixture-"));
    const client = account(store);
    assert.equal(await client.access(), "fixture-second");
    const provider = "chatgpt-connect";
    const { preferences } =
      await import("./node_modules/@0disoft/dsh-chatgpt-connect/dist/preferences.js");
    const prefs = preferences();
    const id = key.split("/")[1];
    prefs.recent(id, "gpt-6.3-astra");
    assert.deepEqual(await ctx.llm.listModels(provider), []);
    prefs.favorite(id, "gpt-6.3-astra", true);
    const models = await ctx.llm.listModels(provider);
    assert.equal(models.length, 1);
    assert.equal(models[0].id, "gpt-6.3-astra");
    assert.ok(models[0].inputModalities.includes("image"));
    const attachment = await ctx.get("attachments").saveImage({
      mediaType: "image/png",
      data: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
        "base64",
      ),
    });
    const chunks = await Array.fromAsync(
      ctx.llm.stream({
        provider,
        model: models[0].id,
        system: "Test",
        reasoningEffort: "high",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: "Hello" },
              { type: "image", attachment },
            ],
          },
        ],
      }),
    );
    assert.deepEqual(
      chunks.map((c) => c.type),
      [
        "block-start",
        "text-delta",
        "text-delta",
        "block-end",
        "usage",
        "finish",
      ],
    );
    assert.equal(chunks[3].block.text, "Hello Astra");
    testing = true;
    await agents.run(ctx);
    testing = false;
    const session = await client.session();
    prefs.setAdvisor(id, { model: "gpt-6.3-astra", scope: session.scope });
    advising = true;
    await advisorProbe(ctx, process.env.PTC_PROBE === "1", (limits) =>
      prefs.advisorPolicy(id, "gpt-6.3-astra", JSON.stringify(limits)),
    );
    advising = false;
    assert.equal(reviews, 10);
    const { week: stats, history } = prefs.advisorReport(id);
    assert.equal(history.recent.length, 10);
    assert.equal(history.counts.applied, 1);
    assert.equal(history.counts.unknown, 7);
    assert.equal(
      history.recent.find((r) => r.reported === "applied")?.stage,
      "implementation",
    );
    assert.ok(
      history.recent.some(
        (r) => r.stage === "consultation" && r.preset === "architect",
      ),
    );
    assert.doesNotMatch(
      JSON.stringify(history),
      /LOCAL_CODE_SAMPLE|MISSING_PRIVATE_FILE|POST_REVIEW_OK|PRIVATE_QUESTION/,
    );
    assert.equal(stats.calls, 10);
    assert.equal(stats.success, 8);
    assert.equal(stats.output, 40);
    prefs.favorite(id, "gpt-6.3-astra", false);
    assert.equal(prefs.advisor(id), undefined);
    assert.deepEqual(await ctx.llm.listModels(provider), []);
    assert.equal((await client.logout(true)).revoked, true);
    assert.equal(await store.read(), null);
    assert.deepEqual(calls, [
      "authorization_code",
      "refresh_token",
      "catalog",
      "responses",
      "revoke",
    ]);
    console.log("PASS signed session");
  } finally {
    globalThis.fetch = original;
    await store.write(null);
  }
}
