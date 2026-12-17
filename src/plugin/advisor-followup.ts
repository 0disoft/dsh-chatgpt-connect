import { createHash } from "node:crypto";
import type { Policy } from "./advisor-budget.ts";

export type Stage = "plan" | "diagnosis" | "implementation";
export const reviewTask: Record<Stage, string> = {
  plan: "Review the proposed design before implementation.",
  diagnosis:
    "Diagnose a repeated tool failure. Rank plausible causes, suggest a discriminating check and a minimal fix. Do not recommend repeating the same failed action.",
  implementation:
    "Review implemented changes against the goal. Check the supplied code excerpts, regressions, test gaps and edge cases. Distinguish evidence from missing information.",
};
const guidance = {
  diagnosis:
    "Repeated failure: stop retrying. Use request_advice with a concise summary of the goal, failed operation, observed symptom and steps tried. After feedback, choose a different approach.",
  implementation:
    "Post-implementation review: before closing, use request_advice with a concise summary of the goal, changed behavior, relevant sanitized code excerpts and verification results. Assess feedback, fix confirmed issues, verify and report the outcome.",
};
export function prompt(stage: Exclude<Stage, "plan">) {
  return (
    guidance[stage] +
    " Submit the summary in the plan field alone. Exclude secrets, personal data, raw files and logs. End this step after the call."
  );
}
export type Outcome = {
  isError: boolean;
  value?: unknown;
  error?: { message: string; info?: { code: string } };
};
const edits = new Set(["write", "apply_patch", "edit"]);
const shell = new Set(["bash", "pwsh"]);
function field(value: unknown, key: string): unknown {
  if (!value || typeof value !== "object") return;
  return Object.getOwnPropertyDescriptor(value, key)?.value;
}
function orderedFields(_key: string, value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  return Object.fromEntries(
    Object.entries(value).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)),
  );
}
function failure(name: string, args: unknown, result: Outcome) {
  const command = field(args, "command");
  const exit = field(result.value, "exitCode");
  const code = result.error?.info?.code;
  if (code && /ABORT|CANCEL|DENIED|PERMISSION|APPROVAL/.test(code)) return;
  const status = result.isError
    ? [code, result.error?.message]
    : shell.has(name) && typeof exit === "number" && exit !== 0
      ? exit
      : undefined;
  if (status === undefined) return;
  // Keep a fingerprint only. Neither arguments nor tool output are copied into review requests.
  return createHash("sha256")
    .update(
      JSON.stringify(
        [name, shell.has(name) ? command : args, status],
        orderedFields,
      ),
    )
    .digest("hex");
}
export class FollowUps {
  private changed = false;
  private previous?: string;
  private repeated = false;
  private diagnosed = false;
  private checked = false;
  private readonly options: Pick<Policy, "postReview" | "onRepeat">;
  constructor(options: Pick<Policy, "postReview" | "onRepeat">) {
    this.options = options;
  }
  observe(name: string, args: unknown, result: Outcome) {
    if (
      name === "run_code" ||
      name === "request_advice" ||
      name === "record_advice"
    )
      return;
    if (
      this.options.postReview &&
      !result.isError &&
      (edits.has(name) ||
        (name === "str_replace_editor" &&
          ["create", "insert", "str_replace"].includes(
            String(field(args, "command")),
          )))
    )
      this.changed = true;
    if (!this.options.onRepeat || this.repeated) return;
    const key = failure(name, args, result);
    this.repeated = !!key && key === this.previous;
    this.previous = key;
  }
  take(stopping: boolean) {
    if (this.repeated && !this.diagnosed) {
      this.diagnosed = true;
      return "diagnosis";
    }
    if (stopping && this.changed && !this.checked) {
      this.checked = true;
      return "implementation";
    }
  }
}
