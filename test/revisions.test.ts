import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { Catalog } from "../src/plugin/catalog.ts";
import { RevisionFeed, watchPreferences } from "../src/plugin/refresh.ts";
import { parseRequest, requestHeaders } from "../src/plugin/contract.ts";
import { preferences } from "../src/plugin/preferences.ts";
import { controls, dispatch } from "../src/plugin/panel.ts";
import { watchEvents } from "../src/client/events.ts";

test("revision waits are opt-in, account-bound and limited to nonnegative safe integers", () => {
  const headers = requestHeaders("revision", "work");
  assert.equal(parseRequest(headers, "work").since, undefined);
  assert.equal(
    parseRequest(requestHeaders("revision", "work", "", "", false, 0), "work")
      .since,
    0,
  );
  for (const since of [
    "-1",
    "1e2",
    " 1",
    "00",
    "1.2",
    "9007199254740992",
    ["1"],
  ]) {
    assert.throws(
      () => parseRequest({ ...headers, "x-connect-since": since }, "work"),
      /INVALID_REQUEST/,
    );
  }
  assert.throws(
    () => parseRequest({ ...headers, "x-connect-since": "0" }, "other"),
    /SESSION_CHANGED/,
  );
  assert.throws(
    () =>
      parseRequest(
        { ...headers, "x-connect-action": "status", "x-connect-since": "0" },
        "work",
      ),
    /INVALID_REQUEST/,
  );
});

test("a single sample updates multiple readers without retaining aborted observers", async () => {
  let value = 0,
    reads = 0;
  const changes = new RevisionFeed(() => {
    reads++;
    return value;
  });
  const first = new AbortController(),
    next = new AbortController();
  const a = changes.wait(0, first.signal);
  const b = changes.wait(0, next.signal);
  const c = changes.wait(0, next.signal);
  first.abort();
  await assert.rejects(a, { name: "AbortError" });
  const before = reads;
  value++;
  changes.changed();
  assert.deepEqual(await Promise.all([b, c]), [1, 1]);
  assert.equal(reads, before + 1);
  changes.changed();
  assert.equal(reads, before + 1);
  assert.equal(await changes.wait(0, next.signal), 1);
  const last = changes.wait(1, next.signal);
  changes.close();
  await assert.rejects(last, { name: "AbortError" });
  await assert.rejects(changes.wait(1, next.signal), { name: "AbortError" });
});

test("an idle wait returns on deadline and frees its slot for another panel", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const feed = new RevisionFeed(() => 4);
  const signal = new AbortController().signal;
  const pending = Array.from({ length: 4 }, () => feed.wait(4, signal));
  assert.equal(await feed.wait(4, signal), 4);
  t.mock.timers.tick(15000);
  assert.deepEqual(await Promise.all(pending), [4, 4, 4, 4]);
  const last = feed.wait(4, signal);
  feed.close();
  await assert.rejects(last, { name: "AbortError" });
});

test("typed dispatch publishes committed budget edits and external model changes without refetching", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "connect-revisions-"));
  const prefs = preferences(dir, true),
    other = preferences(dir, true);
  let gets = 0;
  const catalog = new Catalog(
    async () => ({ scope: "work", access: "fixture" }),
    async () => {
      gets++;
      return Response.json({
        models: [{ slug: "m", visibility: "list", context_window: 8192 }],
      });
    },
  );
  const feed = new RevisionFeed(() => prefs.revision("work"));
  t.after(() => {
    feed.close();
    catalog.dispose();
    prefs.close();
    other.close();
    rmSync(dir, { force: true, recursive: true });
  });
  catalog.revision = () => feed.sample();
  catalog.options = () => prefs.options("work");
  await catalog.snapshot();
  const updated = catalog.updated;
  const ui = controls(
    { begin: async () => ({ status: "cancelled" }), cancel: () => {} },
    catalog,
  );
  const send = (headers: ReturnType<typeof requestHeaders>) =>
    dispatch(
      parseRequest(headers, "work"),
      new AbortController().signal,
      ui,
      "work",
      prefs,
      feed,
    );
  const revision = (since?: number) =>
    send(requestHeaders("revision", "work", "", "", false, since));
  assert.equal(await revision(), 0);
  const first = revision(0);
  await assert.rejects(
    send(requestHeaders("budget", "work", "7", '{"dayRequests":-1}')),
    /INVALID_REQUEST/,
  );
  assert.equal(await revision(), 0);
  await send(requestHeaders("budget", "work", "7", '{"dayRequests":4}'));
  const saved = prefs.revision("work");
  assert.ok(saved > 0);
  assert.equal(await first, saved);
  const second = revision(saved);
  other.configure("other", "m", { context: 42 });
  catalog.syncPreferences();
  other.configure("work", "m", { context: 4096 });
  catalog.syncPreferences();
  assert.equal(await second, prefs.revision("work"));
  assert.equal((await catalog.prepare("m")).model.context?.contextWindow, 4096);
  assert.equal(catalog.advertised("m")?.context?.contextWindow, 8192);
  assert.equal(catalog.updated, updated);
  assert.equal(gets, 1);
});

test("forget notifies other profiles even without prefs or model options", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "connect-forget-"));
  const reader = preferences(dir, true),
    writer = preferences(dir, true);
  const feed = new RevisionFeed(() => reader.revision("work"));
  t.after(() => {
    feed.close();
    reader.close();
    writer.close();
    rmSync(dir, { recursive: true, force: true });
  });
  for (const seed of [
    () => writer.preset("work", "task", "model", {}),
    () => writer.budget("work", { dayRequests: 2 }),
    () => writer.observeCatalog("work", []),
    () => writer.record("work", "model", { outcome: "failed", elapsedMs: 1 }),
  ]) {
    seed();
    const before = feed.sample();
    const pending = feed.wait(before, new AbortController().signal);
    writer.forget("work");
    const after = feed.sample();
    assert.ok(after > before);
    assert.equal(await pending, after);
    assert.equal(reader.revision("other"), 0);
    writer.forget("work");
    assert.equal(feed.sample(), after);
  }
});

test("idle profiles back off, active waits resume polling and local changes fan out only to their account", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let reads = 0,
    value = 0;
  const profile = (account: string) => {
    const c = new Catalog(async () => null);
    const feed = new RevisionFeed(() => {
      reads++;
      return value;
    }, account);
    const stop = watchPreferences(c, feed);
    t.after(() => {
      stop();
      feed.close();
    });
    return feed;
  };
  const a = profile("work"),
    b = profile("work"),
    other = profile("other");
  for (let i = 0; i < 15; i++) t.mock.timers.tick(2000);
  assert.ok(reads <= 12);
  const signal = new AbortController().signal;
  const next = b.wait(0, signal);
  const before = reads;
  value++;
  a.changed();
  assert.equal(reads, before + 2);
  assert.equal(await next, 1);
  const outside = other.wait(1, signal);
  value++;
  t.mock.timers.tick(2000);
  assert.equal(await outside, 2);
});

test("RevisionFeed.subscribe fans out push updates up to its cap and cleans up on abort", () => {
  let current = 1;
  const feed = new RevisionFeed(() => current, "work");
  const seen: number[] = [];
  const ac = new AbortController();
  const unsub = feed.subscribe((v) => seen.push(v), ac.signal, 2);
  assert.ok(unsub);
  const second = feed.subscribe(() => {}, ac.signal, 2);
  assert.ok(second);
  assert.equal(feed.subscribe(() => {}, ac.signal, 2), null);
  current = 2;
  feed.sample();
  assert.deepEqual(seen, [2]);
  assert.equal(feed.current, 2);
  ac.abort();
  current = 3;
  feed.sample();
  assert.deepEqual(seen, [2]);
  feed.close();
});

test("watchEvents cancels and rejects oversized SSE buffers before parsing", async (t) => {
  let cancelled = false;
  t.mock.method(globalThis, "fetch", async () => {
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(40 * 1024).fill(97));
        controller.enqueue(new Uint8Array(40 * 1024).fill(98));
      },
      cancel() {
        cancelled = true;
      },
    });
    return new Response(stream, {
      status: 200,
      headers: { "content-type": "text/event-stream" },
    });
  });
  await assert.rejects(
    watchEvents("work", new AbortController().signal, () => {}),
    /SSE_UNAVAILABLE/,
  );
  assert.equal(cancelled, true);
});

test("RevisionFeed.sample isolates throwing listeners so remaining subscribers still receive updates", () => {
  let current = 1;
  const feed = new RevisionFeed(() => current, "work");
  const seen: number[] = [];
  const ac = new AbortController();
  feed.subscribe(() => {
    throw Error("broken socket");
  }, ac.signal);
  feed.subscribe((v) => seen.push(v), ac.signal);
  current = 2;
  assert.equal(feed.sample(), 2);
  assert.deepEqual(seen, [2]);
  feed.close();
});

test("watchEvents cancels stalled SSE streams after the idle watchdog expires", async (t) => {
  let cancelled = false;
  t.mock.method(globalThis, "fetch", async () => {
    const stream = new ReadableStream<Uint8Array>({
      cancel() {
        cancelled = true;
      },
    });
    return new Response(stream, {
      status: 200,
      headers: { "content-type": "text/event-stream" },
    });
  });
  await assert.rejects(
    watchEvents("work", new AbortController().signal, () => {}, 25),
    /SSE_UNAVAILABLE/,
  );
  assert.equal(cancelled, true);
});

test("watchEvents parses split CRLF/UTF-8 chunks, skips invalid events, resets idle watchdog on keepalive, and cancels non-SSE/aborted bodies", async (t) => {
  // 1) Split chunks + malformed JSON + non-safe-integer skipped + two events in one chunk
  {
    const enc = new TextEncoder();
    const seen: number[] = [];
    const utf8Comment = enc.encode(": 한글\r\n");
    const fetchMock = t.mock.method(globalThis, "fetch", async () => {
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(utf8Comment.subarray(0, 4));
          controller.enqueue(utf8Comment.subarray(4));
          controller.enqueue(enc.encode('data: {bad\r\n\r\ndata: {"revision":1.5}\r'));
          controller.enqueue(enc.encode('\n\r\ndata: {"revision":"2"}\n\ndata: {"revision":3}\n\ndata: {"revision":4}\r\n\r\n'));
          controller.close();
        },
      });
      return new Response(stream, {
        status: 200,
        headers: { "content-type": "text/event-stream; charset=utf-8" },
      });
    });
    await watchEvents("work", new AbortController().signal, (r) => seen.push(r));
    fetchMock.mock.restore();
    assert.deepEqual(seen, [3, 4]);
  }

  // 2) Keepalive ping resets idle watchdog so stream stays alive past a single interval
  {
    const enc = new TextEncoder();
    const seen: number[] = [];
    const fetchMock = t.mock.method(globalThis, "fetch", async () => {
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          setTimeout(() => controller.enqueue(enc.encode(": ping\n\n")), 25);
          setTimeout(() => {
            controller.enqueue(enc.encode('data: {"revision":9}\n\n'));
            controller.close();
          }, 55);
        },
      });
      return new Response(stream, {
        status: 200,
        headers: { "content-type": "text/event-stream" },
      });
    });
    await watchEvents("work", new AbortController().signal, (r) => seen.push(r), 45);
    fetchMock.mock.restore();
    assert.deepEqual(seen, [9]);
  }

  // 3) Non-SSE 200 body is cancelled and throws SSE_UNAVAILABLE
  {
    let cancelled = false;
    const fetchMock = t.mock.method(globalThis, "fetch", async () => {
      const stream = new ReadableStream<Uint8Array>({
        cancel() {
          cancelled = true;
        },
      });
      return new Response(stream, {
        status: 200,
        headers: { "content-type": "text/html" },
      });
    });
    await assert.rejects(
      watchEvents("work", new AbortController().signal, () => {}),
      /SSE_UNAVAILABLE/,
    );
    fetchMock.mock.restore();
    assert.equal(cancelled, true);
  }

  // 4) External abort cancels the active reader cleanly
  {
    let cancelled = false;
    const ac = new AbortController();
    const fetchMock = t.mock.method(globalThis, "fetch", async () => {
      const stream = new ReadableStream<Uint8Array>({
        cancel() {
          cancelled = true;
        },
      });
      return new Response(stream, {
        status: 200,
        headers: { "content-type": "text/event-stream" },
      });
    });
    const pending = watchEvents("work", ac.signal, () => {});
    setTimeout(() => ac.abort(), 10);
    await pending;
    fetchMock.mock.restore();
    assert.equal(cancelled, true);
  }
});
