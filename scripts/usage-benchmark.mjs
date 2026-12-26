// Compare the same 30-day workload across versions without accessing user data.
import { database, transaction } from "../dist/database.js";
import { preferences } from "../dist/preferences.js";
import { record, report } from "../dist/meter.js";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const baseline =
  process.argv[2] === "--baseline"
    ? (await import(pathToFileURL(resolve(process.argv[3])).href)).report
    : undefined;

function compare(db, previous) {
  const read = (fn, detail) =>
    transaction(db, () => fn(db, "sample", 30, now, detail));
  const pair = (fn) => {
    read(fn, false);
    return read(fn, true);
  };
  const expected = pair(previous);
  assert.deepEqual(pair(report), expected);
  const percentile = (values, fraction) =>
    +values
      .toSorted((a, b) => a - b)
      [Math.ceil(values.length * fraction) - 1].toFixed(3);
  const countQueries = (fn) => {
    const prepare = db.prepare;
    let count = 0;
    db.prepare = function (sql) {
      count++;
      return prepare.call(this, sql);
    };
    try {
      pair(fn);
    } finally {
      delete db.prepare;
    }
    return count;
  };
  const variants = [previous, report].map((fn) => ({
    fn,
    queries: countQueries(fn),
    pair: [],
    detail: [],
  }));
  for (let round = 0; round < 5; round++) {
    for (let i = 0; i < 23; i++) {
      const order = (i + round) % 2 ? variants.toReversed() : variants;
      for (const v of order) {
        const start = performance.now();
        const result = pair(v.fn);
        const middle = performance.now();
        const detail = read(v.fn, true);
        const end = performance.now();
        if (i >= 2) {
          v.pair.push(middle - start);
          v.detail.push(end - middle);
        }
        if (i === 0) {
          assert.deepEqual(result, expected);
          assert.deepEqual(detail, expected);
        }
      }
    }
  }
  console.table(
    variants.map((v, i) => ({
      version: i ? "current" : "baseline",
      samples: v.detail.length,
      pairQueries: v.queries,
      pairMedianMs: percentile(v.pair, 0.5),
      detailP95Ms: percentile(v.detail, 0.95),
    })),
  );
}

const dir = mkdtempSync(join(tmpdir(), "connect-benchmark-"));
const now = Date.UTC(2026, 11, 12, 12);
try {
  const prefs = preferences(dir);
  const choice = { model: "advisor", scope: "fixture" };
  prefs.favorite("sample", choice.model, true);
  prefs.setAdvisor("sample", choice);
  for (const slot of [undefined, "other::second"]) {
    const { ticket } = prefs.reserveReview(
      "sample",
      choice,
      0,
      now,
      { main: "main", stage: "plan", manual: false, preset: "balanced" },
      slot,
    );
    assert.ok(ticket);
    prefs.finishReview("sample", ticket, {
      success: true,
      elapsed: 500,
      tokens: { inputTokens: 30, outputTokens: 10 },
    });
  }
  database(dir).use((db) => {
    transaction(db, () => {
      for (let day = 0; day < 30; day++) {
        for (let model = 0; model < 100; model++) {
          for (let i = 0; i < 5; i++) {
            record(
              db,
              "sample",
              "m" + model,
              {
                mode: "text",
                outcome: i === 4 ? "failed" : "completed",
                stage: i === 4 ? "headers" : "idle",
                firstMs: 10,
                textMs: i === 4 ? undefined : 100 + i * 10,
                elapsedMs: 500 + i * 100,
                tokens: { inputTokens: 10, outputTokens: 20 },
              },
              now - day * 86400000,
            );
          }
        }
      }
    });
    if (baseline) return compare(db, baseline);
    for (const detail of [false, true]) {
      const samples = [];
      for (let i = 0; i < 36; i++) {
        const start = performance.now();
        const data = transaction(db, () =>
          report(db, "sample", 30, now, detail),
        );
        const elapsed = performance.now() - start;
        assert.equal(data.totals.requests, 15000);
        assert.equal(data.models.length, 100);
        assert.equal(data.advisorUsage.calls, 2);
        assert.equal(data.advisorUsage.tokens, 80);
        assert.equal(data.totals.completed, 12000);
        if (i >= 5) samples.push(elapsed);
      }
      console.log(
        detail ? "detail" : "summary",
        samples.sort((a, b) => a - b)[15].toFixed(2),
        "ms median",
      );
    }
  });
} finally {
  rmSync(dir, { recursive: true, force: true });
}
