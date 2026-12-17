import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Catalog } from "../src/plugin/catalog.ts";
import { preferences } from "../src/plugin/preferences.ts";
import { registerAdvisor, type AdvisorHost } from "../src/plugin/advisor.ts";
import { updateModel } from "../src/plugin/settings.ts";

function fixture(t: import("node:test").TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "advisor-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const prefs = preferences(dir);
  const catalog = new Catalog(
    async () => ({ scope: "login", access: "fixture" }),
    async () =>
      Response.json({ models: [{ slug: "astra", visibility: "list" }] }),
  );
  return { prefs, catalog, dir };
}
test("advisor consent requires a favorite, survives restart and is removed on unstar and forget", async (t) => {
  const { prefs, catalog, dir } = fixture(t);
  const enable = () =>
    updateModel(
      { domain: "modelSettings", op: "advise", modelId: "astra" },
      { id: "work" },
      prefs,
      catalog,
    );
  await catalog.snapshot();
  assert.equal(prefs.advisor("work"), undefined);
  await assert.rejects(enable(), /UNKNOWN_MODEL/);
  prefs.favorite("work", "astra", true);
  const revision = prefs.revision("work");
  await enable();
  assert.ok(prefs.revision("work") > revision);
  prefs.recent("work", "another");
  assert.deepEqual(preferences(dir).advisor("work"), {
    model: "astra",
    scope: "login",
  });
  assert.equal(prefs.advisor("default"), undefined);
  prefs.favorite("work", "astra", false);
  prefs.favorite("work", "astra", true);
  assert.equal(prefs.advisor("work"), undefined);
  await enable();
  prefs.forget("work");
  prefs.favorite("work", "astra", true);
  assert.equal(prefs.advisor("work"), undefined);
});
test("only a primary DeepSeek agent with matching login and opt-in receives request_advice", async (t) => {
  const { prefs, catalog } = fixture(t);
  let conditions: Parameters<AdvisorHost["tools"]["register"]>[1] | undefined;
  registerAdvisor(
    {
      tools: {
        register(tool, opts) {
          assert.equal(tool.name, "request_advice");
          conditions = opts;
        },
      },
      on() {},
    },
    prefs,
    "work",
    catalog,
  );
  assert.ok(conditions);
  const { when } = conditions;
  const check = (provider = "deepseek-account", delegationDepth = 0) =>
    when({
      agent: { session: { header: { delegationDepth } } },
      modelSelection: { provider, model: "flash" },
      signal: new AbortController().signal,
    });
  assert.equal(await check(), false);
  prefs.favorite("work", "astra", true);
  prefs.setAdvisor("work", { model: "astra", scope: "previous-login" });
  assert.equal(await check(), false);
  prefs.setAdvisor("work", { model: "astra", scope: "login" });
  assert.equal(await check(), true);
  assert.equal(await check("deepseek-official"), true);
  assert.equal(await check("deepseek-account", 1), false);
  assert.equal(await check("chatgpt-connect"), false);
  assert.equal(await check("openai-codex"), false);
  prefs.setAdvisor("work");
  assert.equal(await check(), false);
});

const selected = { model: "astra", scope: "login" };
function enabled(t: import("node:test").TestContext) {
  const env = fixture(t);
  env.prefs.favorite("work", "astra", true);
  env.prefs.setAdvisor("work", selected);
  return env;
}
const limits = { turn: 2, calls: 2, tokens: 100, continueOnFailure: false };
const now = Date.UTC(2026, 11, 17, 23, 59, 59);
test("shared daily reservations, per-turn cutoff, idempotent totals and midnight UTC rollover", (t) => {
  const { prefs, dir } = enabled(t);
  const other = preferences(dir);
  prefs.advisorPolicy("work", "astra", JSON.stringify(limits));
  assert.equal(other.reserveReview("work", selected, 2, now).reason, "turn");
  const first = prefs.reserveReview("work", selected, 0, now);
  assert.ok(first.ticket);
  assert.equal(other.reserveReview("work", selected, 0, now).reason, "pending");
  const result = {
    success: true,
    elapsed: 100,
    tokens: {
      inputTokens: 45,
      cacheReadTokens: 20,
      outputTokens: 40,
      reasoningTokens: 10,
    },
  };
  other.finishReview("work", first.ticket, result);
  prefs.finishReview("work", first.ticket, result);
  assert.equal(prefs.reserveReview("work", selected, 0, now).reason, "tokens");
  const today = prefs.advisorReport("work", now).today;
  assert.deepEqual(today, {
    calls: 1,
    success: 1,
    input: 65,
    output: 40,
    duration: 100,
    missing: 0,
    pending: 0,
  });
  assert.equal(other.advisorReport("default", now).today.calls, 0);
  const tomorrow = now + 1000;
  const next = other.reserveReview("work", selected, 0, tomorrow);
  assert.ok(next.ticket);
  other.finishReview("work", next.ticket, { success: false, elapsed: 200 });
  const report = prefs.advisorReport("work", tomorrow);
  assert.equal(report.today.missing, 1);
  assert.equal(report.week.duration, 150);
  assert.equal(report.week.calls, 2);
  assert.equal(report.week.success, 1);
  prefs.clearUsage("work");
  assert.equal(other.advisorReport("work", tomorrow).week.calls, 0);
  assert.deepEqual(other.advisorReport("work", tomorrow).policy, limits);
});
test("attempts without reported tokens still consume the daily request limit across profiles", (t) => {
  const { prefs, dir } = enabled(t);
  prefs.advisorPolicy(
    "work",
    "astra",
    JSON.stringify({ ...limits, tokens: 0 }),
  );
  const other = preferences(dir);
  assert.ok(prefs.reserveReview("work", selected, 0).ticket);
  assert.ok(other.reserveReview("work", selected, 0).ticket);
  assert.equal(prefs.reserveReview("work", selected, 0).reason, "calls");
  assert.equal(prefs.advisorReport("work").today.calls, 2);
  prefs.forget("work");
  assert.equal(other.advisorReport("work").today.calls, 0);
  assert.equal(other.advisorReport("work").policy.calls, 0);
});
test("invalid limits and stale selections do not change the current registration", (t) => {
  const { prefs } = enabled(t);
  for (const invalid of [
    { tokens: -1 },
    { turn: 0 },
    { turn: 4 },
    { calls: 1.2 },
    { calls: 10001 },
    { tokens: 1e10 },
    { extra: true },
    { continueOnFailure: "true" },
  ])
    assert.throws(
      () =>
        prefs.advisorPolicy(
          "work",
          "astra",
          JSON.stringify({ ...limits, ...invalid }),
        ),
      /INVALID_MODEL_OPTIONS/,
    );
  assert.throws(
    () => prefs.advisorPolicy("work", "other", JSON.stringify(limits)),
    /SESSION_CHANGED/,
  );
  assert.throws(
    () => prefs.reserveReview("work", { ...selected, scope: "other" }, 0),
    /SESSION_CHANGED/,
  );
  assert.equal(prefs.advisorReport("work").today.calls, 0);
});
