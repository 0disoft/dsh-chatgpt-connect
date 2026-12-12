import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
const worker = (...args) =>
  promisify(execFile)(process.execPath, [
    fileURLToPath(new URL("./bench-worker.mjs", import.meta.url)),
    ...args,
  ]);
import { preferences } from "../dist/preferences.js";
// Offline workload. Pass --keyring only with an unlocked desktop keyring.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import { Catalog, provider } from "../dist/catalog.js";
import { ConnectAdapter } from "../dist/index.js";
import { decode, payload } from "../dist/responses.js";
import { account } from "../dist/account.js";
import { keyring } from "../dist/vault.js";
import {
  ToolCallId,
  createAssistantMessage,
  createToolResultMessage,
} from "@deepseek-ai/dsh-llm";
const model = "fixture",
  auth = { access: "fixture", scope: "fixture" };
const list = () =>
  Response.json({ models: [{ slug: model, visibility: "list" }] });
const end = JSON.stringify({
  type: "response.completed",
  response: {
    status: "completed",
    output: [
      { type: "message", content: [{ type: "output_text", text: "ok" }] },
    ],
  },
});
const dir = mkdtempSync(join(tmpdir(), "cgpc-bench-"));
let vault;
const stats = {};
try {
  let reads = 0,
    gets = 0,
    posts = 0;
  let source = async () => {
    reads++;
    return auth;
  };
  if (process.argv.includes("--keyring")) {
    const store = await keyring(dir);
    assert.equal(await store.read(), null);
    vault = store;
    await store.write({
      revision: "one",
      client: "fixture",
      subject: "fixture",
      grant: {
        access: "fixture",
        refresh: "fixture",
        expires: Date.now() + 3600000,
        business: false,
      },
    });
    source = account(
      {
        ...store,
        read() {
          reads++;
          return store.read();
        },
      },
      {
        post: async () => {
          throw Error("unexpected refresh");
        },
      },
    ).session;
  }
  const c = new Catalog(source, async (_, req) => {
    if (req.method === "GET") {
      gets++;
      return list();
    }
    posts++;
    return new Response("data: " + end + "\n\n");
  });
  const adapter = new ConnectAdapter(false, c);
  const once = async () => {
    const call = await adapter.prepareCall(provider, model);
    const chunks = await Array.fromAsync(
      call.stream({ provider, model, messages: [] }),
    );
    assert.equal(chunks.at(-1).reason.kind, "stop");
  };
  for (const [name, n] of [
    ["cold", 1],
    ["warm", 20],
    ["parallel", 16],
  ]) {
    reads = posts = gets = 0;
    const start = performance.now();
    if (name === "parallel") await Promise.all(Array.from({ length: n }, once));
    else for (let i = 0; i < n; i++) await once();
    stats[name] = {
      reads,
      gets,
      posts,
      ms: Math.round(performance.now() - start),
    };
    assert.equal(gets, name === "cold" ? 1 : 0);
    assert.equal(posts, n);
    if (name === "parallel") assert.equal(reads, 1);
  }
  // Separate storage cost from model transport and stream decoding.
  const prefs = preferences(dir, true);
  try {
    prefs.read("bench");
    c.onAttempt = (id, attempt) => prefs.record("adapter", id, attempt);
    const before = performance.now();
    await Promise.all(Array.from({ length: 16 }, once));
    stats.adapterSqlite16Ms = +(performance.now() - before).toFixed(2);
    assert.equal(prefs.usage("adapter").totals.completed, 16);
    const concurrent = performance.now();
    await Promise.all(Array.from({ length: 3 }, () => worker("sqlite", dir)));
    stats.threeProcesses120Ms = +(performance.now() - concurrent).toFixed(2);
    const report = prefs.usage("parallel");
    assert.equal(report.totals.completed, 120);
    assert.equal(report.timing.textMs, 40);
    stats.images = [];
    for (let i = 0; i < 5; i++)
      stats.images.push(JSON.parse((await worker("images")).stdout));
    const start = performance.now();
    for (let i = 0; i < 100; i++)
      prefs.record("bench", "m" + (i % 3), {
        outcome: "completed",
        elapsedMs: 10,
      });
    stats.completionWrites100Ms = +(performance.now() - start).toFixed(2);
    assert.equal(prefs.usage("bench").totals.requests, 100);
    assert.deepEqual(prefs.read("bench").recent, ["m0", "m2", "m1"]);
  } finally {
    prefs.close();
  }
} finally {
  await vault?.write(null);
  rmSync(dir, { recursive: true, force: true });
}
const latency = [];
for (let i = 0; i < 20; i++) {
  const controller = new AbortController();
  const { promise, resolve } = Promise.withResolvers();
  const catalog = new Catalog(
    async () => auth,
    async () => {
      resolve();
      await new Promise((r) => setTimeout(r, 80));
      return list();
    },
  );
  const result = catalog.resolve(model, controller.signal);
  await promise;
  const start = performance.now();
  controller.abort();
  await assert.rejects(result, { name: "AbortError" });
  latency.push(performance.now() - start);
}
stats.cancelP95ms = +latency.sort((a, b) => a - b)[18].toFixed(2);
const messages = [];
for (let i = 0; i < 128; i++) {
  const id = ToolCallId("call-" + i);
  messages.push(
    createAssistantMessage({
      source: { provider, model },
      content: [{ type: "tool-call", name: "read", id, arguments: "{}" }],
    }),
    createToolResultMessage({
      callId: id,
      content: [{ type: "text", text: "x".repeat(32768) }],
      isError: false,
    }),
  );
}
const history = [];
for (let i = 0; i < 22; i++) {
  const start = performance.now();
  stats.historyBytes = Buffer.byteLength(
    JSON.stringify(
      payload(
        { provider, model, messages },
        { provider, id: model, name: model },
      ),
    ),
  );
  if (i >= 2) history.push(performance.now() - start);
}
stats.historyP95ms = +history.sort((a, b) => a - b)[18].toFixed(2);
// Sample retained JS heap during a long stream, without keeping consumer output.
const encoder = new TextEncoder();
const frame = (n) =>
  encoder.encode(
    "data: " +
      JSON.stringify({
        type: "response.output_text.delta",
        delta: String(n).padStart(16, "x"),
      }) +
      "\n\n",
  );
let left = 65536;
const response = new Response(
  new ReadableStream({
    pull(controller) {
      if (left-- > 0) controller.enqueue(frame(left));
      else {
        controller.enqueue(
          new TextEncoder().encode(
            'data: {"type":"response.completed","response":{"status":"completed","output":[]}}\n\n',
          ),
        );
        controller.close();
      }
    },
  }),
);
const heap = () => {
  global.gc();
  return process.memoryUsage().heapUsed;
};
messages.length = 0;
await new Promise((r) => setImmediate(r));
heap();
const baseline = heap();
let max = 0,
  n = 0;
for await (const chunk of decode(response)) {
  if (chunk.type === "text-delta" && ++n % 8192 === 0)
    max = Math.max(max, heap() - baseline);
  if (chunk.type === "block-end")
    assert.equal(chunk.block.text.length, 1048576);
}
assert.equal(n, 65536);
stats.retainedHeapMiB = +(max / 1048576).toFixed(2);
console.log(JSON.stringify(stats));
