import assert from "node:assert/strict";
import { test } from "node:test";
import {
  domainCommand,
  errorStatus,
  parseJsonRequest,
  parseRequest,
  requestHeaders,
  requestPayload,
  rpcHeaders,
  type Action,
  type DomainCommand,
} from "../src/plugin/contract.ts";

test("all settings headers decode into the expected domain without generic wire fields", () => {
  const fixtures: Record<Action, [DomainCommand["domain"], string?, string?]> =
    {
      status: ["account"],
      accounts: ["account"],
      login: ["account"],
      cancel: ["account"],
      logout: ["account"],
      forget: ["account"],
      add: ["account", "demo"],
      reconnect: ["account", "demo"],
      remove: ["account", "demo"],
      switch: ["account", "demo"],
      rename: ["account", "demo", "업무용"],
      local: ["catalog"],
      sync: ["catalog"],
      revision: ["catalog"],
      test: ["diagnostics", "a/b"],
      "test-tool": ["diagnostics", "a/b"],
      doctor: ["diagnostics"],
      configure: ["modelSettings", "a/b", '{"context":100}'],
      repair: ["modelSettings", "a/b"],
      "advisor-decision": [
        "modelSettings",
        "a/b",
        '{"decision":"partial","request":"example","day":"2026-12-18"}',
      ],
      "advisor-policy": [
        "modelSettings",
        "a/b",
        '{"turn":1,"tokens":0,"calls":5,"continueOnFailure":false}',
      ],
      advise: ["modelSettings", "a/b"],
      "advisor-off": ["modelSettings", "a/b"],
      favorite: ["modelSettings", "a/b"],
      unfavorite: ["modelSettings", "a/b"],
      recent: ["modelSettings", "a/b"],
      preset: ["presets", "a/b", '{"name":"공유"}'],
      "edit-preset": ["presets", "a/b", '{"name":"수정"}'],
      "delete-preset": ["presets", "a/b", "삭제"],
      usage: ["usage", "7"],
      "usage-summary": ["usage", "1"],
      "clear-usage": ["usage", "30"],
      budget: ["usage", "7", '{"dayRequests":4}'],
    };
  for (const [op, [domain, target, value]] of Object.entries(fixtures)) {
    const headers: Record<string, string | undefined> = {
      ...requestHeaders("status", "work"),
      "x-connect-action": op,
    };
    const model =
      domain === "modelSettings" ||
      domain === "presets" ||
      op === "test" ||
      op === "test-tool";
    if (target)
      headers[model ? "x-connect-model" : "x-connect-target"] =
        encodeURIComponent(target);
    if (op === "revision") headers["x-connect-since"] = "0";
    if (
      op === "configure" ||
      op === "advisor-decision" ||
      op === "advisor-policy"
    )
      headers["x-connect-options"] = value;
    else if (value) headers["x-connect-label"] = encodeURIComponent(value);
    const cmd = domainCommand(parseRequest(headers, "work"));
    assert.equal(cmd.op, op);
    assert.equal(cmd.domain, domain);
    for (const field of ["target", "label", "settings", "model"])
      assert.ok(!(field in cmd));
    if (model) assert.equal(cmd.modelId, target);
    if (cmd.domain === "account" && target) assert.equal(cmd.accountId, target);
    if (cmd.domain === "usage") assert.equal(cmd.days, Number(target));
    if (cmd.op === "revision") assert.equal(cmd.since, 0);
    if (cmd.op === "rename") assert.equal(cmd.alias, value);
    if (
      cmd.op === "configure" ||
      cmd.op === "advisor-decision" ||
      cmd.op === "advisor-policy"
    )
      assert.equal(cmd.options, value);
    if (cmd.op === "budget") assert.equal(cmd.budget, value);
    if (cmd.domain === "presets")
      assert.equal(cmd.op === "delete-preset" ? cmd.name : cmd.preset, value);

    const action = op as Action;
    const payload = requestPayload(
      action,
      "work",
      target ?? "",
      value ?? "",
      false,
      action === "revision" ? 0 : undefined,
    );
    const jsonCmd = domainCommand(parseJsonRequest(payload, "work", action));
    assert.deepEqual(jsonCmd, cmd);
    assert.equal(rpcHeaders(action)["x-connect-action"], action);
  }
});

test("versioned JSON RPC handles non-ASCII options, validates envelope fields and maps semantic HTTP statuses", () => {
  const nonAscii = JSON.stringify({ note: "한글 🚀" });
  const parsed = parseJsonRequest(
    requestPayload("configure", "work", "gpt-6.3", nonAscii),
    "work",
    "configure",
  );
  assert.equal(parsed.settings, nonAscii);
  assert.throws(
    () => parseJsonRequest({ v: 2, action: "status", accountId: "work" }, "work"),
    /INVALID_REQUEST/,
  );
  assert.throws(
    () =>
      parseJsonRequest(
        { v: 1, action: "status", accountId: "work", extra: true },
        "work",
      ),
    /INVALID_REQUEST/,
  );
  assert.throws(
    () =>
      parseJsonRequest(
        requestPayload("status", "work"),
        "work",
        "sync",
      ),
    /INVALID_REQUEST/,
  );
  assert.equal(errorStatus("LOGIN_REQUIRED"), 401);
  assert.equal(errorStatus("PLAN_NOT_GRANTED"), 403);
  assert.equal(errorStatus("SESSION_CHANGED"), 409);
  assert.equal(errorStatus("RATE_LIMIT"), 429);
  assert.equal(errorStatus("STALE"), 503);
  assert.equal(errorStatus("TIMEOUT"), 504);
  assert.equal(errorStatus("INVALID_REQUEST"), 400);
});
