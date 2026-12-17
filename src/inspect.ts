// Only load an explicitly trusted, installed Harness in this offline diagnostic.
import { hostRoot } from "./plugin/platform.ts";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { acceptsHost, inspectHarness, support } from "./plugin/harness.ts";
import assert from "node:assert/strict";

const root = hostRoot()!;
assert.ok(root, "DSH installation unavailable");
// npm can hoist dependencies outside the CLI package.
function dep(path: string) {
  return (
    [resolve(root, "node_modules", path), resolve(root, "../..", path)].find(
      (base) => existsSync(resolve(base, "package.json")),
    )! + "/"
  );
}
const harness = JSON.parse(
  readFileSync(resolve(root, "package.json"), "utf8"),
).version;
assert.ok(acceptsHost(harness), "DSH version below minimum or invalid");
const runtimePath = createRequire(resolve(root, "package.json")).resolve(
  "@deepseek-ai/dsh-llm",
);
const api = await import(pathToFileURL(runtimePath).href);
const runtime = JSON.parse(
  readFileSync(resolve(dep("@deepseek-ai/dsh-llm"), "package.json"), "utf8"),
);
assert.equal(
  inspectHarness(harness, api, runtime.version).status,
  support(harness),
  "DSH runtime or LLM interfaces changed",
);
const pi = dep("@earendil-works/pi-ai");
const dsh = resolve(dep("@deepseek-ai/dsh-llm"), "..") + "/";

const source = (path: string) => readFileSync(resolve(root, path), "utf8");
const load = (path: string) => import(pathToFileURL(resolve(root, path)).href);
const context = {
  on() {},
  effect() {},
  tools: {},
  systemPrompt: { getSectionOrder: () => 1 },
  get: (key: string) =>
    key === "ptcRuntime" ? { language: "typescript" } : undefined,
};
async function transport() {
  if (existsSync(dsh + "dsh-tool-registry-ptc/lib/index.js")) {
    const { PtcToolRegistry } = await load(
      dsh + "dsh-tool-registry-ptc/lib/index.js",
    );
    return new PtcToolRegistry(context, { name: "run_code" }).get("run_code");
  }
  const { PtcExecutor } = await load(
    dsh + "dsh-tool-executor-ptc/lib/index.js",
  );
  return new PtcExecutor(context).requirePtcTransport();
}
const { name, description, parameters } = await transport();
assert.equal(name, "run_code");
assert.deepEqual([...parameters.required].sort(), ["code", "description"]);
const { OPENAI_MODELS } = await load(pi + "dist/providers/openai.models.js");
const { stream } = await load(pi + "dist/api/openai-responses.js");
const model = Object.values<any>(OPENAI_MODELS).find(
  (m: any) =>
    m.api === "openai-responses" &&
    m.reasoning &&
    m.compat?.supportsAdditionalTools,
);
assert.ok(model);
let payload: any;
const item = {
  type: "function_call",
  name: "run_code",
  id: "fc_probe",
  call_id: "call_probe",
  arguments: JSON.stringify({ code: "1+1", description: "probe" }),
};
const events = [
  {
    type: "response.output_item.added",
    output_index: 0,
    item: { ...item, arguments: "" },
  },
  {
    type: "response.function_call_arguments.delta",
    output_index: 0,
    item_id: item.id,
    delta: item.arguments,
  },
  { type: "response.output_item.done", output_index: 0, item },
  {
    type: "response.completed",
    response: { id: "resp_probe", status: "completed", output: [item] },
  },
];
async function simulate(provider: string) {
  return stream(
    { ...model, provider },
    {
      messages: [
        {
          role: "system",
          content: "Probe",
          toolsAdded: [{ name, description, parameters }],
          timestamp: 0,
        },
        { role: "user", content: "Probe", timestamp: 0 },
      ],
    },
    {
      apiKey: "offline-placeholder",
      maxTokens: 200,
      temperature: 0.1,
      maxRetries: 0,
      fetch: async (_: unknown, init: RequestInit) => {
        payload = JSON.parse(String(init.body));
        return new Response(
          events.map((e) => "data: " + JSON.stringify(e) + "\n\n").join(""),
          { headers: { "Content-Type": "text/event-stream" } },
        );
      },
    },
  ).result();
}
const alias = await simulate("chatgpt-connect");
assert.notEqual(alias.stopReason, "error", alias.errorMessage);
const aliasFields = ["temperature", "max_output_tokens"].filter(
  (k) => k in payload,
);
const result = await simulate("openai");
assert.equal(result.stopReason, "toolUse", result.errorMessage);
assert.equal(result.content[0].name, name);
assert.equal(result.content[0].arguments.code, "1+1");
assert.ok(payload);
const wire = JSON.parse(JSON.stringify(payload));
const additional = wire.input.find((x: any) => x.type === "additional_tools");
const findings = {
  simulatedStop: result.stopReason,
  aliasFields,
  harness,
  status: support(harness),
  pi: JSON.parse(source(pi + "package.json")).version,
  hostSkipsOpenAIOAuth: /UNSERVED_OAUTH.*\['openai'\]/.test(
    source(dsh + "dsh-llm-pi-ai/src/login.ts"),
  ),
  model: wire.model,
  required: parameters.required,
  roles: wire.input.map((i: any) => i.role),
  toolPlacement: additional ? "additional_tools" : "top-level",
  tool: (additional?.tools ?? wire.tools)?.[0]?.name,
  stream: wire.stream,
  store: wire.store,
  unsupported: [
    "temperature",
    "max_output_tokens",
    "prompt_cache_retention",
  ].filter((k) => k in wire),
};
console.log(JSON.stringify(findings, null, 2));
assert.equal(findings.tool, name);
assert.equal(findings.toolPlacement, "additional_tools");
assert.ok(!findings.roles.includes("system"));
assert.equal(wire.stream, true);
assert.equal(wire.store, false);
assert.deepEqual(findings.unsupported, []);
