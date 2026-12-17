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
    "INSERT INTO advisor_history(id,day,request,model,main,stage,preset) VALUES(?,?,?,?,?,?,?)",
  ).run(
    id,
    ticket.day,
    ticket.request,
    model,
    context.main,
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
export function history(db: DatabaseSync, id: string, now: number) {
  const today = utcDay(now);
  const recent = db
    .prepare(
      `SELECT day,request,started,ok,elapsed,input,output,model,main,stage,preset,reported,correction
 FROM advisor_attempt JOIN advisor_history USING(id,day,request)
 WHERE id=? AND day BETWEEN ? AND ? ORDER BY started DESC,request DESC LIMIT 30`,
    )
    .all(id, historyStart(now), today)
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
  for (const row of db
    .prepare(
      `SELECT stage,coalesce(correction,reported) decision,count(*) n FROM advisor_attempt JOIN advisor_history USING(id,day,request)
 WHERE id=? AND day BETWEEN ? AND ? AND ok=1 GROUP BY stage,decision`,
    )
    .all(id, utcDay(now, weekDays - 1), today)) {
    const key = isAssessment(row.decision) ? row.decision : "unknown";
    counts[key] += Number(row.n);
    const stage = String(row.stage);
    if (Object.hasOwn(byStage, stage)) byStage[stage][key] += Number(row.n);
  }
  return { recent, counts, byStage };
}
