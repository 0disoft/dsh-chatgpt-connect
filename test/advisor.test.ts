import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Catalog } from "../src/plugin/catalog.ts";
import { preferences } from "../src/plugin/preferences.ts";
import { registerAdvisor, type AdvisorHost } from "../src/plugin/advisor.ts";
import { updateModel } from "../src/plugin/settings.ts";

function fixture(t: import("node:test").TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "advisor-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const prefs = preferences(dir);
  const catalog = new Catalog(
    async () => ({ scope: "login", access: "fixture" }),
    async () =>
      Response.json({ models: [{ slug: "astra", visibility: "list" }] }),
  );
  return { prefs, catalog, dir };
}
test("advisor consent requires a favorite, survives restart and is removed on unstar and forget", async (t) => {
  const { prefs, catalog, dir } = fixture(t);
  const enable = () =>
    updateModel(
      { domain: "modelSettings", op: "advise", modelId: "astra" },
      { id: "work" },
      prefs,
      catalog,
    );
  await catalog.snapshot();
  assert.equal(prefs.advisor("work"), undefined);
  await assert.rejects(enable(), /UNKNOWN_MODEL/);
  prefs.favorite("work", "astra", true);
  const revision = prefs.revision("work");
  await enable();
  assert.ok(prefs.revision("work") > revision);
  prefs.recent("work", "another");
  assert.deepEqual(preferences(dir).advisor("work"), {
    model: "astra",
    scope: "login",
  });
  assert.equal(prefs.advisor("default"), undefined);
  prefs.favorite("work", "astra", false);
  prefs.favorite("work", "astra", true);
  assert.equal(prefs.advisor("work"), undefined);
  await enable();
  prefs.forget("work");
  prefs.favorite("work", "astra", true);
  assert.equal(prefs.advisor("work"), undefined);
});
test("only a primary DeepSeek agent with matching login and opt-in receives request_advice", async (t) => {
  const { prefs, catalog } = fixture(t);
  let conditions: Parameters<AdvisorHost["tools"]["register"]>[1] | undefined;
  registerAdvisor(
    {
      tools: {
        register(tool, opts) {
          assert.equal(tool.name, "request_advice");
          conditions = opts;
        },
      },
      on() {},
    },
    prefs,
    "work",
    catalog,
  );
  assert.ok(conditions);
  const { when } = conditions;
  const check = (provider = "deepseek-account", delegationDepth = 0) =>
    when({
      agent: { session: { header: { delegationDepth } } },
      modelSelection: { provider, model: "flash" },
      signal: new AbortController().signal,
    });
  assert.equal(await check(), false);
  prefs.favorite("work", "astra", true);
  prefs.setAdvisor("work", { model: "astra", scope: "previous-login" });
  assert.equal(await check(), false);
  prefs.setAdvisor("work", { model: "astra", scope: "login" });
  assert.equal(await check(), true);
  assert.equal(await check("deepseek-official"), true);
  assert.equal(await check("deepseek-account", 1), false);
  assert.equal(await check("chatgpt-connect"), false);
  assert.equal(await check("openai-codex"), false);
  prefs.setAdvisor("work");
  assert.equal(await check(), false);
});
