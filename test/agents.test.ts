import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createAssistantMessage,
  createToolResultMessage,
  ToolCallId,
  type StreamChunk,
} from "@deepseek-ai/dsh-llm";
import { decode, payload } from "../src/plugin/responses.ts";
import { provider } from "../src/plugin/catalog.ts";

const model = { id: "fixture", name: "Fixture", provider };
const tool = {
  name: "read",
  description: "Read file",
  parameters: { type: "object" },
};
const call = (n: number) => ({
  type: "function_call",
  id: "fc_" + n,
  call_id: "call_" + n,
  name: tool.name,
  arguments: JSON.stringify({ file_path: "file-" + n }),
  status: "completed",
});
const start = (n: number) => ({
  type: "response.output_item.added",
  item: { ...call(n), arguments: "", status: "in_progress" },
  output_index: n,
});
const delta = (n: number, delta: string) => ({
  type: "response.function_call_arguments.delta",
  item_id: call(n).id,
  output_index: n,
  delta,
});
const done = (n: number) => ({
  type: "response.output_item.done",
  item: call(n),
  output_index: n,
});
const finish = (...output: unknown[]) => ({
  type: "response.completed",
  response: { status: "completed", output },
});
const read = (...events: unknown[]) =>
  decode(
    new Response(
      events.map((e) => "data: " + JSON.stringify(e) + "\n\n").join(""),
    ),
    undefined,
    [tool],
  );
const base = { provider, model: model.id };
const assistant = (...numbers: number[]) =>
  createAssistantMessage({
    source: base,
    content: numbers.map((n) => ({
      type: "tool-call",
      id: ToolCallId(call(n).call_id),
      name: tool.name,
      arguments: call(n).arguments,
    })),
  });
const result = (n: number, isError = false) =>
  createToolResultMessage({
    callId: ToolCallId(call(n).call_id),
    content: [{ type: "text", text: "output-" + n }],
    isError,
  });

test("parallel fragment streams retain separate IDs, order and complete exactly once", async () => {
  const chunks = await Array.fromAsync(
    read(
      start(0),
      start(1),
      delta(1, '{"'),
      delta(0, '{"file'),
      delta(1, call(1).arguments.slice(2)),
      done(1),
      done(0),
      finish(call(0), call(1)),
    ),
  );
  for (const n of [0, 1]) {
    const fragments = chunks.filter(
      (c): c is Extract<StreamChunk, { type: "tool-call-delta" }> =>
        c.type === "tool-call-delta" && c.index === n,
    );
    assert.equal(
      fragments.map((f) => f.argumentsDelta).join(""),
      call(n).arguments,
    );
    assert.ok(fragments.every((f) => f.id === call(n).call_id));
    assert.equal(
      chunks.filter((c) => c.type === "block-end" && c.index === n).length,
      1,
    );
  }
  assert.deepEqual(chunks.at(-1), {
    type: "finish",
    reason: { kind: "tool-calls" },
  });
});
const anonymousStart = (n: number) => ({
  ...start(n),
  item: { ...start(n).item, id: undefined },
});
test("a late item ID can be repeated through completion", async () => {
  const chunks = await Array.fromAsync(
    read(anonymousStart(0), delta(0, "{"), done(0), finish(call(0))),
  );
  assert.equal(chunks.at(-1)?.type, "finish");
});
const argumentsDone = (name: string) => ({
  type: "response.function_call_arguments.done",
  output_index: 0,
  item_id: call(0).id,
  name,
  arguments: call(0).arguments,
});
test("matching argument completion names seal a tool exactly once", async () => {
  const complete = argumentsDone(tool.name);
  const chunks = await Array.fromAsync(read(start(0), complete, complete, finish(call(0))));
  assert.equal(chunks.filter((c) => c.type === "block-end").length, 1);
  assert.equal(chunks.at(-1)?.type, "finish");
});
const invalid: Record<string, unknown[]> = {
  "conflicting argument completion name": [
    start(0), argumentsDone("write"), finish(call(0)),
  ],
  "conflicting argument completion name after sealing": [
    start(0), argumentsDone(tool.name), argumentsDone("write"), finish(call(0)),
  ],
  "late item ID conflicts with final item": [
    anonymousStart(0),
    { ...delta(0, "{"), item_id: "wrong" },
    finish(call(0)),
  ],
  "duplicate late item ID": [
    anonymousStart(0),
    anonymousStart(1),
    finish(call(0), { ...call(1), id: call(0).id }),
  ],
  "duplicate provider item ID": [
    finish(call(0), { ...call(1), id: call(0).id }),
  ],
  "malformed final usage": [
    {
      type: "response.completed",
      response: {
        status: "completed",
        output: [call(0)],
        usage: { input_tokens: -1, output_tokens: 0 },
      },
    },
  ],
  "unknown tool": [finish({ ...call(0), name: "not_offered" })],
  "malformed JSON": [finish({ ...call(0), arguments: "{" })],
  "array arguments": [finish({ ...call(0), arguments: "[]" })],
  "missing call": [start(0), done(0), finish()],
  "duplicate call ID": [finish(call(0), call(0))],
  "wrong item": [start(0), { ...delta(0, "{"), item_id: "wrong" }],
  "orphan fragment": [delta(0, "{")],
  "mutated name": [start(0), done(0), finish({ ...call(0), name: "other" })],
  "mutated arguments": [
    start(0),
    done(0),
    finish({ ...call(0), arguments: "{}" }),
  ],
  "mutated call ID": [start(0), finish({ ...call(0), call_id: "new" })],
  "truncated request": [start(0), done(0)],
  "incomplete tool": [
    start(0),
    {
      type: "response.incomplete",
      response: {
        incomplete_details: { reason: "max_output_tokens" },
        output: [call(0)],
      },
    },
  ],
  "failed response": [done(0), { type: "response.failed" }],
};
for (const [name, events] of Object.entries(invalid))
  test(name + " never publishes a complete tool", async () => {
    const chunks: StreamChunk[] = [];
    await assert.rejects(async () => {
      for await (const c of read(...events)) chunks.push(c);
    });
    assert.ok(
      !chunks.some((c) => c.type === "block-end" || c.type === "finish"),
    );
  });
test("out-of-order results preserve correlation and mark errors", () => {
  const body = payload(
    {
      ...base,
      messages: [assistant(0, 1), result(1, true), result(0)],
      tools: [tool],
    },
    model,
  );
  assert.deepEqual(body.input.slice(-2), [
    {
      type: "function_call_output",
      call_id: "call_1",
      output: "Tool failed: output-1",
    },
    { type: "function_call_output", call_id: "call_0", output: "output-0" },
  ]);
});
test("current schemas do not inherit tools from previous calls", () => {
  const body = payload(
    {
      ...base,
      messages: [assistant(0), result(0)],
      tools: [{ ...tool, name: "run_code" }],
    },
    model,
  );
  assert.deepEqual(body.input[0], {
    type: "additional_tools",
    role: "developer",
    tools: [{ ...tool, type: "function", strict: false, name: "run_code" }],
  });
  assert.throws(
    () => payload({ ...base, messages: [], tools: [tool, tool] }, model),
    { code: "INVALID_REQUEST" },
  );
});
test("orphan, missing and duplicate results rejected", () => {
  for (const messages of [
    [result(0)],
    [assistant(0)],
    [assistant(0, 0), result(0)],
    [assistant(0), result(0), result(0)],
  ])
    assert.throws(() => payload({ ...base, messages }, model), {
      code: "INVALID_REQUEST",
    });
});

test("invalid UTF-8 cannot silently change a tool path into a replacement character", async () => {
  const file = { ...call(0), arguments: JSON.stringify({ file_path: "a\uFFFDb" }) };
  const bytes = Buffer.from("data: " + JSON.stringify(finish(file)) + "\n\n");
  const offset = bytes.indexOf("\uFFFD");
  assert.ok(offset > 0);
  const response = () => new Response(new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.subarray(0, offset + 1));
      controller.enqueue(bytes.subarray(offset + 1));
      controller.close();
    },
  }));
  const valid = await Array.fromAsync(decode(response(), undefined, [tool]));
  const end = valid.find((chunk) => chunk.type === "block-end");
  assert.ok(end?.block.type === "tool-call");
  assert.equal(end.block.arguments, file.arguments);

  bytes[offset + 1] = 0xff;
  const chunks: StreamChunk[] = [];
  await assert.rejects(async () => {
    for await (const chunk of decode(response(), undefined, [tool]))
      chunks.push(chunk);
  }, { code: "MALFORMED_RESPONSE" });
  assert.ok(!chunks.some((c) => c.type === "block-end" || c.type === "finish"));
});

test("a text or reasoning output cannot turn into a tool call at the same index", async () => {
  const message = { type: "message", content: [{ type: "output_text", text: "A" }] };
  const text = { type: "response.output_text.delta", output_index: 0, delta: "A" };
  for (const event of [
    text,
    { type: "response.output_text.done", output_index: 0, text: "A" },
    { type: "response.reasoning_summary_text.delta", output_index: 0, delta: "A" },
    { type: "response.output_item.added", output_index: 0, item: message },
  ]) {
    const chunks: StreamChunk[] = [];
    await assert.rejects(async () => {
      for await (const chunk of read(event, finish(call(0), message)))
        chunks.push(chunk);
    }, { code: "MALFORMED_RESPONSE" });
    assert.ok(!chunks.some((c) => c.type === "finish" ||
      (c.type === "block-end" && c.block.type === "tool-call")));
  }
  const valid = await Array.fromAsync(read(text, start(1), finish(message, call(1))));
  assert.deepEqual(
    valid.flatMap((c) => c.type === "block-end" ? [c.block.type] : []),
    ["text", "tool-call"],
  );
  assert.equal(valid.at(-1)?.type, "finish");
});
