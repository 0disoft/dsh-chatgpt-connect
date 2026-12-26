import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { preferences } from "../src/plugin/preferences.ts";
import { evidence, recommend, fits, reviewEvidence } from "../src/client/recommend.ts";
import { inputSize } from "../src/plugin/workload.ts";
import type { View } from "../src/plugin/contract.ts";
import type { Preset } from "../src/plugin/operations.ts";
import { dayMs } from "../src/plugin/usage-period.ts";
function setup(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "pick-"));
  const p = preferences(dir, true);
  t.after(() => {
    p.close();
    rmSync(dir, { recursive: true, force: true });
  });
  return p;
}
const sample = {
  mode: "text",
  outcome: "completed",
  elapsedMs: 1100,
  textMs: 100,
  tokens: { inputTokens: 200, outputTokens: 100 },
} as const;
const models: View["models"] = [
  {
    id: "fast",
    name: "F",
    image: false,
    efforts: ["low"],
    context: 2000,
    limit: 50000,
  },
  {
    id: "stable",
    name: "S",
    image: true,
    efforts: ["high"],
    context: 8000,
    limit: 8000,
    checks: { tool: { passed: true, at: 1 } },
  },
  {
    id: "vision",
    name: "V",
    image: true,
    efforts: ["low", "high"],
    context: 16000,
    limit: 16000,
    checks: { text: { passed: true, at: 2 } },
  },
];
test("recommendations use measured chat samples only and follow task evidence without changing catalog order", (t) => {
  const p = setup(t);
  const now = Date.now();
  for (let i = 0; i < 20; i++) {
    p.record(
      "work",
      "stable",
      {
        ...sample,
        textMs: 500,
        tokens: { inputTokens: 100, outputTokens: 30 },
      },
      now,
    );
    p.record("work", "fast", sample, now);
    p.record("work", "vision", { ...sample, mode: "probe" }, now);
  }
  p.record("work", "fast", { ...sample, outcome: "limited" }, now);
  p.record("work", "stable", { ...sample, outcome: "cancelled" }, now);
  const rows = p.usage("work", 7, now, false).workloads;
  const stats = evidence(rows);
  assert.equal(stats.get("stable")?.n, 20);
  assert.equal(stats.get("fast")?.limited, 1);
  assert.ok(!stats.has("vision"));
  for (const [goal, first] of [
    ["speed", "fast"],
    ["success", "stable"],
    ["coding", "stable"],
    ["image", "vision"],
    ["context", "vision"],
  ] as const) {
    const list = recommend(models, stats, goal);
    assert.equal(list[0].m.id, first);
    if (goal === "speed") {
      assert.equal(list[0].speed, 100);
      assert.equal(list[0].first, 100);
      assert.equal(list[0].limitedEvidence, false);
    }
    if (goal === "image") assert.ok(list.every((item) => item.m.image));
  }
  assert.deepEqual(
    models.map((m) => m.id),
    ["fast", "stable", "vision"],
  );
  assert.equal(p.usage("work", 7, now).totals.requests, 62);
  assert.equal(p.usage("other", 7, now).workloads.length, 0);
});
test("input bins count cached tokens once and mixed or sparse comparisons warn", (t) => {
  const p = setup(t);
  for (const [n, expected] of [
    [4095, "small"],
    [4096, "medium"],
    [32767, "medium"],
    [32768, "large"],
  ] as const)
    assert.equal(
      inputSize({ inputTokens: n - 1, cacheReadTokens: 1, outputTokens: 1 }),
      expected,
    );
  assert.equal(inputSize(undefined), "unknown");
  for (let i = 0; i < 2; i++) p.record("work", "fast", sample);
  assert.equal(
    recommend(models, evidence(p.usage("work").workloads), "speed").length,
    0,
  );
  p.record("work", "fast", { ...sample, mode: "call" });
  p.record("work", "fast", { outcome: "failed", mode: "tools", elapsedMs: 10 });
  const rows = p.usage("work").workloads;
  assert.equal(evidence(rows, { mode: "text" }).get("fast")?.n, 2);
  assert.equal(evidence(rows, { size: "unknown" }).get("fast")?.failed, 1);
  assert.equal(
    recommend(models, evidence(rows), "speed")[0].limitedEvidence,
    true,
  );
  assert.equal(evidence(rows, { size: "large" }).size, 0);
});
test("missing preset models offer compatible alternatives with effective limits, verified tools and preferences", (t) => {
  const p = setup(t);
  const preset: Preset = {
    name: "job",
    model: "removed",
    requirements: {
      minContext: 4000,
      image: true,
      verifiedTool: true,
      preferredEffort: "high",
      priority: "success",
    },
  };
  assert.deepEqual(
    recommend(models, new Map(), "success", preset).map((m) => m.m.id),
    ["stable"],
  );
  assert.equal(fits(models[1], { ...preset, context: 1000 }), false);
  assert.equal(fits(models[1], { ...preset, effort: "low" }), false);
  assert.equal(
    fits({ ...models[1], checks: { tool: { passed: false, at: 2 } } }, preset),
    false,
  );
  assert.equal(fits({ ...models[1], image: false }, preset), false);
  p.preset("work", preset.name, preset.model, preset);
  const snapshot = p.backup("work");
  p.restore("copy", snapshot, true);
  assert.deepEqual(p.presets("copy")[0].requirements, preset.requirements);
  p.preset("copy", "renamed", "stable", preset, { source: "job", copy: false });
  assert.deepEqual(p.presets("copy")[0].requirements, preset.requirements);
  p.preset("copy", "renamed", "stable", {});
  assert.equal(p.presets("copy")[0].requirements, undefined);
  for (const requirements of [
    { image: 1 },
    { priority: "auto" },
    { minContext: 0 },
    { preferredEffort: "\n" },
    { bad: true },
  ]) {
    assert.throws(
      () =>
        p.restore(
          "copy",
          { ...snapshot, presets: [{ ...preset, requirements }] },
          true,
        ),
      /INVALID_BACKUP/,
    );
  }
  p.forget("work");
  assert.deepEqual(p.presets("work"), []);
});
test("workload rows round-trip, expire and cannot exceed parent aggregates", (t) => {
  const p = setup(t);
  const now = Date.now();
  p.record("work", "fast", sample, now);
  p.record("work", "fast", { ...sample, mode: "image" }, now);
  p.record("work", "fast", { outcome: "failed", elapsedMs: 10 }, now);
  const saved = p.backup("work", true);
  const rows = saved.usage!.workload_daily!;
  assert.equal(rows.length, 2);
  p.restore("copy", saved, true, true);
  assert.deepEqual(
    p.usage("copy", 1, now).workloads,
    p.usage("work", 1, now).workloads,
  );
  for (const delta of [
    { mode: "other" },
    { size: "huge" },
    { completed: 2, n: 2 },
    { text_ms: 999999 },
    { speed_n: 3 },
    { output: 999999 },
  ]) {
    const bad = structuredClone(saved);
    Object.assign(bad.usage!.workload_daily![0], delta);
    assert.throws(() => p.restore("copy", bad, true, true), /INVALID_BACKUP/);
  }
  delete saved.usage!.workload_daily;
  p.restore("copy", saved, true, true);
  assert.equal(p.usage("copy", 1, now).totals.requests, 3);
  assert.deepEqual(p.usage("copy", 1, now).workloads, []);
  p.clearUsage("work");
  assert.deepEqual(p.usage("work").workloads, []);
  p.record("work", "fast", sample, now);
  p.usage("work", 30, now + 30 * dayMs);
  assert.deepEqual(p.usage("work", 1, now).workloads, []);
});

test("workload speeds reconcile across modes while allowing older unclassified samples", (t) => {
  const p = setup(t);
  const now = Date.now();
  for (const mode of ["text", "image", "tools"] as const)
    p.record("work", "fast", { ...sample, mode }, now);
  p.record("work", "fast", { outcome: "failed", elapsedMs: 10000 }, now);
  const file = p.backup("work", true);
  p.restore("dest", file, true, true);
  for (const delta of [{ ms: 1200 }, { ms: 900 }, { output: 99 }]) {
    const bad = structuredClone(file);
    Object.assign(bad.usage!.workload_daily![0], delta);
    for (const apply of [false, true])
      assert.throws(
        () => p.restore("dest", bad, apply, true),
        /INVALID_BACKUP/,
      );
  }
  const report = p.usage("dest", 7, now);
  assert.equal(report.models[0].tps, 100);
  assert.equal(
    recommend(models, evidence(report.workloads), "speed")[0].speed,
    100,
  );
  p.record("work", "fast", { ...sample, mode: undefined }, now);
  p.restore("dest", p.backup("work", true), true, true);
  const mixed = p.usage("dest", 7, now);
  assert.equal(mixed.models[0].speedSamples, 4);
  assert.equal(evidence(mixed.workloads).get("fast")?.speedN, 3);
});

test("restored input bins must fit reported input including cache across modes", (t) => {
  const p = setup(t);
  const now = Date.now();
  for (const mode of ["text", "image"] as const)
    p.record(
      "work",
      "fast",
      {
        ...sample,
        mode,
        tokens: { inputTokens: 4095, cacheReadTokens: 1, outputTokens: 1 },
      },
      now,
    );
  const saved = p.backup("work", true);
  p.restore("copy", saved, true, true);
  const before = p.backup("copy", true);
  for (const sizes of [
    ["large", "medium"],
    ["small", "small"],
  ]) {
    const bad = structuredClone(saved);
    bad.usage!.workload_daily!.forEach((row, i) => (row.size = sizes[i]));
    for (const apply of [false, true])
      assert.throws(
        () => p.restore("copy", bad, apply, true),
        /INVALID_BACKUP/,
      );
  }
  assert.deepEqual(p.backup("copy", true), before);
  assert.equal(
    evidence(p.usage("copy").workloads, { size: "medium" }).get("fast")?.n,
    2,
  );

  p.record(
    "work",
    "fast",
    {
      ...sample,
      mode: undefined,
      tokens: { inputTokens: 70000, outputTokens: 1 },
    },
    now,
  );
  p.restore("copy", p.backup("work", true), true, true);
  assert.equal(p.usage("copy").totals.input, 78190);
});

test("recommend excludes advisor and all-cancelled rows and honors check, measurement and tie-break scoring", () => {
  const baseRow = {
    size: "small" as const,
    n: 4,
    completed: 4,
    failed: 0,
    limited: 0,
    cancelled: 0,
    textN: 4,
    textMs: 400,
    speedN: 4,
    output: 400,
    ms: 4000,
    lastSuccess: "2026-12-10",
  };
  const vals = evidence([
    { ...baseRow, model: "adv-only", mode: "advisor" },
    { ...baseRow, model: "cancelled-only", mode: "text", completed: 0, cancelled: 4, textN: 0, speedN: 0, output: 0, ms: 0, lastSuccess: null },
    { ...baseRow, model: "zero-out", mode: "text", output: 0 },
    { ...baseRow, model: "measured", mode: "text" },
    { ...baseRow, model: "limited-older", mode: "text", completed: 3, limited: 1, lastSuccess: "2026-12-01" },
    { ...baseRow, model: "failed-newer", mode: "text", completed: 3, failed: 1, lastSuccess: "2026-12-12" },
    { ...baseRow, model: "failed-older", mode: "text", completed: 3, failed: 1, lastSuccess: "2026-12-05" },
  ]);
  assert.equal(vals.has("adv-only"), false);
  assert.equal(vals.has("cancelled-only"), false);

  const models = [
    { id: "zero-out", name: "zero-out", efforts: [], image: true },
    { id: "measured", name: "measured", efforts: [], image: true },
    { id: "limited-older", name: "limited-older", efforts: [], image: true },
    { id: "failed-newer", name: "failed-newer", efforts: [], image: true },
    { id: "failed-older", name: "failed-older", efforts: [], image: true },
  ];

  // speed excludes speedN>=3 with output===0 without preset, keeps with preset
  assert.deepEqual(
    recommend(models.slice(0, 2), vals, "speed").map((r) => r.m.id),
    ["measured"],
  );
  assert.deepEqual(
    recommend(models.slice(0, 2), vals, "speed", {
      name: "p",
      model: "measured",
      requirements: {},
    }).map((r) => r.m.id),
    ["measured", "zero-out"],
  );

  // coding and image order: passed=true (2) > undefined (1) > passed=false (0)
  const checkModels = [
    { id: "bad", name: "bad", efforts: [], image: true, checks: { tool: { at: 1, passed: false }, text: { at: 1, passed: false } } },
    { id: "unknown", name: "unknown", efforts: [], image: true },
    { id: "good", name: "good", efforts: [], image: true, checks: { tool: { at: 1, passed: true }, text: { at: 1, passed: true } } },
  ];
  assert.deepEqual(
    recommend(checkModels, new Map(), "coding").map((r) => r.m.id),
    ["good", "unknown", "bad"],
  );
  assert.deepEqual(
    recommend(checkModels, new Map(), "image").map((r) => r.m.id),
    ["good", "unknown", "bad"],
  );

  // success tie-breakers: -limited/n then lastSuccess
  assert.deepEqual(
    recommend(models.slice(2), vals, "success").map((r) => r.m.id),
    ["failed-newer", "failed-older", "limited-older"],
  );

  // preferredEffort wins tie-break among fitting presets
  const effortModels = [
    { id: "a", name: "a", efforts: ["low"], image: false },
    { id: "b", name: "b", efforts: ["high"], image: false },
  ];
  assert.deepEqual(
    recommend(effortModels, new Map(), "context", {
      name: "p",
      model: "a",
      requirements: { preferredEffort: "high" },
    }).map((r) => r.m.id),
    ["b", "a"],
  );
});

test("review selection requires ten explicit ratings and a known main provider", () => {
  const pair = { mainProvider: "commandcode", applied: 0, partial: 0, declined: 0 };
  assert.deepEqual(reviewEvidence(pair), { adopted: 0, rated: 0, comparable: false });
  const nine = { ...pair, applied: 5, partial: 3, declined: 1, unknown: 80, unchanged: 4 };
  assert.deepEqual(reviewEvidence(nine), { adopted: 8, rated: 9, comparable: false });
  const ten = { ...nine, partial: 4 };
  assert.deepEqual(reviewEvidence(ten), { adopted: 9, rated: 10, comparable: true });
  assert.equal(reviewEvidence({ ...ten, mainProvider: undefined }).comparable, false);
});
