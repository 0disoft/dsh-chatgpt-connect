import { advisorLimits, minimumReviews } from "./contract.ts";
import {
  presets,
  triggers,
  type Preset,
  type Trigger,
} from "./advisor-routing.ts";
import { describe, history, type ReviewContext } from "./advisor-history.ts";
import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import type { TokenUsage } from "@deepseek-ai/dsh-llm";
import { bump } from "./operations.ts";
import { historyStart, utcDay, weekDays } from "./usage-period.ts";

export const reviewSchema = `
CREATE TABLE IF NOT EXISTS advisor_policy(id TEXT PRIMARY KEY, settings TEXT NOT NULL) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS advisor_attempt(
 id TEXT NOT NULL, day TEXT NOT NULL, request TEXT NOT NULL, started INTEGER NOT NULL,
 ok INTEGER, elapsed INTEGER, input INTEGER, output INTEGER,
 PRIMARY KEY(id,day,request)) WITHOUT ROWID;`;
export const reviewTimeout = 90000;
export const defaults = {
  turn: 1,
  calls: 0,
  tokens: 0,
  continueOnFailure: false,
};
export type Policy = typeof defaults & {
  postReview?: boolean;
  onRepeat?: boolean;
  trigger?: Trigger;
  preset?: Preset;
};
export function parsePolicy(raw: string): Policy {
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    throw Error("INVALID_MODEL_OPTIONS");
  }
  const valid = (n: unknown, min: number, max: number) =>
    typeof n === "number" && Number.isSafeInteger(n) && n >= min && n <= max;
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Object.keys(value).some(
      (k) =>
        ![
          "turn",
          "calls",
          "tokens",
          "continueOnFailure",
          "trigger",
          "preset",
          "postReview",
          "onRepeat",
        ].includes(k),
    ) ||
    ("postReview" in value && typeof value.postReview !== "boolean") ||
    ("onRepeat" in value && typeof value.onRepeat !== "boolean") ||
    ("trigger" in value && !triggers.includes(value.trigger)) ||
    ("preset" in value && !presets.includes(value.preset)) ||
    !valid(
      value.turn,
      minimumReviews(value.postReview, value.onRepeat),
      advisorLimits.maxPerTurn,
    ) ||
    !valid(value.calls, advisorLimits.calls.min, advisorLimits.calls.max) ||
    !valid(value.tokens, advisorLimits.tokens.min, advisorLimits.tokens.max) ||
    typeof value.continueOnFailure !== "boolean"
  )
    throw Error("INVALID_MODEL_OPTIONS");
  return value;
}
export function policy(db: DatabaseSync, id: string): Policy {
  const raw = db
    .prepare("SELECT settings FROM advisor_policy WHERE id=?")
    .get(id)?.settings;
  return raw === undefined ? defaults : parsePolicy(String(raw));
}
export function setPolicy(
  db: DatabaseSync,
  id: string,
  model: string,
  raw: string,
) {
  const settings = parsePolicy(raw);
  if (
    db.prepare("SELECT model FROM advisor WHERE id=?").get(id)?.model !== model
  )
    throw Error("SESSION_CHANGED");
  db.prepare("INSERT OR REPLACE INTO advisor_policy VALUES(?,?)").run(
    id,
    JSON.stringify(settings),
  );
  bump(db, id);
}
function totals(db: DatabaseSync, id: string, days: number, now: number) {
  const row = db
    .prepare(
      `SELECT count(*) calls,sum(ok) success,sum(input) input,sum(output) output,
 count(input) reported,avg(elapsed) duration,
 count(CASE WHEN ok IS NULL AND started>? THEN 1 END) pending
 FROM advisor_attempt WHERE id=? AND day BETWEEN ? AND ?`,
    )
    .get(now - reviewTimeout, id, utcDay(now, days - 1), utcDay(now))!;
  return {
    calls: Number(row.calls),
    success: Number(row.success),
    input: Number(row.input),
    output: Number(row.output),
    missing: Number(row.calls) - Number(row.reported),
    duration: Math.round(Number(row.duration)),
    pending: Number(row.pending),
  };
}
export function advisorReport(db: DatabaseSync, id: string, now: number) {
  return {
    history: history(db, id, now),
    policy: policy(db, id),
    today: totals(db, id, 1, now),
    week: totals(db, id, weekDays, now),
  };
}
export type Ticket = { request: string; day: string };
export function reserve(
  db: DatabaseSync,
  id: string,
  choice: { model: string; scope: string },
  used: number,
  now: number,
  context?: ReviewContext,
) {
  const active = db
    .prepare("SELECT model,scope FROM advisor WHERE id=?")
    .get(id);
  if (active?.model !== choice.model || active.scope !== choice.scope)
    throw Error("SESSION_CHANGED");
  const limits = policy(db, id);
  const today = totals(db, id, 1, now);
  const reason =
    used >= limits.turn
      ? "turn"
      : limits.calls && today.calls >= limits.calls
        ? "calls"
        : limits.tokens && today.input + today.output >= limits.tokens
          ? "tokens"
          : limits.tokens && today.pending
            ? "pending"
            : undefined;
  if (reason) return { limits, reason } as const;
  const ticket = { request: randomUUID(), day: utcDay(now) };
  db.prepare("DELETE FROM advisor_attempt WHERE id=? AND day<?").run(
    id,
    historyStart(now),
  );
  db.prepare(
    "INSERT INTO advisor_attempt(id,day,request,started) VALUES(?,?,?,?)",
  ).run(id, ticket.day, ticket.request, now);
  bump(db, id);
  if (context) describe(db, id, ticket, choice.model, context);
  return { limits, ticket } as const;
}
export type Result = { success: boolean; elapsed: number; tokens?: TokenUsage };
export function settle(
  db: DatabaseSync,
  id: string,
  ticket: Ticket,
  result: Result,
) {
  const { success, elapsed, tokens } = result;
  const changed = db
    .prepare(
      `UPDATE advisor_attempt SET ok=?,elapsed=?,input=?,output=?
 WHERE id=? AND day=? AND request=? AND ok IS NULL`,
    )
    .run(
      Number(success),
      elapsed,
      tokens ? tokens.inputTokens + (tokens.cacheReadTokens ?? 0) : null,
      tokens?.outputTokens ?? null,
      id,
      ticket.day,
      ticket.request,
    );
  if (changed.changes) bump(db, id);
}
