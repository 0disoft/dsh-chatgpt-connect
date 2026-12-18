import { test } from "node:test";
import assert from "node:assert/strict";
import fixture from "./fixtures/responses.json" with { type: "json" };
import { parseCatalog } from "../src/plugin/catalog.ts";
import { decode } from "../src/plugin/stream.ts";
import { usage } from "../src/plugin/usage.ts";
function replay(events: unknown[]) {
  const bytes = new TextEncoder().encode(
    ": ping\r\n" +
      events
        .map((event) => "data: " + JSON.stringify(event) + "\r\n\r\n")
        .join(""),
  );
  let offset = 0;
  return new Response(
    new ReadableStream({
      pull(s) {
        if (offset === bytes.length) s.close();
        else s.enqueue(bytes.subarray(offset, ++offset));
      },
    }),
  );
}
test("catalog contract accepts alternate effort spelling and ignores duplicates and extensions", () => {
  const models = parseCatalog(fixture.catalog);
  assert.equal(models.length, 1);
  const [m] = models;
  assert.equal(m.context?.contextWindow, 32768);
  assert.equal(m.reasoning?.defaultEffort, "low");
  assert.deepEqual(
    m.reasoning?.efforts.map((e) => e.id),
    ["high", "low"],
  );
  assert.ok(m.inputModalities?.includes("image"));
  assert.throws(() => parseCatalog({ data: [] }), { code: "INVALID_CATALOG" });
});
test("byte-split CRLF SSE preserves UTF-8, terminal text and cache accounting", async () => {
  const chunks = await Array.fromAsync(decode(replay(fixture.events)));
  assert.equal(
    chunks
      .filter((c) => c.type === "text-delta")
      .map((c) => c.text)
      .join(""),
    "안녕 🌱",
  );
  assert.equal(chunks.filter((c) => c.type === "block-end").length, 1);
  assert.deepEqual(chunks.at(-2), {
    type: "usage",
    usage: {
      inputTokens: 20,
      cacheReadTokens: 100,
      outputTokens: 17,
      reasoningTokens: 9,
    },
  });
  assert.equal(chunks.at(-1)?.type, "finish");
  await assert.rejects(
    Array.fromAsync(decode(replay(fixture.events.slice(0, -1)))),
    { code: "STREAM_CLOSED" },
  );
});
test("reject impossible or untyped token counters", () => {
  for (const change of [
    { input_tokens: "1" },
    { output_tokens: -1 },
    { input_tokens_details: { cached_tokens: 3 } },
    { output_tokens_details: { reasoning_tokens: 2 } },
  ])
    assert.throws(
      () => usage({ input_tokens: 1, output_tokens: 1, ...change }),
      { code: "MALFORMED_RESPONSE" },
    );
});
test("SSE failure envelopes cannot expose server details", async () => {
  for (const [event, code] of fixture.failures)
    await assert.rejects(Array.fromAsync(decode(replay([event]))), (e) => {
      assert.equal((e as { code: string }).code, code);
      assert.doesNotMatch(String(e), /synthetic-private/);
      return true;
    });
});

test("reasoning summary SSE streams emit reasoning blocks and reject reasoning-only empty replies", async () => {
  const chunks = await Array.fromAsync(
    decode(
      replay([
        {
          type: "response.reasoning_summary_text.delta",
          output_index: 0,
          summary_index: 0,
          delta: "Checking ",
        },
        {
          type: "response.reasoning_summary_text.done",
          output_index: 0,
          summary_index: 0,
          text: "Checking edge cases.",
        },
        {
          type: "response.output_text.delta",
          output_index: 1,
          content_index: 0,
          delta: "Done",
        },
        {
          type: "response.completed",
          response: {
            status: "completed",
            output: [
              {
                type: "reasoning",
                summary: [{ type: "summary_text", text: "Checking edge cases." }],
              },
              {
                type: "message",
                content: [{ type: "output_text", text: "Done" }],
              },
            ],
          },
        },
      ]),
    ),
  );
  assert.deepEqual(
    chunks.filter((c) => c.type === "reasoning-delta").map((c) => c.text),
    ["Checking ", "edge cases."],
  );
  assert.ok(
    chunks.some(
      (c) =>
        c.type === "block-end" &&
        c.block.type === "reasoning" &&
        c.block.text === "Checking edge cases.",
    ),
  );
  assert.ok(
    chunks.some(
      (c) =>
        c.type === "block-end" && c.block.type === "text" && c.block.text === "Done",
    ),
  );
  await assert.rejects(
    Array.fromAsync(
      decode(
        replay([
          {
            type: "response.completed",
            response: {
              status: "completed",
              output: [
                {
                  type: "reasoning",
                  summary: [{ type: "summary_text", text: "Only thought" }],
                },
              ],
            },
          },
        ]),
      ),
    ),
    { code: "EMPTY_RESPONSE" },
  );
});

test("chunked tool argument streams assemble more than 200 fragments cleanly", async () => {
  const value = "x".repeat(260);
  const full = JSON.stringify({ code: value });
  const deltas = [...full].map((delta) => ({
    type: "response.function_call_arguments.delta",
    output_index: 0,
    item_id: "fc_1",
    delta,
  }));
  const chunks = await Array.fromAsync(
    decode(
      replay([
        {
          type: "response.output_item.added",
          output_index: 0,
          item: {
            type: "function_call",
            id: "fc_1",
            call_id: "call_1",
            name: "run_code",
            arguments: "",
          },
        },
        ...deltas,
        {
          type: "response.function_call_arguments.done",
          output_index: 0,
          item_id: "fc_1",
          arguments: full,
        },
        {
          type: "response.completed",
          response: {
            status: "completed",
            output: [
              {
                type: "function_call",
                id: "fc_1",
                call_id: "call_1",
                name: "run_code",
                arguments: full,
              },
            ],
          },
        },
      ]),
      undefined,
      [{ name: "run_code", description: "run", parameters: {} }],
    ),
  );
  const end = chunks.find(
    (c) => c.type === "block-end" && c.block.type === "tool-call",
  );
  assert.ok(end && end.type === "block-end" && end.block.type === "tool-call");
  assert.equal(end.block.arguments, full);
});
