import type { DatabaseSync } from "node:sqlite";
import type { Stage } from "./advisor-followup.ts";
import type { Preset } from "./advisor-routing.ts";
import type { Ticket } from "./advisor-budget.ts";
import { bump } from "./operations.ts";
import { historyStart, utcDay, weekDays } from "./usage-period.ts";

export const historySchema = `
CREATE TABLE IF NOT EXISTS advisor_history(
 id TEXT NOT NULL,day TEXT NOT NULL,request TEXT NOT NULL,
 model TEXT NOT NULL,main TEXT NOT NULL,stage TEXT NOT NULL,preset TEXT NOT NULL,
 reported TEXT,correction TEXT,
 PRIMARY KEY(id,day,request)) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS clear_advisor_history AFTER DELETE ON advisor_attempt BEGIN
 DELETE FROM advisor_history WHERE id=OLD.id AND day=OLD.day AND request=OLD.request;
END;
CREATE INDEX IF NOT EXISTS advisor_started ON advisor_attempt(id,started DESC,request DESC);`;
export type ReviewContext = {
  main: string;
  mainProvider?: string;
  stage: Stage;
  manual: boolean;
  preset: Preset;
};
export const decisions = [
  "applied",
  "partial",
  "declined",
  "unchanged",
] as const;
export type Assessment = (typeof decisions)[number];
export function isAssessment(value: unknown): value is Assessment {
  return decisions.some((d) => d === value);
}
export function describe(
  db: DatabaseSync,
  id: string,
  ticket: Ticket,
  model: string,
  context: ReviewContext,
) {
  db.prepare(
    "INSERT INTO advisor_history(id,day,request,model,main,main_provider,stage,preset) VALUES(?,?,?,?,?,?,?,?)",
  ).run(
    id,
    ticket.day,
    ticket.request,
    model,
    context.main,
    context.mainProvider || null,
    context.manual ? "consultation" : context.stage,
    context.preset,
  );
}
export function assess(
  db: DatabaseSync,
  id: string,
  model: string,
  ticket: Ticket,
  decision: unknown,
  source: "agent" | "user",
) {
  if (!isAssessment(decision) && !(source === "user" && decision === null))
    throw Error("INVALID_REQUEST");
  const update = source === "agent" ? "reported=?" : "correction=?";
  const changed = db
    .prepare(
      `UPDATE advisor_history SET ${update} WHERE id=? AND day=? AND request=? AND model=? AND EXISTS(
 SELECT 1 FROM advisor_attempt a WHERE a.id=advisor_history.id AND a.day=advisor_history.day AND a.request=advisor_history.request AND a.ok=1)`,
    )
    .run(decision, id, ticket.day, ticket.request, model);
  if (!changed.changes) throw Error("SESSION_CHANGED");
  bump(db, id);
}
export type PairRoi = {
  main: string;
  mainProvider?: string;
  advisor: string;
  calls: number;
  success: number;
  applied: number;
  partial: number;
  declined: number;
  unchanged: number;
  unknown: number;
  adoptionPct: number | null;
  avgElapsedMs: number | null;
  totalTokens: number;
  avgTokens: number | null;
};
export type StagePair = PairRoi & { stage: string; tokenSamples: number };
function toPairRoi(
  mainProvider: string | undefined,
  main: string,
  advisor: string,
  calls: number,
  success: number,
  applied: number,
  partial: number,
  declined: number,
  unchanged: number,
  unknown: number,
  elapsedSum: number,
  elapsedSamples: number,
  totalTokens: number,
  tokenSamples: number,
): PairRoi {
  const rated = applied + partial + declined;
  return {
    main,
    ...(mainProvider ? { mainProvider } : {}),
    advisor,
    calls,
    success,
    applied,
    partial,
    declined,
    unchanged,
    unknown,
    adoptionPct: rated
      ? Math.round((1000 * (applied + partial)) / rated) / 10
      : null,
    avgElapsedMs: elapsedSamples
      ? Math.round(elapsedSum / elapsedSamples)
      : null,
    totalTokens,
    avgTokens: tokenSamples ? Math.round(totalTokens / tokenSamples) : null,
  };
}
function pairStatsBoth(
  db: DatabaseSync,
  id: string,
  from30: string,
  from7: string,
  today: string,
) {
  const rows = db
    .prepare(
      `SELECT h.stage, h.main_provider, h.main AS main,
       CASE WHEN h.model GLOB 'chatgpt-connect::?*'
         THEN substr(h.model, length('chatgpt-connect::')+1)
         ELSE h.model END AS advisor,
       COUNT(*) AS calls30,
       COALESCE(SUM(CASE WHEN a.ok=1 THEN 1 ELSE 0 END),0) AS success30,
       COALESCE(SUM(CASE WHEN a.ok=1 AND coalesce(h.correction,h.reported)='applied' THEN 1 ELSE 0 END),0) AS applied30,
       COALESCE(SUM(CASE WHEN a.ok=1 AND coalesce(h.correction,h.reported)='partial' THEN 1 ELSE 0 END),0) AS partial30,
       COALESCE(SUM(CASE WHEN a.ok=1 AND coalesce(h.correction,h.reported)='declined' THEN 1 ELSE 0 END),0) AS declined30,
       COALESCE(SUM(CASE WHEN a.ok=1 AND coalesce(h.correction,h.reported)='unchanged' THEN 1 ELSE 0 END),0) AS unchanged30,
       COALESCE(SUM(CASE WHEN a.ok=1 AND coalesce(h.correction,h.reported) IS NULL THEN 1 ELSE 0 END),0) AS unknown30,
       COALESCE(SUM(CASE WHEN a.elapsed IS NOT NULL THEN a.elapsed ELSE 0 END),0) AS elapsedSum30,
       COUNT(a.elapsed) AS elapsedSamples30,
       COALESCE(SUM(CASE WHEN a.input IS NOT NULL THEN a.input+COALESCE(a.output,0) ELSE 0 END),0) AS totalTokens30,
       COUNT(a.input) AS tokenSamples30,
       COALESCE(SUM(CASE WHEN a.day >= @from7 THEN 1 ELSE 0 END),0) AS calls7,
       COALESCE(SUM(CASE WHEN a.day >= @from7 AND a.ok=1 THEN 1 ELSE 0 END),0) AS success7,
       COALESCE(SUM(CASE WHEN a.day >= @from7 AND a.ok=1 AND coalesce(h.correction,h.reported)='applied' THEN 1 ELSE 0 END),0) AS applied7,
       COALESCE(SUM(CASE WHEN a.day >= @from7 AND a.ok=1 AND coalesce(h.correction,h.reported)='partial' THEN 1 ELSE 0 END),0) AS partial7,
       COALESCE(SUM(CASE WHEN a.day >= @from7 AND a.ok=1 AND coalesce(h.correction,h.reported)='declined' THEN 1 ELSE 0 END),0) AS declined7,
       COALESCE(SUM(CASE WHEN a.day >= @from7 AND a.ok=1 AND coalesce(h.correction,h.reported)='unchanged' THEN 1 ELSE 0 END),0) AS unchanged7,
       COALESCE(SUM(CASE WHEN a.day >= @from7 AND a.ok=1 AND coalesce(h.correction,h.reported) IS NULL THEN 1 ELSE 0 END),0) AS unknown7,
       COALESCE(SUM(CASE WHEN a.day >= @from7 AND a.elapsed IS NOT NULL THEN a.elapsed ELSE 0 END),0) AS elapsedSum7,
       COALESCE(SUM(CASE WHEN a.day >= @from7 AND a.elapsed IS NOT NULL THEN 1 ELSE 0 END),0) AS elapsedSamples7,
       COALESCE(SUM(CASE WHEN a.day >= @from7 AND a.input IS NOT NULL THEN a.input+COALESCE(a.output,0) ELSE 0 END),0) AS totalTokens7,
       COALESCE(SUM(CASE WHEN a.day >= @from7 AND a.input IS NOT NULL THEN 1 ELSE 0 END),0) AS tokenSamples7
       FROM advisor_attempt a
       JOIN advisor_history h USING(id,day,request)
       WHERE a.id=@id AND a.day BETWEEN @from30 AND @today
       GROUP BY h.main_provider, h.main, advisor, h.stage`,
    )
    .all({ id, from30, from7, today });
  const compare = (x: PairRoi, y: PairRoi) =>
    y.calls - x.calls ||
    (x.advisor < y.advisor ? -1 : x.advisor > y.advisor ? 1 : 0) ||
    (x.main < y.main ? -1 : x.main > y.main ? 1 : 0) ||
    (x.mainProvider ?? "").localeCompare(y.mainProvider ?? "");
  // Keep the original all-stage API totals. Sum raw samples before rounding averages.
  const totals = new Map<string, (typeof rows)[number]>();
  for (const row of rows) {
    const key = JSON.stringify([row.main_provider, row.main, row.advisor]);
    const total = totals.get(key);
    if (!total) totals.set(key, { ...row });
    else
      for (const [field, value] of Object.entries(row)) {
        if (typeof value === "number")
          total[field] = Number(total[field]) + value;
      }
  }
  function pair(row: (typeof rows)[number], days: 7 | 30) {
    const n = (field: string) => Number(row[field + days]);
    return toPairRoi(
      typeof row.main_provider === "string" ? row.main_provider : undefined,
      String(row.main),
      String(row.advisor),
      n("calls"),
      n("success"),
      n("applied"),
      n("partial"),
      n("declined"),
      n("unchanged"),
      n("unknown"),
      n("elapsedSum"),
      n("elapsedSamples"),
      n("totalTokens"),
      n("tokenSamples"),
    );
  }
  function allStages(days: 7 | 30) {
    return Array.from(totals.values(), (row) => pair(row, days))
      .filter((r) => r.calls)
      .sort(compare);
  }
  function byStage(days: 7 | 30): StagePair[] {
    return rows
      .map((row) => ({
        ...pair(row, days),
        stage: String(row.stage),
        tokenSamples: Number(row["tokenSamples" + days]),
      }))
      .filter((r) => r.calls)
      .sort(compare);
  }
  return {
    byPair: allStages(7),
    byPair30d: allStages(30),
    stagePairs: byStage(7),
    stagePairs30d: byStage(30),
  };
}
export function history(db: DatabaseSync, id: string, now: number) {
  const today = utcDay(now);
  const from30 = historyStart(now);
  const from7 = utcDay(now, weekDays - 1);
  const recent = db
    .prepare(
      `SELECT a.day,a.request,a.started,a.ok,a.elapsed,a.input,a.output,h.model,h.main,h.main_provider,h.stage,h.preset,h.reported,h.correction
 FROM advisor_attempt a INDEXED BY advisor_started
 CROSS JOIN advisor_history h USING(id,day,request)
 WHERE a.id=? AND a.day BETWEEN ? AND ? ORDER BY a.started DESC,a.request DESC LIMIT 30`,
    )
    .all(id, from30, today)
    .map((row) => ({
      day: String(row.day),
      request: String(row.request),
      started: Number(row.started),
      success: row.ok === null ? null : row.ok === 1,
      elapsed: row.elapsed === null ? null : Number(row.elapsed),
      tokens:
        row.input === null ? null : Number(row.input) + Number(row.output),
      model: String(row.model),
      main: String(row.main),
      ...(typeof row.main_provider === "string"
        ? { mainProvider: row.main_provider }
        : {}),
      stage: String(row.stage),
      preset: String(row.preset),
      reported: isAssessment(row.reported) ? row.reported : null,
      correction: isAssessment(row.correction) ? row.correction : null,
    }));
  const empty = () => ({
    applied: 0,
    partial: 0,
    declined: 0,
    unchanged: 0,
    unknown: 0,
  });
  const counts = empty();
  const byStage: Record<string, typeof counts> = {
    plan: empty(),
    consultation: empty(),
    implementation: empty(),
    diagnosis: empty(),
  };
  const stats = pairStatsBoth(db, id, from30, from7, today);
  for (const row of stats.stagePairs) {
    const stage = Object.hasOwn(byStage, row.stage) ? byStage[row.stage] : undefined;
    let unknown = row.success;
    for (const key of decisions) {
      counts[key] += row[key];
      if (stage) stage[key] += row[key];
      unknown -= row[key];
    }
    // Include successful reviews without a recognized decision.
    counts.unknown += unknown;
    if (stage) stage.unknown += unknown;
  }

  return { recent, counts, byStage, ...stats };
}
