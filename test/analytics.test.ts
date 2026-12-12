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
