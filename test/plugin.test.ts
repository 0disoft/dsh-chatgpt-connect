import { Catalog } from "../src/plugin/catalog.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  apply,
  compatibility,
  ConnectAdapter,
  mockId,
  route,
} from "../src/plugin/index.ts";
import type {
  AdapterRegistrationHandle,
  LlmRuntime,
  GenerateOptions,
  LlmProviderInfo,
} from "@deepseek-ai/dsh-llm";

function host() {
  const providers: LlmProviderInfo[] = [
    { id: "openai", name: "OpenAI" },
    { id: "openai-codex", name: "Codex" },
  ];
  const warnings: string[] = [];
  const llm = {
    listProviders: () => providers,
    registerAdapter: ((ids, adapter) => {
      assert.deepEqual(ids, [route]);
      providers.push(adapter.providerInfo(route));
      return (() => {}) as AdapterRegistrationHandle;
    }) as LlmRuntime["registerAdapter"],
  };
  return {
    llm,
    logger: { warn: (s: string) => warnings.push(s) },
    warnings,
    providers,
  };
}
const request: GenerateOptions = {
  provider: route,
  model: mockId,
  messages: [{ role: "user", content: [{ type: "text", text: "test" }] }],
};
test("isolated route and duplicate activation", () => {
  const ctx = host();
  apply(ctx);
  apply(ctx);
  assert.deepEqual(
    ctx.providers.map((p) => p.id),
    ["openai", "openai-codex", route],
  );
  assert.match(ctx.warnings[0], /ROUTE_OCCUPIED/);
});
test("compatibility checks fail closed", () => {
  assert.equal(compatibility(undefined), "MISSING_LLM_API");
  const ctx = host();
  apply(ctx, { mode: "live" });
  ctx.llm.listProviders = () => {
    throw Error("detail");
  };
  apply(ctx);
  assert.equal(ctx.providers.length, 2);
  assert.deepEqual(
    ctx.warnings.map((s) => s.split(": ")[1]),
    ["INVALID_MODE", "PROVIDER_LIST_UNAVAILABLE"],
  );
});
test("registration errors stay local and redacted", () => {
  const ctx = host();
  ctx.llm.registerAdapter = () => {
    throw Error("private detail");
  };
  apply(ctx);
  assert.deepEqual(ctx.warnings, [
    "dsh-chatgpt-connect disabled: REGISTRATION_FAILED",
  ]);
});
test("disconnected provider advertises nothing and refuses inference", async () => {
  const adapter = new ConnectAdapter(false, new Catalog(async () => null));
  assert.deepEqual(await adapter.listModels(), []);
  await assert.rejects(adapter.stream(request).next(), { code: "AUTH" });
});
test("mock never accepts an Astra model, another provider, or stop options", async () => {
  const adapter = new ConnectAdapter(true);
  await assert.rejects(adapter.resolveModel(route, "gpt-6.3-astra"), {
    code: "UNKNOWN_MODEL",
  });
  await assert.rejects(adapter.resolveModel("openai", mockId), {
    code: "INVALID_REQUEST",
  });
  await assert.rejects(adapter.stream({ ...request, stop: ["x"] }).next(), {
    code: "UNSUPPORTED_OPTION",
  });
});
test("prepared mock has ordered chunks and no reported consumption", async () => {
  const adapter = new ConnectAdapter(true);
  const call = await adapter.prepareCall(route, mockId);
  const chunks = await Array.fromAsync(call.stream(request));
  assert.deepEqual(
    chunks.map((c) => c.type),
    ["block-start", "text-delta", "block-end", "usage", "finish"],
  );
  assert.deepEqual(chunks.at(-2), {
    type: "usage",
    usage: { inputTokens: 0, outputTokens: 0 },
  });
  assert.deepEqual(chunks.at(-1), { type: "finish", reason: { kind: "stop" } });
});
test("cancellation interrupts a mock stream", async () => {
  const control = new AbortController();
  const stream = new ConnectAdapter(true).stream({
    ...request,
    signal: control.signal,
  });
  await stream.next();
  control.abort();
  await assert.rejects(stream.next(), { name: "AbortError" });
});
