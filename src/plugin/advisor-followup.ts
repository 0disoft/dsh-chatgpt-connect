import { createHash } from "node:crypto";
import type { Policy, ToolPatterns } from "./advisor-budget.ts";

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
const inspection = new Set(["read", "read_image", "glob", "grep", "web_search", "web_fetch", "context7_search", "context7_get_docs"]);
const edits = new Set([
  "write",
  "apply_patch",
  "edit",
  "write_file",
  "edit_file",
  "patch_file",
  "create_file",
  "replace_file_content",
  "multi_replace_file_content",
]);
const shell = new Set([
  "bash",
  "pwsh",
  "sh",
  "zsh",
  "cmd",
  "exec",
  "run_command",
  "terminal",
]);
export function matchesToolPattern(name: string, pattern: string): boolean {
  if (!pattern.includes("*")) return name === pattern;
  const parts = pattern.split("*");
  let pos = 0;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;
    const found = name.indexOf(part, pos);
    if (found === -1) return false;
    if (i === 0 && found !== 0) return false;
    pos = found + part.length;
  }
  const last = parts[parts.length - 1];
  return last ? name.endsWith(last) : true;
}
function matchesAny(name: string, patterns?: readonly string[]) {
  return !!patterns?.some((pattern) => matchesToolPattern(name, pattern));
}
export function isInspectionTool(name: string, extra?: readonly string[]) {
  return inspection.has(name) || matchesAny(name, extra);
}
export function isEditTool(
  name: string,
  args: unknown,
  extra?: readonly string[],
) {
  return (
    edits.has(name) ||
    (name === "str_replace_editor" &&
      ["create", "insert", "str_replace"].includes(
        String(field(args, "command")),
      )) ||
    matchesAny(name, extra)
  );
}
export function isShellTool(name: string, extra?: readonly string[]) {
  return shell.has(name) || matchesAny(name, extra);
}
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
function failure(
  name: string,
  args: unknown,
  result: Outcome,
  patterns?: ToolPatterns,
) {
  const command = field(args, "command");
  const exit = field(result.value, "exitCode");
  const code = result.error?.info?.code;
  if (code && /ABORT|CANCEL|DENIED|PERMISSION|APPROVAL/.test(code)) return;
  const isShell = isShellTool(name, patterns?.shell);
  const status = result.isError
    ? [code, result.error?.message]
    : isShell && typeof exit === "number" && exit !== 0
      ? exit
      : undefined;
  if (status === undefined) return;
  let operation = args;
  if (isShell && command != null) {
    // Custom runners can pass the executable, arguments and working directory separately.
    operation = shell.has(name)
      ? command
      : Object.fromEntries(Object.entries(args ?? {}).filter(([key]) => key !== "description"));
  }
  // Keep a fingerprint only. Neither arguments nor tool output are copied into review requests.
  return createHash("sha256")
    .update(
      JSON.stringify([name, operation, status], orderedFields),
    )
    .digest("hex");
}
export class FollowUps {
  private changed = false;
  private uncertain = false;

  get scope() {
    if (this.changed) return this.uncertain ? "mixed" : "edited";
    return this.uncertain ? "unknown" : undefined;
  }
  private previous?: string;
  private repeated = false;
  private diagnosed = false;
  private checked = false;
  private readonly options: Pick<
    Policy,
    "postReview" | "onRepeat" | "toolPatterns"
  >;
  constructor(
    options: Pick<Policy, "postReview" | "onRepeat" | "toolPatterns">,
  ) {
    this.options = options;
  }
  observe(name: string, args: unknown, result: Outcome) {
    if (
      name === "run_code" ||
      name === "request_advice" ||
      name === "record_advice"
    )
      return;
    if (isEditTool(name, args, this.options.toolPatterns?.edits)) {
      if (result.isError) this.uncertain = true;
      else this.changed = true;
    } else if (!isInspectionTool(name, this.options.toolPatterns?.readOnly)) {
      this.uncertain = true;
    }
    if (!this.options.onRepeat || this.repeated) return;
    const key = failure(name, args, result, this.options.toolPatterns);
    this.repeated = !!key && key === this.previous;
    this.previous = key;
  }
  take(stopping: boolean) {
    if (this.repeated && !this.diagnosed) {
      this.diagnosed = true;
      return "diagnosis";
    }
    if (stopping && this.options.postReview && this.changed && !this.checked) {
      this.checked = true;
      return "implementation";
    }
  }
}
