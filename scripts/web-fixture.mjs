import { generateKeyPairSync, sign } from "node:crypto";
// Installed in the isolated browser test profile only.
import assert from "node:assert/strict";
import { homedir } from "node:os";
import { resolve } from "node:path";
export function apply(ctx) {
  assert.match(homedir(), /cgpc-browser-/);
  assert.equal(homedir(), resolve(process.env.DSH_HOME, ".."));
  if (process.env.CGPC_DESKTOP_TEST === "1") {
    ctx.on("webserver/request", async (req, res, next) => {
      if (
        req.url === "/chatgpt-connect/settings" &&
        req.headers["x-chatgpt-desktop"] === "1"
      ) {
        delete req.headers.origin;
        res.setHeader("x-test-origin-removed", "1");
      }
      await next();
    });
  }
  const { publicKey, privateKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  const encode = (value) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const real = globalThis.fetch;
  ctx.effect(() => {
    globalThis.fetch = async (input, init) => {
      const url = new URL(input.url ?? input);
      if (url.hostname === "auth.openai.com") {
        if (url.pathname === "/.well-known/jwks.json")
          return Response.json({
            keys: [
              {
                ...publicKey.export({ format: "jwk" }),
                kid: "test",
                alg: "RS256",
              },
            ],
          });
        if (url.pathname === "/api/accounts/oauth/token") {
          assert.equal(init.body.get("client_id"), "added-client");
          const body =
            encode({ alg: "RS256", kid: "test" }) +
            "." +
            encode({
              iss: "https://auth.openai.com",
              sub: "added-sub",
              aud: "added-client",
              nonce: init.body.get("code"),
              email: "added@example.com",
              exp: Math.floor(Date.now() / 1000) + 300,
            });
          return Response.json({
            id_token:
              body +
              "." +
              sign("RSA-SHA256", Buffer.from(body), privateKey).toString(
                "base64url",
              ),
            access_token: "test-access",
            refresh_token: "test-refresh",
            scope: "resource.invoke chatgpt.tokens.use.direct",
            token_type: "Bearer",
            expires_in: 3600,
          });
        }
        assert.equal(url.pathname, "/api/accounts/oauth/revoke");
        assert.equal(init.body.get("token"), "test-refresh");
        return new Response(null, { status: 200 });
      }
      if (url.hostname !== "api.openai.com") return real(input, init);
      assert.equal(init.headers.authorization, "Bearer test-access");
      if (url.pathname === "/v1/models")
        return Response.json({
          models: ["Astra", "Sol", "Terra"].map((name) => ({
            display_name: "GPT-6.3 " + name,
            slug: "gpt-6.3-" + name.toLowerCase(),
            context_window: 272000,
            input_modalities: name === "Sol" ? ["text", "image"] : ["text"],
            supported_reasoning_levels: ["low", "medium", "high"],
            visibility: "list",
          })),
        });
      assert.equal(url.pathname, "/v1/responses");
      const body = JSON.parse(init.body);
      assert.equal(body.model, "gpt-6.3-sol");
      const last = body.input.at(-1);
      let item;
      if (body.input[0].type === "additional_tools") {
        assert.equal(body.input[0].tools[0].name, "run_code");
        if (last.type === "function_call_output") {
          assert.equal(last.call_id, "call_probe");
          assert.match(last.output, /^OK-[0-9a-f]{8}$/);
          item = {
            type: "message",
            content: [{ type: "output_text", text: last.output }],
          };
        } else {
          assert.match(last.content, /Call run_code once/);
          item = {
            type: "function_call",
            call_id: "call_probe",
            name: "run_code",
            arguments: JSON.stringify({ code: "1+1", description: "probe" }),
          };
        }
      } else {
        assert.equal(body.input.length, 1);
        const text = body.input[0].content.match(/OK-[0-9a-f]{8}$/)[0];
        item = { type: "message", content: [{ type: "output_text", text }] };
      }
      return new Response(
        "data: " +
          JSON.stringify({
            type: "response.completed",
            response: {
              status: "completed",
              usage: {
                input_tokens: 1200,
                input_tokens_details: { cached_tokens: 900 },
                output_tokens: 150,
                output_tokens_details: { reasoning_tokens: 50 },
              },
              output: [item],
            },
          }) +
          "\n\n",
        { headers: { "Content-Type": "text/event-stream" } },
      );
    };
    return () => {
      globalThis.fetch = real;
    };
  });
}
