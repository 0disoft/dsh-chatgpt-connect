// Compare the same 30-day workload across versions without accessing user data.
import { database, transaction } from "../dist/database.js";
import { preferences } from "../dist/preferences.js";
import { record, report } from "../dist/meter.js";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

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
