import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { preferences } from "../src/plugin/preferences.ts";
import { evidence, recommend, fits } from "../src/client/recommend.ts";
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
