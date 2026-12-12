import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { api } from "../src/plugin/auth.ts";
import { Catalog } from "../src/plugin/catalog.ts";
import { checkModel } from "../src/plugin/check.ts";
const target = "custom-model";

// Exercise real HTTP and SSE framing without making an upstream request.
test("loopback catalog, function call and output replay", async (t) => {
  const paths: string[] = [];
  const server = createServer(async (req, res) => {
    paths.push(req.method + " " + req.url);
    if (req.headers.authorization !== "Bearer fixture") {
      res.writeHead(401).end();
      return;
    }
    if (req.url === "/v1/models") {
      res.setHeader("Content-Type", "application/json");
      res.end(
        JSON.stringify({ models: [{ slug: target, visibility: "list" }] }),
      );
      return;
    }
    let text = "";
    for await (const part of req) text += part;
    const body = JSON.parse(text);
    if (
      req.url !== "/v1/responses" ||
      body.model !== target ||
      body.store !== false ||
      body.stream !== true
    ) {
      res.writeHead(400).end();
      return;
    }
    const last = body.input.at(-1);
    const item =
      last.type === "function_call_output" && last.call_id === "call_mock"
        ? {
            type: "message",
            content: [{ type: "output_text", text: last.output }],
          }
        : {
            type: "function_call",
            call_id: "call_mock",
            name: "run_code",
            arguments: JSON.stringify({ code: "1+1", description: "probe" }),
          };
    res.setHeader("Content-Type", "text/event-stream");
    res.write('data: {"type":"response.created"}\n\n');
    res.end(
      "data: " +
        JSON.stringify({
          type: "response.completed",
          response: { status: "completed", output: [item] },
        }) +
        "\n\n",
    );
  });
  server.listen(0, "127.0.0.1");
  t.after(() => {
    server.close();
    server.closeAllConnections();
  });
  await once(server, "listening");
  const addr = server.address();
  assert.ok(addr && typeof addr !== "string");
  const catalog = new Catalog(
    async () => ({ scope: "mock", access: "fixture" }),
    async (url, options) => {
      assert.ok(url === api + "/models" || url === api + "/responses");
      return fetch(
        "http://127.0.0.1:" + addr.port + new URL(url).pathname,
        options,
      );
    },
  );
  assert.equal(await checkModel(catalog, target, true), true);
  assert.deepEqual(paths, [
    "GET /v1/models",
    "POST /v1/responses",
    "POST /v1/responses",
  ]);
});
