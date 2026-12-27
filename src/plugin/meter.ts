import {
  utcDay,
  historyStart,
  retentionDays,
  weekDays,
  usagePeriods,
} from "./usage-period.ts";
import {
  recordWorkload,
  speedSample,
  workloads,
  type Mode,
} from "./workload.ts";
import { latencySchema, sample, latency, distribution } from "./latency.ts";
import { progress } from "./budgets.ts";
import { accountingStatement, budget, fields } from "./operations.ts";
import type { DatabaseSync } from "node:sqlite";
import type { TokenUsage } from "@deepseek-ai/dsh-llm";

import type { Phase } from "./timing.ts";
export type RecordingIssue = {
  missing: number;
  reason: "locked" | "storage";
  elapsedMs: number;
};
export type Attempt = {
  mode?: Mode;
  requestId?: string;
  at?: number;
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
export const performanceSchema =
  latencySchema +
  `
CREATE TABLE IF NOT EXISTS stream_daily(
 id TEXT NOT NULL, day TEXT NOT NULL, model TEXT NOT NULL,
 stage TEXT NOT NULL, outcome TEXT NOT NULL, n INTEGER NOT NULL,
 first_n INTEGER NOT NULL, first_ms INTEGER NOT NULL,
 text_n INTEGER NOT NULL, text_ms INTEGER NOT NULL, generation_ms INTEGER NOT NULL,
 PRIMARY KEY(id,day,model,stage,outcome)) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS clear_stream AFTER DELETE ON usage_daily BEGIN
 DELETE FROM stream_daily WHERE id=OLD.id AND day=OLD.day AND model=OLD.model;
END;`;
export function hasExpired(db: DatabaseSync, now: number) {
  return (
    accountingStatement(
      db,
      "SELECT 1 FROM usage_daily WHERE day < ? LIMIT 1",
    ).get(historyStart(now)) !== undefined
  );
}
export function prune(db: DatabaseSync, now: number) {
  if (!hasExpired(db, now)) return;
  accountingStatement(db, "DELETE FROM usage_daily WHERE day < ?").run(
    historyStart(now),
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
  const speed = speedSample(attempt);
  if (speed) {
    accountingStatement(
      db,
      `INSERT INTO speed_daily(id,day,model,n,output,ms) VALUES(?,?,?,1,?,?)
  ON CONFLICT(id,day,model) DO UPDATE SET n=n+1,output=output+excluded.output,ms=ms+excluded.ms`,
    ).run(id, utcDay(now), model, speed.output, speed.ms);
  }
  accountingStatement(
    db,
    `INSERT INTO usage_daily(id,day,model,requests,completed,failed,cancelled,limited,reported,input,cached,output,reasoning,elapsed) VALUES(?,?,?,1,?,?,?,?,?,?,?,?,?,?)
ON CONFLICT(id,day,model) DO UPDATE SET
requests=requests+1,completed=completed+excluded.completed,failed=failed+excluded.failed,
cancelled=cancelled+excluded.cancelled,limited=limited+excluded.limited,reported=reported+excluded.reported,
input=input+excluded.input,cached=cached+excluded.cached,output=output+excluded.output,
reasoning=reasoning+excluded.reasoning,elapsed=elapsed+excluded.elapsed`,
  ).run(
    id,
    utcDay(now),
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
  recordWorkload(db, id, utcDay(now), model, attempt, speed);
  if (outcome === "completed") {
    const day = utcDay(now);
    sample(db, id, day, model, "completion", elapsedMs);
    if (attempt.textMs !== undefined)
      sample(db, id, day, model, "text", attempt.textMs);
  }
  if (attempt.stage) {
    const { firstMs, textMs, stage } = attempt;
    accountingStatement(
      db,
      `INSERT INTO stream_daily(id,day,model,stage,outcome,n,first_n,first_ms,text_n,text_ms,generation_ms) VALUES(?,?,?,?,?,1,?,?,?,?,?)
   ON CONFLICT(id,day,model,stage,outcome) DO UPDATE SET n=n+1,
   first_n=first_n+excluded.first_n,first_ms=first_ms+excluded.first_ms,
   text_n=text_n+excluded.text_n,text_ms=text_ms+excluded.text_ms,
   generation_ms=generation_ms+excluded.generation_ms`,
    ).run(
      id,
      utcDay(now),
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

const sums =
  keys
    .filter((k) => k !== "total")
    .map((k) => "SUM(" + k + ") AS " + k)
    .join(",") + ",SUM(input+cached+output) AS total";
function aggregate(
  db: DatabaseSync,
  id: string,
  from: string,
  through: string,
) {
  const byModel = db
    .prepare(
      `SELECT model,${sums} FROM usage_daily WHERE id=? AND day BETWEEN ? AND ? GROUP BY model ORDER BY MIN(day),model`,
    )
    .all(id, from, through) as (Counts & { model: string })[];
  const totals = empty();
  const models = new Map<string, Counts>();
  for (const { model, ...value } of byModel) {
    add(totals, value);
    models.set(model, value);
  }
  return { models, totals };
}
function commonUsage(
  db: DatabaseSync,
  id: string,
  days: number,
  now: number,
  from: string,
  through: string,
) {
  const { totals, models } = aggregate(db, id, from, through);
  const limits = budget(db, id);
  const window = Math.max(days, weekDays + 1);
  const daily = new Map<string, Counts>();
  for (let i = window - 1; i >= 0; i--) daily.set(utcDay(now, i), empty());
  for (const { day, ...value } of db
    .prepare(
      `SELECT day,${sums} FROM usage_daily WHERE id=? AND day BETWEEN ? AND ? GROUP BY day`,
    )
    .all(id, utcDay(now, window - 1), through) as (Counts & { day: string })[])
    daily.set(day, value);
  const history = [...daily.values()].slice(-(weekDays + 1));
  const today = history[weekDays];
  const used = {
    dayTokens: today.total,
    dayRequests: today.requests,
    weekTokens: 0,
    weekRequests: 0,
  };
  for (const d of history.slice(1)) {
    used.weekTokens += d.total;
    used.weekRequests += d.requests;
  }
  const timingRows = db
    .prepare(
      `SELECT model,SUM(first_ms) AS firstMs,SUM(first_n) AS firstN,
    SUM(text_ms) AS textMs,SUM(text_n) AS n,SUM(generation_ms) AS generationMs
    FROM stream_daily WHERE id=? AND day BETWEEN ? AND ? GROUP BY model`,
    )
    .all(id, from, through);
  const texts = new Map<string, { n: number; avg: number | null }>();
  let first = 0,
    firstN = 0,
    text = 0,
    textN = 0,
    generation = 0;
  for (const r of timingRows) {
    const n = Number(r.n);
    first += Number(r.firstMs);
    firstN += Number(r.firstN);
    text += Number(r.textMs);
    textN += n;
    generation += Number(r.generationMs);
    texts.set(String(r.model), {
      n,
      avg: n ? Math.round(Number(r.textMs) / n) : null,
    });
  }
  const timing = {
    firstMs: firstN ? Math.round(first / firstN) : null,
    textMs: textN ? Math.round(text / textN) : null,
    generationMs: textN ? Math.round(generation / textN) : null,
  };
  const speeds = new Map(
    db
      .prepare(
        `SELECT model,SUM(n) AS samples, ROUND(1000.0*SUM(output)/SUM(ms),2) AS tps FROM speed_daily WHERE id=? AND day BETWEEN ? AND ? GROUP BY model`,
      )
      .all(id, from, through)
      .map((r) => [String(r.model), r]),
  );
  const alerts = fields.filter(
    (k) => limits[k] !== undefined && used[k] >= limits[k]!,
  );
  // Restoring usage replaces daily rows but keeps the local review ledger.
  // Deduct only reviews that can belong to the same day and model. Older
  // attempts without a model key retain their original ledger fallback.
  // For an advisor-only day/model, the usage totals also cover restored
  // calls or tokens missing from the ledger. Use that group once, never as
  // additional calls on top of the matching local reviews.
  const advisorAttempt = db
    .prepare(
      `WITH ledger AS (
       SELECT a.day, CASE WHEN h.model GLOB 'chatgpt-connect::*'
         THEN substr(h.model, length('chatgpt-connect::')+1) ELSE h.model END AS model,
         a.ok, a.input, a.output, a.elapsed
       FROM advisor_attempt a LEFT JOIN advisor_history h USING(id,day,request)
       WHERE a.id=@id AND a.day BETWEEN @start AND @end
       ), registered AS (
         SELECT day,model,COUNT(*) AS calls,SUM(COALESCE(input,0)+COALESCE(output,0)) AS tokens
         FROM ledger GROUP BY day,model
       ), restored AS (
         SELECT u.day,u.model,u.requests,u.completed,u.input+u.cached AS input,u.output,u.elapsed
         FROM usage_daily u JOIN (
           SELECT day,model,SUM(n) AS calls FROM workload_daily
           WHERE id=@id AND day BETWEEN @start AND @end AND mode='advisor'
           GROUP BY day,model
         ) w USING(day,model)
         LEFT JOIN registered l USING(day,model)
         WHERE u.id=@id AND u.requests=w.calls
           AND NOT EXISTS (SELECT 1 FROM registered old WHERE old.day=u.day AND old.model IS NULL)
           AND (l.calls IS NULL OR u.requests>l.calls OR u.input+u.cached+u.output>l.tokens)
       ), reviews AS (
         SELECT day,model,1 AS calls,ok,input,output,elapsed FROM ledger l
         WHERE NOT EXISTS (SELECT 1 FROM restored r WHERE r.day=l.day AND r.model=l.model)
         UNION ALL
         SELECT day,model,requests,completed,input,output,elapsed FROM restored
       ), local_reviews AS (
         SELECT day,model,SUM(COALESCE(input,0)+COALESCE(output,0)) AS tokens
         FROM reviews WHERE model IS NOT NULL AND instr(model,'::')=0 GROUP BY day,model
       )
       SELECT COALESCE(SUM(calls),0) AS calls, COALESCE(SUM(ok),0) AS completed,
       COALESCE(SUM(input),0) AS input, COALESCE(SUM(output),0) AS output,
       COALESCE(SUM(elapsed),0) AS elapsed,
       COALESCE(SUM(CASE WHEN model IS NULL THEN COALESCE(input,0)+COALESCE(output,0) END),0)
       + COALESCE((SELECT SUM(min(r.tokens,u.input+u.cached+u.output))
         FROM local_reviews r JOIN usage_daily u USING(day,model)
         WHERE u.id=@id AND u.reported > (
           SELECT COALESCE(SUM(w.n),0) FROM workload_daily w
           WHERE w.id=u.id AND w.day=u.day AND w.model=u.model
             AND w.mode!='advisor' AND w.size!='unknown'
         )),0) AS connectTokens
       FROM reviews`,
    )
    .get({ id, start: from, end: through })!;
  const workloadRows = workloads(db, id, from, through);
  const advisorRequests = workloadRows.reduce(
    (count, row) => (row.mode === "advisor" ? count + row.n : count),
    0,
  );
  const advisorInput = Number(advisorAttempt.input);
  const advisorOutput = Number(advisorAttempt.output);
  const advisorTokens = advisorInput + advisorOutput;
  const connectTokens = Number(advisorAttempt.connectTokens);
  const advisorUsage = {
    requests: advisorRequests,
    calls: Number(advisorAttempt.calls),
    completed: Number(advisorAttempt.completed),
    input: advisorInput,
    output: advisorOutput,
    tokens: advisorTokens,
    elapsed: Number(advisorAttempt.elapsed),
    mainRequests: Math.max(0, totals.requests - advisorRequests),
    mainTokens: Math.max(0, totals.total - connectTokens),
  };
  return {
    totals,
    models,
    limits,
    daily,
    history,
    used,
    texts,
    timing,
    speeds,
    alerts,
    advisorUsage,
    workloads: workloadRows,
  };
}

type CommonUsage = ReturnType<typeof commonUsage>;
const summaries = new WeakMap<
  DatabaseSync,
  {
    id: string;
    days: number;
    through: string;
    stamp: string;
    data: CommonUsage;
  }
>();

// settings_revision alone misses usage-only writes. Pin the same SQLite
// snapshot as the report and cover writes by this connection and other profiles.
function stamp(db: DatabaseSync, id: string) {
  const row = db
    .prepare(
      `SELECT total_changes() AS writes, data_version AS external,
    (SELECT revision FROM settings_revision WHERE id=?) AS revision
    FROM pragma_data_version`,
    )
    .get(id)!;
  return [row.writes, row.external, row.revision].join("/");
}

function readCommon(
  db: DatabaseSync,
  id: string,
  days: number,
  now: number,
  from: string,
  through: string,
  detail: boolean,
  issue?: RecordingIssue,
) {
  const prior = summaries.get(db);
  if (prior) summaries.delete(db);
  if (
    db.isTransaction &&
    !issue &&
    detail &&
    prior &&
    prior.id === id &&
    prior.days === days &&
    prior.through === through &&
    prior.stamp === stamp(db, id)
  )
    return prior.data;

  const data = commonUsage(db, id, days, now, from, through);
  if (db.isTransaction && !detail && !issue) {
    // One summary per live connection, consumed by the next read only.
    // Keep caller-owned mutable fields out of the saved snapshot.
    summaries.set(db, {
      id,
      days,
      through,
      stamp: stamp(db, id),
      data: {
        ...data,
        totals: { ...data.totals },
        limits: { ...data.limits },
        used: { ...data.used },
        alerts: [...data.alerts],
        timing: { ...data.timing },
        advisorUsage: { ...data.advisorUsage },
        workloads: data.workloads.map((row) =>
          Object.setPrototypeOf({ ...row }, Object.getPrototypeOf(row)),
        ),
      },
    });
  }
  return data;
}

export function report(
  db: DatabaseSync,
  id: string,
  days: number,
  now: number,
  detail = true,
  recordingIssue?: RecordingIssue,
) {
  if (!usagePeriods.includes(days)) throw Error("INVALID_REQUEST");
  const through = utcDay(now),
    from = utcDay(now, days - 1);
  const {
    totals,
    models,
    limits,
    daily,
    history,
    used,
    texts,
    timing,
    speeds,
    alerts,
    advisorUsage,
    workloads: workloadRows,
  } = readCommon(db, id, days, now, from, through, detail, recordingIssue);
  const previous =
    detail && days * 2 <= retentionDays
      ? aggregate(db, id, utcDay(now, days * 2 - 1), utcDay(now, days))
      : undefined;
  const hist = detail
    ? latency(db, id, from, through, days === retentionDays)
    : undefined;
  const interruptions = !detail
    ? []
    : (db
        .prepare(
          `SELECT stage,SUM(n) AS count FROM stream_daily
    WHERE id=? AND day BETWEEN ? AND ? AND outcome='failed' GROUP BY stage ORDER BY stage`,
        )
        .all(id, from, through) as { stage: Phase; count: number }[]);
  const contributors =
    detail && Object.keys(limits).length
      ? (db
          .prepare(
            `
      SELECT model,SUM(CASE WHEN day=? THEN input+cached+output ELSE 0 END) AS dayTokens,
        SUM(CASE WHEN day=? THEN requests ELSE 0 END) AS dayRequests,
        SUM(input+cached+output) AS weekTokens,SUM(requests) AS weekRequests
      FROM usage_daily WHERE id=? AND day BETWEEN ? AND ? GROUP BY model`,
          )
          .all(through, through, id, utcDay(now, weekDays - 1), through) as ({
          model: string;
        } & typeof used)[])
      : [];
  return {
    ...(recordingIssue ? { recordingIssue } : {}),
    advisorUsage,
    workloads: workloadRows,
    detail,
    latency: hist?.overall,
    previous: previous
      ? {
          from: utcDay(now, days * 2 - 1),
          through: utcDay(now, days),
          totals: previous.totals,
        }
      : null,
    progress: progress(limits, used, history, now),
    contributors,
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
        latency: hist ? distribution(hist.models.get(model)) : undefined,
        previous: previous?.models.get(model) ?? null,
        tokenSharePct: totals.total
          ? Math.round((1000 * value.total) / totals.total) / 10
          : null,
        successPct:
          value.requests > value.cancelled
            ? Math.round(
                (1000 * value.completed) / (value.requests - value.cancelled),
              ) / 10
            : null,
        limitedPct: Math.round((1000 * value.limited) / value.requests) / 10,
        avgMs: Math.round(value.elapsed / value.requests),
        textMs: text?.avg == null ? null : Number(text.avg),
        textSamples: Number(text?.n ?? 0),
        tps: speed ? Number(speed.tps) : null,
        speedSamples: Number(speed?.samples ?? 0),
        cachePct: input ? Math.round((100 * value.cached) / input) : null,
        failurePct: Math.round((100 * value.failed) / value.requests),
      };
    }).sort((a, b) => b.total - a.total || b.requests - a.requests),
    daily: Array.from(daily, ([day, value]) => ({ day, ...value })).slice(
      -days,
    ),
  };
}
export type UsageReport = ReturnType<typeof report>;
