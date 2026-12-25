import { isInspectionTool } from "./advisor-followup.ts";

type Outcome = "planning" | "reviewed" | "failed";
export type ReviewFlow = {
  phase: Outcome | "waiting" | "received";
  required: boolean;
  reminders: number;
  next?: Outcome;
};

export type ReviewEvent =
  | { kind: "stop" }
  | { kind: "follow" }
  | { kind: "require" }
  | { kind: "start" }
  | { kind: "storageFailure" }
  | { kind: "result"; success: boolean; solo: boolean; retry: boolean }
  | { kind: "step" };

export function planning(required: boolean): ReviewFlow {
  return { phase: "planning", required, reminders: 0 };
}

type Action =
  "none" | "pending" | "remind" | "missed" | "read" | "deliver" | "blocked";
export function transition(
  flow: ReviewFlow,
  event: ReviewEvent,
): {
  flow: ReviewFlow;
  action: Action;
} {
  const { phase, required, reminders } = flow;
  switch (event.kind) {
    case "stop":
      if (phase === "received") return { flow, action: "read" };
      if (phase !== "planning" || !required) break;
      if (reminders >= 2)
        return { flow: { ...flow, phase: "failed" }, action: "missed" };
      return { flow: { ...flow, reminders: reminders + 1 }, action: "remind" };
    case "follow":
      if (phase === "reviewed")
        return { flow: planning(true), action: "pending" };
      break;
    case "require":
      if (phase === "planning" && !required)
        return { flow: { ...flow, required: true }, action: "pending" };
      break;
    case "start":
      if (phase === "planning")
        return {
          flow: { ...flow, required: true, phase: "waiting" },
          action: "none",
        };
      break;
    case "storageFailure":
      if (phase === "waiting")
        return { flow: { ...flow, phase: "failed" }, action: "blocked" };
      break;
    case "result":
      if (phase === "waiting") {
        const next =
          event.success || event.solo
            ? "reviewed"
            : event.retry
              ? "planning"
              : "failed";
        return { flow: { ...flow, phase: "received", next }, action: "none" };
      }
      break;
    case "step":
      if (phase === "received")
        return {
          flow: { phase: flow.next ?? "failed", required, reminders },
          action: "deliver",
        };
      if (phase === "failed") return { flow, action: "blocked" };
      break;
  }
  return { flow, action: "none" };
}

export function toolAction(
  flow: ReviewFlow | undefined,
  name: string,
  nested: boolean,
  consultation: boolean,
  readOnly?: readonly string[],
) {
  if (
    name === "record_advice" ||
    isInspectionTool(name, readOnly) ||
    (!nested && name === "run_code")
  )
    return "allow";
  const advice = name === "request_advice";
  if (consultation && !advice) return "readonly";
  if (!flow) return "allow";
  switch (flow.phase) {
    case "planning":
      return advice ? "start" : "require";
    case "reviewed":
      return advice ? "wait" : "allow";
    case "failed":
      return "blocked";
    default:
      return "wait";
  }
}
