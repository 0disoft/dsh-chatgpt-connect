import { test } from "node:test";
import assert from "node:assert/strict";
import { panelRequests, confirmProfile } from "../src/client/requests.ts";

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
