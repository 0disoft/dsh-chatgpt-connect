import { test } from "node:test";
import assert from "node:assert/strict";
import {
  panelRequests,
  confirmProfile,
  readJsonReply,
  withPanelDeadline,
} from "../src/client/requests.ts";

test("a user action preempts polling, rejects duplicate submissions and ignores a late poll", () => {
  const requests = panelRequests();
  const poll = requests.start(true);
  assert.ok(poll);
  const login = requests.start(false);
  assert.ok(login);
  assert.equal(poll.aborted, true);
  assert.equal(requests.start(false), undefined);
  assert.equal(requests.start(true), undefined);
  assert.equal(requests.finish(poll), false);
  assert.equal(requests.busy, true);
  assert.equal(login.aborted, false);
  assert.ok(requests.finish(login));
  assert.equal(requests.busy, false);
});

test("a remounted panel can read status without accepting results from the old handler", () => {
  const requests = panelRequests();
  const before = requests.start(false);
  assert.ok(before);
  requests.dispose();
  assert.ok(before.aborted);
  const after = requests.start(false);
  assert.ok(after);
  assert.ok(!requests.finish(before));
  assert.ok(requests.finish(after));
});

const view = (accountId: string) => ({
  accountId,
  connected: true,
  pending: false,
  models: [],
});
test("switch confirmation waits across a missing handler and a stale account", async () => {
  let reads = 0;
  const result = await confirmProfile(
    "work",
    new AbortController().signal,
    async () => {
      if (++reads === 1) throw Error("UNAVAILABLE");
      return view(reads === 2 ? "default" : "work");
    },
  );
  assert.equal(reads, 3);
  assert.equal(result.accountId, "work");
});

test("confirmation stops immediately on disposal or definitive errors", async () => {
  const owner = new AbortController();
  let reads = 0;
  await assert.rejects(
    confirmProfile("work", owner.signal, async () => {
      ++reads;
      owner.abort();
      return view("work");
    }),
    { name: "AbortError" },
  );
  await assert.rejects(
    confirmProfile("work", new AbortController().signal, async () => {
      ++reads;
      throw Error("INVALID_ACCOUNT");
    }),
    /INVALID_ACCOUNT/,
  );
  assert.equal(reads, 2);
});

test("a confirmation deadline never accepts the previous profile", async () => {
  await assert.rejects(
    confirmProfile(
      "work",
      new AbortController().signal,
      async () => view("default"),
      10,
    ),
    /SESSION_CHANGED/,
  );
});

test("stalled settings calls time out independently and never replay a write", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const owner = new AbortController();
  for (const [op, ms] of [
    ["transfer", 90000],
    ["revision", 30000],
    ["test-tool", 180000],
    ["budget", 90000],
  ] as const) {
    let calls = 0;
    const pending = withPanelDeadline(
      op,
      owner.signal,
      (signal) =>
        new Promise<void>((_, reject) => {
          calls++;
          signal.addEventListener(
            "abort",
            () => reject(new DOMException("Body aborted", "AbortError")),
            { once: true },
          );
        }),
    );
    t.mock.timers.tick(ms - 1);
    const rejected = assert.rejects(pending, /TIMEOUT/);
    t.mock.timers.tick(1);
    await rejected;
    assert.equal(calls, 1);
    assert.equal(owner.signal.aborted, false);
  }
  assert.equal(
    await withPanelDeadline("transfer", owner.signal, async () => "ok"),
    "ok",
  );
  const cancelled = withPanelDeadline(
    "status",
    owner.signal,
    (signal) =>
      new Promise<void>((_, reject) =>
        signal.addEventListener("abort", () => reject(signal.reason)),
      ),
  );
  owner.abort(Error("closed"));
  await assert.rejects(cancelled, /closed/);
});

test("readJsonReply rejects non-JSON/404 responses as UNAVAILABLE and maps empty HTTP errors to public codes", async () => {
  await assert.rejects(
    readJsonReply(new Response("<html>502</html>", { status: 502, headers: { "content-type": "text/html" } })),
    /UNAVAILABLE/,
  );
  await assert.rejects(
    readJsonReply(Response.json({ error: "STALE" }, { status: 404 })),
    /UNAVAILABLE/,
  );
  await assert.rejects(
    readJsonReply(new Response("not-json", { status: 200, headers: { "content-type": "application/json" } })),
    /MALFORMED_RESPONSE/,
  );
  await assert.rejects(
    readJsonReply(new Response("{}", { status: 401, headers: { "content-type": "application/json" } })),
    /AUTH/,
  );
  await assert.rejects(
    readJsonReply(new Response("{}", { status: 403, headers: { "content-type": "application/json" } })),
    /AUTH/,
  );
  await assert.rejects(
    readJsonReply(new Response("{}", { status: 503, headers: { "content-type": "application/json" } })),
    /UNAVAILABLE/,
  );
  await assert.rejects(
    readJsonReply(new Response("{}", { status: 504, headers: { "content-type": "application/json" } })),
    /TIMEOUT/,
  );
  await assert.rejects(
    readJsonReply(Response.json({ error: "RATE_LIMIT", retrySeconds: 12 }, { status: 429 })),
    (err: unknown) =>
      err instanceof Error &&
      err.message === "RATE_LIMIT" &&
      "retrySeconds" in err &&
      err.retrySeconds === 12,
  );
});
