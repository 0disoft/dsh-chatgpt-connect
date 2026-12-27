import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { preferences } from "../src/plugin/preferences.ts";
import { csv } from "../src/plugin/export.ts";
function fixture(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "ops-"));
  const store = preferences(dir, true);
  t.after(() => {
    store.close();
    rmSync(dir, { recursive: true, force: true });
  });
  return store;
}
const day = 86400000,
  now = Date.UTC(2026, 0, 1, 12);
const ok = {
  outcome: "completed",
  elapsedMs: 11,
  textMs: 0,
  tokens: { inputTokens: 5, outputTokens: 5 },
} as const;
test("nearest rank uses completed samples, including zero ms and independent text counts", (t) => {
  const p = fixture(t);
  for (let i = 0; i < 20; i++)
    p.record(
      "work",
      "a",
      {
        ...ok,
        elapsedMs: i < 10 ? 11 : i < 19 ? 21 : 1000,
        textMs: i === 0 ? undefined : 0,
      },
      now,
    );
  for (const outcome of ["limited", "cancelled", "failed"] as const)
    p.record("work", "a", { outcome, elapsedMs: 60000, textMs: 9000 }, now);
  p.record("work", "b", { ...ok, elapsedMs: 500 }, now);
  p.record("work", "c", { outcome: "cancelled", elapsedMs: 10 }, now);
  p.record("work", "a", ok, now - 7 * day);
  const full = p.usage("work", 7, now);
  const [a, , c] = full.models;
  assert.deepEqual(a.latency, {
    completion: { n: 20, p50: 12, p95: 25 },
    text: { n: 19, p50: 0, p95: 0 },
  });
  assert.deepEqual(full.latency?.completion, { n: 21, p50: 25, p95: 500 });
  assert.equal(a.successPct, 90.9);
  assert.equal(a.tokenSharePct, 95.2);
  assert.equal(a.limitedPct, 4.3);
  assert.equal(c.successPct, null);
  assert.equal(c.latency?.text.p95, null);
  assert.equal(full.previous?.totals.requests, 1);
  assert.equal(a.previous?.total, 10);
  assert.equal(p.usage("work", 30, now).previous, null);
  const partial = p.usage("work", 7, now, false);
  assert.equal(partial.detail, false);
  assert.equal(partial.latency, undefined);
  assert.deepEqual(partial.totals, full.totals);
  const rows = csv(full, "a").trim().split("\r\n");
  assert.equal(rows.length, 2);
  assert.match(rows[0], /completionP95Ms/);
  assert.match(rows[1], /"a",/);
  assert.equal(rows[0].split(",").length, rows[1].split(",").length);
});
test("restore matches each first text to a distinct completion at or after it", (t) => {
  const p = fixture(t);
  p.record("work", "a", { ...ok, elapsedMs: 0, textMs: undefined });
  p.record("work", "a", { ...ok, elapsedMs: 10, textMs: 5 });
  p.record("work", "a", { ...ok, elapsedMs: 1000, textMs: 1000 });
  const data = p.backup("work", true);
  const bins = data.usage!.latency_daily!;
  bins.reverse();
  p.restore("dest", data, true, true);
  const before = p.usage("dest").latency;
  assert.deepEqual(before, p.usage("work").latency);

  // Both texts would now need the only completion above 10 ms.
  const latency_daily = bins.map((row) =>
    row.kind === "text" && row.bucket === 5 ? { ...row, bucket: 20 } : row,
  );
  const bad = { ...data, usage: { ...data.usage!, latency_daily } };
  for (const apply of [false, true]) {
    assert.throws(() => p.restore("dest", bad, apply, true), /INVALID_BACKUP/);
    assert.deepEqual(p.usage("dest").latency, before);
  }
});
test("completion bins must admit the recorded elapsed time, allowing partial coverage", (t) => {
  const p = fixture(t);
  for (const elapsedMs of [11, 12, 0])
    p.record("work", "a", { ...ok, elapsedMs });
  const data = p.backup("work", true);
  const bins = data.usage!.latency_daily!;
  p.restore("dest", data, true, true);
  const before = p.usage("dest").latency;
  assert.equal(before?.completion.n, 3);

  // Two samples in the 12 ms bin account for 22–24 ms, plus one zero.
  for (const bucket of [10, 15]) {
    const latency_daily = bins.map((row) =>
      row.bucket === 12 ? { ...row, bucket } : row,
    );
    const bad = { ...data, usage: { ...data.usage!, latency_daily } };
    for (const apply of [false, true]) {
      assert.throws(() => p.restore("dest", bad, apply, true), /INVALID_BACKUP/);
      assert.deepEqual(p.usage("dest").latency, before);
    }
  }
  p.record("work", "a", { outcome: "failed", elapsedMs: 500 });
  p.restore("dest", p.backup("work", true), true, true);
  assert.equal(p.usage("dest").totals.elapsed, 523);
  assert.deepEqual(p.usage("dest").latency, before);
});
test("legacy restore never manufactures percentiles and invalid bins cannot replace data", (t) => {
  const p = fixture(t);
  p.record("work", "a", ok);
  const data = p.backup("work", true);
  p.restore("dest", data, true, true);
  assert.deepEqual(p.usage("dest").latency, p.usage("work").latency);
  const { latency_daily: bins, ...legacy } = data.usage!;
  for (const bad of [
    [...bins, bins[0]],
    bins.slice(1),
    ...[{ kind: "other" }, { bucket: 11 }, { n: 0 }, { n: 2 }].map((change) => [
      { ...bins[0], ...change },
      ...bins.slice(1),
    ]),
  ]) {
    assert.throws(
      () =>
        p.restore(
          "dest",
          { ...data, usage: { ...legacy, latency_daily: bad } },
          true,
          true,
        ),
      /INVALID_BACKUP/,
    );
    assert.equal(p.usage("dest").latency?.completion.n, 1);
  }
  p.restore("dest", { ...data, usage: legacy }, true, true);
  assert.equal(p.usage("dest").totals.requests, 1);
  assert.equal(p.usage("dest").latency?.completion.p95, null);
  p.clearUsage("work");
  assert.deepEqual(p.backup("work", true).usage?.latency_daily, []);
});
test("warnings and forecasts follow UTC budget windows regardless of selected report", (t) => {
  const p = fixture(t);
  p.budget("work", { dayRequests: 10, weekRequests: 70, dayTokens: 80 });
  for (let i = 0; i < 5; i++) p.record("work", "a", ok, now);
  const read = () =>
    p.usage("work", 1, now).progress.find((v) => v.key === "dayRequests")!;
  assert.equal(read().stage, 50);
  assert.equal(read().etaUtc, null);
  for (let i = 1; i <= 7; i++)
    for (let j = 0; j < 10; j++) p.record("work", "b", ok, now - i * day);
  const data = p.usage("work", 1, now);
  assert.equal(read().etaUtc, null);
  assert.equal(
    data.progress.find((v) => v.key === "weekRequests")?.etaUtc,
    null,
  );
  assert.equal(
    data.progress.find((v) => v.key === "dayTokens")?.etaUtc,
    "2026-01-01T19:12:00.000Z",
  );
  assert.equal(
    data.contributors.find((m) => m.model === "b")?.weekRequests,
    60,
  );
  for (let i = 0; i < 3; i++) p.record("work", "a", ok, now);
  assert.equal(read().stage, 80);
  assert.equal(read().etaUtc, "2026-01-01T16:48:00.000Z");
  for (let i = 0; i < 2; i++) p.record("work", "a", ok, now);
  assert.equal(read().stage, 100);
  assert.equal(read().etaUtc, null);
  assert.equal(
    p.usage("work", 30, now + day).progress.find((v) => v.key === "dayRequests")
      ?.stage,
    0,
  );
});
test("a rolling forecast drops expiring requests before a midnight crossing", (t) => {
  const p = fixture(t);
  p.budget("work", { weekRequests: 35 });
  for (let i = 7; i >= 1; i--)
    for (let j = 0; j < (i === 7 ? 40 : 5); j++)
      p.record("work", "a", ok, now - i * day);
  // 30 requests in the window, 10 per day forecast. At midnight 5 expire.
  assert.equal(
    p.usage("work", 7, now).progress[0].etaUtc,
    "2026-01-02T12:00:00.000Z",
  );
  p.usage("work", 30, now + 30 * day);
  assert.equal(p.usage("work", 30, now).latency?.completion.n, 0);
});

test("percentiles pool repeated buckets across UTC days and models only inside the selected account and window", (t) => {
  const p = fixture(t);
  function record(
    model: string,
    age: number,
    count: number,
    elapsedMs: number,
    textMs: number,
    account = "work",
  ) {
    for (let i = 0; i < count; i++)
      p.record(account, model, { ...ok, elapsedMs, textMs }, now - age * day);
  }
  record("a", 7, 1, 1000, 100);
  record("a", 6, 8, 100, 10);
  record("a", 0, 2, 100, 10);
  record("a", 0, 9, 500, 50);
  record("a", 0, 1, 1000, 100);
  record("b", 1, 1, 500, 50);
  record("b", 1, 1, 1000, 100);
  record("a", 0, 1, 1000, 100, "other");

  const today = p.usage("work", 1, now);
  assert.deepEqual(today.latency, {
    completion: { n: 12, p50: 500, p95: 1000 },
    text: { n: 12, p50: 50, p95: 100 },
  });
  const week = p.usage("work", 7, now);
  // For a, ranks 10 and 19 are exactly the ends of the first two buckets.
  assert.deepEqual(week.models.find((m) => m.model === "a")?.latency, {
    completion: { n: 20, p50: 100, p95: 500 },
    text: { n: 20, p50: 10, p95: 50 },
  });
  assert.deepEqual(week.models.find((m) => m.model === "b")?.latency, {
    completion: { n: 2, p50: 500, p95: 1000 },
    text: { n: 2, p50: 50, p95: 100 },
  });
  assert.deepEqual(week.latency, {
    completion: { n: 22, p50: 500, p95: 1000 },
    text: { n: 22, p50: 50, p95: 100 },
  });
  const month = p.usage("work", 30, now);
  assert.deepEqual(month.models.find((m) => m.model === "a")?.latency, {
    completion: { n: 21, p50: 500, p95: 1000 },
    text: { n: 21, p50: 50, p95: 100 },
  });
  assert.equal(month.latency?.completion.n, 23);
});

test("same main model on two providers and legacy reviews stay separate", (t) => {
  const store = fixture(t);
  const choice = { model: "astra", scope: "login" };
  store.favorite("work", choice.model, true);
  store.setAdvisor("work", choice);
  for (const [mainProvider, age, decision] of [
    [undefined, 0, "declined"],
    ["commandcode", 0, "applied"],
    ["deepseek-official", 0, "partial"],
    ["commandcode", 8, "unchanged"],
  ] as const) {
    const { ticket } = store.reserveReview("work", choice, 0, now - age * day, {
      main: "flash", mainProvider, stage: "plan", manual: false, preset: "balanced",
    });
    assert.ok(ticket);
    store.finishReview("work", ticket, { success: true, elapsed: 7, tokens: ok.tokens });
    store.assessReview("work", choice.model, ticket, decision, "user");
  }
  const { history } = store.advisorReport("work", now);
  for (const rows of [history.byPair, history.byPair30d]) {
    assert.equal(rows.length, 3);
    assert.equal(rows.find(r => !r.mainProvider)?.declined, 1);
    assert.equal(rows.find(r => r.mainProvider === "deepseek-official")?.partial, 1);
    const command = rows.find(r => r.mainProvider === "commandcode");
    assert.equal(command?.applied, 1);
    assert.equal(command?.calls, rows === history.byPair ? 1 : 2);
    assert.equal(command.totalTokens, command.calls * 10);
  }
  assert.equal(history.recent.filter(r => r.mainProvider === "commandcode").length, 2);
});

test("summary followed by detail preserves daily totals, timestamps, workloads and exports after restore", t => {
  const p = fixture(t);
  const at = Date.now();
  for (let i=0; i<8; i++)
    p.record("work", "a", { ...ok, mode: i === 0 ? "advisor" : "text", stage: "idle" }, at - i*day);
  p.budget("work", {dayRequests: 3});
  const backup = p.backup("work", true);
  const full = p.usage("work", 7, at);
  const summary = p.usage("work", 7, at, false);
  assert.deepEqual(summary.daily, full.daily);
  assert.equal(summary.advisorUsage.requests, 1);
  summary.totals.requests = 1000;
  summary.daily[0].requests = 1000;
  summary.workloads[0].n = 1000;
  summary.limits.dayRequests = 1000;
  const reused = p.usage("work", 7, at);
  assert.deepEqual(reused, full);
  assert.equal(csv(reused), csv(full));
  assert.equal(JSON.stringify(reused), JSON.stringify(full));
  p.usage("dest", 7, at, false);
  p.restore("dest", backup, true, true);
  assert.deepEqual(p.usage("dest", 7, at).daily, full.daily);
});

test("stage comparisons use the full ledger, separate dual tickets and prefer corrected ratings", t => {
  const store = fixture(t);
  const choice = { model: "astra", scope: "login" };
  store.favorite("work", choice.model, true);
  store.setAdvisor("work", choice);
  const context = {
    main: "flash", mainProvider: "commandcode", stage: "plan", manual: false, preset: "balanced",
  } as const;
  for (let i = 0; i < 35; i++) {
    const { ticket } = store.reserveReview("work", choice, 0, now - i, context);
    assert.ok(ticket);
    store.finishReview("work", ticket, { success: true, elapsed: 10, tokens: i < 2 ? ok.tokens : undefined });
    if (i < 9) store.assessReview("work", choice.model, ticket, "partial", "agent");
    if (i === 34) {
      store.assessReview("work", choice.model, ticket, "applied", "agent");
      store.assessReview("work", choice.model, ticket, "declined", "user");
    }
  }
  const second = store.reserveReview("work", choice, 0, now, context, "other::second").ticket;
  assert.ok(second);
  store.finishReview("work", second, { success: true, elapsed: 2 });
  const impl = store.reserveReview("work", choice, 0, now, { ...context, stage: "implementation" }).ticket;
  assert.ok(impl);
  store.finishReview("work", impl, { success: true, elapsed: 370 });
  const old = store.reserveReview("work", choice, 0, now - 8 * day, context).ticket;
  assert.ok(old);
  store.finishReview("work", old, { success: true, elapsed: 10 });
  const h = store.advisorReport("work", now).history;
  assert.equal(h.recent.length, 30);
  const [plan] = h.stagePairs;
  assert.equal(plan.stage, "plan");
  assert.equal(plan.calls, 35);
  assert.equal(plan.unknown, 25);
  assert.equal(plan.applied, 0);
  assert.equal(plan.partial, 9);
  assert.equal(plan.declined, 1);
  assert.equal(plan.adoptionPct, 90);
  assert.equal(plan.tokenSamples, 2);
  assert.equal(plan.avgTokens, 10);
  assert.equal(plan.avgElapsedMs, 10);
  assert.equal(h.stagePairs30d[0].calls, 36);
  assert.deepEqual(h.counts, { applied: 0, partial: 9, declined: 1, unchanged: 0, unknown: 27 });
  assert.deepEqual(h.byStage.plan, { ...h.counts, unknown: 26 });
  assert.equal(h.byStage.implementation.unknown, 1);
  assert.equal(h.stagePairs.find(r => r.advisor === "other::second")?.tokenSamples, 0);
  assert.equal(h.stagePairs.find(r => r.stage === "implementation")?.avgElapsedMs, 370);
  assert.equal(h.byPair[0].avgElapsedMs, 20);
});

test("restoring main-only usage does not subtract retained reviews, including after a new review on another day", (t) => {
  const p = fixture(t);
  const at = Date.now();
  const choice = { model: "astra", scope: "login" };
  p.favorite("work", choice.model, true);
  p.setAdvisor("work", choice);
  p.record("work", choice.model, { ...ok, mode: "text" }, at - day);
  const backup = p.backup("work", true);
  function review(time: number) {
    const { ticket } = p.reserveReview("work", choice, 0, time, {
      main: "flash", stage: "plan", preset: "balanced", manual: false,
    });
    assert.ok(ticket);
    p.record("work", choice.model, { ...ok, mode: "advisor" }, time);
    p.finishReview("work", ticket, { success: true, elapsed: 11, tokens: ok.tokens });
  }
  review(at - day);
  assert.equal(p.usage("work", 7, at).advisorUsage.mainTokens, 10);
  p.restore("work", backup, true, true, { only: "usage" });
  for (const detail of [false, true]) {
    const { advisorUsage, totals } = p.usage("work", 7, at, detail);
    assert.equal(totals.total, 10);
    assert.equal(advisorUsage.mainTokens, 10);
    assert.equal(advisorUsage.requests, 0);
    assert.equal(advisorUsage.tokens, 10);
    assert.equal(advisorUsage.calls, 1);
  }
  review(at);
  const { advisorUsage } = p.usage("work", 7, at);
  assert.equal(advisorUsage.mainTokens, 10);
  assert.equal(advisorUsage.tokens, 20);
  assert.equal(advisorUsage.requests, 1);
});

test("advisor-only usage survives restore without recreating reviews or double counting later calls", (t) => {
  const p = fixture(t);
  const at = Date.now();
  const choice = { model: "astra", scope: "login" };
  p.favorite("work", choice.model, true);
  p.setAdvisor("work", choice);
  function review(tokens = { inputTokens: 210, cacheReadTokens: 40, outputTokens: 50 }) {
    const { ticket } = p.reserveReview("work", choice, 0, at, {
      main: "flash", stage: "plan", manual: false, preset: "balanced",
    });
    assert.ok(ticket);
    p.record("work", choice.model, { ...ok, mode: "advisor", tokens }, at);
    p.finishReview("work", ticket, { success: true, elapsed: 11, tokens });
  }
  review();
  const backup = p.backup("work", true);
  p.clearUsage("work");
  p.restore("work", backup, true, true, { only: "usage" });
  for (const detail of [false, true]) {
    assert.deepEqual(p.usage("work", 7, at, detail).advisorUsage, {
      requests: 1, calls: 1, completed: 1, input: 250, output: 50, tokens: 300,
      elapsed: 11, mainRequests: 0, mainTokens: 0,
    });
  }
  assert.equal(p.advisorReport("work", at).today.calls, 0);
  review();
  p.record("work", "other", { ...ok, mode: "text" }, at);
  const { advisorUsage } = p.usage("work", 7, at);
  assert.equal(advisorUsage.calls, 2);
  assert.equal(advisorUsage.tokens, 600);
  assert.equal(advisorUsage.mainTokens, 10);
  assert.equal(p.advisorReport("work", at).today.calls, 1);

  p.clearUsage("work");
  review({ inputTokens: 50, cacheReadTokens: 0, outputTokens: 10 });
  p.restore("work", backup, true, true, { only: "usage" });
  const restored = p.usage("work", 7, at).advisorUsage;
  assert.equal(restored.mainTokens, 0);
  assert.equal(restored.tokens, 300);
  assert.equal(restored.calls, 1);
  assert.equal(p.advisorReport("work", at).today.input, 50);
});
