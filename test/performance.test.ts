import { test } from "node:test";
import assert from "node:assert/strict";
import { setImmediate as tick } from "node:timers/promises";
import { Catalog, provider } from "../src/plugin/catalog.ts";
import { ConnectAdapter } from "../src/plugin/index.ts";
import { nextDelay, watchCatalog } from "../src/plugin/refresh.ts";
import { sendOnce } from "../src/plugin/transport.ts";
import { decode } from "../src/plugin/stream.ts";
import { usage } from "../src/plugin/usage.ts";

const model = "demo";
const auth = { access: "mock", scope: "fixture" };
const list = () =>
  Response.json({ models: [{ slug: model, visibility: "list" }] });
const output = () =>
  new Response(
    'data: {"type":"response.completed","response":{"status":"completed","output":[{"type":"message","content":[{"type":"output_text","text":"ok"}]}]}}\n\n',
  );
test("warm preparation reuses only metadata and dispatch verifies live credentials", async () => {
  let reads = 0,
    posts = 0,
    session = { ...auth };
  const catalog = new Catalog(
    async () => {
      reads++;
      return session;
    },
    async (_, init) => {
      if (init?.method === "GET") return list();
      assert.equal(
        new Headers(init?.headers).get("authorization"),
        "Bearer fresh",
      );
      posts++;
      return output();
    },
  );
  const adapter = new ConnectAdapter(false, catalog);
  await catalog.snapshot();
  assert.equal(reads, 2);
  reads = 0;
  const prepared = await adapter.prepareCall(provider, model);
  assert.equal(reads, 0);
  session = { ...auth, access: "fresh" };
  const stream = () =>
    Array.fromAsync(prepared.stream({ model, provider, messages: [] }));
  await Promise.all(Array.from({ length: 16 }, stream));
  assert.equal(reads, 1);
  assert.equal(posts, 16);
  await stream();
  assert.equal(reads, 2);
  session = { ...auth, scope: "new" };
  await assert.rejects(stream(), { code: "AUTH" });
  assert.equal(posts, 17);
});
test("one abort cannot cancel the other catalog reader", async () => {
  const started = Promise.withResolvers<void>(),
    gate = Promise.withResolvers<Response>();
  let calls = 0;
  let signal: AbortSignal | undefined;
  const c = new Catalog(
    async () => auth,
    async (_, init) => {
      calls++;
      signal = init!.signal!;
      started.resolve();
      return gate.promise;
    },
  );
  const a = new AbortController(),
    b = new AbortController();
  const first = c.resolve(model, a.signal),
    second = c.resolve(model, b.signal);
  await started.promise;
  await tick();
  a.abort();
  await assert.rejects(first, { name: "AbortError" });
  assert.equal(signal?.aborted, false);
  gate.resolve(list());
  assert.equal((await second).model.id, model);
  assert.equal(calls, 1);
});
test("last reader cancels, late completion cannot overwrite the replacement lookup", async () => {
  const started = Promise.withResolvers<void>(),
    gate = Promise.withResolvers<Response>();
  let calls = 0;
  let signal: AbortSignal | undefined;
  const c = new Catalog(
    async () => auth,
    async (_, init) => {
      if (++calls > 1) return list();
      signal = init!.signal!;
      started.resolve();
      return gate.promise;
    },
  );
  const a = new AbortController();
  const first = c.resolve(model, a.signal);
  await started.promise;
  a.abort();
  await assert.rejects(first, { name: "AbortError" });
  assert.equal(signal?.aborted, true);
  await c.resolve(model);
  gate.resolve(Response.json({ models: [] }));
  await tick();
  assert.equal((await c.resolve(model)).model.id, model);
  assert.equal(calls, 2);
});
test("logout invalidates a read waiting on the keyring", async () => {
  const gate = Promise.withResolvers<typeof auth>();
  let sends = 0;
  const c = new Catalog(
    () => gate.promise,
    async () => {
      sends++;
      return list();
    },
  );
  const pending = c.snapshot();
  c.clear();
  gate.resolve(auth);
  await assert.rejects(pending, { code: "AUTH" });
  assert.equal(sends, 0);
});
test("cancellation while reading credentials never starts discovery", async () => {
  const gate = Promise.withResolvers<typeof auth>();
  let sends = 0;
  const c = new Catalog(
    () => gate.promise,
    async () => {
      sends++;
      return list();
    },
  );
  const a = new AbortController();
  const pending = c.resolve(model, a.signal);
  a.abort();
  await assert.rejects(pending, { name: "AbortError" });
  gate.resolve(auth);
  await tick();
  assert.equal(sends, 0);
});
test("parallel rejections share one token rotation and stop at scope change", async () => {
  const gate = Promise.withResolvers<typeof auth>();
  let rotations = 0;
  const c = new Catalog(
    async (rejected) => {
      if (!rejected) return auth;
      rotations++;
      return gate.promise;
    },
    async () => list(),
  );
  await c.snapshot();
  const tasks = Array.from({ length: 15 }, () => c.recover(auth));
  assert.equal(rotations, 1);
  c.clear();
  gate.resolve({ ...auth, access: "fresh" });
  assert.deepEqual(await Promise.all(tasks), Array(15).fill(null));
});
test("refresh deadlines are bounded by renewal, catalog expiry and backoff", () => {
  assert.equal(nextDelay(142000, 500000, 0, 1000), 21000);
  assert.equal(nextDelay(500000, 12000, 0, 1000), 11000);
  assert.equal(nextDelay(500000, undefined, 0, 1000), 180000);
  assert.equal(nextDelay(undefined, undefined, 1), 15000);
  assert.equal(nextDelay(undefined, undefined, 30), 300000);
});
test("refresh loop backs off, resets after success and stops on disposal", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1 });
  let reads = 0,
    warnings = 0;
  const c = new Catalog(async () => {
    if (++reads <= 2) throw Error();
    return null;
  });
  const dispose = watchCatalog(c, () => warnings++);
  for (const [ms, expected] of [
    [60000, 1],
    [14999, 1],
    [1, 2],
    [30000, 3],
    [59999, 3],
    [1, 4],
  ]) {
    t.mock.timers.tick(ms);
    await tick();
    assert.equal(reads, expected);
  }
  assert.equal(warnings, 1);
  dispose();
  t.mock.timers.tick(300000);
  await tick();
  assert.equal(reads, 4);
});
test("transport never follows redirects or retries a timed-out POST", async () => {
  let calls = 0;
  await assert.rejects(
    sendOnce(
      async (_, init) => {
        calls++;
        assert.equal(init?.redirect, "error");
        throw new DOMException("private", "TimeoutError");
      },
      "https://example.invalid",
      { method: "POST" },
      500,
    ),
    /^Error: TIMEOUT$/,
  );
  assert.equal(calls, 1);
});
test("batched Unicode deltas preserve order and validate final suffix", async () => {
  const parts = Array.from({ length: 513 }, (_, i) => "한🙂" + i);
  const full = parts.join("") + "끝";
  const events = [
    ...parts.map((delta) => ({ type: "response.output_text.delta", delta })),
    { type: "response.output_text.done", text: full },
    {
      type: "response.completed",
      response: { status: "completed", output: [] },
    },
  ];
  const chunks = await Array.fromAsync(
    decode(
      new Response(
        events.map((e) => "data: " + JSON.stringify(e) + "\n\n").join(""),
      ),
    ),
  );
  assert.equal(
    chunks.map((c) => (c.type === "text-delta" ? c.text : "")).join(""),
    full,
  );
  assert.equal(chunks.filter((c) => c.type === "block-end").length, 1);
});
test("token accounting rejects impossible cached and reasoning totals", () => {
  for (const raw of [
    { input_tokens_details: { cached_tokens: 12 } },
    { output_tokens_details: { reasoning_tokens: 12 } },
  ])
    assert.throws(
      () => usage({ input_tokens: 10, output_tokens: 11, ...raw }),
      { code: "MALFORMED_RESPONSE" },
    );
});
