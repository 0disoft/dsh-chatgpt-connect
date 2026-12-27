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
import { updateModel, usageAction, modelView } from "../src/plugin/settings.ts";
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
  const edit = (op: "configure" | "preset" | "delete-preset", value: string) =>
    updateModel(
      op === "configure"
        ? { domain: "modelSettings", op, modelId: "a", options: value }
        : op === "preset"
          ? { domain: "presets", op, modelId: "a", preset: value }
          : { domain: "presets", op, modelId: "a", name: value },
      { id: "work" },
      p,
      c,
    );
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

test("editing and copying presets preserves notes, prevents collisions and rolls back a rejected rename", async (t) => {
  const p = fixture(t);
  const c = new Catalog(
    async () => ({ scope: "one", access: "fixture" }),
    async () => Response.json({ models: [raw("a"), raw("b", 500)] }),
  );
  t.after(() => c.dispose());
  await c.snapshot();
  const edit = (model: string, data: object) =>
    updateModel(
      {
        domain: "presets",
        op: "edit-preset",
        modelId: model,
        preset: JSON.stringify(data),
      },
      { id: "work" },
      p,
      c,
    );
  p.preset("work", "First", "a", { description: "Review", context: 700 });
  const copy = {
    source: "First",
    name: "Copy",
    copy: true,
    description: "For B",
    effort: "low",
  };
  await edit("b", copy);
  const before = p.presets("work");
  assert.equal(before.length, 2);
  assert.equal(before[0].description, "For B");
  assert.equal(before[1].description, "Review");
  assert.equal(p.options("work").size, 0);
  await assert.rejects(edit("a", { ...copy, copy: false }), /PRESET_EXISTS/);
  await assert.rejects(
    edit("b", { ...copy, name: "C", context: 700 }),
    /INVALID_MODEL_OPTIONS/,
  );
  await assert.rejects(
    edit("a", { ...copy, source: "Unknown" }),
    /SESSION_CHANGED/,
  );
  await assert.rejects(
    edit("a", { ...copy, name: "C", description: "x".repeat(161) }),
    /INVALID_REQUEST/,
  );
  await assert.rejects(
    edit("a", { ...copy, name: "C", description: "a\nb" }),
    /INVALID_REQUEST/,
  );
  assert.deepEqual(p.presets("work"), before);
  await edit("b", { ...copy, copy: false, name: "Moved" });
  assert.deepEqual(
    p.presets("work").map((x) => x.name),
    ["Copy", "Moved"],
  );
  for (let i = 0; i < 30; i++) p.preset("work", "p" + i, "a", {});
  await edit("a", { source: "Moved", copy: false, name: "Last" });
  assert.equal(p.presets("work").length, 32);
  await assert.rejects(
    edit("a", { source: "Last", copy: true, name: "Extra" }),
    /INVALID_REQUEST/,
  );
  assert.equal(p.presets("work").length, 32);
  assert.deepEqual(p.presets("other"), []);
});

test("preset descriptions round trip and clear on overwrite, restore and forget", (t) => {
  const p = fixture(t);
  p.preset("work", "A", "a", { description: "한글 · review" });
  const data = JSON.parse(JSON.stringify(p.backup("work")));
  p.restore("other", data, true);
  assert.equal(p.presets("other")[0].description, "한글 · review");
  data.presets[0].description = 12;
  assert.throws(() => p.restore("other", data, true), /INVALID_BACKUP/);
  assert.equal(p.presets("other")[0].description, "한글 · review");
  delete data.presets[0].description;
  p.restore("other", data, true);
  assert.equal(p.presets("other")[0].description, undefined);
  p.preset("work", "A", "a", {});
  assert.equal(p.presets("work")[0].description, undefined);
  p.preset("work", "A", "a", { description: "private" });
  p.forget("work");
  p.preset("work", "A", "a", {});
  assert.equal(p.presets("work")[0].description, undefined);
});

test("catalog changes report incompatible defaults and repair preserves supported fields only", async (t) => {
  const prefs = fixture(t);
  const panel = { id: "work" };
  let models = [raw("a"), raw("b")];
  const c = new Catalog(
    async () => ({ scope: "work", access: "fixture" }),
    async () => Response.json({ models }),
  );
  t.after(() => c.dispose());
  c.options = () => prefs.options("work");
  prefs.configure("work", "a", { context: 900, effort: "high" });
  prefs.configure("work", "b", { effort: "low" });
  await c.snapshot();
  models = [raw("a", 500)];
  const snap = await c.snapshot(true);
  const impact = modelView(c, prefs, panel, snap.models);
  assert.deepEqual(impact.incompatible.map((m) => m.model).sort(), ["a", "b"]);
  assert.equal(prefs.options("work").get("a")?.context, 900);
  const repair = (id: string) =>
    updateModel(
      { op: "repair", domain: "modelSettings", modelId: id },
      panel,
      prefs,
      c,
    );
  await repair("a");
  assert.equal(prefs.options("work").get("a")?.context, undefined);
  assert.equal(prefs.options("work").get("a")?.effort, "high");
  await repair("b");
  assert.ok(!prefs.options("work").has("b"));
  await assert.rejects(repair("a"), /SESSION_CHANGED/);
});

test("checks expire on effective or advertised changes, removal and account replacement", async (t) => {
  let scope = "one",
    models = [raw("a"), raw("b")];
  const c = new Catalog(
    async () => ({ scope, access: "fixture" }),
    async () => Response.json({ models }),
  );
  t.after(() => c.dispose());
  const start = async () =>
    c.checks.begin(c.advertised("a")!, (await c.resolve("a")).model, "text");
  await c.snapshot();
  (await start())(true);
  await c.snapshot(true);
  assert.equal(c.checks.get("a")?.text?.passed, true);
  c.options = () => new Map([["a", { context: 500 }]]);
  c.reconfigure();
  assert.equal(c.checks.get("a"), undefined);
  (await start())(false);
  assert.equal(c.checks.get("a")?.text?.passed, false);
  const late = await start();
  models = [raw("a", 900)];
  await c.snapshot(true);
  assert.equal(c.checks.get("a"), undefined);
  assert.throws(() => late(true), /SESSION_CHANGED/);
  (await start())(true);
  scope = "two";
  await c.snapshot(true);
  assert.equal(c.checks.get("a"), undefined);
  (await start())(true);
  models = [raw("b")];
  await c.snapshot(true);
  assert.equal(c.checks.get("a"), undefined);
});

test("the web tool probe is a distinct model action and rejects conflicting or stale requests", () => {
  const h = requestHeaders("test-tool", "work", "model/one");
  const cmd = parseRequest(h, "work");
  assert.equal(cmd.op, "test-tool");
  assert.equal(cmd.model, "model/one");
  assert.throws(() => parseRequest(h, "home"), /SESSION_CHANGED/);
  assert.throws(
    () => parseRequest({ ...h, "x-connect-options": "{}" }, "work"),
    /INVALID_REQUEST/,
  );
  assert.throws(
    () => parseRequest(requestHeaders("test-tool", "work"), "work"),
    /INVALID_REQUEST/,
  );
  assert.throws(
    () => parseRequest({ ...h, "x-connect-target": "other" }, "work"),
    /INVALID_REQUEST/,
  );
});

test("stale and repeated preset deletes preserve a pending restore", async (t) => {
  const p = fixture(t);
  const catalog = new Catalog(async () => null);
  const remove = (modelId: string) =>
    updateModel(
      { domain: "presets", op: "delete-preset", modelId, name: "Review" },
      { id: "work" },
      p,
      catalog,
    );
  p.preset("work", "Review", "a", {});
  const request = {
    op: "import",
    file: p.backup("work"),
    only: "presets",
    merge: false,
  } as const;
  p.preset("work", "Review", "b", {});
  const preview = p.transfer("work", request, []);
  const revision = p.revision("work");
  await assert.rejects(remove("a"), /SESSION_CHANGED/);
  assert.equal(p.presets("work")[0].model, "b");
  assert.equal(p.revision("work"), revision);
  p.transfer("work", { ...request, confirm: preview.token }, []);
  assert.equal(p.presets("work")[0].model, "a");
  const restored = p.revision("work");
  await remove("a");
  assert.deepEqual(p.presets("work"), []);
  const deleted = p.revision("work");
  assert.ok(deleted > restored);
  await remove("a");
  assert.equal(p.revision("work"), deleted);
});

test("catalog settings round-trip without admitting invalid backup keys", async (t) => {
  const p = fixture(t);
  const boundary = "a".repeat(512);
  const invalid = [" a", "a ", "a\u200bb", "a\0b", "a\ud800", boundary + "b"];
  const c = new Catalog(
    async () => ({ scope: "fixture", access: "fixture" }),
    async () =>
      Response.json({ models: [...invalid, "a", boundary].map((id) => raw(id)) }),
  );
  const { models } = await c.snapshot();
  assert.deepEqual(models.map((m) => m.id), ["a", boundary]);
  const configure = (modelId: string) =>
    updateModel(
      { domain: "modelSettings", op: "configure", modelId, options: '{"context":800}' },
      { id: "work" },
      p,
      c,
    );
  for (const id of invalid)
    await assert.rejects(configure(id), { code: "UNKNOWN_MODEL" });
  assert.equal(p.options("work").size, 0);
  for (const id of ["a", boundary]) await configure(id);
  const file = p.backup("work");
  p.restore("dest", file, true);
  assert.deepEqual(p.options("dest"), p.options("work"));
  assert.equal(p.options("dest").get(boundary)?.context, 800);
});

test("a malformed model ID cannot delete a preset for a literal replacement character", async (t) => {
  const p = fixture(t);
  const c = new Catalog(async () => null);
  const remove = (modelId: string) =>
    updateModel(
      { domain: "presets", op: "delete-preset", modelId, name: "Review" },
      { id: "work" },
      p,
      c,
    );
  p.preset("work", "Review", "m\uFFFD", {});
  const revision = p.revision("work");
  for (const id of ["m\uD800", "m\uDC00"]) {
    await assert.rejects(remove(id), /INVALID_REQUEST/);
    assert.equal(p.revision("work"), revision);
    assert.equal(p.presets("work")[0].model, "m\uFFFD");
  }
  await remove("m\uFFFD");
  assert.deepEqual(p.presets("work"), []);
});

test("aliases and preset descriptions reject lossy text without overwriting saved values", (t) => {
  const p = fixture(t);
  const original = "설계 \u{1F680}";
  p.rename("work", original);
  p.preset("work", "Review", "a", { description: original });
  const revision = p.revision("work");
  for (const text of ["x\uD800", "x\uDC00"]) {
    assert.throws(() => p.rename("work", text), /INVALID_ALIAS/);
    assert.throws(
      () => p.preset("work", "Review", "a", { description: text }),
      /INVALID_REQUEST/,
    );
  }
  assert.equal(p.revision("work"), revision);
  assert.equal(p.read("work").alias, original);
  assert.equal(p.presets("work")[0].description, original);
});
