import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { preferences } from "../src/plugin/preferences.ts";
import { parseCatalog, Catalog } from "../src/plugin/catalog.ts";
import {
  filterModels,
  parseRequest,
  requestHeaders,
} from "../src/plugin/contract.ts";
import { updateModel, usageAction } from "../src/plugin/settings.ts";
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
const now = Date.UTC(2026, 0, 1),
  day = 86400000;
const success = {
  stage: "idle",
  outcome: "completed",
  elapsedMs: 1100,
  textMs: 100,
  tokens: {
    inputTokens: 10,
    cacheReadTokens: 30,
    outputTokens: 20,
    reasoningTokens: 7,
  },
} as const;
const raw = (slug: string, context_window = 1000) => ({
  slug,
  context_window,
  visibility: "list",
  supported_reasoning_levels: ["low", "high"],
});
test("alerts use UTC day and trailing seven days independent of display period", (t) => {
  const p = fixture(t);
  p.budget("work", {
    dayTokens: 60,
    dayRequests: 2,
    weekTokens: 120,
    weekRequests: 3,
  });
  for (const age of [0, 6, 7]) p.record("work", "m", success, now - age * day);
  p.record("work", "m", { outcome: "limited", elapsedMs: 10 }, now);
  const d = p.usage("work", 30, now);
  assert.equal(d.totals.total, 180);
  assert.deepEqual(
    { ...d.used },
    { dayTokens: 60, dayRequests: 2, weekTokens: 120, weekRequests: 3 },
  );
  assert.equal(d.alerts.length, 4);
  assert.deepEqual(p.usage("work", 1, now).alerts, d.alerts);
  assert.deepEqual(p.usage("work", 1, now + day).alerts, []);
  assert.deepEqual(p.usage("other", 1, now).limits, {});
  p.clearUsage("work");
  assert.deepEqual(p.usage("work", 1, now).alerts, []);
  assert.equal(p.usage("work", 1, now).limits.dayTokens, 60);
  p.budget("work", {});
  assert.deepEqual(p.usage("work", 1, now).limits, {});
});
test("new commands validate the active registration and budget keys", (t) => {
  const p = fixture(t);
  for (const op of ["budget", "preset", "delete-preset"] as const)
    assert.throws(
      () => parseRequest(requestHeaders(op, "other", "7", "{}"), "work"),
      /SESSION_CHANGED/,
    );
  for (const raw of [
    "null",
    "[1]",
    '{"dayTokens":0}',
    '{"dayTokens":1.5}',
    '{"other":3}',
    '{"dayTokens":"5"}',
    '{"weekTokens":1e20}',
    "x",
  ])
    assert.throws(
      () => usageAction(p, "work", "budget", 7, raw),
      /INVALID_REQUEST/,
    );
  const label = JSON.stringify({ name: "설계", effort: "high" });
  assert.equal(
    parseRequest(requestHeaders("preset", "work", "a", label), "work").label,
    label,
  );
});
test("comparison uses matched samples and supports filters with independent thresholds", (t) => {
  const p = fixture(t);
  for (let i = 0; i < 3; i++) p.record("work", "a", success, now);
  p.record("work", "a", { outcome: "failed", elapsedMs: 100 }, now);
  p.record("work", "b", success, now);
  p.record(
    "work",
    "b",
    { outcome: "completed", elapsedMs: 50, tokens: success.tokens },
    now,
  );
  const r = p.usage("work", 7, now);
  const a = r.models[0];
  assert.equal(a.tps, 20);
  assert.equal(a.speedSamples, 3);
  assert.equal(a.textMs, 100);
  assert.equal(a.cachePct, 75);
  assert.equal(a.failurePct, 25);
  assert.equal(a.avgMs, 850);
  assert.equal(r.models[1].speedSamples, 1);
  const list = ["a", "b", "c"].map((id, i) => ({
    id,
    name: id,
    efforts: [],
    context: i * 1000,
    image: i === 1,
  }));
  for (const mode of ["speed", "fast", "errors"])
    assert.deepEqual(
      filterModels(list, r, false, 0, mode).map((x) => x.id),
      ["a"],
    );
  assert.deepEqual(
    filterModels(list, r, false, 0, "clean").map((x) => x.id),
    ["b"],
  );
  assert.deepEqual(
    filterModels(list, r, true, 500, "").map((x) => x.id),
    ["b"],
  );
  p.clearUsage("work");
  p.record("work", "a", success, now);
  assert.equal(p.usage("work", 7, now).models[0].speedSamples, 1);
});
test("catalog tracks advertised capabilities across refreshes and ignores order and local edits", (t) => {
  const p = fixture(t);
  const first = parseCatalog({ models: [raw("a"), raw("b")] });
  p.observeCatalog("work", first);
  const rev = p.revision("work");
  p.observeCatalog("work", first.reverse());
  assert.equal(p.revision("work"), rev);
  assert.equal(p.changes("work"), undefined);
  p.configure("work", "a", { context: 500 });
  const next = parseCatalog({
    models: [
      { ...raw("a", 2000), supported_reasoning_levels: ["high"] },
      raw("c"),
    ],
  });
  p.observeCatalog("work", next);
  p.observeCatalog("work", next);
  const diff = p.changes("work")!;
  assert.deepEqual(diff.added, ["c"]);
  assert.deepEqual(diff.removed, ["b"]);
  assert.equal(diff.changed[0].before.context, 1000);
  assert.equal(diff.changed[0].after.context, 2000);
  assert.deepEqual(diff.changed[0].after.efforts, ["high"]);
  assert.equal(p.changes("other"), undefined);
});
test("saving a preset leaves the model untouched, stale options fail and removed models can be deleted", async (t) => {
  const p = fixture(t);
  let models = [raw("a")];
  const c = new Catalog(
    async () => ({ scope: "fixture", access: "fixture" }),
    async () => Response.json({ models }),
  );
  c.options = () => p.options("work");
  const edit = (op: string, value: string) =>
    updateModel(op, "a", value, { id: "work" }, p, c);
  await c.snapshot();
  await edit(
    "preset",
    JSON.stringify({ name: "설계", context: 900, effort: "high" }),
  );
  assert.equal(p.options("work").size, 0);
  assert.equal(p.presets("work")[0].name, "설계");
  assert.equal(p.presets("other").length, 0);
  await assert.rejects(
    edit("preset", '{"name":"x","effort":"wrong"}'),
    /INVALID_MODEL_OPTIONS/,
  );
  await edit("configure", '{"context":900,"effort":"high"}');
  assert.equal((await c.resolve("a")).model.context?.contextWindow, 900);
  models = [raw("a", 800)];
  await c.snapshot(true);
  await assert.rejects(
    edit("configure", '{"context":900}'),
    /INVALID_MODEL_OPTIONS/,
  );
  models = [raw("b")];
  await c.snapshot(true);
  await edit("delete-preset", "설계");
  assert.deepEqual(p.presets("work"), []);
  c.dispose();
});
test("forget clears account presets, limits, history and samples", (t) => {
  const p = fixture(t);
  p.budget("work", { dayTokens: 4 });
  p.preset("work", "x", "a", {});
  p.observeCatalog("work", parseCatalog({ models: [raw("a")] }));
  p.observeCatalog("work", []);
  p.record("work", "a", success, now);
  p.forget("work");
  assert.equal(p.changes("work"), undefined);
  assert.deepEqual(p.presets("work"), []);
  assert.deepEqual(p.usage("work", 7, now).limits, {});
  assert.equal(p.usage("work", 7, now).totals.requests, 0);
});
test("CSV separates UTC days and model aggregates and quotes formula-like IDs", (t) => {
  const p = fixture(t);
  p.record("work", ' =A1,"x"', success, now);
  const data = p.usage("work", 1, now);
  const rows = csv(data).trim().split("\r\n");
  assert.equal(rows.length, 3);
  assert.match(rows[1], /^"day"/);
  assert.match(rows[2], /^"model"/);
  assert.ok(rows[2].includes('"\' =A1,""x"""'));
  assert.equal(data.models[0].model, ' =A1,"x"');
});
