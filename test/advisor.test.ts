import { previewReview, reviewWords } from "../src/plugin/advisor-preview.ts";
import { advisorRoute } from "../src/plugin/contract.ts";
import { checkTemporaryStorage } from "../src/plugin/doctor.ts";
import { AdvisorLive } from "../src/plugin/advisor-live.ts";
import { createUserMessage, resolveRetryPolicy } from "@deepseek-ai/dsh-llm";
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Catalog } from "../src/plugin/catalog.ts";
import { preferences } from "../src/plugin/preferences.ts";
import {
  listExternalAdvisors,
  registerAdvisor,
  type AdvisorHost,
  type AdvisorLlm,
} from "../src/plugin/advisor.ts";
import { RevisionFeed } from "../src/plugin/refresh.ts";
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
  const { prefs } = fixture(t);
  let signedIn = true;
  const catalog = new Catalog(
    async () => signedIn ? { scope: "login", access: "fixture" } : null,
    async () => { throw Error("Preflight must not contact the model service"); },
  );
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
  assert.equal(await check("commandcode"), false);
  prefs.advisorPolicy("work", "astra", JSON.stringify({ ...limits, allMainProviders: true }));
  assert.equal(await check("commandcode"), true);
  assert.equal(await check("commandcode", 1), false);
  signedIn = false;
  assert.equal(await check("commandcode"), false);
  assert.equal(prefs.advisorReport("work").today.calls, 0);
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

function advisorHooks(t: import("node:test").TestContext, llm?: AdvisorLlm) {
  const { prefs, catalog } = enabled(t);
  const live = new AdvisorLive();
  t.after(() => live.close());
  let stop: Listener<"agent/turn-stopping"> | undefined;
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
        if (event === "agent/turn-stopping") stop = listener;
        if (event === "agent/pre-step") preStep = listener;
        if (event === "tools/pre-execute") gate = listener;
      },
    },
    prefs,
    "work",
    catalog, undefined, llm, live,
  );
  assert.ok(preStep && gate && advice && stop);
  const enter = preStep,
    check = gate;
  const reminders: string[] = [];
  const agent = { session: { id: "session-a", header: {} }, steer(m: ReturnType<typeof createUserMessage>) { reminders.push(JSON.stringify(m.content)); } };
  const signal = new AbortController().signal;
  const modelSelection = { provider: "deepseek-account", model: "flash" };
  const permission = async (name: string) =>
    (await check({ agent, signal, name }, async () => ({ kind: "allow" })))
      .kind;
  return { prefs, agent, signal, modelSelection, enter, permission, advice, live, stop, reminders };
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
  const { prefs, agent, signal, modelSelection, enter, permission, advice, live } =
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
    assert.deepEqual(live.diagnostics(), { exposed: false, mode: "PTC", step: "failed" });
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

test("DSH 0.3 synchronous tools.include caches advisor lookups by revision", (t) => {
  const { prefs, catalog } = fixture(t);
  let advisorReads = 0;
  const wrappedPrefs = {
    ...prefs,
    advisor(id: string) {
      advisorReads++;
      return prefs.advisor(id);
    },
  };
  const feed = new RevisionFeed(() => prefs.revision("work"), "work");
  t.after(() => feed.close());
  let registry:
    | Parameters<NonNullable<AdvisorHost["tools"]["include"]>>[0]
    | undefined;
  registerAdvisor(
    {
      tools: {
        include(reg) {
          registry = reg;
        },
        register() {},
      },
      on() {},
    },
    wrappedPrefs,
    "work",
    catalog,
    feed,
  );
  assert.ok(registry);
  const scope = {
    session: { header: {} },
    model: { current: () => ({ provider: "deepseek-account", model: "v3" }) },
  };
  assert.deepEqual(registry.getAll(scope), []);
  assert.equal(registry.get("request_advice", scope), undefined);
  assert.equal(advisorReads, 1);
  prefs.favorite("work", "astra", true);
  prefs.setAdvisor("work", { model: "astra", scope: "login" });
  feed.sample();
  assert.equal(registry.getAll(scope).length, 2);
  assert.ok(registry.get("request_advice", scope));
  assert.equal(advisorReads, 2);
});

test("advisor review failures surface sanitized public error code and retry delay", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "advisor-err-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const prefs = preferences(dir);
  prefs.favorite("work", "astra", true);
  prefs.setAdvisor("work", { model: "astra", scope: "login" });
  const catalog = new Catalog(
    async () => ({ scope: "login", access: "fixture" }),
    async (url) => {
      if (String(url).endsWith("/models"))
        return Response.json({ models: [{ slug: "astra", visibility: "list" }] });
      return new Response("private upstream body", {
        status: 429,
        headers: { "retry-after": "30" },
      });
    },
  );
  let adviceTool: Parameters<AdvisorHost["tools"]["register"]>[0] | undefined;
  let preStep:
    | ((
        input: {
          signal: AbortSignal;
          agent: { session: { header: { delegationDepth?: number } } };
          modelSelection: { provider: string; model: string };
          turn: number;
          step: number;
        },
        next: () => Promise<{ kind: "enter"; messages: ReturnType<typeof createUserMessage>[] }>,
      ) => Promise<unknown>)
    | undefined;
  registerAdvisor(
    {
      tools: {
        register(tool) {
          if (tool.name === "request_advice") adviceTool = tool;
        },
      },
      on(event: string, listener: (...args: any[]) => any) {
        if (event === "agent/pre-step") preStep = listener;
      },
    },
    prefs,
    "work",
    catalog,
  );
  assert.ok(adviceTool && preStep);
  const agent = { session: { header: {} } };
  const signal = new AbortController().signal;
  await preStep(
    {
      agent,
      signal,
      turn: 1,
      step: 1,
      modelSelection: { provider: "deepseek-account", model: "v3" },
    },
    async () => ({
      kind: "enter",
      messages: [
        createUserMessage({
          source: { kind: "user" },
          content: [{ type: "text", text: "implement auth" }],
        }),
      ],
    }),
  );
  const notice = await adviceTool.execute(
    { plan: "Implement auth safely" },
    { agent, name: adviceTool.name, signal },
  );
  assert.match(notice, /RATE_LIMIT/);
  assert.match(notice, /Retry after 30s/);
  assert.doesNotMatch(notice, /private upstream body/);
});

test("multi-provider advisor uses ctx.llm, survives favorite removal, supports effort/maxWords and allMainProviders", async (t) => {
  const { prefs, catalog } = fixture(t);
  let capturedOptions: Record<string, unknown> | undefined;
  const llm: AdvisorLlm = {
    listProviders: () => [
      { id: "chatgpt-connect", name: "ChatGPT Connect" },
      { id: "google", name: "Google AI Studio" },
      { id: "google-vertex", name: "Google Vertex AI" },
    ],
    listModels: async (provider) =>
      provider === "google"
        ? [{ provider: "google", id: "gemini-4-neon", name: "Gemini 4 Neon" }]
        : [
            {
              provider: "google-vertex",
              id: "gemini-4-pro",
              name: "Gemini 4 Pro",
            },
          ],
    resolveModelInfo: async (provider, model) => ({
      provider,
      id: model,
      name: "Gemini 4 Neon",
      reasoning: {
        efforts: [
          { id: "low" as any, name: "Low" },
          { id: "high" as any, name: "High" },
        ],
      },
    }),
    stream: async function* (options) {
      capturedOptions = options as unknown as Record<string, unknown>;
      yield { type: "text-delta", text: "Looks solid. Check edge cases.", index: 0 };
      yield {
        type: "usage",
        usage: { inputTokens: 120, outputTokens: 30 },
      };
      yield { type: "finish", reason: { kind: "stop" } };
    },
  };
  const external = await listExternalAdvisors(llm);
  assert.deepEqual(
    external.map((e) => e.key),
    ["google::gemini-4-neon", "google-vertex::gemini-4-pro"],
  );
  await updateModel(
    { domain: "modelSettings", op: "advise", modelId: "google::gemini-4-neon" },
    { id: "work", llm },
    prefs,
    catalog,
  );
  assert.deepEqual(prefs.advisor("work"), {
    provider: "google",
    model: "gemini-4-neon",
    scope: "host:google",
  });
  // Unstarring ChatGPT favorites must not clear an external provider advisor.
  prefs.favorite("work", "astra", true);
  prefs.favorite("work", "astra", false);
  assert.deepEqual(prefs.advisor("work"), {
    provider: "google",
    model: "gemini-4-neon",
    scope: "host:google",
  });
  prefs.advisorPolicy(
    "work",
    "google::gemini-4-neon",
    JSON.stringify({
      ...limits,
      effort: "high",
      maxWords: 250,
      allMainProviders: true,
    }),
  );
  let adviceTool: Parameters<AdvisorHost["tools"]["register"]>[0] | undefined;
  let preStep: Listener<"agent/pre-step"> | undefined;
  let whenFn: Parameters<AdvisorHost["tools"]["register"]>[1]["when"] | undefined;
  registerAdvisor(
    {
      tools: {
        register(tool, opts) {
          if (tool.name === "request_advice") {
            adviceTool = tool;
            whenFn = opts.when;
          }
        },
      },
      on(...[event, listener]: Registration) {
        if (event === "agent/pre-step") preStep = listener;
      },
    },
    prefs,
    "work",
    catalog,
    undefined,
    llm,
  );
  assert.ok(adviceTool && preStep && whenFn);
  const agent = { session: { header: {} } };
  const signal = new AbortController().signal;
  // Non-DeepSeek main provider allowed with allMainProviders, except exact self-review.
  assert.equal(
    await whenFn({
      agent,
      signal,
      modelSelection: { provider: "anthropic", model: "claude-sonnet" },
    }),
    true,
  );
  assert.equal(
    await whenFn({
      agent,
      signal,
      modelSelection: { provider: "google", model: "gemini-4-neon" },
    }),
    false,
  );
  await preStep(
    {
      agent,
      signal,
      turn: 1,
      step: 1,
      modelSelection: { provider: "anthropic", model: "claude-sonnet" },
    },
    async () => ({
      kind: "enter",
      messages: [
        createUserMessage({
          source: { kind: "user" },
          content: [{ type: "text", text: "Refactor auth layer" }],
        }),
      ],
    }),
  );
  const reply = await adviceTool.execute(
    { plan: "Split auth verification into pure helper" },
    { agent, name: adviceTool.name, signal },
  );
  assert.match(reply, /Review received/);
  assert.equal(capturedOptions?.provider, "google");
  assert.equal(capturedOptions?.model, "gemini-4-neon");
  assert.equal(capturedOptions?.reasoningEffort, "high");
  assert.match(String(capturedOptions?.system), /250 words/);
  const hist = prefs.advisorReport("work").history.recent;
  assert.equal(hist[0].model, "google::gemini-4-neon");
  assert.equal(hist[0].tokens, 150);
});

test("manual mode still honors a mid-turn /advise command in the same turn", async (t) => {
  const { prefs, agent, signal, modelSelection, enter, permission } =
    advisorHooks(t);
  prefs.advisorPolicy(
    "work",
    "astra",
    JSON.stringify({ ...limits, trigger: "manual" }),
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
  assert.deepEqual(await step(1, "Refactor database module"), ["user"]);
  assert.equal(await permission("write"), "allow");
  assert.deepEqual(await step(2, "Add a helper too"), ["user"]);
  assert.equal(await permission("write"), "allow");
  assert.deepEqual(await step(3, "/advise architect Review this split"), [
    "user",
    "chatgpt-connect-advisor",
  ]);
  assert.equal(await permission("request_advice"), "allow");
  assert.equal(await permission("write"), "deny");
});

test("parallel multi-profile reviews run concurrently when estimated tokens fit the daily budget", (t) => {
  const { prefs, dir } = enabled(t);
  const other = preferences(dir);
  prefs.advisorPolicy(
    "work",
    "astra",
    JSON.stringify({ ...limits, calls: 5, tokens: 5000 }),
  );
  const first = prefs.reserveReview("work", selected, 0, now, {
    ...context,
    planLength: 600,
  });
  assert.ok(first.ticket);
  // Estimated ~1050 tokens each -> 2 parallel fit within 5000
  const second = other.reserveReview("work", selected, 0, now, {
    ...context,
    planLength: 600,
  });
  assert.ok(second.ticket);
  assert.equal(prefs.advisorReport("work", now).today.pending, 2);
  // A large plan pushing reserved + estimate over 5000 waits as pending
  const third = prefs.reserveReview("work", selected, 0, now, {
    ...context,
    planLength: 8000,
  });
  assert.equal(third.reason, "pending");
});

test("backup and restore include advisor policy without auto-enabling advisor mode", (t) => {
  const { prefs } = enabled(t);
  const custom = {
    ...limits,
    trigger: "smart" as const,
    preset: "architect" as const,
    effort: "high",
    maxWords: 600,
    allMainProviders: true,
    toolPatterns: { readOnly: ["mcp__docs__*"], edits: ["mcp__fs__write_*"] },
  };
  prefs.advisorPolicy("work", "astra", JSON.stringify(custom));
  const data = prefs.backup("work");
  assert.deepEqual(data.advisor, custom);
  const preview = prefs.restore("dest", data, false);
  assert.equal(preview.changes.advisor.added, 1);
  prefs.restore("dest", data, true);
  assert.deepEqual(prefs.reviewPolicy("dest"), custom);
  // Restoring policy must never auto-enable active advisor without explicit consent.
  assert.equal(prefs.advisor("dest"), undefined);
  assert.throws(
    () =>
      prefs.restore(
        "dest",
        { ...data, advisor: { ...custom, maxWords: 99999 } },
        true,
      ),
    /INVALID_BACKUP/,
  );
});

test("qualified ChatGPT secondary tokens count only toward advisor usage", (t) => {
  const { prefs } = enabled(t);
  prefs.record("work", "astra", {
    mode: "text", outcome: "completed", elapsedMs: 200,
    tokens: { inputTokens: 900, outputTokens: 100 },
  }, now);
  const tokens = { inputTokens: 120, cacheReadTokens: 30, outputTokens: 50 };
  prefs.record("work", "other", {
    mode: "advisor", outcome: "completed", elapsedMs: 150, tokens,
  }, now);
  for (const key of ["chatgpt-connect::other", "google::other"]) {
    const { ticket } = prefs.reserveReview("work", selected, 1, now, {
      main: "flash", stage: "plan", preset: "balanced", manual: false,
    }, key);
    assert.ok(ticket);
    prefs.finishReview("work", ticket, { success: true, elapsed: 150, tokens });
  }
  const { totals, advisorUsage } = prefs.usage("work", 7, now);
  assert.equal(totals.total, 1200);
  assert.equal(advisorUsage.tokens, 400);
  assert.equal(advisorUsage.mainTokens, 1000);
});

test("usage separates main chat from advisor reviews and advisor history aggregates per-pair ROI", (t) => {
  const { prefs } = enabled(t);
  prefs.record(
    "work",
    "astra",
    {
      mode: "text",
      outcome: "completed",
      elapsedMs: 200,
      tokens: { inputTokens: 1000, outputTokens: 500 },
    },
    now,
  );
  prefs.record(
    "work",
    "astra",
    {
      mode: "advisor",
      outcome: "completed",
      elapsedMs: 150,
      tokens: { inputTokens: 200, outputTokens: 100 },
    },
    now,
  );
  const { ticket: t1 } = prefs.reserveReview("work", selected, 0, now, {
    main: "deepseek-v3",
    stage: "plan",
    preset: "balanced",
    manual: false,
  });
  assert.ok(t1);
  prefs.finishReview("work", t1, {
    success: true,
    elapsed: 150,
    tokens: { inputTokens: 200, outputTokens: 100 },
  });
  prefs.assessReview("work", "astra", t1, "applied", "agent");

  const { ticket: t2 } = prefs.reserveReview("work", selected, 0, now - 1000, {
    main: "deepseek-v3",
    stage: "implementation",
    preset: "reviewer",
    manual: false,
  });
  assert.ok(t2);
  prefs.finishReview("work", t2, {
    success: true,
    elapsed: 250,
    tokens: { inputTokens: 300, outputTokens: 100 },
  });
  prefs.assessReview("work", "astra", t2, "declined", "user");

  const usage = prefs.usage("work", 7, now);
  assert.equal(usage.totals.requests, 2);
  assert.equal(usage.advisorUsage.requests, 1);
  assert.equal(usage.advisorUsage.mainRequests, 1);
  assert.equal(usage.advisorUsage.calls, 2);
  assert.equal(usage.advisorUsage.tokens, 700);
  assert.equal(usage.advisorUsage.mainTokens, 1100);

  const hist = prefs.advisorReport("work", now).history;
  assert.equal(hist.byPair.length, 1);
  assert.deepEqual(hist.byPair[0], {
    main: "deepseek-v3",
    advisor: "astra",
    calls: 2,
    success: 2,
    applied: 1,
    partial: 0,
    declined: 1,
    unchanged: 0,
    unknown: 0,
    adoptionPct: 50,
    avgElapsedMs: 200,
    totalTokens: 700,
    avgTokens: 350,
  });
  assert.deepEqual(hist.byPair30d, hist.byPair);
});

test("external advisor via prepareCall forwards full materialized prepared.config including maxTokens", async (t) => {
  const { prefs, catalog } = fixture(t);
  let streamedOptions: Record<string, unknown> | undefined;
  const llm: AdvisorLlm = {
    listProviders: () => [{ id: "google", name: "Google AI Studio" }],
    listModels: async () => [
      { provider: "google", id: "gemini-4-neon", name: "Gemini 4 Neon" },
    ],
    prepareCall: async (config) => {
      const resolved = { ...config, maxTokens: 4096 };
      return {
        config: resolved,
        retryPolicy: {} as any,
        adapterDefaults: {},
        stream: async function* (options) {
          streamedOptions = options as unknown as Record<string, unknown>;
          if (options.maxTokens !== resolved.maxTokens)
            throw Error("INVALID_PREPARED_CALL");
          yield { type: "text-delta", text: "Prepared config matched.", index: 0 };
          yield { type: "usage", usage: { inputTokens: 40, outputTokens: 10 } };
          yield { type: "finish", reason: { kind: "stop" } };
        },
      };
    },
  };
  await updateModel(
    { domain: "modelSettings", op: "advise", modelId: "google::gemini-4-neon" },
    { id: "work", llm },
    prefs,
    catalog,
  );
  let adviceTool: Parameters<AdvisorHost["tools"]["register"]>[0] | undefined;
  let preStep: Listener<"agent/pre-step"> | undefined;
  registerAdvisor(
    {
      tools: {
        register(tool) {
          if (tool.name === "request_advice") adviceTool = tool;
        },
      },
      on(...[event, listener]: Registration) {
        if (event === "agent/pre-step") preStep = listener;
      },
    },
    prefs,
    "work",
    catalog,
    undefined,
    llm,
  );
  assert.ok(adviceTool && preStep);
  const agent = { session: { header: {} } };
  const signal = new AbortController().signal;
  await preStep(
    {
      agent,
      signal,
      turn: 1,
      step: 1,
      modelSelection: { provider: "deepseek-account", model: "v3" },
    },
    async () => ({
      kind: "enter",
      messages: [
        createUserMessage({
          source: { kind: "user" },
          content: [{ type: "text", text: "Implement cache" }],
        }),
      ],
    }),
  );
  const reply = await adviceTool.execute(
    { plan: "Add bounded LRU cache" },
    { agent, name: adviceTool.name, signal },
  );
  assert.match(reply, /Review received/);
  assert.equal(streamedOptions?.maxTokens, 4096);
});

test("pre-reserve abort and reserveReview errors honor continueOnFailure and turn retry policy", async (t) => {
  const { prefs, agent, signal, modelSelection, enter, permission, advice } =
    advisorHooks(t);
  const message = createUserMessage({
    source: { kind: "user" },
    content: [{ type: "text", text: "Implement a change" }],
  });

  // Case 1: already aborted before reserveReview with continueOnFailure: true
  prefs.advisorPolicy(
    "work",
    "astra",
    JSON.stringify({ ...limits, turn: 1, continueOnFailure: true }),
  );
  await enter({ agent, signal, turn: 1, step: 1, modelSelection }, async () => ({
    kind: "enter",
    messages: [message],
  }));
  const preAborted = new AbortController();
  preAborted.abort(Error("cancelled early"));
  await assert.rejects(
    advice.execute(
      { plan: "first" },
      { agent, signal: preAborted.signal, name: advice.name, parent: {} },
    ),
    /cancelled early/,
  );
  await enter({ agent, signal, turn: 1, step: 2, modelSelection }, async () => ({
    kind: "enter",
    messages: [],
  }));
  assert.equal(await permission("write"), "allow");
  assert.equal(await permission("request_advice"), "deny");

  // Case 2: reserveReview throws transiently with continueOnFailure: false and turn: 2
  prefs.advisorPolicy(
    "work",
    "astra",
    JSON.stringify({ ...limits, turn: 2, continueOnFailure: false }),
  );
  await enter({ agent, signal, turn: 2, step: 1, modelSelection }, async () => ({
    kind: "enter",
    messages: [message],
  }));
  const origReserve = prefs.reserveReview;
  t.mock.method(prefs, "reserveReview", () => {
    throw Error("SQLITE_BUSY");
  });
  const reply = await advice.execute(
    { plan: "second" },
    { agent, signal, name: advice.name },
  );
  assert.match(reply, /submit a revised plan/);
  await enter({ agent, signal, turn: 2, step: 2, modelSelection }, async () => ({
    kind: "enter",
    messages: [],
  }));
  assert.equal(await permission("request_advice"), "allow");
  assert.equal(await permission("write"), "deny");
  assert.equal(prefs.reserveReview !== origReserve, true);
});

test("chatgpt-connect advisor crossing UTC midnight attributes usage to the reservation day", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "advisor-midnight-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const prefs = preferences(dir);
  const catalog = new Catalog(
    async () => ({ scope: "login", access: "fixture" }),
    async (_, init) => {
      if (init?.method === "POST")
        return new Response(
          'data: {"type":"response.completed","response":{"status":"completed","usage":{"input_tokens":200,"output_tokens":100},"output":[{"type":"message","content":[{"type":"output_text","text":"Looks good."}]}]}}\n\n',
          { headers: { "content-type": "text/event-stream" } },
        );
      return Response.json({ models: [{ slug: "astra", visibility: "list" }] });
    },
  );
  prefs.favorite("work", "astra", true);
  prefs.setAdvisor("work", selected);
  let advice: Parameters<AdvisorHost["tools"]["register"]>[0] | undefined;
  let preStep: Listener<"agent/pre-step"> | undefined;
  registerAdvisor(
    {
      tools: {
        register(tool) {
          if (tool.name === "request_advice") advice = tool;
        },
      },
      on(...[event, listener]: Registration) {
        if (event === "agent/pre-step") preStep = listener;
      },
    },
    prefs,
    "work",
    catalog,
  );
  assert.ok(advice && preStep);
  const agent = { session: { header: {} } };
  const signal = new AbortController().signal;
  const modelSelection = { provider: "deepseek-account", model: "flash" };
  const dayOne = Date.UTC(2026, 11, 17, 23, 59, 59);
  const dayTwo = Date.UTC(2026, 11, 18, 0, 0, 1);
  let clock = dayOne;
  t.mock.method(Date, "now", () => clock);
  catalog.onAttempt = (model, attempt) => {
    // Simulate completion arriving after UTC midnight.
    clock = dayTwo;
    prefs.record("work", model, attempt);
  };
  await preStep(
    { agent, signal, turn: 1, step: 1, modelSelection },
    async () => ({
      kind: "enter",
      messages: [
        createUserMessage({
          source: { kind: "user" },
          content: [{ type: "text", text: "Review midnight crossing" }],
        }),
      ],
    }),
  );
  const reply = await advice.execute(
    { plan: "Check UTC attribution" },
    { agent, signal, name: advice.name },
  );
  assert.match(reply, /Review received/);
  const reportDayOne = prefs.usage("work", 1, dayOne);
  const reportDayTwo = prefs.usage("work", 1, dayTwo);
  assert.equal(reportDayOne.advisorUsage.calls, 1);
  assert.equal(reportDayOne.advisorUsage.requests, 1);
  assert.equal(reportDayOne.advisorUsage.tokens, 300);
  assert.equal(reportDayOne.advisorUsage.mainRequests, 0);
  assert.equal(reportDayOne.advisorUsage.mainTokens, 0);
  assert.equal(reportDayTwo.advisorUsage.calls, 0);
  assert.equal(reportDayTwo.advisorUsage.requests, 0);
  assert.equal(reportDayTwo.advisorUsage.tokens, 0);
  assert.equal(reportDayTwo.advisorUsage.mainRequests, 0);
  assert.equal(reportDayTwo.advisorUsage.mainTokens, 0);
});

test("aborting during external advisor resolveModelInfo never calls prepareCall or stream", async (t) => {
  const { prefs, catalog } = fixture(t);
  prefs.setAdvisor("work", {
    provider: "google",
    model: "gemini-2.5-pro",
    scope: "host:google",
  });
  let streamCalled = false;
  let prepareCalled = false;
  const ac = new AbortController();
  const llm: AdvisorLlm = {
    listProviders: () => [{ id: "google", name: "Google" }],
    listModels: async () => [
      { provider: "google", id: "gemini-2.5-pro", name: "Gemini 2.5 Pro" },
    ],
    resolveModelInfo: async () => {
      ac.abort(Error("cancelled during resolve"));
      throw Error("aborted");
    },
    prepareCall: async () => {
      prepareCalled = true;
      throw Error("should not run");
    },
    stream: async function* () {
      streamCalled = true;
    },
  };
  let advice: Parameters<AdvisorHost["tools"]["register"]>[0] | undefined;
  let preStep: Listener<"agent/pre-step"> | undefined;
  registerAdvisor(
    {
      tools: {
        register(tool) {
          if (tool.name === "request_advice") advice = tool;
        },
      },
      on(...[event, listener]: Registration) {
        if (event === "agent/pre-step") preStep = listener;
      },
    },
    prefs,
    "work",
    catalog,
    undefined,
    llm,
  );
  assert.ok(advice && preStep);
  const agent = { session: { header: {} } };
  await preStep(
    {
      agent,
      signal: ac.signal,
      turn: 1,
      step: 1,
      modelSelection: { provider: "deepseek-account", model: "v3" },
    },
    async () => ({
      kind: "enter",
      messages: [
        createUserMessage({
          source: { kind: "user" },
          content: [{ type: "text", text: "Review design" }],
        }),
      ],
    }),
  );
  await assert.rejects(
    advice.execute(
      { plan: "Plan" },
      { agent, signal: ac.signal, name: advice.name },
    ),
    /cancelled during resolve/,
  );
  assert.equal(prepareCalled, false);
  assert.equal(streamCalled, false);
});

for (const stage of ["resolve", "prepare"] as const) {
  test("late external " + stage + " after cancellation cannot dispatch a review", async (t) => {
    t.mock.method(Date, "now", () => now);
    const entered = Promise.withResolvers<void>();
    const release = Promise.withResolvers<void>();
    t.after(() => release.resolve());
    const calls: string[] = [];
    const { prefs, agent, signal, modelSelection, enter, advice, live } = advisorHooks(t, {
      listProviders: () => [{ id: "google", name: "Google" }],
      async resolveModelInfo(provider, id) {
        calls.push("resolve");
        if (stage === "resolve") {
          entered.resolve();
          await release.promise;
        }
        return { provider, id, name: "Reviewer" };
      },
      async prepareCall(config) {
        calls.push("prepare");
        if (stage === "prepare") {
          entered.resolve();
          await release.promise;
        }
        return {
          config,
          retryPolicy: resolveRetryPolicy(undefined, "test"),
          adapterDefaults: {},
          stream() {
            calls.push("stream");
            throw Error("unexpected dispatch");
          },
        };
      },
    });
    prefs.setAdvisor("work", { provider: "google", model: "reviewer", scope: "host:google" });
    const start = (turn: number) => enter(
      { agent, signal, modelSelection, turn, step: 1 },
      async () => ({
        kind: "enter",
        messages: [createUserMessage({
          source: { kind: "user" },
          content: [{ type: "text", text: "Implement a change" }],
        })],
      }),
    );
    await start(1);
    const run = new AbortController();
    const pending = advice.execute({ plan: "First plan" }, {
      agent, signal: run.signal, name: advice.name, parent: {},
    });
    await entered.promise;
    run.abort(Error("cancelled during preparation"));
    await assert.rejects(pending, /cancelled during preparation/);
    const report = prefs.advisorReport("work");
    assert.equal(report.today.calls, 1);
    assert.equal(report.today.pending, 0);
    assert.equal(report.today.success, 0);
    assert.equal(live.read("session-a")?.status, "failed");

    await start(2);
    release.resolve();
    await new Promise<void>((resolve) => setImmediate(resolve));
    assert.deepEqual(calls, stage === "resolve" ? ["resolve"] : ["resolve", "prepare"]);
    assert.deepEqual(prefs.advisorReport("work"), report);
    assert.equal(live.read("session-a")?.turn, 2);
    assert.equal(live.read("session-a")?.status, "pending");
  });
}

test("aborting mid-stream during external advisor stream rejects instead of succeeding", async (t) => {
  const { prefs, catalog } = fixture(t);
  prefs.setAdvisor("work", {
    provider: "google",
    model: "gemini-2.5-pro",
    scope: "host:google",
  });
  const ac = new AbortController();
  const llm: AdvisorLlm = {
    listProviders: () => [{ id: "google", name: "Google" }],
    listModels: async () => [
      { provider: "google", id: "gemini-2.5-pro", name: "Gemini 2.5 Pro" },
    ],
    stream: async function* () {
      yield { type: "text-delta", index: 0, text: "Partial " };
      ac.abort(Error("aborted mid-stream"));
      yield { type: "text-delta", index: 0, text: "feedback" };
      yield { type: "finish", reason: { kind: "stop" } };
    },
  };
  let advice: Parameters<AdvisorHost["tools"]["register"]>[0] | undefined;
  let preStep: Listener<"agent/pre-step"> | undefined;
  registerAdvisor(
    {
      tools: {
        register(tool) {
          if (tool.name === "request_advice") advice = tool;
        },
      },
      on(...[event, listener]: Registration) {
        if (event === "agent/pre-step") preStep = listener;
      },
    },
    prefs,
    "work",
    catalog,
    undefined,
    llm,
  );
  assert.ok(advice && preStep);
  const agent = { session: { header: {} } };
  await preStep(
    {
      agent,
      signal: ac.signal,
      turn: 1,
      step: 1,
      modelSelection: { provider: "deepseek-account", model: "v3" },
    },
    async () => ({
      kind: "enter",
      messages: [
        createUserMessage({
          source: { kind: "user" },
          content: [{ type: "text", text: "Review design" }],
        }),
      ],
    }),
  );
  await assert.rejects(
    advice.execute(
      { plan: "Plan" },
      { agent, signal: ac.signal, name: advice.name },
    ),
    /aborted mid-stream/,
  );
});

test("dual advisor runs primary and secondary in parallel, scores each independently, and handles partial failures", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "advisor-dual-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const prefs = preferences(dir);
  const live = new AdvisorLive();
  t.after(() => live.close());
  let failPrimary = false;
  let nativeCalls = 0;
  const catalog = new Catalog(
    async () => ({ scope: "login", access: "fixture" }),
    async (_, init) => {
      if (init?.method === "POST") {
        nativeCalls++;
        if (failPrimary)
          return new Response("down", { status: 503 });
        return new Response(
          'data: {"type":"response.completed","response":{"status":"completed","usage":{"input_tokens":100,"output_tokens":50},"output":[{"type":"message","content":[{"type":"output_text","text":"Primary architecture note."}]}]}}\n\n',
          { headers: { "content-type": "text/event-stream" } },
        );
      }
      return Response.json({ models: [{ slug: "astra", visibility: "list" }] });
    },
  );
  prefs.favorite("work", "astra", true);
  prefs.setAdvisor("work", selected);
  prefs.advisorPolicy(
    "work",
    "astra",
    JSON.stringify({
      turn: 1,
      calls: 0,
      tokens: 0,
      continueOnFailure: false,
      preset: "architect",
      secondary: {
        model: "google::gemini-2.5-pro",
        preset: "devil",
        mode: "always",
      },
    }),
  );
  let failSecondary = false;
  let secondaryCalls = 0;
  let lastSecondarySystem = "";
  const llm: AdvisorLlm = {
    listProviders: () => [{ id: "google", name: "Google" }],
    listModels: async () => [
      { provider: "google", id: "gemini-2.5-pro", name: "Gemini 2.5 Pro" },
    ],
    stream: async function* (opts) {
      secondaryCalls++;
      lastSecondarySystem = opts.system ?? "";
      if (failSecondary) throw Error("RATE_LIMIT");
      yield {
        type: "usage",
        usage: { inputTokens: 80, outputTokens: 40 },
      };
      yield {
        type: "text-delta",
        index: 0,
        text: "Secondary devil counterexample.",
      };
      yield { type: "finish", reason: { kind: "stop" } };
    },
  };
  let advice: Parameters<AdvisorHost["tools"]["register"]>[0] | undefined;
  let report: Parameters<AdvisorHost["tools"]["register"]>[0] | undefined;
  let preStep: Listener<"agent/pre-step"> | undefined;
  registerAdvisor(
    {
      tools: {
        register(tool) {
          if (tool.name === "request_advice") advice = tool;
          if (tool.name === "record_advice") report = tool;
        },
      },
      on(...[event, listener]: Registration) {
        if (event === "agent/pre-step") preStep = listener;
      },
    },
    prefs,
    "work",
    catalog,
    undefined,
    llm,
    live,
  );
  assert.ok(advice && report && preStep);
  const agent = { session: { id: "dual", header: {} } };
  const signal = new AbortController().signal;
  const modelSelection = { provider: "deepseek-account", model: "flash" };
  const enter = async (turn: number, text: string, step = 1) => {
    const decision = await preStep!(
      { agent, signal, turn, step, modelSelection },
      async () => ({
        kind: "enter",
        messages: [
          createUserMessage({
            source: { kind: "user" },
            content: [{ type: "text", text }],
          }),
        ],
      }),
    );
    assert.equal(decision.kind, "enter");
    const last = decision.messages.at(-1)?.content[0];
    return last?.type === "text" ? last.text : "";
  };

  // 1) Both succeed
  const startText = await enter(1, "Refactor authentication");
  assert.match(startText, /Dual advisor mode is active/);
  assert.equal(live.read("dual")?.status, "pending");
  assert.deepEqual(live.diagnostics(), { exposed: false, step: "unknown" });
  for (const plan of [
    "Inspect the headers\nAuthorization: Bearer fixture.token.only",
    '{"authorization":"Basic Zml4dHVyZTpvbmx5"}',
    "-----BEGIN RSA PRIVATE KEY-----\nAAAAAAAAAAAAAAAAAAAA\n-----END RSA PRIVATE KEY-----",
  ]) {
    const reply: string = await advice.execute({ plan }, { agent, signal, name: advice.name });
    assert.equal(reply, "Review not sent. Remove credentials from the summary and submit it again.");
    assert.equal(nativeCalls, 0);
    assert.equal(secondaryCalls, 0);
    assert.equal(prefs.advisorReport("work").today.calls, 0);
    assert.equal(live.read("dual")?.status, "pending");
  }
  const reviewPromise = advice.execute(
    { plan: "Dual plan A" },
    { agent, signal, name: advice.name },
  );
  assert.equal(live.read("dual")?.status, "reviewing");
  assert.equal(live.diagnostics()?.step, "entered");
  const ack = await reviewPromise;
  assert.deepEqual(live.diagnostics(), { exposed: false, mode: "Native", step: "received" });
  assert.match(ack, /Dual review received/);
  assert.equal(live.read("dual")?.status, "complete");
  assert.deepEqual(live.read("dual")?.feedback.map(f => f.text), [
    "Primary architecture note.", "Secondary devil counterexample.",
  ]);
  assert.ok(!JSON.stringify(live.read("dual")).includes("Dual plan A"));
  assert.equal(secondaryCalls, 1);
  assert.match(lastSecondarySystem, /Challenge the strongest assumptions/);
  const body = await enter(1, "next");
  assert.equal(live.diagnostics()?.step, "delivered");
  assert.match(body, /\[Advisor A — astra · architect\]/);
  assert.match(body, /Primary architecture note\./);
  assert.match(body, /\[Advisor B — google::gemini-2.5-pro · devil\]/);
  assert.match(body, /Secondary devil counterexample\./);
  const idA = /Review ID A: (\S+)/.exec(body)?.[1];
  const idB = /Review ID B: (\S+)/.exec(body)?.[1];
  assert.ok(idA && idB && idA !== idB);
  assert.equal(
    await report.execute(
      { review: idA, decision: "applied" },
      { agent, signal, name: report.name },
    ),
    "Advisor decision recorded.",
  );
  assert.equal(
    await report.execute(
      { review: idB, decision: "partial" },
      { agent, signal, name: report.name },
    ),
    "Advisor decision recorded.",
  );
  const hist = prefs.advisorReport("work").history.recent;
  assert.equal(hist.length, 2);
  assert.equal(hist.find((r) => r.request === idA)?.reported, "applied");
  assert.equal(hist.find((r) => r.request === idB)?.reported, "partial");
  assert.equal(prefs.advisorReport("work").today.calls, 2);

  // 2) Secondary fails -> primary still delivered with note
  failSecondary = true;
  await enter(2, "Refactor caching");
  const ack2 = await advice.execute(
    { plan: "Dual plan B" },
    { agent, signal, name: advice.name },
  );
  assert.match(ack2, /Review received\./);
  assert.equal(live.read("dual")?.status, "partial");
  assert.deepEqual(live.read("dual")?.feedback.map(f => f.model), ["astra"]);
  const b2 = await enter(2, "next");
  assert.match(b2, /Primary architecture note\./);
  assert.match(b2, /google::gemini-2\.5-pro unavailable: RATE_LIMIT/);

  // 3) Primary fails -> secondary still delivered
  failSecondary = false;
  failPrimary = true;
  await enter(3, "Refactor storage");
  const ack3 = await advice.execute(
    { plan: "Dual plan C" },
    { agent, signal, name: advice.name },
  );
  assert.match(ack3, /secondary advisor/);
  assert.equal(live.read("dual")?.status, "partial");
  assert.deepEqual(live.read("dual")?.feedback.map(f => f.model), ["google::gemini-2.5-pro"]);
  const b3 = await enter(3, "next");
  assert.match(b3, /Advisor A — astra unavailable/);
  assert.match(b3, /Secondary devil counterexample\./);

  // 4) Manual mode skips secondary on regular turns and runs it on /advise dual
  failPrimary = false;
  prefs.advisorPolicy(
    "work",
    "astra",
    JSON.stringify({
      turn: 1,
      calls: 0,
      tokens: 0,
      continueOnFailure: false,
      preset: "architect",
      secondary: {
        model: "google::gemini-2.5-pro",
        preset: "devil",
        mode: "manual",
      },
    }),
  );
  const before = secondaryCalls;
  await enter(4, "Regular change");
  await advice.execute(
    { plan: "Single plan D" },
    { agent, signal, name: advice.name },
  );
  assert.equal(secondaryCalls, before);
  await enter(5, "/advise dual review tradeoffs");
  await advice.execute(
    { plan: "Dual plan E" },
    { agent, signal, name: advice.name },
  );
  assert.equal(secondaryCalls, before + 1);

  // 5) Conditional mode skips simple prompts and activates on complex prompts
  prefs.advisorPolicy(
    "work",
    "astra",
    JSON.stringify({
      turn: 1,
      calls: 0,
      tokens: 0,
      continueOnFailure: false,
      preset: "architect",
      secondary: {
        model: "google::gemini-2.5-pro",
        preset: "devil",
        mode: "conditional",
      },
    }),
  );
  await enter(6, "adjust padding");
  await advice.execute(
    { plan: "Simple plan F" },
    { agent, signal, name: advice.name },
  );
  assert.equal(secondaryCalls, before + 1);
  await enter(7, "refactor database migration");
  await advice.execute(
    { plan: "Complex plan G" },
    { agent, signal, name: advice.name },
  );
  assert.equal(secondaryCalls, before + 2);

  // 6) /advise dual without secondary configured notifies user clearly
  prefs.advisorPolicy(
    "work",
    "astra",
    JSON.stringify({
      turn: 1,
      calls: 0,
      tokens: 0,
      continueOnFailure: false,
      preset: "architect",
    }),
  );
  await enter(8, "/advise dual check tradeoffs");
  await advice.execute(
    { plan: "Single plan H" },
    { agent, signal, name: advice.name },
  );
  const b8 = await enter(8, "next");
  assert.match(b8, /no secondary advisor is configured/);

  // Same model ID on a different provider cannot inherit a review.
  await enter(9, "Implement a change");
  const request = advice;
  const submit = (plan: string) => request.execute({ plan }, { agent, signal, name: request.name });
  assert.match(await submit("Plan before switch"), /Review received/);
  modelSelection.provider = "deepseek-official";
  const switched = await enter(9, "next", 2);
  assert.match(switched, /Advisor Mode/);
  assert.doesNotMatch(switched, /Primary architecture note|Review ID/);
  assert.equal(live.read("dual")?.feedback.length ?? 0, 0);
  assert.match(await submit("Another plan"), /limit reached: turn/);

  await enter(10, "Implement a change");
  assert.match(await submit("Before adding secondary"), /Review received/);
  prefs.advisorPolicy("work", "astra", JSON.stringify({
    ...limits, tokens: 0, calls: 0,
    secondary: { model: "google::gemini-2.5-pro", mode: "always" },
  }));
  const changed = await enter(10, "next", 2);
  assert.match(changed, /Dual advisor mode/);
  assert.doesNotMatch(changed, /Primary architecture note|Review ID/);

  // A bare secondary key must reset the external primary provider.
  prefs.setAdvisor("work", { provider: "google", model: "gemini-2.5-pro", scope: "host:google" });
  prefs.advisorPolicy("work", "google::gemini-2.5-pro", JSON.stringify({
    ...limits, tokens: 0, calls: 0, secondary: { model: "astra", mode: "always" },
  }));
  const priorCalls = secondaryCalls;
  await enter(11, "Review the design");
  assert.match(await submit("External primary and ChatGPT secondary"), /Dual review received/);
  assert.equal(secondaryCalls, priorCalls + 1);
  assert.deepEqual(live.read("dual")?.feedback.map(f => [f.model, f.text]), [
    ["google::gemini-2.5-pro", "Secondary devil counterexample."],
    ["astra", "Primary architecture note."],
  ]);
  prefs.setAdvisor("work", selected);
  prefs.advisorPolicy("work", "astra", JSON.stringify({
    ...limits, tokens: 0, calls: 0,
    secondary: { model: "chatgpt-connect::astra", mode: "always" },
  }));
  const priorNative = nativeCalls;
  const single = await enter(12, "Review the design");
  const receipt = await submit("Same advisor under a qualified key");
  assert.equal(nativeCalls - priorNative, 1);
  assert.doesNotMatch(single, /Dual advisor mode/);
  assert.match(receipt, /Review received/);
  assert.deepEqual(live.read("dual")?.feedback.map(f => f.model), ["astra"]);

  prefs.advisorPolicy("work", "astra", JSON.stringify({
    ...limits, tokens: 0, calls: 0,
    secondary: { model: "google::gemini-2.5-pro", mode: "conditional" },
  }));
  for (const [turn, initial] of [[13, "Hello"], [14, "Fix a typo"]] as const) {
    const previous: number = secondaryCalls;
    assert.doesNotMatch(await enter(turn, initial), /Dual advisor mode/);
    const update = await enter(turn, "Design a database migration", 2);
    assert.match(update, /Dual advisor mode is active/);
    assert.equal(live.read("dual")?.model, "astra + google::gemini-2.5-pro");
    await enter(turn, "Thanks", 3);
    assert.match(await submit("Review the migration design"), /Dual review received/);
    assert.equal(secondaryCalls, previous + 1);
  }
});

test("design research is allowed but the turn cannot silently finish without a review", async (t) => {
  const { agent, signal, modelSelection, enter, permission, stop, reminders, live } = advisorHooks(t);
  const begin = (turn: number, text: string) => enter(
    {agent, signal, modelSelection, turn, step: 1},
    async () => ({kind: "enter", messages: [createUserMessage({
      source: {kind: "user"}, content: [{type: "text", text}],
    })]}),
  );
  await begin(1, "안녕");
  stop({agent, turn: 1, signal});
  assert.equal(reminders.length, 0);
  assert.equal(live.read("session-a"), undefined);
  const waiting = live.snapshot("session-a", "0", signal);
  await begin(2, "Wails v3 공학용 계산기 설계안");
  assert.equal((await waiting).review?.status, "pending");
  assert.equal(live.read("session-b"), undefined);
  for (const name of ["context7_search", "context7_get_docs", "web_search", "web_fetch"])
    assert.equal(await permission(name), "allow");
  for (const name of ["bash", "write", "web_search_and_write", "delegate"])
    assert.equal(await permission(name), "deny");
  stop({agent, turn: 2, signal: AbortSignal.abort()});
  assert.equal(reminders.length, 0);
  const finish = () => stop({agent, turn: 2, signal});
  finish();
  finish();
  assert.equal(reminders.length, 2);
  assert.match(reminders[0], /request_advice/);
  assert.throws(finish, /required review missing/);
  assert.equal(live.read("session-a")?.status, "missed");
  await begin(3, "hello");
  assert.equal(live.read("session-a"), undefined);
});

test("advisor preflight compares qualified IDs without model requests", () => {
  const main = { provider: "commandcode", model: "deepseek/deepseek-v4.1-flash" };
  const key = "gpt-6.3-astra";
  assert.equal(advisorRoute(main, false, false, key), "restricted");
  assert.equal(advisorRoute(main, false, true, key), "eligible");
  assert.equal(advisorRoute(main, true, true, key), "child");
  assert.equal(advisorRoute({provider: main.provider}, false, true, key), "unknown");
  assert.equal(advisorRoute(main, false, true, "commandcode::" + main.model), "same");
  assert.equal(advisorRoute(main, false, true, main.model), "eligible");
  assert.equal(advisorRoute({provider: "chatgpt-connect", model: key}, false, true, key), "same");
});

test("previous feedback cannot complete an empty stage", (t) => {
  const live = new AdvisorLive();
  t.after(() => live.close());
  const update = { turn: 1, stage: "plan", model: "astra", status: "complete" } as const;
  live.publish("s", { ...update, feedback: [{ ...update, text: "review" }] });
  live.publish("s", { ...update, feedback: [] });
  assert.equal(live.read("s")?.status, "missed");
  assert.equal(live.read("s")?.feedback.length, 1);
});

test("temporary storage check removes its probe and reports unavailable roots", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "cgpc-storage-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  assert.equal(await checkTemporaryStorage(dir), true);
  assert.equal(await checkTemporaryStorage(join(dir, "missing")), false);
  assert.deepEqual(readdirSync(dir), []);
});

for (const scenario of [
  "secondary denied",
  "primary timeout",
  "secondary timeout",
  "secondary ignores deadline",
  "both fail",
  "cancel",
  "secondary finishes first",
  "primary finishes first",
] as const) {
  test("dual review accounts for each dispatched slot once: " + scenario, async (t) => {
    const { prefs, catalog } = fixture(t);
    const live = new AdvisorLive();
    t.after(() => live.close());
    prefs.setAdvisor("work", { provider: "alpha", model: "a", scope: "host:alpha" });
    prefs.advisorPolicy("work", "alpha::a", JSON.stringify({
      turn: 1, tokens: 0, calls: scenario === "secondary denied" ? 1 : 0,
      continueOnFailure: false, secondary: { model: "beta::b", mode: "always" },
    }));
    const ac = new AbortController();
    const sent: string[] = [];
    const settled: string[] = [];
    const finish = prefs.finishReview;
    t.mock.method(prefs, "finishReview", (...args: Parameters<typeof finish>) => {
      settled.push(args[1].request);
      return finish(...args);
    });
    const deadline = new AbortController();
    const stalled = Promise.withResolvers<void>();
    if (scenario === "secondary ignores deadline") {
      t.mock.method(AbortSignal, "timeout", () => deadline.signal);
      t.after(() => stalled.resolve());
    }
    const first = scenario === "secondary finishes first" ? "beta" : "alpha";
    const done = Promise.withResolvers<void>();
    const order: string[] = [];
    const llm: AdvisorLlm = {
      listProviders: () => [{ id: "alpha", name: "A" }, { id: "beta", name: "B" }],
      stream: async function* ({ provider }) {
        sent.push(provider);
        if (scenario === "cancel" && sent.length === 2) ac.abort(Error("user cancelled"));
        if (provider !== first) await done.promise;
        try {
          if (scenario === "secondary ignores deadline" && provider === "beta")
            await stalled.promise;
          if (scenario === "both fail") throw Error("SERVER");
          if ((scenario === "primary timeout" && provider === "alpha") ||
              (scenario === "secondary timeout" && provider === "beta"))
            throw Error("TIMEOUT");
          yield { type: "usage", usage: { inputTokens: provider === "alpha" ? 10 : 20, outputTokens: 1 } };
          yield { type: "text-delta", index: 0, text: provider + " advice" };
          yield { type: "finish", reason: { kind: "stop" } };
        } finally {
          order.push(provider);
          done.resolve();
        }
      },
    };
    let advice: Parameters<AdvisorHost["tools"]["register"]>[0] | undefined;
    let enter: Listener<"agent/pre-step"> | undefined;
    registerAdvisor({
      tools: { register(tool) { if (tool.name === "request_advice") advice = tool; } },
      on(...[event, listener]: Registration) {
        if (event === "agent/pre-step") enter = listener;
      },
    }, prefs, "work", catalog, undefined, llm, live);
    assert.ok(advice && enter);
    const agent = { session: { id: "pair", header: {} } };
    const selection = { agent, signal: ac.signal, turn: 1,
      modelSelection: { provider: "deepseek-account", model: "flash" } };
    await enter({ ...selection, step: 1 }, async () => ({
      kind: "enter", messages: [createUserMessage({
        source: { kind: "user" }, content: [{ type: "text", text: "Implement a change" }],
      })],
    }));
    const pending = advice.execute({ plan: "Plan" }, { agent, signal: ac.signal, name: advice.name });
    if (scenario === "secondary ignores deadline") {
      await done.promise;
      await new Promise<void>((resolve) => setImmediate(resolve));
      deadline.abort(new DOMException("review deadline", "TimeoutError"));
      await new Promise<void>((resolve) => setImmediate(resolve));
      assert.equal(prefs.advisorReport("work").today.pending, 0);
      assert.equal(live.read("pair")?.status, "partial");
      stalled.resolve();
      await new Promise<void>((resolve) => setImmediate(resolve));
      assert.match(JSON.stringify(live.read("pair")), /alpha advice/);
    }
    if (scenario === "cancel") await assert.rejects(pending, /user cancelled/);
    else await pending;
    const denied = scenario === "secondary denied";
    assert.deepEqual(sent, denied ? ["alpha"] : ["alpha", "beta"]);
    if (scenario.endsWith("finishes first")) assert.equal(order[0], first);
    const { today, history } = prefs.advisorReport("work");
    assert.equal(today.pending, 0);
    assert.equal(today.calls, sent.length);
    assert.equal(history.recent.length, sent.length);
    assert.ok(history.recent.every(row => row.mainProvider === "deepseek-account"));
    assert.deepEqual(settled.sort(), history.recent.map(row => row.request).sort());
    const failed = scenario === "cancel" || scenario === "both fail";
    const a = !failed && scenario !== "primary timeout";
    const b = !failed && !denied && scenario !== "secondary timeout" && scenario !== "secondary ignores deadline";
    const entries = live.read("pair");
    assert.equal(entries?.status, failed ? "failed" : a && b ? "complete" : "partial");
    assert.deepEqual(entries?.feedback.map(f => f.text), [
      ...(a ? ["alpha advice"] : []), ...(b ? ["beta advice"] : []),
    ]);
    assert.equal(today.success, Number(a) + Number(b));
    for (const [model, success, tokens] of [["alpha::a", a, 11], ["beta::b", b, 21]] as const) {
      const row = history.recent.find(r => r.model === model);
      if (denied && model === "beta::b") assert.equal(row, undefined);
      else {
        assert.equal(row?.success, success);
        if (success) assert.equal(row?.tokens, tokens);
      }
    }
    if (scenario === "cancel") return;
    const next = await enter({ ...selection, step: 2 }, async () => ({ kind: "enter", messages: [] }));
    const body = JSON.stringify(next);
    assert.equal(body.includes("alpha advice"), a);
    assert.equal(body.includes("beta advice"), b);
    if (denied) assert.match(body, /limit: calls/);
    if (a && b) {
      for (const row of history.recent)
        assert.ok(body.includes("Review ID " + (row.model === "alpha::a" ? "A" : "B") + ": " + row.request));
    }
    assert.equal(sent.length, today.calls);
  });
}

test("preview is read-only, ignores general warnings and resets at UTC midnight", (t) => {
  const { prefs } = enabled(t);
  prefs.budget("work", { dayRequests: 1 });
  prefs.record("work", "astra", { outcome: "completed", elapsedMs: 9 }, now);
  assert.equal(prefs.usage("work", 1, now).progress[0].stage, 100);
  const view = (at: number, length?: number) => {
    const { policy, today, budgetWindow } = prefs.advisorReport("work", at);
    return previewReview(policy, { ...today, reserved: budgetWindow.reserved }, true, length);
  };
  const unlimited = view(now);
  assert.equal(unlimited.remainingCalls, null);
  assert.equal(unlimited.remainingTokens, null);
  assert.equal(unlimited.maxCalls, 2);
  assert.equal(unlimited.estimate, undefined);
  assert.equal(view(now, 300).estimate, 1540);
  prefs.advisorPolicy("work", "astra", JSON.stringify({ ...limits, calls: 1, tokens: 0 }));
  const before = prefs.advisorReport("work", now);
  const revision = prefs.revision("work");
  assert.equal(view(now).maxCalls, 1);
  assert.equal(view(now).second, "calls");
  assert.equal(view(now, 300).estimate, 770);
  assert.equal(prefs.revision("work"), revision);
  assert.deepEqual(prefs.advisorReport("work", now), before);
  const first = prefs.reserveReview("work", selected, 0, now, context);
  assert.ok(first.ticket);
  assert.equal(view(now).maxCalls, 0);
  assert.equal(view(now).blocked, "calls");
  assert.equal(prefs.reserveReview("work", selected, 1, now, context, "other::b").reason, "calls");
  assert.equal(view(now + 1000).remainingCalls, 1);
  assert.equal(view(now + 1000).maxCalls, 1);
});

test("preview matches concurrent reservations, partial success and a final overrun", (t) => {
  const { prefs, dir } = enabled(t);
  const other = preferences(dir);
  const start = now - 180000;
  const plan = { ...context, planLength: 300, wordLimit: reviewWords(400, true) };
  const setTokens = (tokens: number) => prefs.advisorPolicy("work", "astra",
    JSON.stringify({ ...limits, calls: 0, tokens }));
  const preview = (at = start) => {
    const { policy, today, budgetWindow } = other.advisorReport("work", at);
    return previewReview(policy, { ...today, reserved: budgetWindow.reserved }, true, 300);
  };
  setTokens(1539);
  assert.equal(preview().second, "pending");
  const primary = prefs.reserveReview("work", selected, 0, start, plan);
  assert.ok(primary.ticket);
  assert.equal(preview().blocked, "pending");
  assert.equal(preview(start + 90000).blocked, undefined);
  assert.equal(other.reserveReview("work", selected, 1, start, plan, "other::b").reason, "pending");
  setTokens(1540);
  assert.equal(preview().maxCalls, 1);
  const secondary = other.reserveReview("work", selected, 1, start, plan, "other::b");
  assert.ok(secondary.ticket);
  prefs.finishReview("work", primary.ticket, { success: true, elapsed: 20,
    tokens: { inputTokens: 1400, outputTokens: 120 } });
  other.finishReview("work", secondary.ticket, { success: false, elapsed: 5 });
  assert.equal(preview().remainingTokens, 20);
  assert.equal(preview().maxCalls, 1);
  const last = other.reserveReview("work", selected, 0, start, plan);
  assert.ok(last.ticket);
  other.finishReview("work", last.ticket, { success: true, elapsed: 3,
    tokens: { inputTokens: 20, outputTokens: 1 } });
  assert.equal(preview().blocked, "tokens");
  assert.equal(preview().remainingTokens, 0);
  assert.equal(prefs.reserveReview("work", selected, 0, start, plan).reason, "tokens");
});

test("scope updates wake the dock without replacing, duplicating or reclassifying feedback", async t => {
  const live = new AdvisorLive();
  t.after(() => live.close());
  const signal = new AbortController().signal;
  for (const status of ["complete", "partial", "failed"] as const) {
    const feedback = status === "failed" ? [] : [{ model: "a", stage: "plan" as const, text: "checked" }];
    live.publish(status, { turn: 2, model: "a", stage: "plan", status, feedback });
    const { revision } = await live.snapshot(status, undefined, signal);
    live.updateScope(status, 1, "unknown");
    assert.equal(live.read(status)?.scope, undefined);
    const waiting = live.snapshot(status, String(revision), signal);
    live.updateScope(status, 2, "edited");
    const next = await waiting;
    assert.ok(next.revision > revision);
    assert.equal(next.review?.scope, "edited");
    assert.equal(next.review?.status, status);
    assert.deepEqual(next.review?.feedback, feedback);
  }
});

test("a mid-turn /advise command switches an active automatic review to read-only consultation", async (t) => {
  const { prefs, agent, signal, modelSelection, enter, permission, live } = advisorHooks(t);
  prefs.advisorPolicy("work", "astra", JSON.stringify({
    ...limits, secondary: { model: "other::second", mode: "manual" },
  }));
  const step = (step: number, text: string) =>
    enter({ agent, signal, modelSelection, turn: 1, step }, async () => ({
      kind: "enter",
      messages: [createUserMessage({
        source: { kind: "user" },
        content: [{ type: "text", text }],
      })],
    }));
  await step(1, "Implement the parser");
  assert.equal(live.read("session-a")?.stage, "plan");
  const result = await step(2, "/advise dual architect Compare alternatives");
  assert.equal(result.kind, "enter");
  const note = result.messages.at(-1)?.content[0];
  assert.equal(note?.type, "text");
  assert.match(note.text, /read-only .*Review focus: architect/);
  assert.equal(live.read("session-a")?.stage, "consultation");
  assert.equal(live.read("session-a")?.model, "astra + other::second");
  assert.equal(await permission("request_advice"), "allow");
  assert.equal(await permission("write"), "deny");
  assert.equal(prefs.advisorReport("work").today.calls, 0);
});

test("stale advisor-off cannot remove a replacement selected in another profile", async (t) => {
  const { dir, prefs, catalog } = enabled(t);
  const other = preferences(dir, true);
  try {
    const disable = (modelId: string) =>
      updateModel(
        { domain: "modelSettings", op: "advisor-off", modelId },
        { id: "work" },
        prefs,
        catalog,
      );

    const replacement = { provider: "external", model: "astra", scope: "host:external" };
    other.setAdvisor("work", replacement);
    const revision = other.revision("work");
    await assert.rejects(disable("astra"), /SESSION_CHANGED/);
    await assert.rejects(disable("external::other"), /SESSION_CHANGED/);
    assert.deepEqual(other.advisor("work"), replacement);
    assert.equal(other.revision("work"), revision);

    await disable("external::astra");
    assert.equal(other.advisor("work"), undefined);
    const cleared = other.revision("work");
    assert.ok(cleared > revision);
    await disable("external::astra");
    assert.equal(other.revision("work"), cleared);

    other.setAdvisor("work", selected);
    await disable("astra");
    assert.equal(other.advisor("work"), undefined);
  } finally {
    other.close();
  }
});

test("advisor comparisons combine qualified and bare Connect ratings but keep other providers separate", (t) => {
  const { prefs } = enabled(t);
  prefs.favorite("work", "other", true);
  for (let i = 0; i < 11; i++) {
    const key = i === 10 ? "google::other" : i < 5 ? "other" : "chatgpt-connect::other";
    const { ticket } = prefs.reserveReview("work", selected, 1, now, {
      main: "flash", mainProvider: "deepseek", stage: "plan", preset: "balanced", manual: false,
    }, key);
    assert.ok(ticket);
    prefs.finishReview("work", ticket, { success: true, elapsed: 100 });
    prefs.assessReview("work", key, ticket, i < 5 ? "applied" : "declined", "user");
  }
  const h = prefs.advisorReport("work", now).history;
  for (const rows of [h.byPair, h.byPair30d, h.stagePairs, h.stagePairs30d]) {
    assert.deepEqual(
      rows.map((r) => [r.advisor, r.calls, r.applied, r.declined, r.adoptionPct]),
      [["other", 10, 5, 5, 50], ["google::other", 1, 0, 1, 0]],
    );
  }
  assert.equal(h.recent.filter((r) => r.model === "chatgpt-connect::other").length, 5);
});
