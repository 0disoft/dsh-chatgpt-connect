import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runCli, type CliDeps } from "../src/plugin/cli.ts";
import { preferences } from "../src/plugin/preferences.ts";
import {
  accountRoute,
  extraSelections,
} from "../src/plugin/registry.ts";
import { ConnectAdapter } from "../src/plugin/index.ts";
import { Catalog } from "../src/plugin/catalog.ts";
import { completeView } from "../src/plugin/panel-views.ts";
import { assertIdle, switchProfile } from "../src/plugin/switch.ts";

function capture(t: import("node:test").TestContext, overrides: CliDeps = {}) {
  const dir = mkdtempSync(join(tmpdir(), "cli-test-"));
  const prefs = preferences(dir, true);
  t.after(() => {
    prefs.close();
    rmSync(dir, { recursive: true, force: true });
  });
  let out = "",
    err = "";
  const run = (argv: string[], extra: CliDeps = {}) => {
    out = "";
    err = "";
    return runCli(argv, {
      prefs,
      env: { LANG: "en_US.UTF-8" },
      stdout: (chunk) => {
        out += chunk;
      },
      stderr: (chunk) => {
        err += chunk;
      },
      profileDirectory: () => undefined,
      registeredIds: async () => ["default", "work"],
      ...overrides,
      ...extra,
    });
  };
  return { dir, prefs, run, stdout: () => out, stderr: () => err };
}

test("runCli handles version, help, unknown commands, accounts and compatibility without side effects", async (t) => {
  const { run, stdout, stderr } = capture(t);
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  assert.equal(await run(["--version"]), 0);
  assert.equal(stdout().trim(), pkg.version);

  assert.equal(await run(["--help"]), 0);
  assert.match(stdout(), /dsh-chatgpt-connect/);

  assert.equal(await run(["unknown-cmd"]), 2);
  assert.equal(await run(["accounts"]), 0);
  assert.deepEqual(JSON.parse(stdout()), ["default", "work"]);

  assert.equal(await run(["compatibility", "0.2.2-rc.5"]), 0);
  assert.equal(JSON.parse(stdout()).status, "verified");

  assert.equal(await run(["compatibility", "9.9.9"]), 1);
  assert.equal(JSON.parse(stdout()).status, "unverified");

  assert.equal(await run(["--lang"]), 1);
  assert.match(stderr(), /INVALID_REQUEST/);
});

test("runCli executes backup, restore preview/apply and usage json/csv end to end", async (t) => {
  const { dir, prefs, run, stdout } = capture(t);
  prefs.rename("work", "Engineering");
  prefs.favorite("work", "astra", true);
  prefs.setAdvisor("work", { model: "astra", scope: "login" });
  prefs.advisorPolicy(
    "work",
    "astra",
    JSON.stringify({
      turn: 2,
      calls: 20,
      tokens: 50000,
      continueOnFailure: true,
      trigger: "smart",
      preset: "architect",
    }),
  );
  prefs.record("work", "astra", {
    mode: "text",
    outcome: "completed",
    elapsedMs: 120,
    tokens: { inputTokens: 100, outputTokens: 50 },
  });
  const file = join(dir, "backup.json");
  assert.equal(await run(["backup", file, "--account", "work"]), 0);
  assert.equal(JSON.parse(stdout()).exported, true);

  assert.equal(
    await run(["restore", file, "--only", "advisor", "--account", "personal"]),
    0,
  );
  assert.equal(JSON.parse(stdout()).applied, false);
  assert.equal(prefs.reviewPolicy("personal").trigger, undefined);

  assert.equal(
    await run([
      "restore",
      file,
      "--only",
      "advisor",
      "--apply",
      "--account",
      "personal",
    ]),
    0,
  );
  assert.equal(JSON.parse(stdout()).applied, true);
  assert.equal(prefs.reviewPolicy("personal").trigger, "smart");
  assert.equal(prefs.advisor("personal"), undefined);

  assert.equal(await run(["usage", "--account", "work", "--format", "json"]), 0);
  const report = JSON.parse(stdout());
  assert.equal(report.accountId, "work");
  assert.equal(report.totals.requests, 1);

  assert.equal(await run(["usage", "--account", "work", "--format", "csv"]), 0);
  assert.match(stdout(), /astra/);
});

test("opt-in multi-account routing validates extraAccounts and namespaces ConnectAdapter routes", async () => {
  assert.deepEqual(extraSelections({ mode: "account" }, "default"), []);
  assert.deepEqual(
    extraSelections(
      { mode: "profile", accountId: "work", extraAccounts: ["personal", "lab"] },
      "work",
    ),
    ["personal", "lab"],
  );
  assert.equal(accountRoute("personal"), "chatgpt-connect:personal");
  for (const bad of [
    { mode: "profile", accountId: "work", extraAccounts: ["work"] },
    { mode: "account", extraAccounts: ["a", "a"] },
    { mode: "mock", extraAccounts: ["personal"] },
    { mode: "account", extraAccounts: ["BAD_ID"] },
  ])
    assert.throws(() => extraSelections(bad, bad.accountId ?? "default"), /INVALID_ACCOUNT/);

  const catalog = new Catalog(
    async () => ({ scope: "personal-scope", access: "tok" }),
    async (url) => {
      if (String(url).endsWith("/models"))
        return Response.json({
          models: [{ slug: "gpt-5.4", visibility: "list" }],
        });
      return new Response(
        'event: response.output_text.delta\ndata: {"type":"response.output_text.delta","delta":"ok"}\n\n' +
          'event: response.completed\ndata: {"type":"response.completed","response":{"status":"completed","output":[{"type":"message","content":[{"type":"output_text","text":"ok"}]}]}}\n\n',
        { headers: { "content-type": "text/event-stream" } },
      );
    },
  );
  catalog.favorites = () => ["gpt-5.4"];
  const routeId = accountRoute("personal");
  const adapter = new ConnectAdapter(false, catalog, routeId, "ChatGPT Connect · personal");
  assert.deepEqual(adapter.providerInfo(), {
    id: "chatgpt-connect:personal",
    name: "ChatGPT Connect · personal",
  });
  const models = await adapter.listModels();
  assert.equal(models.length, 1);
  assert.equal(models[0].provider, "chatgpt-connect:personal");
  const resolved = await adapter.resolveModel(routeId, "gpt-5.4");
  assert.equal(resolved.provider, "chatgpt-connect:personal");
  await assert.rejects(
    adapter.resolveModel("chatgpt-connect", "gpt-5.4"),
    /Unexpected provider route/,
  );
  // Both prepareCall().stream() and direct stream() must succeed on chatgpt-connect:<accountId>.
  const prepared = await adapter.prepareCall(routeId, "gpt-5.4");
  let text = "";
  for await (const chunk of prepared.stream({
    provider: routeId,
    model: "gpt-5.4",
    messages: [{ role: "user", content: [{ type: "text", text: "hi" }] }],
  })) {
    if (chunk.type === "text-delta") text += chunk.text;
  }
  assert.equal(text, "ok");
  let directText = "";
  for await (const chunk of adapter.stream({
    provider: routeId,
    model: "gpt-5.4",
    messages: [{ role: "user", content: [{ type: "text", text: "hi" }] }],
  })) {
    if (chunk.type === "text-delta") directText += chunk.text;
  }
  assert.equal(directText, "ok");
  await assert.rejects(async () => {
    for await (const _ of adapter.stream({
      provider: "chatgpt-connect",
      model: "gpt-5.4",
      messages: [{ role: "user", content: [{ type: "text", text: "hi" }] }],
    })) {
      // expected throw
    }
  }, /Unexpected provider route/);
});

test("assertIdle blocks running extraAccounts agents and switchProfile strips target from extraAccounts", async () => {
  assert.throws(
    () =>
      assertIdle({
        list: () => [
          {
            status: "running",
            session: {
              requestContext: () => ({ provider: "chatgpt-connect:work" }),
            },
          },
        ],
      }),
    /TASK_ACTIVE/,
  );
  let saved: Record<string, unknown> = {
    mode: "account",
    extraAccounts: ["work", "lab"],
  };
  const entry = {
    options: {
      id: "chatgpt-connect",
      name: "@0disoft/dsh-chatgpt-connect",
    },
  };
  await switchProfile(
    {
      entries: () => [entry],
      edit: async (_e, change) => {
        saved = change(saved);
      },
    },
    { list: () => [] },
    new Catalog(),
    "default",
    "work",
  );
  assert.deepEqual(saved, {
    mode: "profile",
    accountId: "work",
    extraAccounts: ["lab"],
  });
  assert.deepEqual(extraSelections(saved, "work"), ["lab"]);

  await switchProfile(
    {
      entries: () => [entry],
      edit: async (_e, change) => {
        saved = change(saved);
      },
    },
    { list: () => [] },
    new Catalog(),
    "work",
    "lab",
  );
  assert.deepEqual(saved, { mode: "profile", accountId: "lab" });
  assert.deepEqual(extraSelections(saved, "lab"), []);
});

test("completeView uses cached account_meta on routine refreshes and refreshes inventory when requested", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "meta-cache-"));
  const prefs = preferences(dir, true);
  t.after(() => {
    prefs.close();
    rmSync(dir, { recursive: true, force: true });
  });
  prefs.rename("work", "Work");
  // A single-account status update before any full inventory scan must NOT poison the cache.
  prefs.saveAccountMeta("work", { connected: true, account: "u***@example.com" });
  assert.deepEqual(prefs.accountMeta(), []);
  let scans = 0;
  const fakeInventory = async () => {
    scans++;
    return [
      { id: "default", connected: false },
      { id: "work", connected: true, account: "u***@example.com", business: true },
    ];
  };
  const baseView = { connected: true, pending: false, models: [] };
  const first = await completeView(
    { ...baseView },
    "work",
    true,
    prefs,
    false,
    false,
    fakeInventory,
  );
  assert.equal(scans, 1);
  assert.equal(first.accounts?.length, 2);
  assert.equal(first.accounts?.find((a) => a.id === "work")?.alias, "Work");

  // Updating an existing cached row updates its state without changing snapshot updatedAt.
  const priorUpdated = prefs.accountMeta().find((r) => r.id === "work")?.updatedAt;
  prefs.saveAccountMeta("work", { connected: false });
  const afterUpdate = prefs.accountMeta().find((r) => r.id === "work");
  assert.equal(afterUpdate?.connected, false);
  assert.equal(afterUpdate?.updatedAt, priorUpdated);
  prefs.saveAccountMeta("work", {
    connected: true,
    account: "u***@example.com",
    business: true,
  });

  const second = await completeView(
    { ...baseView },
    "work",
    true,
    prefs,
    false,
    false,
    fakeInventory,
  );
  assert.equal(scans, 1);
  assert.deepEqual(second.accounts, first.accounts);

  // Clearing metadata (e.g. after OAuth add/reconnect or CLI mutation) forces a fresh scan.
  prefs.clearAccountMeta();
  await completeView(
    { ...baseView },
    "work",
    true,
    prefs,
    false,
    false,
    fakeInventory,
  );
  assert.equal(scans, 2);

  await completeView(
    { ...baseView },
    "work",
    true,
    prefs,
    false,
    true,
    fakeInventory,
  );
  assert.equal(scans, 3);
});
