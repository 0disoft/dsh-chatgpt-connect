import {
  advisorLimits,
  formatAdvisorKey,
  minimumReviews,
  parseAdvisorKey,
} from "./contract.ts";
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
 ok INTEGER, elapsed INTEGER, input INTEGER, output INTEGER, reserved INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(id,day,request)) WITHOUT ROWID;`;
export const reviewTimeout = 90000;
export const defaults = {
  turn: 1,
  calls: 0,
  tokens: 0,
  continueOnFailure: false,
};
export type ToolPatterns = {
  readOnly?: string[];
  edits?: string[];
  shell?: string[];
};
export const dualModes = ["always", "conditional", "manual"] as const;
export type DualMode = (typeof dualModes)[number];
export type SecondaryAdvisor = {
  model: string;
  preset?: Preset;
  effort?: string;
  mode?: DualMode;
};
export type Policy = typeof defaults & {
  postReview?: boolean;
  onRepeat?: boolean;
  trigger?: Trigger;
  preset?: Preset;
  effort?: string;
  maxWords?: number;
  allMainProviders?: boolean;
  toolPatterns?: ToolPatterns;
  secondary?: SecondaryAdvisor;
};
function validSecondary(value: unknown): value is SecondaryAdvisor {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const obj = value as Record<string, unknown>;
  if (
    Object.keys(obj).some(
      (k) => !["model", "preset", "effort", "mode"].includes(k),
    )
  )
    return false;
  if (
    typeof obj.model !== "string" ||
    !obj.model ||
    obj.model.length > 200 ||
    /[\s\p{Cc}\p{Cf}]/u.test(obj.model)
  )
    return false;
  if (
    "preset" in obj &&
    !presets.includes(obj.preset as (typeof presets)[number])
  )
    return false;
  if (
    "effort" in obj &&
    (typeof obj.effort !== "string" || !/^[a-z0-9_-]{1,40}$/.test(obj.effort))
  )
    return false;
  if (
    "mode" in obj &&
    !dualModes.includes(obj.mode as (typeof dualModes)[number])
  )
    return false;
  return true;
}
const patternKeyList = ["readOnly", "edits", "shell"] as const;
function validToolPatterns(value: unknown): value is ToolPatterns {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  for (const [k, list] of Object.entries(value)) {
    if (!patternKeyList.includes(k as (typeof patternKeyList)[number]))
      return false;
    if (
      !Array.isArray(list) ||
      list.length > 32 ||
      list.some(
        (item) =>
          typeof item !== "string" || !/^[a-zA-Z0-9_.:/*-]{1,64}$/.test(item),
      )
    )
      return false;
  }
  return true;
}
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
          "effort",
          "maxWords",
          "allMainProviders",
          "toolPatterns",
          "secondary",
        ].includes(k),
    ) ||
    ("postReview" in value && typeof value.postReview !== "boolean") ||
    ("onRepeat" in value && typeof value.onRepeat !== "boolean") ||
    ("trigger" in value && !triggers.includes(value.trigger)) ||
    ("preset" in value && !presets.includes(value.preset)) ||
    ("effort" in value &&
      (typeof value.effort !== "string" ||
        !/^[a-z0-9_-]{1,40}$/.test(value.effort))) ||
    ("maxWords" in value &&
      !valid(value.maxWords, advisorLimits.words.min, advisorLimits.words.max)) ||
    ("allMainProviders" in value &&
      typeof value.allMainProviders !== "boolean") ||
    ("toolPatterns" in value && !validToolPatterns(value.toolPatterns)) ||
    ("secondary" in value && !validSecondary(value.secondary)) ||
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
export function savedPolicy(db: DatabaseSync, id: string): Policy | undefined {
  const raw = db
    .prepare("SELECT settings FROM advisor_policy WHERE id=?")
    .get(id)?.settings;
  return raw === undefined ? undefined : parsePolicy(String(raw));
}
export function policy(db: DatabaseSync, id: string): Policy {
  return savedPolicy(db, id) ?? defaults;
}
export function writePolicy(
  db: DatabaseSync,
  id: string,
  settings: Policy | undefined,
) {
  if (settings === undefined) {
    if (db.prepare("DELETE FROM advisor_policy WHERE id=?").run(id).changes)
      bump(db, id);
    return;
  }
  const checked = parsePolicy(JSON.stringify(settings));
  db.prepare(
    "INSERT OR REPLACE INTO advisor_policy(id,settings) VALUES(?,?)",
  ).run(id, JSON.stringify(checked));
  bump(db, id);
}
export function setPolicy(
  db: DatabaseSync,
  id: string,
  modelRef: string,
  raw: string,
) {
  const settings = parsePolicy(raw);
  const { provider, model } = parseAdvisorKey(modelRef);
  const active = db
    .prepare("SELECT provider,model FROM advisor WHERE id=?")
    .get(id);
  if (
    active?.model !== model ||
    String(active.provider ?? "chatgpt-connect") !== provider
  )
    throw Error("SESSION_CHANGED");
  db.prepare(
    "INSERT OR REPLACE INTO advisor_policy(id,settings) VALUES(?,?)",
  ).run(id, JSON.stringify(settings));
  bump(db, id);
}
function pendingReserved(db: DatabaseSync, id: string, now: number) {
  const row = db
    .prepare(
      `SELECT coalesce(sum(CASE WHEN ok IS NULL AND started>? THEN reserved ELSE 0 END),0) reserved
 FROM advisor_attempt WHERE id=? AND day=?`,
    )
    .get(now - reviewTimeout, id, utcDay(now))!;
  return Number(row.reserved);
}
export function estimateReviewTokens(
  planLength?: number,
  maxWords: number = advisorLimits.words.default,
) {
  if (planLength === undefined) return 1500;
  return Math.ceil(planLength / 3) + 250 + Math.ceil(maxWords * 1.5);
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
  choice: { model: string; scope: string; provider?: string },
  used: number,
  now: number,
  context?: ReviewContext & { planLength?: number; wordLimit?: number },
  slotModelKey?: string,
) {
  const expectedProvider = choice.provider ?? "chatgpt-connect";
  const active = db
    .prepare("SELECT provider,model,scope FROM advisor WHERE id=?")
    .get(id);
  if (
    active?.model !== choice.model ||
    active.scope !== choice.scope ||
    String(active.provider ?? "chatgpt-connect") !== expectedProvider
  )
    throw Error("SESSION_CHANGED");
  const limits = policy(db, id);
  const today = totals(db, id, 1, now);
  const usedTokens = today.input + today.output;
  const estimate = estimateReviewTokens(
    context?.planLength,
    context?.wordLimit ?? limits.maxWords,
  );
  const reserved = today.pending ? pendingReserved(db, id, now) : 0;
  const checkTurn = slotModelKey === undefined;
  const reason =
    checkTurn && used >= limits.turn
      ? "turn"
      : limits.calls && today.calls >= limits.calls
        ? "calls"
        : limits.tokens && usedTokens >= limits.tokens
          ? "tokens"
          : limits.tokens &&
              today.pending &&
              usedTokens + reserved + estimate > limits.tokens
            ? "pending"
            : undefined;
  if (reason) return { limits, reason } as const;
  const ticket = { request: randomUUID(), day: utcDay(now) };
  db.prepare("DELETE FROM advisor_attempt WHERE id=? AND day<?").run(
    id,
    historyStart(now),
  );
  db.prepare(
    "INSERT INTO advisor_attempt(id,day,request,started,reserved) VALUES(?,?,?,?,?)",
  ).run(id, ticket.day, ticket.request, now, estimate);
  bump(db, id);
  if (context)
    describe(
      db,
      id,
      ticket,
      slotModelKey ?? formatAdvisorKey(choice.model, choice.provider),
      context,
    );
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
