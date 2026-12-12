import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createAssistantMessage,
  createSystemMessage,
  createToolResultMessage,
  ToolCallId,
  ReasoningEffortId,
  type GenerateOptions,
  type StreamChunk,
} from "@deepseek-ai/dsh-llm";
import {
  Catalog,
  provider,
  parseCatalog,
  request,
  type Session,
} from "../src/plugin/catalog.ts";
import { decode, payload } from "../src/plugin/responses.ts";
import { ConnectAdapter } from "../src/plugin/index.ts";
import { api } from "../src/plugin/auth.ts";

const id = "gpt-6.3-astra";
const row = {
  slug: id,
  display_name: "Astra",
  visibility: "list",
  context_window: 272000,
  supported_reasoning_levels: [{ effort: "low" }, { effort: "high" }],
  default_reasoning_level: "low",
};
const list = () => Response.json({ models: [row] });
const model = parseCatalog({ models: [row] })[0];
const auth = { scope: "test-1", access: "mock-1" };
const options: GenerateOptions = {
  provider,
  model: id,
  messages: [{ role: "user", content: [{ type: "text", text: "Hello" }] }],
};
const delta = (delta: string) => ({
  type: "response.output_text.delta",
  delta,
});
const done = (text: string) => ({
  type: "response.completed",
  response: {
    status: "completed",
    output: [{ type: "message", content: [{ type: "output_text", text }] }],
    usage: {
      input_tokens: 14,
      input_tokens_details: { cached_tokens: 10 },
      output_tokens: 5,
      output_tokens_details: { reasoning_tokens: 3 },
    },
  },
});
const wire = (event: unknown) =>
  new TextEncoder().encode("data: " + JSON.stringify(event) + "\r\n\r\n");
function stream(...events: unknown[]) {
  return new Response(
    new ReadableStream({
      start(c) {
        for (const e of events)
          for (const b of wire(e)) c.enqueue(Uint8Array.of(b));
        c.close();
      },
    }),
  );
}
const collect = (...events: unknown[]) =>
  Array.fromAsync(decode(stream(...events)));

test("visible unique models keep API order and advertise supported settings only", () => {
  const models = parseCatalog({
    models: [
      { ...row, visibility: "hide", slug: "secret" },
      row,
      row,
      { slug: "new-model", visibility: "list" },
    ],
  });
  assert.deepEqual(
    models.map((m) => m.id),
    [id, "new-model"],
  );
  assert.equal(models[0].context?.contextWindow, 272000);
  assert.equal(models[0].reasoning?.defaultEffort, "low");
  assert.equal(models[1].reasoning, undefined);
  assert.throws(() => parseCatalog({ data: [] }), { code: "INVALID_CATALOG" });
});
test("coalesced catalog lookup, six hour expiry and force refresh", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: 1 });
  let calls = 0;
  const catalog = new Catalog(
    async () => auth,
    async () => {
      calls++;
      return list();
    },
  );
  await Promise.all([catalog.snapshot(), catalog.snapshot()]);
  t.mock.timers.tick(6 * 3600000 - 1);
  await catalog.snapshot();
  assert.equal(calls, 1);
  t.mock.timers.tick(1);
  await catalog.snapshot();
  await catalog.snapshot(true);
  assert.equal(calls, 3);
});
test("same-account fallback excludes authorization errors, logout and account switch", async () => {
  let session: Session | null = auth,
    status = 200;
  const catalog = new Catalog(
    async () => session,
    async () => (status === 200 ? list() : new Response(null, { status })),
  );
  await catalog.snapshot();
  status = 503;
  assert.equal((await catalog.snapshot(true)).models.length, 1);
  status = 401;
  await assert.rejects(catalog.snapshot(true), { code: "AUTH" });
  status = 503;
  await assert.rejects(catalog.snapshot(), { code: "SERVER" });
  status = 200;
  await catalog.snapshot();
  session = { ...auth, scope: "different" };
  status = 503;
  await assert.rejects(catalog.snapshot(), { code: "SERVER" });
  session = null;
  assert.deepEqual((await catalog.snapshot()).models, []);
});
test("prepared calls reject sessions changed before dispatch", async () => {
  let session = auth;
  const adapter = new ConnectAdapter(
    false,
    new Catalog(
      async () => session,
      async () => list(),
    ),
  );
  const call = await adapter.prepareCall(provider, id);
  session = { scope: "different", access: "other" };
  await assert.rejects(Array.fromAsync(call.stream(options)), { code: "AUTH" });
});
test("stale catalog response cannot repopulate after logout", async () => {
  let session: Session | null = auth;
  const catalog = new Catalog(
    async () => session,
    async () => {
      session = null;
      return list();
    },
  );
  await assert.rejects(catalog.snapshot(), { code: "AUTH" });
  assert.equal((await catalog.snapshot()).models.length, 0);
});
test("history is stateless, system instructions become developer input, hidden reasoning is omitted", () => {
  const messages = [
    createSystemMessage("rules"),
    ...options.messages,
    createAssistantMessage({
      source: { provider, model: id },
      content: [
        { type: "reasoning", text: "private" },
        { type: "text", text: "Hello there" },
      ],
    }),
    ...options.messages,
  ];
  const body = payload(
    {
      ...options,
      messages,
      maxTokens: 10,
      temperature: 1,
      sessionId: "private" as GenerateOptions["sessionId"],
    },
    model,
  );
  assert.deepEqual(body, {
    input: [
      { role: "developer", content: "rules" },
      { role: "user", content: "Hello" },
      { role: "assistant", content: "Hello there" },
      { role: "user", content: "Hello" },
    ],
    model: id,
    store: false,
    stream: true,
    reasoning: { effort: "low" },
  });
  assert.throws(
    () =>
      payload(
        { ...options, reasoningEffort: ReasoningEffortId("other") },
        model,
      ),
    { code: "UNSUPPORTED_REASONING_EFFORT" },
  );
  assert.throws(() => payload({ ...options, stop: ["stop"] }, model), {
    code: "UNSUPPORTED_OPTION",
  });
});
test("unknown model fails before sending a prompt", async () => {
  const adapter = new ConnectAdapter(
    false,
    new Catalog(
      async () => auth,
      async (url) => {
        assert.equal(url, api + "/models");
        return list();
      },
    ),
  );
  await assert.rejects(
    adapter.stream({ ...options, model: "unknown" }).next(),
    { code: "UNKNOWN_MODEL" },
  );
});
test("first text becomes available before completion and duplicated done events are suppressed", async () => {
  let writer!: ReadableStreamDefaultController;
  const chunks = decode(
    new Response(
      new ReadableStream({
        start(c) {
          writer = c;
        },
      }),
    ),
  );
  writer.enqueue(wire(delta("안녕")));
  assert.equal((await chunks.next()).value.type, "block-start");
  assert.equal((await chunks.next()).value.text, "안녕");
  writer.enqueue(wire({ type: "response.output_text.done", text: "안녕!" }));
  writer.enqueue(wire(done("안녕!")));
  writer.close();
  const rest = await Array.fromAsync(chunks);
  assert.deepEqual(
    rest.map((c) => c.type),
    ["text-delta", "block-end", "usage", "finish"],
  );
  assert.deepEqual(rest[1], {
    type: "block-end",
    index: 0,
    block: { type: "text", text: "안녕!" },
  });
  assert.deepEqual(rest[2], {
    type: "usage",
    usage: {
      inputTokens: 4,
      outputTokens: 5,
      cacheReadTokens: 10,
      reasoningTokens: 3,
    },
  });
});
test("UTF-8 frames fragmented at every byte and completion-only fallback", async () => {
  const chunks = await collect(delta("한"), delta("글"), done("한글"));
  assert.deepEqual(chunks.at(-1), { type: "finish", reason: { kind: "stop" } });
  assert.equal((await collect(done("hello")))[1].type, "text-delta");
});
test("function call deduplication and history correlation", async () => {
  const item = {
    type: "function_call",
    name: "run_code",
    call_id: "test-id",
    arguments: '{"code":"1+1"}',
  };
  const chunks = await collect(
    { type: "response.output_item.done", item },
    {
      type: "response.completed",
      response: { status: "completed", output: [item] },
    },
  );
  assert.equal(chunks.filter((c) => c.type === "tool-call-delta").length, 1);
  assert.deepEqual(chunks.at(-1), {
    type: "finish",
    reason: { kind: "tool-calls" },
  });
  const end = chunks[2] as Extract<StreamChunk, { type: "block-end" }>;
  const messages = [
    createAssistantMessage({
      source: { provider, model: id },
      content: [end.block],
    }),
    createToolResultMessage({
      callId: ToolCallId("test-id"),
      isError: false,
      content: [{ type: "text", text: "2" }],
    }),
  ];
  assert.deepEqual(payload({ ...options, messages }, model).input, [
    item,
    { type: "function_call_output", call_id: "test-id", output: "2" },
  ]);
});
test("terminal text must match an already closed output part", async () => {
  const first = { type: "response.output_text.done", text: "A" };
  const item = {
    type: "response.output_item.done",
    item: { type: "message", content: [{ type: "output_text", text: "A" }] },
  };
  for (const terminal of [first, item]) {
    await assert.rejects(collect(terminal, done("B")), {
      code: "MALFORMED_RESPONSE",
    });
  }
  await assert.rejects(collect(first, { ...first, text: "B" }, done("A")), {
    code: "MALFORMED_RESPONSE",
  });
});
test("partial, failed and malformed streams never finish successfully", async () => {
  await assert.rejects(collect(delta("partial")), { code: "STREAM_CLOSED" });
  await assert.rejects(collect({ type: "response.failed" }), {
    code: "INVALID_RESPONSE",
  });
  await assert.rejects(Array.fromAsync(decode(new Response("data: {\n\n"))), {
    code: "MALFORMED_RESPONSE",
  });
  const limited = await collect({
    type: "response.incomplete",
    response: {
      output: [],
      incomplete_details: { reason: "max_output_tokens" },
    },
  });
  assert.deepEqual(limited.at(-1), {
    type: "finish",
    reason: { kind: "max-tokens" },
  });
});
test("request destination, attribution, error redaction and abort", async () => {
  const send: typeof fetch = async (url, init) => {
    assert.equal(url, api + "/responses");
    assert.equal(init?.redirect, "error");
    assert.ok(new Headers(init?.headers).get("user-agent"));
    assert.equal(
      new Headers(init?.headers).get("authorization"),
      "Bearer mock-1",
    );
    return new Response("private error", { status: 429 });
  };
  await assert.rejects(request("responses", auth.access, send, undefined, {}), {
    code: "RATE_LIMIT",
    message: "ChatGPT responses HTTP 429",
  });
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(
    new Catalog(async () => auth, send).resolve(id, controller.signal),
    { name: "AbortError" },
  );
});

test("aborting a stalled stream cancels the body without a finish event", async () => {
  const controller = new AbortController();
  let cancelled = false;
  const source = new ReadableStream({
    cancel() {
      cancelled = true;
    },
  });
  const read = decode(new Response(source), controller.signal).next();
  controller.abort();
  await assert.rejects(read, { name: "AbortError" });
  assert.equal(cancelled, true);
});
test("a stale refresh failure does not re-expose another session catalog", async () => {
  let user: Session | null = auth,
    fail = false;
  const catalog = new Catalog(
    async () => user,
    async () => {
      if (fail) {
        user = null;
        return new Response(null, { status: 503 });
      }
      return list();
    },
  );
  await catalog.snapshot();
  fail = true;
  await assert.rejects(catalog.snapshot(true), { code: "AUTH" });
  assert.deepEqual((await catalog.snapshot()).models, []);
});
test("old unauthorized streams cannot discard the current account catalog", async () => {
  let count = 0;
  const catalog = new Catalog(
    async () => auth,
    async () => {
      count++;
      return list();
    },
  );
  await catalog.snapshot();
  catalog.clear("other");
  await catalog.snapshot();
  assert.equal(count, 1);
  catalog.clear(auth.scope);
  await catalog.snapshot();
  assert.equal(count, 2);
});

test("a stale catalog expires after one minute and a successful refresh restores the normal lifetime", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: 1000 });
  let calls = 0;
  const catalog = new Catalog(
    async () => auth,
    async () => {
      calls++;
      if (calls === 1) return list();
      if (calls === 2)
        return new Response(null, {
          status: 503,
          headers: { "retry-after": "60" },
        });
      return Response.json({ models: [{ ...row, slug: "replacement" }] });
    },
  );
  t.after(() => catalog.dispose());
  await catalog.snapshot();
  const lastSuccess = catalog.updated;
  assert.equal(lastSuccess, 1000);
  t.mock.timers.tick(6 * 3600000);
  assert.equal((await catalog.snapshot()).models[0].id, id);
  assert.equal(catalog.stale, true);
  assert.equal(catalog.updated, lastSuccess);
  assert.equal(calls, 2);
  t.mock.timers.tick(59999);
  assert.equal((await catalog.resolve(id)).model.id, id);
  assert.equal(calls, 2);
  t.mock.timers.tick(1);
  const recovered = await Promise.all([catalog.snapshot(), catalog.snapshot()]);
  assert.equal(calls, 3);
  for (const result of recovered)
    assert.deepEqual(
      result.models.map((m) => m.id),
      ["replacement"],
    );
  assert.equal(catalog.stale, false);
  assert.equal(catalog.updated, Date.now());
  assert.equal(catalog.advertised(id), undefined);
  t.mock.timers.tick(6 * 3600000 - 1);
  assert.equal((await catalog.snapshot()).models[0].id, "replacement");
  assert.equal(calls, 3);
  t.mock.timers.tick(1);
  await catalog.snapshot();
  assert.equal(calls, 4);
});
