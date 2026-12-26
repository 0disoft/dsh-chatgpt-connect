import assert from "node:assert/strict";
import { readFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";

export const textResult = (text) => ({
  type: "message",
  role: "assistant",
  content: [{ type: "output_text", text }],
});
export function response(item) {
  const events = [];
  if (item.type === "function_call") {
    const { arguments: args } = item;
    events.push({
      type: "response.output_item.added",
      output_index: 0,
      item: { ...item, status: "in_progress", arguments: "" },
    });
    for (const delta of [args.slice(0, 5), args.slice(5)])
      events.push({
        type: "response.function_call_arguments.delta",
        output_index: 0,
        item_id: item.id,
        delta,
      });
    events.push({
      type: "response.function_call_arguments.done",
      output_index: 0,
      item_id: item.id,
      arguments: args,
    });
  }
  events.push(
    { type: "response.output_item.done", output_index: 0, item },
    {
      type: "response.completed",
      response: {
        status: "completed",
        output: [item],
        usage: { input_tokens: 20, output_tokens: 5 },
      },
    },
  );
  return new Response(
    events.map((e) => "data: " + JSON.stringify(e) + "\n\n").join(""),
    { headers: { "content-type": "text/event-stream" } },
  );
}
export function fixture(ptc) {
  const file_path = "probe.txt";
  const steps = [
    ["write", { file_path, content: "before-42" }],
    ["read", { file_path }],
    ["edit", { file_path, old_string: "before-42", new_string: "after-42" }],
    [
      process.platform === "win32" ? "pwsh" : "bash",
      {
        description: "Read the test fixture file",
        command:
          process.platform === "win32"
            ? "Get-Content -LiteralPath probe.txt"
            : "cat probe.txt",
      },
    ],
    [
      "team_task_create",
      { subject: "fixture-board", description: "Verify shared board" },
    ],
    ["team_task_list", {}],
    [
      "subagent",
      {
        name: "reviewer",
        description: "Verify the shared board",
        prompt: "CHILD_BOARD_CHECK",
      },
    ],
  ];
  const childSteps = [
    ["team_task_list", {}],
    [
      "team_task_update",
      { task_id: "task-1", expected_revision: 1, action: "claim" },
    ],
    [
      "team_task_update",
      { task_id: "task-1", expected_revision: 2, action: "complete" },
    ],
  ];
  let index = 0,
    child = 0,
    delivered = false,
    disabledChecked = false;
  const results = new Map();
  const request = (body) => {
    const tools = body.input
      .filter((x) => x.type === "additional_tools")
      .flatMap((x) => x.tools.map((t) => t.name));
    if (
      body.input.some(
        (x) => x.role === "user" && JSON.stringify(x).includes("NO_TEAM_CHECK"),
      ) &&
      !body.input.some(
        (x) => x.role === "user" && JSON.stringify(x).includes("ROOT_PROBE"),
      )
    ) {
      assert.ok(!tools.includes("team_task_create"));
      if (ptc)
        assert.ok(
          !body.input.some(
            (x) =>
              x.role === "developer" &&
              JSON.stringify(x).includes("team_task_create"),
          ),
        );
      disabledChecked = true;
      return response(textResult("NO_TEAM_OK"));
    }
    const isChild = body.input.some(
      (x) =>
        x.role === "user" && JSON.stringify(x).includes("CHILD_BOARD_CHECK"),
    );
    for (const item of body.input)
      if (item.type === "function_call_output")
        results.set(item.call_id, item.output);
    if (
      !isChild &&
      body.input.some((x) => JSON.stringify(x).includes("CHILD_DONE"))
    )
      delivered = true;
    const n = isChild ? child++ : index++;
    const step = isChild ? childSteps[n] : steps[n];
    if (!step)
      return response(textResult(isChild ? "CHILD_DONE" : "ROOT_DONE"));
    const [tool, args] = step;
    const name = ptc ? "run_code" : tool;
    if (!tools.includes(name))
      throw Error("Missing " + name + " in " + tools.join(","));
    const definition = body.input
      .filter((item) => item.type === "additional_tools")
      .flatMap((item) => item.tools)
      .find((t) => t.name === name);
    const invoke = "await tools." + tool + "(" + JSON.stringify(args) + ")";
    const program = definition?.description.includes("inspect(...values)")
      ? "inspect(" + invoke + ")"
      : "return " + invoke;
    const params = ptc
      ? {
          code: program,
          description: "Test " + tool,
        }
      : args;
    const id = (isChild ? "child" : "root") + n;
    return response({
      id: "fc_" + id,
      type: "function_call",
      name,
      call_id: "call_" + id,
      status: "completed",
      arguments: JSON.stringify(params),
    });
  };
  async function run(ctx) {
    const cwd = resolve(process.cwd(), ptc ? "ptc-test" : "native-test");
    mkdirSync(cwd, { recursive: true });
    const handle = await ctx.agents.create({
      sessionId: "session-" + randomUUID(),
      meta: { cwd },
      agentOptions: {
        provider: "chatgpt-connect",
        model: "gpt-6.3-astra",
        reasoningEffort: "high",
      },
    });
    const { agent } = handle;
    try {
      await ctx.agentTeams.setEnabled(agent, false);
      agent.followup({
        id: randomUUID(),
        role: "user",
        source: { kind: "user" },
        content: [{ type: "text", text: "NO_TEAM_CHECK" }],
      });
      await agent.whenIdle();
      assert.ok(disabledChecked);
      await ctx.agentTeams.setEnabled(agent, true);
      agent.followup({
        id: randomUUID(),
        role: "user",
        source: { kind: "user" },
        content: [{ type: "text", text: "ROOT_PROBE" }],
      });
      await agent.whenIdle();
      for (let i = 0; i < 100 && index >= 7 && !delivered; i++)
        await sleep(100);
      await agent.whenIdle();

      assert.equal(readFileSync(resolve(cwd, file_path), "utf8"), "after-42");
      assert.match(results.get("call_root1"), /before-42/);
      assert.match(results.get("call_root3"), /after-42/);
      assert.match(results.get("call_root5"), /fixture-board/);
      assert.match(results.get("call_child0"), /fixture-board/);
      assert.match(results.get("call_child2"), /completed/);
      assert.match(results.get("call_child2"), /reviewer/);
      assert.ok(delivered);
      console.log("PASS agent loop");
    } finally {
      await handle.dispose();
    }
  }
  return { request, run };
}

// Only in the disposable smoke profile. The real DeepSeek API-key adapter
// is disabled here. Drive the actual agent loop without contacting a provider.
export async function advisorProbe(ctx, ptc, setLimits) {
  const { ConnectAdapter } =
    await import("./node_modules/@0disoft/dsh-chatgpt-connect/dist/index.js");
  const { decode } =
    await import("./node_modules/@0disoft/dsh-chatgpt-connect/dist/stream.js");
  const { existsSync } = await import("node:fs");
  const { AdvisorLive } = await import("./node_modules/@0disoft/dsh-chatgpt-connect/dist/advisor-live.js");
  const observe = AdvisorLive.prototype.observe;
  let live;
  AdvisorLive.prototype.observe = function(trace) {
    live = this;
    return observe.call(this, trace);
  };
  const provider = ptc ? "deepseek-account" : "deepseek-official",
    model = "deepseek-v4.1-flash";
  const cwd = resolve(process.cwd(), "advisor-" + randomUUID());
  mkdirSync(cwd, { recursive: true });
  const file_path = "reviewed.txt";
  const calls = [
    ["write", { file_path, content: "too early" }],
    ["request_advice", { plan: "Create a file and check its contents." }],
    ["write", { file_path, content: "reviewed" }],
    null,
    ["write", { file_path, content: "new turn" }],
    ["request_advice", { plan: "Create a file and check its contents." }],
    ["request_advice", { plan: "Create a file and check its contents." }],
    ["write", { file_path, content: "failed review" }],
    null,
    ["request_advice", { plan: "Create a file and check its contents." }],
    ["write", { file_path: "solo.txt", content: "solo" }],
    null,
    ["request_advice", { plan: "Create a file and check its contents." }],
    ["request_advice", { plan: "Create a file and check its contents." }],
    ["request_advice", { plan: "Revised design with verification." }],
    ["write", { file_path: "retry.txt", content: "revised" }],
    null,
    ["write", { file_path: "typo.txt", content: "fixed" }],
    null,
    ["write", { file_path: "too-early.txt", content: "forbidden" }],
    ["request_advice", { plan: "Create a file and check its contents." }],
    ["write", { file_path: "complex.txt", content: "reviewed" }],
    null,
    ["write", { file_path: "manual.txt", content: "manual" }],
    null,
    ["request_advice", { plan: "Create a file and check its contents." }],
    ["write", { file_path: "consult.txt", content: "forbidden" }],
    null,
    ["request_advice", { plan: "Create a file and check its contents." }],
    ["write", { file_path: "review.txt", content: "LOCAL_CODE_SAMPLE" }],
    ["read", { file_path: "MISSING_PRIVATE_FILE" }],
    ["read", { file_path: "MISSING_PRIVATE_FILE" }],
    ["request_advice", { plan: "The same file lookup failed twice." }],
    null,
    [
      "request_advice",
      { plan: "Implemented the change and verified the result." },
    ],
    ["write", { file_path: "corrected.txt", content: "done" }],
    ["record_advice", { decision: "applied" }],
  ];
  let n = 0;
  const observations = [];
  class Main extends ConnectAdapter {
    providerInfo() {
      return { id: provider, name: "Fixture DeepSeek" };
    }
    async listModels() {
      return [await this.resolveModel()];
    }
    async resolveModel() {
      return { provider, id: model, name: "Flash fixture" };
    }
    async prepareCall() {
      return {
        model: await this.resolveModel(),
        stream: (options) => this.stream(options),
      };
    }
    async *stream(options) {
      observations.push(JSON.stringify(options.messages));
      const i = n++;
      if (i === 1 || i === 2)
        assert.equal(existsSync(resolve(cwd, file_path)), false);
      if (!calls[i])
        return yield* decode(response(textResult("done")), options.signal);
      const [name, args] = calls[i];
      if (name === "record_advice") {
        const ids = [
          ...observations[i].matchAll(/Review ID: ([a-f0-9-]{36})/g),
        ];
        assert.ok(ids.length);
        args.review = ids.at(-1)[1];
      }
      const invoke = "await tools." + name + "(" + JSON.stringify(args) + ")";
      const program = options.tools
        .find((t) => t.name === "run_code")
        ?.description.includes("inspect(...values)")
        ? "inspect(" + invoke + ")"
        : "return " + invoke;
      yield* decode(
        response({
          type: "function_call",
          id: "fc_adv" + i,
          call_id: "call_adv" + i,
          status: "completed",
          name: ptc ? "run_code" : name,
          arguments: JSON.stringify(
            ptc ? { code: program, description: "Check " + name } : args,
          ),
        }),
        options.signal,
        options.tools,
      );
    }
  }
  ctx.llm.registerAdapter([provider], new Main());
  const handle = await ctx.agents.create({
    sessionId: "session-" + randomUUID(),
    meta: { cwd },
    agentOptions: { provider, model },
  });
  try {
    handle.agent.followup({
      id: randomUUID(),
      role: "user",
      source: { kind: "user" },
      content: [{ type: "text", text: "LOCAL_ONLY_REQUEST" }],
    });
    await handle.agent.whenIdle();
    assert.match(observations[0] ?? "", /Advisor Mode/);
    assert.match(observations[1] ?? "", /request_advice/);
    assert.match(observations[2] ?? "", /REVIEW_FIXTURE_OK/);
    assert.deepEqual(live?.diagnostics(), {
      exposed: true, mode: ptc ? "PTC" : "Native", step: "delivered",
    });
    const reviewed = live.read(handle.agent.session.id);
    assert.equal(reviewed?.scope, "edited");
    assert.equal(reviewed.status, "complete");
    assert.equal(reviewed.feedback.length, 1);
    assert.equal(readFileSync(resolve(cwd, file_path), "utf8"), "reviewed");
    handle.agent.followup({
      id: randomUUID(),
      role: "user",
      source: { kind: "user" },
      content: [{ type: "text", text: "SECOND_TASK" }],
    });
    await handle.agent.whenIdle();
    assert.equal(n, 9);
    assert.match(observations[6], /Advisor review unavailable/);
    assert.equal(readFileSync(resolve(cwd, file_path), "utf8"), "reviewed");
    async function followup(text) {
      handle.agent.followup({
        id: randomUUID(),
        role: "user",
        source: { kind: "user" },
        content: [{ type: "text", text }],
      });
      await handle.agent.whenIdle();
    }
    setLimits({ turn: 1, calls: 2, tokens: 0, continueOnFailure: true });
    await followup("SOLO_TASK");
    assert.match(observations[10], /Advisor limit reached: calls/);
    assert.equal(readFileSync(resolve(cwd, "solo.txt"), "utf8"), "solo");
    setLimits({ turn: 2, calls: 0, tokens: 0, continueOnFailure: false });
    await followup("REVISED_TASK");
    assert.match(observations[13], /submit a revised plan/);
    assert.match(observations[14], /already submitted/);
    assert.match(observations[15], /REVISED_PLAN_OK/);
    assert.equal(readFileSync(resolve(cwd, "retry.txt"), "utf8"), "revised");
    const policy = {
      turn: 1,
      calls: 0,
      tokens: 0,
      continueOnFailure: false,
      preset: "performance",
    };
    setLimits({ ...policy, trigger: "smart" });
    await followup("README 오타 수정");
    assert.equal(readFileSync(resolve(cwd, "typo.txt"), "utf8"), "fixed");
    await followup("데이터베이스 마이그레이션 구현");
    assert.equal(existsSync(resolve(cwd, "too-early.txt")), false);
    assert.equal(readFileSync(resolve(cwd, "complex.txt"), "utf8"), "reviewed");
    setLimits({ ...policy, trigger: "manual" });
    await followup("Implement a new feature");
    assert.equal(readFileSync(resolve(cwd, "manual.txt"), "utf8"), "manual");
    const invocation = await ctx.commands.execute(
      handle.agent,
      "/advise architect PRIVATE_QUESTION",
      [],
      new AbortController().signal,
    );
    assert.equal(invocation?.result.kind, "success");
    await handle.agent.whenIdle();
    assert.equal(n, 28);
    assert.match(observations[25], /read-only \/advise request/);
    assert.match(observations[26], /read-only consultation/);
    assert.equal(existsSync(resolve(cwd, "consult.txt")), false);
    setLimits({ ...policy, turn: 3, postReview: true, onRepeat: true });
    await followup("Implement and review the change.");
    assert.equal(n, 38);
    assert.match(observations[32], /Repeated failure/);
    assert.match(observations[33], /DIAGNOSIS_OK/);
    assert.match(observations[34], /Post-implementation review/);
    assert.match(observations[35], /POST_REVIEW_OK/);
    assert.equal(readFileSync(resolve(cwd, "corrected.txt"), "utf8"), "done");
    setLimits({ ...policy, trigger: "smart" });
    calls[39] = ["request_advice", { plan: "Separate calculation and display logic." }];
    await followup("Wails v3 공학용 계산기 설계안과 버튼 색상 제안");
    assert.equal(n, 41);
    assert.match(observations[39], /Required review missing/);
    assert.match(observations[40], /DESIGN_REVIEW_OK/);
    console.log("PASS advisor");
  } finally {
    AdvisorLive.prototype.observe = observe;
    await handle.dispose();
  }
}
