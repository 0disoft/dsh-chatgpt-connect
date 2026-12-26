import { preferences } from "../src/plugin/preferences.ts";
import { database } from "../src/plugin/database.ts";
import { copyFileSync } from "node:fs";
import { test } from "node:test";
import { LlmError } from "@deepseek-ai/dsh-llm";
import type { Attempt } from "../src/plugin/meter.ts";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
  statSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { hostID } from "../src/plugin/auth.ts";
import { Catalog, provider } from "../src/plugin/catalog.ts";
import { generate } from "../src/plugin/responses.ts";

const model = "demo";
const visible = () =>
  Response.json({ models: [{ visibility: "list", slug: model }] });
const expired = { scope: "original", access: "expired" };
const updated = { scope: "original", access: "renewed" };
test("a 401 on model discovery is retried once with the replacement token", async () => {
  let state = expired;
  const headers: string[] = [];
  const c = new Catalog(
    async (failed) => {
      if (failed) state = updated;
      return state;
    },
    async (url, options) => {
      headers.push(new Headers(options?.headers).get("authorization")!);
      return headers.length === 1
        ? new Response(null, { status: 401 })
        : visible();
    },
  );
  assert.deepEqual((await c.resolve(model)).auth, updated);
  assert.deepEqual(headers, ["Bearer expired", "Bearer renewed"]);
});
for (const [status, code, outcome] of [
  [400, "INVALID_REQUEST", "failed"],
  [401, "AUTH", "failed"],
  [403, "AUTH", "failed"],
  [413, "INVALID_REQUEST", "failed"],
  [422, "INVALID_REQUEST", "failed"],
  [429, "RATE_LIMIT", "limited"],
  [500, "SERVER", "failed"],
  [503, "SERVER", "failed"],
] as const)
  test("no replay of inference HTTP " + status, async () => {
    let posts = 0,
      rotations = 0;
    const c = new Catalog(
      async (failed) => {
        if (failed) {
          rotations++;
          return updated;
        }
        return expired;
      },
      async (url, options) => {
        if (options?.method === "POST") {
          posts++;
          return new Response(null, {
            status,
            headers: status === 503 ? { "Retry-After": "17" } : undefined,
          });
        }
        return visible();
      },
    );
    const attempts: Attempt[] = [];
    c.onAttempt = (_, attempt) => attempts.push(attempt);
    await assert.rejects(
      Array.fromAsync(generate(c, { model, provider, messages: [] })),
      (error: unknown) => {
        assert.ok(error instanceof LlmError);
        assert.equal(error.code, code);
        assert.equal(error.failure.status, status);
        assert.equal(
          error.failure.providerRetryAfterMs,
          status === 503 ? 17000 : undefined,
        );
        return true;
      },
    );
    assert.deepEqual(
      attempts.map((a) => a.outcome),
      [outcome],
    );
    assert.equal(attempts[0].tokens, undefined);
    assert.equal(posts, 1);
    assert.equal(rotations, status === 401 ? 1 : 0);
  });
test("catalog recovery stops at a second 401", async () => {
  let requests = 0;
  const c = new Catalog(
    async (failed) => (failed ? updated : expired),
    async () => {
      requests++;
      return new Response(null, { status: 401 });
    },
  );
  await assert.rejects(c.snapshot(), { code: "AUTH" });
  assert.equal(requests, 2);
});
test("no model retry crosses workspace boundaries", async () => {
  let requests = 0;
  const c = new Catalog(
    async (failed) =>
      failed ? { scope: "new", access: "different" } : expired,
    async () => {
      requests++;
      return new Response(null, { status: 401 });
    },
  );
  await assert.rejects(c.snapshot(), { code: "AUTH" });
  assert.equal(requests, 1);
});
test("host IDs use persistent UUIDs and reject malformed files", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "cgpc-id-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const id = hostID(dir);
  assert.equal(hostID(dir), id);
  const file = join(dir, "host-id");
  if (process.platform !== "win32")
    assert.equal(statSync(file).mode & 0o077, 0);
  writeFileSync(file, "urn:uuid:" + "-".repeat(36));
  assert.throws(() => hostID(dir), /HOST_ID/);
  if (process.platform !== "win32") {
    rmSync(file);
    symlinkSync("other", file);
    writeFileSync(join(dir, "other"), id);
    assert.throws(() => hostID(dir), /HOST_ID/);
  }
});

test("a renewed 401 leaves an accepted parallel stream alive without replay", async () => {
  let state = expired;
  let posts = 0;
  const c = new Catalog(
    async (failed) => {
      if (failed) state = updated;
      return state;
    },
    async (_, init) => {
      if (init?.method === "GET") return visible();
      if (++posts === 2) return new Response(null, { status: 401 });
      return new Response(
        'data: {"type":"response.output_text.delta","delta":"ok"}\n\n' +
          'data: {"type":"response.completed","response":{"status":"completed","output":[]}}\n\n',
      );
    },
  );
  const options = { model, provider, messages: [] };
  const peer = generate(c, options);
  try {
    assert.equal((await peer.next()).value?.type, "block-start");
    assert.equal((await peer.next()).value?.type, "text-delta");
    await assert.rejects(Array.fromAsync(generate(c, options)), {
      code: "AUTH",
    });
    assert.equal((await Array.fromAsync(peer)).at(-1)?.type, "finish");
    assert.equal((await c.resolve(model)).auth.access, updated.access);
    assert.equal(posts, 2);
  } finally {
    await peer.return(undefined);
  }
});

test("cancelling a 401 waiter releases the profile without duplicating rotation", async () => {
  const started = Promise.withResolvers<void>();
  const renewal = Promise.withResolvers<typeof updated>();
  let rotations = 0;
  const c = new Catalog(
    async (failed) => {
      if (!failed) return expired;
      rotations++;
      started.resolve();
      return renewal.promise;
    },
    async (_, init) =>
      init?.method === "POST" ? new Response(null, { status: 401 }) : visible(),
  );
  const controller = new AbortController();
  const request = Array.fromAsync(
    generate(c, { model, provider, messages: [], signal: controller.signal }),
  );
  const cancelled = assert.rejects(request, { name: "AbortError" });
  await started.promise;
  controller.abort();
  try {
    await Promise.race([
      cancelled,
      new Promise<void>((_, reject) =>
        setImmediate(() => reject(Error("Caller still waiting for renewal"))),
      ),
    ]);
    await c.exclusiveChange(async () => {});
    const peer = c.recover(expired);
    assert.equal(rotations, 1);
    renewal.resolve(updated);
    assert.deepEqual(await peer, updated);
  } finally {
    renewal.resolve(updated);
    await cancelled;
  }
});

test("transient credential refresh failure preserves catalog cache and error code without clearing session", async () => {
  let failRefresh = false;
  let calls = 0;
  const c = new Catalog(
    async () => {
      calls++;
      if (failRefresh) throw Error("REFRESH_FAILED");
      return expired;
    },
    async () => visible(),
  );
  const initial = await c.snapshot(true);
  assert.equal(initial.models.length, 1);
  failRefresh = true;
  await assert.rejects(
    c.snapshot(true),
    (error: unknown) => {
      assert.ok(error instanceof LlmError);
      assert.equal(error.message, "REFRESH_FAILED");
      return true;
    },
  );
  // Cached models remain available when credential refresh fails transiently.
  failRefresh = false;
  const recovered = await c.snapshot(false);
  assert.equal(recovered.models.length, 1);
  assert.ok(calls >= 2);
});

test("a v5 copy recovers from interrupted provider migration with all ratings intact", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "upgrade-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const prefs = preferences(dir);
  const now = Date.UTC(2026, 11, 1);
  const choice = { model: "astra", scope: "fixture" };
  prefs.favorite("work", choice.model, true);
  prefs.setAdvisor("work", choice);
  const { ticket } = prefs.reserveReview("work", choice, 0, now, {
    main: "flash", stage: "plan", manual: false, preset: "architect",
  });
  assert.ok(ticket);
  prefs.finishReview("work", ticket, { success: true, elapsed: 15, tokens: { inputTokens: 12, outputTokens: 7 } });
  prefs.assessReview("work", choice.model, ticket, "partial", "agent");
  prefs.assessReview("work", choice.model, ticket, "applied", "user");
  const before = prefs.advisorReport("work", now);
  const path = join(dir, "preferences.sqlite");
  database(dir).use(db => db.exec(`
    ALTER TABLE advisor_history DROP COLUMN main_provider;
    DELETE FROM schema_migrations WHERE version=6;
  `));
  const copy = mkdtempSync(join(dir, "copy-"));
  const target = join(copy, "preferences.sqlite");
  copyFileSync(path, target);
  const { DatabaseSync } = await import("node:sqlite");
  const raw = new DatabaseSync(target);
  try {
    raw.exec(`CREATE TRIGGER interrupt BEFORE INSERT ON schema_migrations
      WHEN NEW.version=6 BEGIN SELECT RAISE(ABORT,'interrupted'); END;`);
    assert.throws(() => preferences(copy).advisorReport("work", now), /interrupted/);
    assert.equal(raw.prepare("PRAGMA table_info(advisor_history)").all().some(r => r.name === "main_provider"), false);
    raw.exec("DROP TRIGGER interrupt");
  } finally {
    raw.close();
  }
  assert.deepEqual(preferences(copy).advisorReport("work", now), before);
  assert.deepEqual(preferences(copy).advisorReport("work", now), before);
  assert.equal(before.history.recent[0].mainProvider, undefined);
});
