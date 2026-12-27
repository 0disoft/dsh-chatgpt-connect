import { planning, transition, toolAction } from "../src/plugin/advisor-state.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FollowUps,
  isInspectionTool,
  matchesToolPattern,
  prompt,
} from "../src/plugin/advisor-followup.ts";
import { defaults, parsePolicy } from "../src/plugin/advisor-budget.ts";

const success = { isError: false };
const missing = {
  isError: true,
  error: { message: "no such file: LOCAL_TEST_PATH" },
};
test("follow-up reviews require an explicit opt-in and shared turn budget", () => {
  const old = parsePolicy(JSON.stringify(defaults));
  const flow = new FollowUps(old);
  flow.observe("write", {}, success);
  flow.observe("read", {}, missing);
  flow.observe("read", {}, missing);
  assert.equal(flow.take(true), undefined);
  for (const bad of [
    { turn: 1, postReview: true },
    { turn: 2, postReview: true, onRepeat: true },
    { onRepeat: "true" },
    { postReview: 1 },
  ])
    assert.throws(
      () => parsePolicy(JSON.stringify({ ...defaults, ...bad })),
      /INVALID_MODEL_OPTIONS/,
    );
  const enabled = { ...defaults, turn: 3, postReview: true, onRepeat: true };
  assert.deepEqual(parsePolicy(JSON.stringify(enabled)), enabled);
});
test("only successful supported changes trigger one review at the end of a turn", () => {
  for (const name of ["edit", "write", "apply_patch", "str_replace_editor"]) {
    const flow = new FollowUps({ postReview: true });
    flow.observe("str_replace_editor", { command: "view" }, success);
    flow.observe(name, { command: "create" }, missing);
    flow.observe("run_code", {}, success);
    assert.equal(flow.take(true), undefined);
    flow.observe(name, { command: "create" }, success);
    assert.equal(flow.take(false), undefined);
    assert.equal(flow.take(true), "implementation");
    flow.observe(name, { command: "create" }, success);
    assert.equal(flow.take(true), undefined);
  }
});
test("consecutive matching failures across PTC calls trigger diagnosis before post review without forwarding raw data", () => {
  const flow = new FollowUps({ postReview: true, onRepeat: true });
  flow.observe("write", {}, success);
  flow.observe("read", { file_path: "a" }, missing);
  flow.observe("read", { file_path: "b" }, missing);
  assert.equal(flow.take(false), undefined);
  flow.observe("read", { file_path: "b" }, success);
  flow.observe("read", { file_path: "b" }, missing);
  assert.equal(flow.take(false), undefined);
  flow.observe("run_code", {}, success);
  flow.observe("read", { file_path: "b" }, missing);
  assert.equal(flow.take(false), "diagnosis");
  assert.doesNotMatch(
    JSON.stringify(flow) + prompt("diagnosis"),
    /LOCAL_TEST_PATH/,
  );
  flow.observe("read", { file_path: "b" }, missing);
  flow.observe("read", { file_path: "b" }, missing);
  assert.equal(flow.take(false), undefined);
  assert.equal(flow.take(true), "implementation");
  assert.equal(flow.take(true), undefined);
});
test("nonzero shell exits are tracked by command and exit code, ignoring descriptions and permission denials", () => {
  for (const name of ["bash", "pwsh"]) {
    const flow = new FollowUps({ onRepeat: true });
    const denied = {
      isError: true,
      error: { message: "denied", info: { code: "PERMISSION_DENIED" } },
    };
    flow.observe(name, {}, denied);
    flow.observe(name, {}, denied);
    assert.equal(flow.take(false), undefined);
    const fail = (command: string, exitCode: number, description = "test") =>
      flow.observe(
        name,
        { command, description },
        { isError: false, value: { exitCode } },
      );
    fail("one", 1);
    fail("two", 1);
    fail("two", 2);
    assert.equal(flow.take(false), undefined);
    fail("two", 2, "retry");
    assert.equal(flow.take(false), "diagnosis");
  }
});
test("a matched pair stays pending across later results in the same step", () => {
  const flow = new FollowUps({ postReview: true, onRepeat: true });
  for (let i = 0; i < 2; i++)
    flow.observe(
      "bash",
      { command: "npm test" },
      {
        isError: false,
        value: { exitCode: 1 },
      },
    );
  flow.observe("edit", {}, success);
  assert.equal(flow.take(false), "diagnosis");
  assert.equal(flow.take(false), undefined);
  assert.equal(flow.take(true), "implementation");
  assert.equal(flow.take(true), undefined);
});
test("matching failures ignore JSON field order but preserve array order and values", () => {
  const flow = new FollowUps({ onRepeat: true });
  flow.observe("lookup", { filters: { path: "a", ids: [1, 2] } }, missing);
  flow.observe("lookup", { filters: { path: "a", ids: [2, 1] } }, missing);
  assert.equal(flow.take(false), undefined);
  flow.observe("lookup", { filters: { path: "b", ids: [2, 1] } }, missing);
  assert.equal(flow.take(false), undefined);
  flow.observe("lookup", { filters: { ids: [2, 1], path: "b" } }, missing);
  assert.equal(flow.take(false), "diagnosis");
});

test("custom shell failures without a command field must match the actual arguments", () => {
  const flow = new FollowUps({
    onRepeat: true,
    toolPatterns: { shell: ["mcp__runner__exec*"] },
  });
  const name = "mcp__runner__exec_script";
  const failed = { isError: false, value: { exitCode: 1 } };
  flow.observe(name, { script: "npm test", cwd: "app" }, failed);
  flow.observe(name, { script: "npm run build", cwd: "app" }, failed);
  assert.equal(flow.take(false), undefined);
  flow.observe(name, { cwd: "app", script: "npm run build" }, failed);
  assert.equal(flow.take(false), "diagnosis");
  assert.equal(flow.take(true), undefined);
});

test("generalized edit/shell tools and custom MCP wildcard toolPatterns trigger follow-up stages", () => {
  assert.equal(matchesToolPattern("mcp__github__get_pr", "mcp__github__get_*"), true);
  assert.equal(matchesToolPattern("mcp__github__create_pr", "mcp__github__get_*"), false);
  assert.equal(isInspectionTool("mcp__docs__read", ["mcp__docs__*"]), true);
  assert.equal(isInspectionTool("mcp__fs__write", ["mcp__docs__*"]), false);
  const flow = new FollowUps({
    postReview: true,
    onRepeat: true,
    toolPatterns: {
      edits: ["mcp__fs__write_*"],
      shell: ["mcp__runner__exec*"],
    },
  });
  flow.observe(
    "mcp__runner__exec_cmd",
    { command: "pytest" },
    { isError: false, value: { exitCode: 2 } },
  );
  flow.observe(
    "mcp__runner__exec_cmd",
    { command: "pytest" },
    { isError: false, value: { exitCode: 2 } },
  );
  assert.equal(flow.take(false), "diagnosis");
  flow.observe("mcp__fs__write_patch", {}, success);
  assert.equal(flow.take(true), "implementation");
});


test("delivery opens edits only on the next step, never in a consultation", () => {
  const start = Object.freeze(planning(true));
  const waiting = transition(start, { kind: "start" }).flow;
  const received = transition(waiting, { kind: "result", success: true, solo: false, retry: false }).flow;
  for (const state of [waiting, received]) {
    assert.equal(toolAction(state, "write", true, false), "wait");
    assert.equal(toolAction(state, "request_advice", false, false), "wait");
    assert.equal(toolAction(state, "run_code", false, false), "allow");
  }
  assert.equal(transition(received, { kind: "stop" }).action, "read");
  const delivered = transition(received, { kind: "step" });
  assert.equal(delivered.action, "deliver");
  assert.equal(toolAction(delivered.flow, "write", true, false), "allow");
  assert.equal(toolAction(delivered.flow, "write", true, true), "readonly");
  assert.equal(transition(delivered.flow, { kind: "follow" }).flow.phase, "planning");
  assert.equal(start.phase, "planning");
});

test("uncertain results never trigger a post-review, including a read-only shell and delegation", () => {
  for (const name of ["bash", "delegate", "write"]) {
    const flow = new FollowUps({ ...defaults, postReview: true });
    flow.observe("read", {}, success);
    assert.equal(flow.scope, undefined);
    flow.observe(name, { command: "pwd" }, name === "write" ? missing : success);
    assert.equal(flow.scope, "unknown");
    assert.equal(flow.take(true), undefined);
    flow.observe("edit", {}, success);
    assert.equal(flow.scope, "mixed");
    assert.equal(flow.take(true), "implementation");
    assert.equal(flow.take(true), undefined);
  }
  const flow = new FollowUps({ ...defaults, postReview: false });
  flow.observe("write", {}, success);
  assert.equal(flow.scope, "edited");
  assert.equal(flow.take(true), undefined);
});

test("custom shell diagnosis distinguishes executable arguments and working directories", () => {
  const flow = new FollowUps({
    onRepeat: true,
    toolPatterns: { shell: ["mcp__runner__exec*"] },
  });
  const fail = (args: string[], cwd: string, description: string) => {
    flow.observe(
      "mcp__runner__exec",
      { command: "npm", args, cwd, description },
      { isError: false, value: { exitCode: 1 } },
    );
    return flow.take(false);
  };
  assert.equal(fail(["test"], "app", "test"), undefined);
  assert.equal(fail(["run", "build"], "app", "build"), undefined);
  assert.equal(fail(["run", "build"], "lib", "build"), undefined);
  assert.equal(fail(["run", "build"], "lib", "retry"), "diagnosis");
  assert.equal(flow.take(true), undefined);
});
