import { DatabaseSync } from "node:sqlite";
import { spawn } from "node:child_process";
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Catalog, provider } from "../src/plugin/catalog.ts";
import { generate } from "../src/plugin/responses.ts";
import { preferences, recorder } from "../src/plugin/preferences.ts";
import type { Attempt } from "../src/plugin/meter.ts";
import type { GenerateOptions } from "@deepseek-ai/dsh-llm";

function store(t: TestContext, persistent = false) {
  const dir = mkdtempSync(join(tmpdir(), "meter-"));
  const p = preferences(dir, persistent);
  t.after(() => {
    p.close();
    rmSync(dir, { recursive: true, force: true });
  });
  return { dir, p };
}
const now = Date.UTC(2026, 0, 1),
  day = 86400000;
const ok: Attempt = {
  outcome: "completed",
  elapsedMs: 200,
  tokens: {
    inputTokens: 5,
    outputTokens: 7,
    cacheReadTokens: 15,
    reasoningTokens: 4,
  },
};
test("UTC buckets cross year boundaries and expire after 30 days", (t) => {
  const { p, dir } = store(t);
  for (const age of [30 * day, 29 * day, 7 * day, 6 * day, 1, 0])
    p.record("work", "model", ok, now - age);
  const second = preferences(dir);
  assert.equal(second.usage("work", 30, now).totals.requests, 5);
  const week = second.usage("work", 7, now);
  assert.equal(week.from, "2025-12-26");
  assert.deepEqual(
    week.daily.map((d) => d.requests),
    [1, 0, 0, 0, 0, 1, 1],
  );
  assert.equal(week.totals.requests, 3);
  assert.equal(second.usage("work", 1, now).totals.requests, 1);
  assert.throws(() => second.usage("work", 31, now), /INVALID_REQUEST/);
  assert.equal(second.usage("work", 30, now + 30 * day).totals.requests, 0);
});
test("model totals count cache once, reasoning inside output, and distinguish unreported responses", (t) => {
  const { p } = store(t);
  p.record("work", "a", ok);
  p.record("work", "b", ok);
  p.record("work", "b", ok);
  for (const outcome of [
    "limited",
    "cancelled",
    "failed",
    "completed",
  ] as const)
    p.record("work", "c", { outcome, elapsedMs: 50 });
  const { models, totals } = p.usage("work");
  assert.deepEqual(
    models.map((m) => [m.model, m.total]),
    [
      ["b", 54],
      ["a", 27],
      ["c", 0],
    ],
  );
  assert.deepEqual(totals, {
    requests: 7,
    completed: 4,
    limited: 1,
    failed: 1,
    cancelled: 1,
    reported: 3,
    input: 15,
    cached: 45,
    output: 21,
    reasoning: 12,
    total: 81,
    elapsed: 800,
  });
});
test("history deletion and forget isolate registration data", (t) => {
  const { p } = store(t);
  for (const id of ["work", "default"]) p.record(id, "a", ok);
  p.rename("work", "label");
  p.clearUsage("work");
  assert.equal(p.usage("work").totals.requests, 0);
  assert.equal(p.read("work").alias, "label");
  assert.equal(p.usage("default").totals.requests, 1);
  p.forget("default");
  assert.equal(p.usage("default").totals.requests, 0);
});
const options: GenerateOptions = {
  provider,
  model: "a",
  messages: [
    { role: "user", content: [{ type: "text", text: "private-prompt" }] },
  ],
};
function stream() {
  return new Response(
    "data: " +
      JSON.stringify({
        type: "response.completed",
        response: {
          status: "completed",
          output: [
            {
              type: "message",
              content: [{ type: "output_text", text: "private-output" }],
            },
          ],
          usage: {
            input_tokens: 20,
            input_tokens_details: { cached_tokens: 15 },
            output_tokens: 7,
            output_tokens_details: { reasoning_tokens: 4 },
          },
        },
      }) +
      "\n\n",
  );
}
function catalog(send: () => Response | Promise<Response> = stream) {
  return new Catalog(
    async () => ({ scope: "private-scope", access: "private-token" }),
    async (_, init) =>
      init?.body
        ? send()
        : Response.json({ models: [{ slug: "a", visibility: "list" }] }),
  );
}
test("record once before finish, omit invalid local requests and private data", async (t) => {
  const { p, dir } = store(t),
    c = catalog();
  c.onAttempt = (model, value) => p.record("work", model, value);
  await assert.rejects(
    Array.fromAsync(generate(c, { ...options, stop: ["x"] })),
  );
  for await (const chunk of generate(c, options)) {
    if (chunk.type === "finish") {
      assert.equal(p.usage("work").totals.total, 27);
      break;
    }
  }
  assert.equal(p.usage("work").totals.requests, 1);
  assert.doesNotMatch(
    readFileSync(join(dir, "preferences.sqlite"), "utf8"),
    /private-/,
  );
});
test("HTTP limits, server errors and early return record once without usage", async () => {
  const attempts: Attempt[] = [];
  for (const status of [429, 500]) {
    const c = catalog(() => new Response("", { status }));
    c.onAttempt = (_, value) => attempts.push(value);
    await assert.rejects(Array.fromAsync(generate(c, options)));
  }
  const c = catalog();
  c.onAttempt = (_, value) => attempts.push(value);
  const it = generate(c, options);
  await it.next();
  await it.return(undefined);
  assert.deepEqual(
    attempts.map((v) => v.outcome),
    ["limited", "failed", "cancelled"],
  );
  assert.ok(attempts.every((v) => !v.tokens));
});
test("a storage failure cannot replay or invalidate inference", async () => {
  let calls = 0;
  const c = catalog(() => {
    calls++;
    return stream();
  });
  c.onAttempt = () => {
    throw Error("disk");
  };
  const result = await Array.fromAsync(generate(c, options));
  assert.equal(result.at(-1)?.type, "finish");
  assert.equal(calls, 1);
});
test("independent profiles concurrently add to the same registration", async (t) => {
  for (const persistent of [false, true, false]) {
    const { p, dir } = store(t);
    const url = new URL("../src/plugin/preferences.ts", import.meta.url);
    const script = `import {preferences} from ${JSON.stringify(url.href)};
const p=preferences(process.argv[1],${persistent});
for(let i=0;i<40;i++)p.record("work","a",{...${JSON.stringify(ok)},requestId:crypto.randomUUID()});
p.close();`;
    const writers = Array.from(
      { length: 3 },
      () =>
        new Promise<void>((resolve, reject) => {
          const child = spawn(
            process.execPath,
            ["--input-type=module", "-e", script, dir],
            { stdio: "inherit" },
          );
          child.on("error", reject);
          child.on("exit", (code) =>
            code === 0 ? resolve() : reject(Error("Writer failed " + code)),
          );
        }),
    );
    await Promise.all(writers);
    assert.equal(p.usage("work").totals.requests, 120);
    assert.equal(p.usage("work").totals.total, 120 * 27);
  }
});
test("timing samples skip absent phases, share deletion and expire with usage", (t) => {
  const { p } = store(t);
  p.record("work", "x", { ...ok, stage: "idle", firstMs: 10, textMs: 40 }, now);
  p.record("work", "x", { ...ok, stage: "first", outcome: "failed" }, now);
  p.record("work", "x", { ...ok, stage: "idle", firstMs: 0 }, now);
  const report = p.usage("work", 1, now);
  assert.deepEqual(
    { ...report.timing },
    { firstMs: 5, textMs: 40, generationMs: 160 },
  );
  assert.deepEqual(
    report.interruptions.map((x) => ({ ...x })),
    [{ stage: "first", count: 1 }],
  );
  p.clearUsage("work");
  assert.equal(p.usage("work", 1, now).timing.firstMs, null);
  p.record("work", "x", { ...ok, stage: "idle", firstMs: 10 }, now);
  p.usage("work", 30, now + day * 30);
  assert.equal(p.usage("work", 1, now).timing.firstMs, null);
});

test("a concurrent clear cannot split usage totals and budget counters", (t) => {
  const { p, dir } = store(t);
  p.record("work", "m", ok, now);
  const writer = new DatabaseSync(join(dir, "preferences.sqlite"));
  const clear = () => writer.exec("DELETE FROM usage_daily WHERE id='work'");
  try {
    writer.exec("PRAGMA busy_timeout=0");
    let attempted = false;
    const prepare = DatabaseSync.prototype.prepare;
    // Interleave a real second connection after totals, before timing and budgets.
    t.mock.method(
      DatabaseSync.prototype,
      "prepare",
      function (this: DatabaseSync, sql: string) {
        if (!attempted && sql.includes("AS firstMs")) {
          attempted = true;
          try {
            clear();
          } catch (error) {
            assert.ok(
              error instanceof Error &&
                /database is locked/.test(error.message),
            );
          }
        }
        return prepare.call(this, sql);
      },
    );
    const report = p.usage("work", 1, now);
    assert.ok(attempted);
    assert.equal(report.totals.requests, 1);
    assert.equal(report.used.dayRequests, report.totals.requests);
    clear();
    assert.equal(p.usage("work", 1, now).totals.requests, 0);
  } finally {
    writer.close();
  }
});

test("an unavailable usage writer never replays inference and reports only local missing requests", async (t) => {
  const { dir, p } = store(t);
  p.revision("work");
  const writer = new DatabaseSync(join(dir, "preferences.sqlite"));
  try {
    writer.exec(
      "CREATE TRIGGER reject_usage BEFORE INSERT ON usage_daily BEGIN SELECT RAISE(ABORT,'private-detail'); END;",
    );
    let posts = 0;
    const c = catalog(() => {
      posts++;
      return stream();
    });
    const warnings: string[] = [];
    c.onAttempt = recorder(p, "work", (s) => warnings.push(s));
    const chunks = await Array.fromAsync(generate(c, options));
    assert.equal(chunks.at(-1)?.type, "finish");
    assert.equal(posts, 1);
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /^USAGE_WRITE_FAILED storage \d+ms missing=1$/);
    assert.equal(
      p.usage("work", 7, Date.now(), false).recordingIssue?.missing,
      1,
    );
    assert.equal(p.usage("work").totals.requests, 0);
    assert.equal(p.usage("other").recordingIssue, undefined);
    assert.equal(
      writer.prepare("SELECT count(*) AS n FROM usage_receipts").get()?.n,
      0,
    );
    writer.exec("DROP TRIGGER reject_usage");
    p.record("work", "a", ok);
    assert.equal(p.usage("work").recordingIssue?.missing, 1);
    p.clearUsage("work");
    assert.equal(p.usage("work").recordingIssue, undefined);
  } finally {
    writer.close();
  }
});
test("a busy writer retries once, records elapsed time and deduplicates committed receipts", (t) => {
  const { dir, p } = store(t);
  p.revision("work");
  const writer = new DatabaseSync(join(dir, "preferences.sqlite"));
  try {
    const exec = DatabaseSync.prototype.exec;
    let begins = 0,
      releaseOnRetry = false;
    t.mock.method(
      DatabaseSync.prototype,
      "exec",
      function (this: DatabaseSync, sql: string) {
        if (sql === "BEGIN IMMEDIATE") {
          begins++;
          if (releaseOnRetry && begins === 2) exec.call(writer, "ROLLBACK");
          exec.call(this, "PRAGMA busy_timeout=5");
        }
        return exec.call(this, sql);
      },
    );
    exec.call(writer, "BEGIN IMMEDIATE");
    begins = 0;
    const attempt = { ...ok, requestId: "retry" };
    assert.throws(() => p.record("work", "a", attempt), /locked/);
    assert.equal(begins, 2);
    writer.exec("ROLLBACK");
    assert.equal(p.recordingIssue("work")?.reason, "locked");
    assert.ok(p.recordingIssue("work")!.elapsedMs >= 8);
    p.clearUsage("work");
    begins = 0;
    releaseOnRetry = true;
    exec.call(writer, "BEGIN IMMEDIATE");
    p.record("work", "a", attempt, now);
    assert.equal(begins, 2);
    assert.equal(p.recordingIssue("work"), undefined);
    preferences(dir).record("work", "a", attempt, now + day);
    p.record("other", "a", attempt, now);
    assert.equal(p.usage("work", 7, now + day).totals.requests, 1);
    assert.equal(p.usage("other", 7, now + day).totals.requests, 1);
    p.clearUsage("work");
    assert.equal(
      writer.prepare("SELECT count(*) AS n FROM usage_receipts").get()?.n,
      1,
    );
    p.usage("other", 1, now + 30 * day);
    assert.equal(
      writer.prepare("SELECT count(*) AS n FROM usage_receipts").get()?.n,
      0,
    );
  } finally {
    writer.close();
  }
});

test("summary reuse is isolated by account, days, UTC date and both local and external writes", t => {
  const { dir, p } = store(t, true);
  const other = preferences(dir);
  p.record("work", "m", ok, now);
  p.record("work", "m", ok, now - day);
  const summary = () => p.usage("work", 1, now, false);
  summary();
  assert.equal(p.usage("other", 1, now).totals.requests, 0);
  summary();
  assert.equal(p.usage("work", 7, now).totals.requests, 2);
  summary();
  assert.equal(p.usage("work", 1, now + day).totals.requests, 0);
  const failed = { outcome: "failed", elapsedMs: 5 } as const;
  const revision = p.revision("work");
  summary();
  p.record("work", "m", failed, now);
  assert.equal(p.usage("work", 1, now).totals.requests, 2);
  summary();
  other.record("work", "m", failed, now);
  assert.equal(p.revision("work"), revision);
  assert.equal(p.usage("work", 1, now).totals.requests, 3);
  summary();
  other.budget("work", { dayRequests: 2 });
  assert.deepEqual(p.usage("work", 1, now).alerts, ["dayRequests"]);
  summary();
  p.clearUsage("work");
  assert.equal(p.usage("work", 1, now).totals.requests, 0);
});
