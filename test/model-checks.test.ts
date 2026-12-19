import { DatabaseSync } from "node:sqlite";
import { parseRequest, requestHeaders } from "../src/plugin/contract.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { currentSchemaVersion } from "../src/plugin/database.ts";
import { preferences } from "../src/plugin/preferences.ts";
import { Catalog, provider } from "../src/plugin/catalog.ts";
import { generate } from "../src/plugin/responses.ts";
import { checkModel } from "../src/plugin/check.ts";
import type { View } from "../src/plugin/contract.ts";
import { planChecks, runChecks } from "../src/client/batch.ts";

test("probes survive restart without inference and real observations exclude probes", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "checks-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  let scope = "session-one",
    host = "one",
    limit = 1024,
    posts = 0;
  const open = async (id = "work") => {
    const p = preferences(dir);
    const c = new Catalog(
      async () => ({ scope, access: "fake-secret" }),
      async (_, init) => {
        if (!init?.body)
          return Response.json({
            models: [{ slug: "a", visibility: "list", context_window: limit }],
          });
        posts++;
        const text = JSON.parse(String(init.body)).input[0].content;
        const answer = text.match(/OK-[0-9a-f]{8}$/)?.[0] ?? "reply";
        return new Response(
          "data: " +
            JSON.stringify({
              type: "response.completed",
              response: {
                status: "completed",
                output: [
                  {
                    type: "message",
                    content: [{ type: "output_text", text: answer }],
                  },
                ],
              },
            }) +
            "\n\n",
          { headers: { "Content-Type": "text/event-stream" } },
        );
      },
    );
    c.options = () => p.options(id);
    c.checks.store = p.probeStore(id, host);
    await c.snapshot();
    return c;
  };
  const first = await open();
  assert.equal(await checkModel(first, "a"), true);
  assert.equal(first.checks.observed("a"), undefined);
  first.checks.begin(
    first.advertised("a")!,
    (await first.resolve("a")).model,
    "tool",
  )(false);
  const initial = first.checks.get("a");
  assert.equal(initial?.tool?.passed, false);
  assert.equal(initial?.text?.passed, true);
  first.dispose();
  const next = await open();
  assert.deepEqual(next.checks.get("a"), initial);
  assert.equal(posts, 1);
  await assert.rejects(
    checkModel(next, "a", false, undefined, first.checks.context),
    /SESSION_CHANGED/,
  );
  assert.equal(posts, 1);
  assert.equal((await open("other")).checks.get("a"), undefined);
  await Array.fromAsync(
    generate(next, {
      model: "a",
      provider,
      messages: [{ role: "user", content: [{ type: "text", text: "hello" }] }],
    }),
  );
  assert.equal(next.checks.observed("a")?.outcome, "completed");
  const p = preferences(dir);
  assert.doesNotMatch(
    JSON.stringify(p.probeStore("work", host).load()),
    /fake-secret|hello|OK-/,
  );
  assert.doesNotMatch(
    JSON.stringify(p.backup("work", true)),
    /session-one|model_checks/,
  );
  p.configure("work", "a", { context: 400 });
  assert.equal((await open()).checks.get("a"), undefined);
  p.configure("work", "a", {});
  assert.equal((await open()).checks.get("a"), undefined);
  for (const change of [
    () => {
      limit = 900;
    },
    () => {
      scope = "session-two";
    },
    () => {
      host = "two";
    },
    () => p.forget("work"),
  ]) {
    const c = await open();
    await checkModel(c, "a");
    assert.equal(p.probeStore("work", host).load().length, 1);
    change();
    assert.equal((await open()).checks.get("a"), undefined);
    assert.equal(p.probeStore("work", host).load().length, 0);
  }
});
const models: View["models"] = ["a", "b", "c"].map((id) => ({
  id,
  name: id,
  image: false,
  efforts: [],
  checks: id === "a" ? { text: { passed: false, at: 1 } } : undefined,
}));
const chosen = new Set(["a", "c", "absent"]);
const success: View = {
  connected: true,
  pending: false,
  verified: true,
  models,
};
test("batch caps are opt-in, kind specific and bounded by visible selections", async () => {
  assert.equal(planChecks(models, new Set(), "text", true).maximum, 0);
  assert.deepEqual(planChecks(models, chosen, "text", false), {
    ids: ["c"],
    maximum: 1,
    kind: "text",
  });
  assert.equal(planChecks(models, chosen, "text", true).maximum, 2);
  const plan = planChecks(models, chosen, "tool", false);
  assert.equal(plan.maximum, 4);
  const events: string[] = [];
  await runChecks(
    plan,
    new AbortController().signal,
    async (op, id) => {
      events.push(op + id);
      return { ...success, verified: id === "c" };
    },
    (_, n) => events.push(String(n)),
  );
  assert.deepEqual(events, ["test-toola", "1", "test-toolc", "2"]);
});
test("aborting a batch or losing authorization never starts another probe", async () => {
  const plan = planChecks(models, chosen, "tool", true);
  for (const code of ["AUTH", "RATE_LIMIT", "SESSION_CHANGED", "cancel"]) {
    let calls = 0;
    const c = new AbortController();
    await assert.rejects(
      runChecks(
        plan,
        c.signal,
        async () => {
          calls++;
          if (code === "cancel") {
            c.abort();
            return success;
          }
          if (code === "SESSION_CHANGED")
            return { ...success, connected: false };
          throw Error(code);
        },
        () => assert.fail(),
      ),
      code === "cancel" ? { name: "AbortError" } : { message: code },
    );
    assert.equal(calls, 1);
  }
  await assert.rejects(
    runChecks(
      plan,
      new AbortController().signal,
      async () => ({ ...success, error: "RATE_LIMIT", retrySeconds: 15 }),
      () => assert.fail(),
    ),
    (error: unknown) =>
      error instanceof Error &&
      error.message === "RATE_LIMIT" &&
      "retrySeconds" in error &&
      error.retrySeconds === 15,
  );
});

test("older extension databases gain probe storage without breaking their version or settings", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "check-migrate-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const p = preferences(dir);
  p.rename("work", "original");
  const db = new DatabaseSync(join(dir, "preferences.sqlite"));
  try {
    db.exec("DROP TABLE model_checks; DROP TABLE schema_migrations");
    assert.deepEqual(p.probeStore("work", "v").load(), []);
    assert.equal(p.read("work").alias, "original");
    assert.equal(
      db.prepare("SELECT version FROM connect_schema").get()?.version,
      2,
    );
    assert.equal(
      db.prepare("SELECT MAX(version) AS v FROM schema_migrations").get()?.v,
      currentSchemaVersion,
    );
  } finally {
    db.close();
  }
});

test("batch context is optional for individual checks and rejected on unrelated commands", () => {
  const context = crypto.randomUUID();
  const headers = requestHeaders(
    "test",
    "work",
    "a",
    "",
    false,
    undefined,
    context,
  );
  assert.equal(parseRequest(headers, "work").checkContext, context);
  assert.equal(
    parseRequest(requestHeaders("test", "work", "a"), "work").checkContext,
    undefined,
  );
  assert.throws(
    () =>
      parseRequest({ ...headers, "x-connect-check-context": "bad" }, "work"),
    /INVALID_REQUEST/,
  );
  assert.throws(
    () =>
      parseRequest(
        requestHeaders("status", "work", "", "", false, undefined, context),
        "work",
      ),
    /INVALID_REQUEST/,
  );
});

test("late cancellation from a previous model configuration preserves current observations and counts both attempts", async () => {
  let limit = 1024;
  const catalog = new Catalog(
    async () => ({ scope: "fixture", access: "fixture" }),
    async (_, init) => {
      if (!init?.body)
        return Response.json({
          models: [{ slug: "a", visibility: "list", context_window: limit }],
        });
      const event = {
        type: "response.completed",
        response: {
          status: "completed",
          output: [
            {
              type: "message",
              content: [{ type: "output_text", text: "reply" }],
            },
          ],
        },
      };
      return new Response("data: " + JSON.stringify(event) + "\n\n", {
        headers: { "Content-Type": "text/event-stream" },
      });
    },
  );
  const outcomes: string[] = [];
  catalog.onAttempt = (_, attempt) => outcomes.push(attempt.outcome);
  const start = () =>
    generate(catalog, {
      provider,
      model: "a",
      messages: [{ role: "user", content: [{ type: "text", text: "hello" }] }],
    });
  const old = start();
  try {
    assert.equal((await old.next()).done, false);
    limit = 2048;
    await catalog.snapshot(true);
    await Array.fromAsync(start());
    const current = catalog.checks.observed("a");
    assert.equal(current?.outcome, "completed");
    await old.return(undefined);
    assert.deepEqual(outcomes, ["completed", "cancelled"]);
    assert.deepEqual(catalog.checks.observed("a"), current);
    await catalog.snapshot(true);
    assert.deepEqual(catalog.checks.observed("a"), current);
    limit = 4096;
    await catalog.snapshot(true);
    assert.equal(catalog.checks.observed("a"), undefined);
  } finally {
    await old.return(undefined);
    catalog.dispose();
  }
});

test("a transient settings read failure cannot discard or overwrite saved checks", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "checks-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const prefs = preferences(dir);
  prefs.configure("work", "a", { context: 512 });
  const catalog = new Catalog(
    async () => ({ scope: "fixture", access: "fixture" }),
    async () =>
      Response.json({
        models: [{ slug: "a", visibility: "list", context_window: 1024 }],
      }),
  );
  t.after(() => catalog.dispose());
  const store = prefs.probeStore("work", "host");
  catalog.checks.store = store;
  catalog.revision = () => prefs.revision("work");
  catalog.options = () => prefs.options("work");
  const { model } = await catalog.resolve("a");
  const raw = catalog.advertised("a");
  assert.ok(raw);
  catalog.checks.begin(raw, model, "text")(true);
  const saved = store.load();
  assert.equal(saved.length, 1);
  catalog.options = () => {
    throw Error("SQLITE_BUSY");
  };
  const fallback = (await catalog.snapshot(true)).models[0];
  assert.equal(fallback.context?.contextWindow, 1024);
  assert.equal(catalog.checks.get("a"), undefined);
  assert.deepEqual(store.load(), saved);
  catalog.checks.begin(raw, fallback, "text")(false);
  assert.deepEqual(store.load(), saved);
  catalog.options = () => prefs.options("work");
  catalog.syncPreferences();
  assert.equal((await catalog.resolve("a")).model.context?.contextWindow, 512);
  assert.equal(catalog.checks.get("a")?.text?.passed, true);
  prefs.configure("work", "a", {});
  catalog.syncPreferences();
  assert.equal(catalog.checks.get("a"), undefined);
  assert.equal(store.load().length, 0);
});
