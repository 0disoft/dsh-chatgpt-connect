// Compare the same 30-day workload across versions without accessing user data.
import { DatabaseSync } from "node:sqlite";
import { schema, performanceSchema, record, report } from "../dist/meter.js";
import { operationalSchema } from "../dist/operations.js";
import { transaction } from "../dist/database.js";
import assert from "node:assert/strict";
import { workloadSchema } from "../dist/workload.js";
const db = new DatabaseSync(":memory:");
const now = Date.UTC(2026, 11, 12, 12);
db.exec(schema + performanceSchema + operationalSchema + workloadSchema);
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
    const data = transaction(db, () => report(db, "sample", 30, now, detail));
    const elapsed = performance.now() - start;
    assert.equal(data.totals.requests, 15000);
    assert.equal(data.models.length, 100);
    assert.equal(data.totals.completed, 12000);
    if (i >= 5) samples.push(elapsed);
  }
  console.log(
    detail ? "detail" : "summary",
    samples.sort((a, b) => a - b)[15].toFixed(2),
    "ms median",
  );
}
db.close();
