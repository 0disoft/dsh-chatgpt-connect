import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  createAssistantMessage,
  createDeveloperMessage,
  createToolResultMessage,
  ToolCallId,
  ReasoningEffortId,
  IMAGE_OFFLOAD_REQUIRED_CODE,
  type ImageBlock,
  type GenerateOptions,
} from "@deepseek-ai/dsh-llm";
import { Catalog, parseCatalog, provider } from "../src/plugin/catalog.ts";
import { payload, generate } from "../src/plugin/responses.ts";
import {
  ImageCache,
  prepareImages,
  priceImages,
  target,
  type Attachments,
} from "../src/plugin/images.ts";
import { preferences } from "../src/plugin/preferences.ts";
import { ConnectAdapter } from "../src/plugin/index.ts";
const row = {
  slug: "vision",
  visibility: "list",
  input_modalities: ["text", "image"],
  context_window: 4000,
  supported_reasoning_levels: ["low", "high"],
  default_reasoning_level: "low",
};
const model = parseCatalog({ models: [row] })[0];
const image: ImageBlock = {
  type: "image",
  attachment: {
    attachmentId: "fixture",
    width: 4096,
    height: 2048,
    bytes: 3,
    mediaType: "image/png",
  } as ImageBlock["attachment"],
};
const omitted = { ...image, offloaded: true } as const;
const options = (...blocks: ImageBlock[]): GenerateOptions => ({
  provider,
  model: model.id,
  messages: [
    {
      role: "user",
      content: [
        { type: "text", text: "first" },
        ...blocks,
        { type: "text", text: "last" },
      ],
    },
  ],
});
const signal = new AbortController().signal;
const fixture = (bytes = 3): Attachments => ({
  async readImageRequest(attachment) {
    return {
      attachment,
      bytes,
      mediaType: "image/png",
      data: new Uint8Array(bytes),
    };
  },
});
test("mixed user parts keep order, reuse variants and price each occurrence", async () => {
  let reads = 0;
  const o = options(image, omitted, image);
  const urls = await prepareImages(
    o,
    model,
    () => ({
      readImageRequest(...args) {
        reads++;
        return fixture().readImageRequest(...args);
      },
    }),
    signal,
  );
  assert.equal(reads, 1);
  const parts = (
    payload(o, model, urls).input[0] as {
      content: { type: string; text?: string; image_url?: string }[];
    }
  ).content;
  assert.deepEqual(
    parts.map((p) => p.type),
    ["input_text", "input_image", "input_text", "input_image", "input_text"],
  );
  assert.equal(parts[1].image_url, "data:image/png;base64,AAAA");
  assert.equal(parts[3].image_url, parts[1].image_url);
  const prices = priceImages([image, omitted]);
  assert.equal(prices[0].visualTokens, 2048);
  assert.equal(prices[1].text, parts[2].text);
  assert.equal(prices[1].visualTokens, 0);
  assert.equal(target(image.attachment).height, 1024);
  assert.equal(
    (await prepareImages(options(omitted), model, undefined, signal)).size,
    0,
  );
});
test("user images keep visible parts in order when reasoning is omitted", async () => {
  const request: GenerateOptions = {
    provider,
    model: model.id,
    messages: [{
      role: "user",
      content: [
        { type: "text", text: "before" },
        { type: "reasoning", text: "hidden" },
        image,
        { type: "reasoning", text: "also hidden" },
        omitted,
        { type: "text", text: "after" },
      ],
    }],
  };
  const urls = await prepareImages(request, model, () => fixture(), signal);
  assert.deepEqual(payload(request, model, urls).input, [{
    role: "user",
    content: [
      { type: "input_text", text: "before" },
      { type: "input_image", image_url: "data:image/png;base64,AAAA", detail: "auto" },
      { type: "input_text", text: priceImages([omitted])[0].text },
      { type: "input_text", text: "after" },
    ],
  }]);
});
test("unknown or malformed capabilities never read attachments or send inference", async () => {
  for (const input_modalities of [
    undefined,
    "image",
    ["text"],
    [{ type: "image" }],
  ]) {
    let calls = 0;
    const c = new Catalog(
      async () => ({ access: "fake", scope: "s" }),
      async () => {
        calls++;
        return Response.json({ models: [{ ...row, input_modalities }] });
      },
    );
    c.attachments = () => assert.fail();
    await assert.rejects(Array.fromAsync(generate(c, options(image))), {
      code: "UNSUPPORTED_CONTENT",
    });
    assert.equal(calls, 1);
  }
});
test("reject missing, invalid, oversized and aborted attachment reads", async () => {
  for (const store of [
    undefined,
    fixture(0),
    fixture(4194305),
    {
      async readImageRequest() {
        throw Error("private path");
      },
    },
    {
      async readImageRequest() {
        return {
          ...(await fixture().readImageRequest(
            image.attachment,
            target(image.attachment),
          )),
          mediaType: "image/svg+xml",
        };
      },
    },
  ]) {
    await assert.rejects(
      prepareImages(options(image), model, () => store, signal),
      { code: "UNSUPPORTED_CONTENT" },
    );
  }
  await assert.rejects(
    prepareImages(options(image), model, () => fixture(), AbortSignal.abort()),
    { name: "AbortError" },
  );
});
test("count and base64 limits report oldest retained occurrences to DSH", async () => {
  for (const [n, bytes, count] of [
    [10, 3, 2],
    [4, 4194304, 2],
  ]) {
    await assert.rejects(
      prepareImages(
        options(omitted, ...Array(n).fill(image)),
        model,
        () => (n === 10 ? assert.fail() : fixture(bytes)),
        signal,
      ),
      (e: any) =>
        e.code === IMAGE_OFFLOAD_REQUIRED_CODE &&
        e.failure.offloadImages === count,
    );
  }
});
test("registration settings never enlarge refreshed limits or revive unsupported effort", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "model-options-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const p = preferences(dir);
  p.configure("work", model.id, { context: 2000, effort: "high" });
  assert.equal(p.options("other").size, 0);
  let current = row;
  const c = new Catalog(
    async () => ({ scope: "one", access: "fake" }),
    async () => Response.json({ models: [current] }),
  );
  c.options = () => preferences(dir).options("work");
  const adapter = new ConnectAdapter(false, c);
  const m = await adapter.resolveModel(provider, model.id);
  assert.equal(m.context?.contextWindow, 2000);
  assert.equal(c.advertised(model.id)?.context?.contextWindow, 4000);
  assert.equal(payload(options(), m).reasoning?.effort, "high");
  assert.equal(
    payload({ ...options(), reasoningEffort: ReasoningEffortId("low") }, m)
      .reasoning?.effort,
    "low",
  );
  current = {
    ...row,
    context_window: 1000,
    supported_reasoning_levels: ["low"],
  };
  const next = (await c.snapshot(true)).models[0];
  assert.equal(next.context?.contextWindow, 1000);
  assert.equal(next.reasoning?.defaultEffort, "low");
  p.forget("work");
  assert.equal(p.options("work").size, 0);
});
test("developer updates cannot replay removed tools or defer active declarations", () => {
  const msg = createDeveloperMessage({
    source: { kind: "user" },
    content: [{ type: "tool-removal", toolName: "old" }],
  });
  const old = { name: "old", description: "x", parameters: {} };
  const data = {
    ...options(),
    messages: [msg],
    toolHistory: {
      tools: [old],
      updates: [{ messageId: msg.id, additions: [] }],
    },
  };
  assert.deepEqual(payload(data, model).input, []);
  const body = payload(
    { ...data, tools: [{ ...old, name: "new", deferLoading: true }] },
    model,
  );
  assert.deepEqual(body.input, [
    {
      type: "additional_tools",
      role: "developer",
      tools: [{ ...old, type: "function", name: "new", strict: false }],
    },
  ]);
});
test("a mid-stream tool registry change cannot authorize a new tool", async () => {
  const tools = [{ name: "initial", parameters: {}, description: "x" }];
  const c = new Catalog(
    async () => ({ scope: "one", access: "fake" }),
    async (_, init) => {
      if (!init?.body) return Response.json({ models: [row] });
      assert.equal(
        JSON.parse(String(init.body)).input[0].tools[0].name,
        "initial",
      );
      tools[0].name = "later";
      const item = {
        type: "function_call",
        call_id: "call_0",
        name: "later",
        arguments: "{}",
        status: "completed",
      };
      return new Response(
        "data: " +
          JSON.stringify({
            type: "response.completed",
            response: { status: "completed", output: [item] },
          }) +
          "\n\n",
      );
    },
  );
  await assert.rejects(Array.fromAsync(generate(c, { ...options(), tools })), {
    code: "UNSUPPORTED_CONTENT",
  });
  assert.equal(tools[0].name, "later");
});
test("two image workers respect view boundaries and preserve message order", async () => {
  const images = Array.from({ length: 5 }, (_, i) => ({
    ...image,
    attachment: { ...image.attachment, attachmentId: String(i) },
  }));
  const lastRead = Promise.withResolvers<void>();
  const completed: string[] = [];
  const request = options(...images, images[1]);
  let active = 0,
    peak = 0;
  const result = await prepareImages(
    request,
    model,
    () => ({
      async readImageRequest(attachment) {
        peak = Math.max(++active, peak);
        const id = attachment.attachmentId;
        if (id === "0") await lastRead.promise;
        completed.push(id);
        if (id === "4") lastRead.resolve();
        active--;
        return {
          attachment,
          bytes: 1,
          mediaType: "image/png",
          data: new Uint8Array([
            9,
            Number(attachment.attachmentId),
            9,
          ]).subarray(1, 2),
        };
      },
    }),
    signal,
  );
  assert.equal(peak, 2);
  assert.deepEqual(completed, ["1", "2", "3", "4", "0"]);
  for (let i = 0; i < 5; i++)
    assert.equal(
      result.get(String(i)),
      "data:image/png;base64," + Buffer.from([i]).toString("base64"),
    );
  const body = payload(request, model, result);
  assert.deepEqual(body.input, [
    {
      role: "user",
      content: [
        { type: "input_text", text: "first" },
        ...[0, 1, 2, 3, 4, 1].map((id) => ({
          type: "input_image",
          image_url:
            "data:image/png;base64," + Buffer.from([id]).toString("base64"),
          detail: "auto",
        })),
        { type: "input_text", text: "last" },
      ],
    },
  ]);
});
test("optional attachment service can disappear and recover without changing the cached catalog", async () => {
  let requests = 0;
  const c = new Catalog(
    async () => ({ scope: "one", access: "fake" }),
    async () => {
      requests++;
      return Response.json({ models: [row] });
    },
  );
  const adapter = new ConnectAdapter(false, c);
  c.favorites = () => [model.id];
  for (const available of [false, true, false, true]) {
    c.attachments = available
      ? () => fixture()
      : () => {
          throw Error("offline");
        };
    const listed = (await adapter.listModels())[0];
    const resolved = await adapter.resolveModel(provider, model.id);
    const prepared = await adapter.prepareCall(provider, model.id);
    for (const entry of [listed, resolved, prepared.model]) {
      assert.deepEqual(
        entry.inputModalities,
        available ? ["text", "image"] : ["text"],
      );
    }
    assert.equal(c.supportsImages(model.id), available);
    assert.ok(c.advertised(model.id)?.inputModalities?.includes("image"));
    if (!available) {
      await prepareImages(options(), model, c.attachments, signal);
      await assert.rejects(
        async () => {
          for await (const chunk of prepared.stream(options(image)))
            assert.fail(JSON.stringify(chunk));
        },
        { code: "UNSUPPORTED_CONTENT" },
      );
    }
  }
  assert.equal(requests, 1);
});

test("usage classification separates offered tools from calls, images and explicit probes", async () => {
  const tools = [
    { name: "lookup", parameters: { type: "object" }, description: "fixture" },
  ];
  let call = false;
  const c = new Catalog(
    async () => ({ scope: "one", access: "fixture" }),
    async (_, init) => {
      if (!init?.body) return Response.json({ models: [row] });
      const item = call
        ? {
            type: "function_call",
            id: "fc_a",
            call_id: "call_a",
            name: "lookup",
            arguments: "{}",
            status: "completed",
          }
        : { type: "message", content: [{ type: "output_text", text: "ok" }] };
      return new Response(
        "data: " +
          JSON.stringify({
            type: "response.completed",
            response: { status: "completed", output: [item] },
          }) +
          "\n\n",
      );
    },
  );
  c.attachments = () => fixture();
  const modes: string[] = [];
  c.onAttempt = (_, attempt) => modes.push(attempt.mode ?? "missing");
  await Array.fromAsync(generate(c, options()));
  await Array.fromAsync(generate(c, options(image)));
  await Array.fromAsync(generate(c, { ...options(), tools }));
  call = true;
  await Array.fromAsync(generate(c, { ...options(), tools }));
  await Array.fromAsync(generate(c, { ...options(image), tools }));
  await Array.fromAsync(
    generate(c, { ...options(), tools }, { model, scope: "one", probe: true }),
  );
  assert.deepEqual(modes, ["text", "image", "tools", "call", "mixed", "probe"]);

  call = false;
  const id = ToolCallId("call_lookup");
  const result = [
    createAssistantMessage({
      source: { provider, model: model.id },
      content: [{ type: "tool-call", id, name: "lookup", arguments: "{}" }],
    }),
    createToolResultMessage({
      callId: id,
      content: [{ type: "text", text: "found" }],
      isError: false,
    }),
  ];
  const removal = createDeveloperMessage({
    source: { kind: "user" },
    content: [{ type: "tool-removal", toolName: "lookup" }],
  });
  for (const input of [options(), options(image)]) {
    const messages = [...input.messages, ...result];
    const updated = { ...input, messages: [...messages, removal] };
    await Array.fromAsync(generate(c, { ...input, messages }));
    await Array.fromAsync(generate(c, updated));
  }
  assert.deepEqual(modes.slice(6), ["call", "call", "mixed", "mixed"]);
});

test("ImageCache reuses encoded screenshots across turns and evicts under its byte budget", async () => {
  let reads = 0;
  const store = () => ({
    async readImageRequest(attachment: ImageBlock["attachment"]) {
      reads++;
      return {
        attachment,
        bytes: attachment.bytes,
        mediaType: attachment.mediaType,
        data: new Uint8Array(attachment.bytes),
      };
    },
  });
  const cache = new ImageCache(16);
  const first = await prepareImages(options(image), model, store, signal, cache);
  const second = await prepareImages(options(image), model, store, signal, cache);
  assert.equal(reads, 1);
  assert.equal(first.get(image.attachment.attachmentId), second.get(image.attachment.attachmentId));
  const other: ImageBlock = {
    type: "image",
    attachment: { ...image.attachment, attachmentId: "img-2", bytes: 9 },
  };
  await prepareImages(options(other), model, store, signal, cache);
  assert.equal(reads, 2);
  // 4 + 12 = 16 bytes fits; adding a 3rd entry evicts oldest.
  const third: ImageBlock = {
    type: "image",
    attachment: { ...image.attachment, attachmentId: "img-3", bytes: 9 },
  };
  await prepareImages(options(third), model, store, signal, cache);
  assert.equal(reads, 3);
  await prepareImages(options(image), model, store, signal, cache);
  assert.equal(reads, 4);
  cache.clear();
  assert.equal(cache.size, 0);
});

test("multi-text-block user messages coalesce into a single Responses user item", () => {
  const multi = options();
  multi.messages[0] = {
    ...multi.messages[0],
    content: [
      { type: "text", text: "first part" },
      { type: "text", text: "second part" },
    ],
  };
  const body = payload(multi, model);
  assert.deepEqual(body.input, [
    {
      role: "user",
      content: [
        { type: "input_text", text: "first part" },
        { type: "input_text", text: "second part" },
      ],
    },
  ]);
});
