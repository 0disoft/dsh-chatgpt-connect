import { accountingStatement, budget, fields } from "./operations.ts";
import type { DatabaseSync } from "node:sqlite";
import type { TokenUsage } from "@deepseek-ai/dsh-llm";

import type { Phase } from "./timing.ts";
export type Attempt = {
  stage?: Phase;
  firstMs?: number;
  textMs?: number;
  outcome: "completed" | "failed" | "cancelled" | "limited";
  tokens?: TokenUsage;
  elapsedMs: number;
};
export const schema = `CREATE TABLE IF NOT EXISTS usage_daily(
id TEXT NOT NULL, day TEXT NOT NULL, model TEXT NOT NULL,
requests INTEGER NOT NULL, completed INTEGER NOT NULL, failed INTEGER NOT NULL,
cancelled INTEGER NOT NULL, limited INTEGER NOT NULL, reported INTEGER NOT NULL,
input INTEGER NOT NULL, cached INTEGER NOT NULL, output INTEGER NOT NULL,
reasoning INTEGER NOT NULL, elapsed INTEGER NOT NULL,
PRIMARY KEY(id,day,model)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS usage_expiry ON usage_daily(day);`;
// Additive schema keeps the positional INSERT in older clients working.
// Link retention and deletion to usage_daily, even during rollback.
export const performanceSchema = `
CREATE TABLE IF NOT EXISTS stream_daily(
 id TEXT NOT NULL, day TEXT NOT NULL, model TEXT NOT NULL,
 stage TEXT NOT NULL, outcome TEXT NOT NULL, n INTEGER NOT NULL,
 first_n INTEGER NOT NULL, first_ms INTEGER NOT NULL,
 text_n INTEGER NOT NULL, text_ms INTEGER NOT NULL, generation_ms INTEGER NOT NULL,
 PRIMARY KEY(id,day,model,stage,outcome)) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS clear_stream AFTER DELETE ON usage_daily BEGIN
 DELETE FROM stream_daily WHERE id=OLD.id AND day=OLD.day AND model=OLD.model;
END;`;
function date(now: number, offset = 0) {
  return new Date(now - offset * 86400000).toISOString().slice(0, 10);
}
function prune(db: DatabaseSync, now: number) {
  accountingStatement(db, "DELETE FROM usage_daily WHERE day < ?").run(
    date(now, 29),
  );
}
// One additive statement per attempt, shared by concurrent Harness profiles.
export function record(
  db: DatabaseSync,
  id: string,
  model: string,
  attempt: Attempt,
  now: number,
) {
  const { outcome, tokens, elapsedMs } = attempt;
  prune(db, now);
  // Match numerator and denominator only on timed completions with text and usage.
  if (
    outcome === "completed" &&
    tokens &&
    attempt.textMs !== undefined &&
    elapsedMs > attempt.textMs
  ) {
    accountingStatement(
      db,
      `INSERT INTO speed_daily VALUES(?,?,?,1,?,?)
  ON CONFLICT(id,day,model) DO UPDATE SET n=n+1,output=output+excluded.output,ms=ms+excluded.ms`,
    ).run(
      id,
      date(now),
      model,
      tokens.outputTokens,
      elapsedMs - attempt.textMs,
    );
  }
  accountingStatement(
    db,
    `INSERT INTO usage_daily VALUES(?,?,?,1,?,?,?,?,?,?,?,?,?,?)
ON CONFLICT(id,day,model) DO UPDATE SET
requests=requests+1,completed=completed+excluded.completed,failed=failed+excluded.failed,
cancelled=cancelled+excluded.cancelled,limited=limited+excluded.limited,reported=reported+excluded.reported,
input=input+excluded.input,cached=cached+excluded.cached,output=output+excluded.output,
reasoning=reasoning+excluded.reasoning,elapsed=elapsed+excluded.elapsed`,
  ).run(
    id,
    date(now),
    model,
    Number(outcome === "completed"),
    Number(outcome === "failed"),
    Number(outcome === "cancelled"),
    Number(outcome === "limited"),
    Number(!!tokens),
    tokens?.inputTokens ?? 0,
    tokens?.cacheReadTokens ?? 0,
    tokens?.outputTokens ?? 0,
    tokens?.reasoningTokens ?? 0,
    elapsedMs,
  );
  if (attempt.stage) {
    const { firstMs, textMs, stage } = attempt;
    accountingStatement(
      db,
      `INSERT INTO stream_daily VALUES(?,?,?,?,?,1,?,?,?,?,?)
   ON CONFLICT(id,day,model,stage,outcome) DO UPDATE SET n=n+1,
   first_n=first_n+excluded.first_n,first_ms=first_ms+excluded.first_ms,
   text_n=text_n+excluded.text_n,text_ms=text_ms+excluded.text_ms,
   generation_ms=generation_ms+excluded.generation_ms`,
    ).run(
      id,
      date(now),
      model,
      stage,
      outcome,
      Number(firstMs !== undefined),
      firstMs ?? 0,
      Number(textMs !== undefined),
      textMs ?? 0,
      textMs === undefined ? 0 : Math.max(0, elapsedMs - textMs),
    );
  }
}
function empty() {
  return {
    requests: 0,
    completed: 0,
    failed: 0,
    cancelled: 0,
    limited: 0,
    reported: 0,
    input: 0,
    cached: 0,
    output: 0,
    reasoning: 0,
    elapsed: 0,
    total: 0,
  };
}
type Counts = ReturnType<typeof empty>;
const keys = Object.keys(empty()) as (keyof Counts)[];
function add(target: Counts, row: Counts) {
  for (const key of keys) target[key] += row[key];
}
export function report(
  db: DatabaseSync,
  id: string,
  days: number,
  now: number,
) {
  if (![1, 7, 30].includes(days)) throw Error("INVALID_REQUEST");
  prune(db, now);
  const through = date(now),
    from = date(now, days - 1);
  const totals = empty(),
    models = new Map<string, Counts>(),
    daily = new Map<string, Counts>();
  for (let i = days - 1; i >= 0; i--) daily.set(date(now, i), empty());
  for (const row of db
    .prepare(
      `SELECT *,input+cached+output AS total FROM usage_daily WHERE id=? AND day BETWEEN ? AND ? ORDER BY day,model`,
    )
    .iterate(id, from, through) as Iterable<
    Counts & { model: string; day: string }
  >) {
    const model = models.get(row.model) ?? empty();
    add(model, row);
    models.set(row.model, model);
    add(daily.get(row.day)!, row);
    add(totals, row);
  }
  const timing = db
    .prepare(
      `SELECT
    ROUND(SUM(first_ms)*1.0/SUM(first_n)) AS firstMs,
    ROUND(SUM(text_ms)*1.0/SUM(text_n)) AS textMs,
    ROUND(SUM(generation_ms)*1.0/SUM(text_n)) AS generationMs
    FROM stream_daily WHERE id=? AND day BETWEEN ? AND ?`,
    )
    .get(id, from, through) as Record<
    "firstMs" | "textMs" | "generationMs",
    number | null
  >;
  const interruptions = db
    .prepare(
      `SELECT stage,SUM(n) AS count FROM stream_daily
    WHERE id=? AND day BETWEEN ? AND ? AND outcome='failed' GROUP BY stage ORDER BY stage`,
    )
    .all(id, from, through) as { stage: Phase; count: number }[];
  const speeds = new Map(
    db
      .prepare(
        `SELECT model,SUM(n) AS samples, ROUND(1000.0*SUM(output)/SUM(ms),2) AS tps FROM speed_daily WHERE id=? AND day BETWEEN ? AND ? GROUP BY model`,
      )
      .all(id, from, through)
      .map((r) => [String(r.model), r]),
  );
  const texts = new Map(
    db
      .prepare(
        `SELECT model,SUM(text_n) AS n,ROUND(SUM(text_ms)*1.0/SUM(text_n)) AS avg FROM stream_daily WHERE id=? AND day BETWEEN ? AND ? GROUP BY model`,
      )
      .all(id, from, through)
      .map((r) => [String(r.model), r]),
  );
  const limits = budget(db, id);
  const used = db
    .prepare(
      `SELECT COALESCE(SUM(CASE WHEN day=? THEN input+cached+output END),0) AS dayTokens,COALESCE(SUM(CASE WHEN day=? THEN requests END),0) AS dayRequests,COALESCE(SUM(input+cached+output),0) AS weekTokens,COALESCE(SUM(requests),0) AS weekRequests FROM usage_daily WHERE id=? AND day BETWEEN ? AND ?`,
    )
    .get(through, through, id, date(now, 6), through) as Record<
    (typeof fields)[number],
    number
  >;
  const alerts = fields.filter(
    (k) => limits[k] !== undefined && used[k] >= limits[k]!,
  );
  return {
    limits,
    used,
    alerts,
    timing,
    interruptions,
    from,
    through,
    timezone: "UTC",
    days,
    totals,
    models: Array.from(models, ([model, value]) => {
      const speed = speeds.get(model),
        text = texts.get(model);
      const input = value.input + value.cached;
      return {
        model,
        ...value,
        avgMs: Math.round(value.elapsed / value.requests),
        textMs: text?.avg == null ? null : Number(text.avg),
        textSamples: Number(text?.n ?? 0),
        tps: speed ? Number(speed.tps) : null,
        speedSamples: Number(speed?.samples ?? 0),
        cachePct: input ? Math.round((100 * value.cached) / input) : null,
        failurePct: Math.round((100 * value.failed) / value.requests),
      };
    }).sort((a, b) => b.total - a.total || b.requests - a.requests),
    daily: Array.from(daily, ([day, value]) => ({ day, ...value })),
  };
}
export type UsageReport = ReturnType<typeof report>;
