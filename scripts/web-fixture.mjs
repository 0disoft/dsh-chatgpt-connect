// Installed in the isolated browser test profile only.
import assert from "node:assert/strict";
import { homedir } from "node:os";
import { resolve } from "node:path";
export function apply(ctx) {
  assert.match(homedir(), /cgpc-browser-/);
  assert.equal(homedir(), resolve(process.env.DSH_HOME, ".."));
  const real = globalThis.fetch;
  ctx.effect(() => {
    globalThis.fetch = async (input, init) => {
      const url = new URL(input.url ?? input);
      if (url.hostname === "auth.openai.com") {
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
            supported_reasoning_levels: ["low", "medium", "high"],
            visibility: "list",
          })),
        });
      assert.equal(url.pathname, "/v1/responses");
      const body = JSON.parse(init.body);
      assert.equal(body.model, "gpt-6.3-sol");
      assert.equal(body.input.length, 1);
      const text = body.input[0].content.match(/OK-[0-9a-f]{8}$/)[0];
      return new Response(
        "data: " +
          JSON.stringify({
            type: "response.completed",
            response: {
              status: "completed",
              output: [
                { type: "message", content: [{ type: "output_text", text }] },
              ],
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
