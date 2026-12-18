import type { DatabaseSync } from "node:sqlite";
import { accountingStatement } from "./operations.ts";

// Inclusive upper bounds in ms. These are persisted values, not array indices.
const bounds = [
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  ...Array.from({ length: 6 }, (_, i) =>
    [10, 12, 15, 18, 20, 25, 30, 35, 40, 50, 60, 70, 80, 90].map(
      (v) => v * 10 ** i,
    ),
  ).flat(),
  Number.MAX_SAFE_INTEGER,
];
export function bucketMinimum(bucket: number) {
  const index = bounds.indexOf(bucket);
  if (index < 0) return undefined;
  return index === 0 ? 0 : bounds[index - 1] + 1;
}
export const latencySchema = `
CREATE TABLE IF NOT EXISTS latency_daily(
 id TEXT NOT NULL,day TEXT NOT NULL,model TEXT NOT NULL,kind TEXT NOT NULL,
 bucket INTEGER NOT NULL,n INTEGER NOT NULL,
 PRIMARY KEY(id,day,model,kind,bucket)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS latency_rollup ON latency_daily(id,model,kind,bucket,day,n);
CREATE TRIGGER IF NOT EXISTS clear_latency AFTER DELETE ON usage_daily BEGIN
 DELETE FROM latency_daily WHERE id=OLD.id AND day=OLD.day AND model=OLD.model;
END;`;

export function sample(
  db: DatabaseSync,
  id: string,
  day: string,
  model: string,
  kind: "text" | "completion",
  ms: number,
) {
  const bucket = bounds.find((bound) => bound >= ms);
  if (bucket === undefined || ms < 0) return;
  accountingStatement(
    db,
    `INSERT INTO latency_daily(id,day,model,kind,bucket,n) VALUES(?,?,?,?,?,1)
 ON CONFLICT(id,day,model,kind,bucket) DO UPDATE SET n=n+1`,
  ).run(id, day, model, kind, bucket);
}

type Histogram = Map<number, number>;
function pair() {
  return {
    text: new Map<number, number>(),
    completion: new Map<number, number>(),
  };
}
function summary(bins: Histogram) {
  let n = 0;
  for (const count of bins.values()) n += count;
  let p50: number | null = null,
    p95: number | null = null,
    seen = 0;
  for (const [bucket, count] of [...bins].sort(([a], [b]) => a - b)) {
    seen += count;
    if (p50 === null && seen >= Math.ceil(n * 0.5)) p50 = bucket;
    if (seen >= Math.ceil(n * 0.95)) {
      p95 = bucket;
      break;
    }
  }
  return { n, p50, p95 };
}
export function distribution(bins: ReturnType<typeof pair> = pair()) {
  return { text: summary(bins.text), completion: summary(bins.completion) };
}
export function latency(
  db: DatabaseSync,
  id: string,
  from: string,
  through: string,
  fullWindow = false,
) {
  const all = pair(),
    models = new Map<string, ReturnType<typeof pair>>();
  // Only the full retention window benefits from scanning in bucket order.
  // Shorter windows use the date range in the primary key.
  const index = fullWindow ? "INDEXED BY latency_rollup" : "";
  const rows = db
    .prepare(
      `SELECT model,kind,bucket,SUM(n) AS samples FROM latency_daily ${index} WHERE id=? AND day BETWEEN ? AND ? GROUP BY model,kind,bucket`,
    )
    .iterate(id, from, through);
  for (const row of rows) {
    const key = String(row.model),
      kind = row.kind === "text" ? "text" : "completion",
      bucket = Number(row.bucket),
      n = Number(row.samples);
    const bins = models.get(key) ?? pair();
    bins[kind].set(bucket, n);
    models.set(key, bins);
    all[kind].set(bucket, (all[kind].get(bucket) ?? 0) + n);
  }
  return { models, overall: distribution(all) };
}
