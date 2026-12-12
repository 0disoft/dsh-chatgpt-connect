import { test } from "node:test";
import assert from "node:assert/strict";
import { monitor, limits } from "../src/plugin/timing.ts";
import { request, retryDelay } from "../src/plugin/http.ts";
import { retrySeconds } from "../src/plugin/errors.ts";
import { Catalog, provider } from "../src/plugin/catalog.ts";
import { decode, generate } from "../src/plugin/responses.ts";
import type { Attempt } from "../src/plugin/meter.ts";
const auth = { scope: "fixture", access: "dummy" };
const opts = { provider, model: "x", messages: [] };
const list = () =>
  Response.json({ models: [{ slug: "x", visibility: "list" }] });
const frame = (event: unknown) => "data: " + JSON.stringify(event) + "\n\n";

for (const phase of ["headers", "first", "idle", "total"] as const)
  test("deadline aborts " + phase + " independently", async () => {
    const controller = new AbortController();
    const clock = monitor(controller.signal, { ...limits, [phase]: 8 });
    if (phase !== "headers") clock.headers();
    if (phase === "idle" || phase === "total") {
      clock.event();
      clock.event();
    }
    if (phase === "headers")
      await assert.rejects(
        request(
          "responses",
          "mock",
          async (_, init) =>
            new Promise((_, reject) =>
              init!.signal!.addEventListener("abort", () => reject(Error())),
            ),
          clock.signal,
          {},
        ),
        { code: "TIMEOUT" },
      );
    else
      await assert.rejects(
        Array.fromAsync(
          decode(new Response(new ReadableStream()), clock.signal),
        ),
        { code: "TIMEOUT" },
      );
    assert.equal(clock.snapshot().stage, phase);
    assert.equal(controller.signal.aborted, false);
    clock.close();
  });
test("429 accepts bounded seconds and HTTP date without reflecting invalid headers", async () => {
  const now = Date.UTC(2026, 0, 1);
  assert.equal(retryDelay(new Date(now + 31000).toUTCString(), now), 31000);
  for (const value of [
    "0",
    "-1",
    "9e2",
    "1.3",
    "9999999999",
    "hidden",
    new Date(now - 1).toUTCString(),
  ])
    assert.equal(retryDelay(value, now), undefined);
  let posts = 0;
  await assert.rejects(
    request(
      "responses",
      "mock",
      async () => {
        posts++;
        return new Response(null, {
          status: 429,
          headers: { "Retry-After": "31" },
        });
      },
      undefined,
      {},
    ),
    (e) => {
      assert.equal(retrySeconds(e), 31);
      assert.match(String(e), /Retry after 31 s/);
      return true;
    },
  );
  assert.equal(posts, 1);
});
test("model discovery retries transient GET once and respects server backoff", async () => {
  let reads = 0;
  const c = new Catalog(
    async () => auth,
    async () => (++reads === 1 ? new Response(null, { status: 503 }) : list()),
  );
  await c.resolve("x");
  assert.equal(reads, 2);
  const b = new Catalog(
    async () => auth,
    async () => {
      reads++;
      return new Response(null, {
        status: 503,
        headers: { "retry-after": "10" },
      });
    },
  );
  await assert.rejects(b.resolve("x"), { code: "SERVER" });
  assert.equal(reads, 3);
});
test("broken stream retains text and never releases pending tool or replays POST", async () => {
  const attempts: Attempt[] = [];
  let posts = 0;
  const c = new Catalog(
    async () => auth,
    async (_, init) => {
      if (!init?.body) return list();
      posts++;
      let sent = false;
      return new Response(
        new ReadableStream({
          pull(controller) {
            if (sent) return;
            fail = () => controller.error(Error("private-detail"));
            sent = true;
            controller.enqueue(
              new TextEncoder().encode(
                frame({
                  type: "response.output_text.delta",
                  delta: "partial",
                }) +
                  frame({
                    type: "response.output_item.added",
                    output_index: 1,
                    item: {
                      type: "function_call",
                      call_id: "id",
                      name: "read",
                      arguments: "{",
                    },
                  }),
              ),
            );
          },
        }),
      );
    },
  );
  c.onAttempt = (_, a) => attempts.push(a);
  const chunks: string[] = [];
  let fail: () => void;
  await assert.rejects(
    async () => {
      for await (const chunk of generate(c, {
        ...opts,
        tools: [
          { name: "read", description: "read", parameters: { type: "object" } },
        ],
      })) {
        chunks.push(chunk.type);
        if (chunk.type === "tool-call-delta") fail();
      }
    },
    { code: "STREAM_CLOSED" },
  );
  assert.ok(chunks.includes("text-delta"));
  assert.ok(chunks.includes("tool-call-delta"));
  assert.ok(!chunks.includes("block-end"));
  assert.equal(posts, 1);
  assert.equal(attempts.length, 1);
  assert.equal(attempts[0].stage, "idle");
  assert.equal(attempts[0].outcome, "failed");
  assert.ok(attempts[0].textMs! >= attempts[0].firstMs!);
});
test("SSE errors report only recognized categories", async () => {
  for (const [code, expected] of [
    ["server_error", "SERVER"],
    ["rate_limit_exceeded", "RATE_LIMIT"],
    ["invalid_request_error", "INVALID_REQUEST"],
    ["secret", "INVALID_RESPONSE"],
  ]) {
    await assert.rejects(
      Array.fromAsync(
        decode(
          new Response(
            frame({ type: "response.failed", response: { error: { code } } }),
          ),
        ),
      ),
      { code: expected },
    );
  }
});

test("user cancellation after first text stops the reader and records once", async () => {
  const attempts: Attempt[] = [];
  const controller = new AbortController();
  const stopped = Promise.withResolvers<void>();
  const c = new Catalog(
    async () => auth,
    async (_, init) =>
      init?.body
        ? new Response(
            new ReadableStream({
              start(s) {
                s.enqueue(
                  new TextEncoder().encode(
                    frame({
                      type: "response.output_text.delta",
                      delta: "hello",
                    }),
                  ),
                );
              },
              cancel() {
                stopped.resolve();
              },
            }),
          )
        : list(),
  );
  c.onAttempt = (_, a) => attempts.push(a);
  const it = generate(c, { ...opts, signal: controller.signal });
  assert.equal((await it.next()).value?.type, "block-start");
  assert.equal((await it.next()).value?.type, "text-delta");
  const pending = it.next();
  controller.abort();
  await assert.rejects(pending, { name: "AbortError" });
  await stopped.promise;
  assert.equal(attempts.length, 1);
  assert.equal(attempts[0].outcome, "cancelled");
  assert.equal(attempts[0].stage, "idle");
});

test("a changed registration prevents a transient catalog retry", async () => {
  let reads = 0;
  let current = auth;
  const c = new Catalog(
    async () => current,
    async () => {
      reads++;
      current = { scope: "next", access: "next" };
      return new Response(null, { status: 502 });
    },
  );
  await assert.rejects(c.resolve("x"), { code: "AUTH" });
  assert.equal(reads, 1);
});

for (const phase of ["headers", "first", "idle", "total"] as const) {
  test(
    "generate releases a stalled " +
      phase +
      " request and records only one failure",
    async (t) => {
      t.mock.timers.enable({ apis: ["setTimeout"] });
      const caller = new AbortController();
      const attempts: Attempt[] = [];
      const emitted: string[] = [];
      let posts = 0;
      let transport: AbortSignal | undefined;
      let cancelled = false;
      const c = new Catalog(
        async () => auth,
        async (_, init) => {
          if (!init?.body) return list();
          posts++;
          const signal = init.signal;
          assert.ok(signal);
          transport = signal;
          if (phase === "headers")
            return new Promise<Response>((_, reject) =>
              signal.addEventListener("abort", () => reject(signal.reason), {
                once: true,
              }),
            );
          return new Response(
            new ReadableStream({
              start(stream) {
                if (phase === "idle" || phase === "total")
                  stream.enqueue(
                    new TextEncoder().encode(
                      frame({
                        type: "response.output_text.delta",
                        delta: "partial",
                      }),
                    ),
                  );
              },
              cancel() {
                cancelled = true;
              },
            }),
          );
        },
      );
      c.onAttempt = (_, attempt) => attempts.push(attempt);
      // For the total case, put the absolute deadline before the first idle expiry.
      const total = limits.total;
      if (phase === "total") limits.total = limits.idle - 1;
      try {
        const result = assert.rejects(
          async () => {
            for await (const chunk of generate(c, {
              ...opts,
              signal: caller.signal,
            }))
              emitted.push(chunk.type);
          },
          { code: "TIMEOUT" },
        );
        await new Promise<void>((resolve) => setImmediate(resolve));
        assert.ok(transport);
        assert.deepEqual(
          emitted,
          phase === "idle" || phase === "total"
            ? ["block-start", "text-delta"]
            : [],
        );
        t.mock.timers.tick(limits[phase] - 1);
        assert.equal(transport.aborted, false);
        assert.equal(attempts.length, 0);
        t.mock.timers.tick(1);
        assert.equal(transport.aborted, true);
        await result;
        assert.equal(caller.signal.aborted, false);
        assert.equal(posts, 1);
        assert.equal(cancelled, phase !== "headers");
        assert.equal(emitted.includes("finish"), false);
        assert.deepEqual(
          attempts.map((a) => [a.outcome, a.stage]),
          [["failed", phase]],
        );
        await c.exclusiveChange(async () => {});
      } finally {
        limits.total = total;
        caller.abort();
        c.dispose();
      }
    },
  );
}

test("catalog body failures use the same single retry as request failures", async () => {
  const broken = (error: Error) =>
    new Response(
      new ReadableStream({
        start(c) {
          c.error(error);
        },
      }),
    );
  for (const failure of [
    new TypeError("terminated"),
    new DOMException("deadline", "TimeoutError"),
  ]) {
    let reads = 0;
    const c = new Catalog(
      async () => auth,
      async (_, init) => {
        assert.equal(init?.method, "GET");
        return ++reads === 1 ? broken(failure) : list();
      },
    );
    assert.equal((await c.resolve("x")).model.id, "x");
    assert.equal(reads, 2);
  }
  let reads = 0;
  const b = new Catalog(
    async () => auth,
    async () =>
      ++reads === 1
        ? new Response(null, { status: 502 })
        : broken(new TypeError("terminated")),
  );
  await assert.rejects(b.resolve("x"), { code: "TRANSPORT" });
  assert.equal(reads, 2);
  let invalid = 0;
  const bad = new Catalog(
    async () => auth,
    async () => {
      invalid++;
      return new Response("{");
    },
  );
  await assert.rejects(bad.resolve("x"), { code: "INVALID_CATALOG" });
  assert.equal(invalid, 1);
});
