import { createUserMessage } from "@deepseek-ai/dsh-llm";
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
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
  const registered: string[] = [];
  registerAdvisor(
    {
      tools: {
        register(tool, opts) {
          registered.push(tool.name);
          if (tool.name === "request_advice") conditions = opts;
        },
      },
      on() {},
    },
    prefs,
    "work",
    catalog,
  );
  assert.deepEqual(registered, ["request_advice", "record_advice"]);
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
test("unfinished reviews release the token gate at 90 seconds but still count toward daily calls", (t) => {
  const { prefs, dir } = enabled(t);
  const other = preferences(dir);
  const start = Date.UTC(2026, 11, 17, 12);
  const expires = start + 90_000;
  prefs.advisorPolicy("work", "astra", JSON.stringify(limits));
  const first = prefs.reserveReview("work", selected, 0, start);
  assert.ok(first.ticket);
  assert.equal(
    other.reserveReview("work", selected, 0, expires - 1).reason,
    "pending",
  );
  assert.equal(other.advisorReport("work", expires - 1).today.pending, 1);
  const expired = other.advisorReport("work", expires).today;
  assert.equal(expired.pending, 0);
  assert.equal(expired.calls, 1);
  assert.equal(expired.missing, 1);

  const next = other.reserveReview("work", selected, 0, expires);
  assert.ok(next.ticket);
  assert.notEqual(next.ticket.request, first.ticket.request);
  other.finishReview("work", next.ticket, {
    success: true,
    elapsed: 10,
    tokens: { inputTokens: 2, outputTokens: 1 },
  });
  assert.equal(prefs.advisorReport("work", expires + 10).today.calls, 2);
  assert.equal(
    prefs.reserveReview("work", selected, 0, expires + 10).reason,
    "calls",
  );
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

const context = {
  main: "deepseek-flash",
  stage: "plan",
  preset: "balanced",
  manual: false,
} as const;
test("failed review history insert rolls back reservation and revision before retry", (t) => {
  const { prefs, dir } = enabled(t);
  prefs.advisorPolicy("work", "astra", JSON.stringify(limits));
  const other = preferences(dir);
  const before = other.advisorReport("work", now);
  const revision = other.revision("work");
  const db = new DatabaseSync(join(dir, "preferences.sqlite"));
  try {
    db.exec(`CREATE TRIGGER reject_history AFTER INSERT ON advisor_history
      BEGIN SELECT RAISE(ABORT, 'review history unavailable'); END;`);
    assert.throws(
      () => prefs.reserveReview("work", selected, 0, now, context),
      /review history unavailable/,
    );
    assert.equal(other.revision("work"), revision);
    assert.deepEqual(other.advisorReport("work", now), before);
    db.exec("DROP TRIGGER reject_history");
  } finally {
    db.close();
  }
  const { ticket } = other.reserveReview("work", selected, 0, now, context);
  assert.ok(ticket);
  const report = prefs.advisorReport("work", now);
  assert.equal(report.today.calls, 1);
  assert.equal(report.today.pending, 1);
  assert.deepEqual(report.history.recent.map((r) => r.request), [ticket.request]);
});

test("a decision requires a successful review for this registration and model, and user corrections take precedence", (t) => {
  const { prefs } = enabled(t);
  const { ticket } = prefs.reserveReview("work", selected, 0, now, context);
  assert.ok(ticket);
  const report = () => prefs.advisorReport("work", now).history;
  const record = (decision: unknown, source: "user" | "agent") =>
    prefs.assessReview("work", "astra", ticket, decision, source);
  assert.equal(report().recent[0].success, null);
  assert.throws(() => record("applied", "agent"), /SESSION_CHANGED/);
  prefs.finishReview("work", ticket, {
    success: true,
    elapsed: 54,
    tokens: { inputTokens: 14, cacheReadTokens: 3, outputTokens: 2 },
  });
  assert.equal(report().recent[0].tokens, 19);
  assert.equal(report().counts.unknown, 1);
  assert.throws(
    () => prefs.assessReview("default", "astra", ticket, "applied", "user"),
    /SESSION_CHANGED/,
  );
  assert.throws(
    () => prefs.assessReview("work", "other", ticket, "applied", "user"),
    /SESSION_CHANGED/,
  );
  assert.throws(() => record("free text", "user"), /INVALID_REQUEST/);
  assert.throws(() => record(null, "agent"), /INVALID_REQUEST/);
  record("partial", "agent");
  record("declined", "user");
  record("applied", "agent");
  assert.equal(report().recent[0].reported, "applied");
  assert.equal(report().recent[0].correction, "declined");
  assert.deepEqual(report().counts, {
    applied: 0,
    partial: 0,
    declined: 1,
    unchanged: 0,
    unknown: 0,
  });
  record(null, "user");
  assert.equal(report().byStage.plan.applied, 1);
  assert.equal(prefs.advisorReport("work", now).week.calls, 1);
  prefs.clearUsage("work");
  assert.deepEqual(report().recent, []);
  assert.throws(() => record("applied", "agent"), /SESSION_CHANGED/);
});
test("history lists the newest 30 but aggregates the entire UTC week and separates stages and failures", (t) => {
  const { prefs } = enabled(t);
  const day = 86400000;
  function add(time: number, manual: boolean, success: boolean) {
    const { ticket } = prefs.reserveReview("work", selected, 0, time, {
      ...context,
      manual,
    });
    assert.ok(ticket);
    prefs.finishReview("work", ticket, { success, elapsed: 8 });
    if (success)
      prefs.assessReview("work", "astra", ticket, "unchanged", "agent");
    else
      assert.throws(
        () => prefs.assessReview("work", "astra", ticket, "applied", "agent"),
        /SESSION_CHANGED/,
      );
  }
  add(now - day * 7, false, true);
  add(now - day * 6, false, true);
  for (let i = 30; i >= 1; i--) add(now - i, true, true);
  add(now, false, false);
  const { recent, counts, byStage } = prefs.advisorReport("work", now).history;
  assert.equal(recent.length, 30);
  assert.equal(recent[0].success, false);
  assert.equal(recent.at(-1)?.started, now - 29);
  assert.equal(counts.unchanged, 31);
  assert.equal(byStage.consultation.unchanged, 30);
  assert.equal(byStage.plan.unchanged, 1);
  assert.deepEqual(
    prefs.advisorReport("work", now + 30 * day).history.recent,
    [],
  );
  prefs.forget("work");
  assert.deepEqual(prefs.advisorReport("work", now).history.recent, []);
});

type Registration = AdvisorHost["on"] extends {
  (...args: infer A): unknown;
  (...args: infer B): unknown;
  (...args: infer C): unknown;
  (...args: infer D): unknown;
}
  ? A | B | C | D
  : never;
type Listener<E extends Registration[0]> = Extract<
  Registration,
  [E, unknown]
>[1];

function advisorHooks(t: import("node:test").TestContext) {
  const { prefs, catalog } = enabled(t);
  let preStep: Listener<"agent/pre-step"> | undefined;
  let gate: Listener<"tools/pre-execute"> | undefined;
  let advice: Parameters<AdvisorHost["tools"]["register"]>[0] | undefined;
  registerAdvisor(
    {
      tools: {
        register(tool) {
          if (tool.name === "request_advice") advice = tool;
        },
      },
      on(...[event, listener]: Registration) {
        if (event === "agent/pre-step") preStep = listener;
        if (event === "tools/pre-execute") gate = listener;
      },
    },
    prefs,
    "work",
    catalog,
  );
  assert.ok(preStep && gate && advice);
  const enter = preStep,
    check = gate;
  const agent = { session: { header: {} } };
  const signal = new AbortController().signal;
  const modelSelection = { provider: "deepseek-account", model: "flash" };
  const permission = async (name: string) =>
    (await check({ agent, signal, name }, async () => ({ kind: "allow" })))
      .kind;
  return { prefs, agent, signal, modelSelection, enter, permission, advice };
}

test("smart review re-evaluates new user instructions within a skipped turn", async (t) => {
  const { prefs, agent, signal, modelSelection, enter, permission } =
    advisorHooks(t);
  prefs.advisorPolicy(
    "work",
    "astra",
    JSON.stringify({ ...limits, trigger: "smart" }),
  );
  const step = async (step: number, text?: string) => {
    const messages = text
      ? [
          createUserMessage({
            source: { kind: "user" },
            content: [{ type: "text", text }],
          }),
        ]
      : [];
    const result = await enter(
      { agent, signal, modelSelection, turn: 1, step },
      async () => ({ kind: "enter", messages }),
    );
    assert.equal(result.kind, "enter");
    return result.messages.map((m) => m.source.kind);
  };
  assert.deepEqual(await step(1, "Fix a typo"), ["user"]);
  assert.equal(await permission("write"), "allow");
  assert.deepEqual(await step(2), []);
  assert.equal(await permission("write"), "allow");
  assert.deepEqual(await step(3, "Also fix punctuation"), ["user"]);
  assert.equal(await permission("write"), "allow");
  assert.deepEqual(await step(4, "Implement a database migration"), [
    "user",
    "chatgpt-connect-advisor",
  ]);
  assert.equal(await permission("request_advice"), "allow");
  assert.equal(await permission("read"), "allow");
  assert.equal(await permission("write"), "deny");
  assert.deepEqual(await step(5), []);
  assert.equal(await permission("write"), "deny");
  assert.equal(prefs.advisorReport("work").today.calls, 0);
});

test("cancelling a nested PTC review preserves the next-step policy and charges one attempt", async (t) => {
  const { prefs, agent, signal, modelSelection, enter, permission, advice } =
    advisorHooks(t);
  const message = createUserMessage({
    source: { kind: "user" },
    content: [{ type: "text", text: "Implement a change" }],
  });
  for (const [turn, continueOnFailure] of [
    [1, false],
    [2, true],
  ] as const) {
    prefs.advisorPolicy(
      "work",
      "astra",
      JSON.stringify({ ...limits, continueOnFailure }),
    );
    const step = (step: number) =>
      enter({ agent, signal, turn, step, modelSelection }, async () => ({
        kind: "enter",
        messages: step === 1 ? [message] : [],
      }));
    await step(1);
    const run = new AbortController();
    const pending = advice.execute(
      { plan: "first" },
      { agent, signal: run.signal, name: advice.name, parent: {} },
    );
    run.abort(Error("run_code settled"));
    await assert.rejects(pending, /run_code settled/);
    assert.equal(await permission("write"), "deny");
    const next = await step(2);
    assert.ok(next.kind === "enter" && next.messages.length === 1);
    assert.equal(
      await permission("request_advice"),
      continueOnFailure ? "deny" : "allow",
    );
    assert.equal(
      await permission("write"),
      continueOnFailure ? "allow" : "deny",
    );
    const today = prefs.advisorReport("work").today;
    assert.equal(today.calls, turn);
    assert.equal(today.pending, 0);
    assert.equal(today.success, 0);
  }
});
