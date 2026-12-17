import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { preferences } from "../src/plugin/preferences.ts";
import { Catalog, provider } from "../src/plugin/catalog.ts";
import { ConnectAdapter } from "../src/plugin/index.ts";
import { switchProfile, type Editor } from "../src/plugin/switch.ts";

function editor(
  raw: Record<string, unknown> = { mode: "account", custom: 42 },
) {
  const entry = {
    options: { id: "chatgpt-connect", name: "@0disoft/dsh-chatgpt-connect" },
  };
  const service: Editor = {
    entries: () => [entry],
    async edit(_entry, change) {
      raw = change(raw);
    },
  };
  return { service, read: () => raw };
}
const idle = { list: () => [] };
test("account preferences persist and never bleed into a second registration", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "prefs-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const p = preferences(dir);
  p.rename("work", "  업무용  ");
  p.favorite("work", "one", true);
  p.favorite("work", "one", true);
  for (const id of ["one", "two", "three", "four", "five", "six", "three"])
    p.recent("work", id);
  assert.deepEqual(preferences(dir).read("work"), {
    alias: "업무용",
    favorites: ["one"],
    recent: ["three", "six", "five", "four", "two"],
  });
  assert.deepEqual(p.read("default"), { alias: "", favorites: [], recent: [] });
  assert.throws(() => p.rename("work", "not\nsafe"), /INVALID_ALIAS/);
  assert.throws(() => p.rename("work", "a".repeat(49)), /INVALID_ALIAS/);
  p.favorite("work", "one", false);
  assert.deepEqual(p.read("work").favorites, []);
  p.selectCli("web", "work");
  assert.equal(p.cli("other"), undefined);
  assert.equal(p.cli("web"), "work");
  p.resetCli("web");
  assert.equal(p.cli("web"), undefined);
  p.forget("work");
  assert.deepEqual(p.read("work"), p.read("default"));
  assert.doesNotMatch(
    readFileSync(join(dir, "preferences.sqlite"), "utf8"),
    /access_token|refresh_token/,
  );
});
test("switch persists the complete profile with unrelated fields intact", async () => {
  const e = editor(),
    c = new Catalog();
  await switchProfile(e.service, idle, c, "default", "work");
  assert.deepEqual(e.read(), {
    mode: "profile",
    accountId: "work",
    custom: 42,
  });
  await assert.rejects(
    switchProfile(e.service, idle, c, "default", "personal"),
    /SESSION_CHANGED/,
  );
  await switchProfile(e.service, idle, c, "work", "default");
  assert.deepEqual(e.read(), { mode: "account", custom: 42 });
});
test("switch refuses active inference, concurrent edits and running agents", async () => {
  const c = new Catalog(),
    e = editor();
  const leave = c.enter();
  await assert.rejects(
    switchProfile(e.service, idle, c, "default", "work"),
    /TASK_ACTIVE/,
  );
  leave();
  const busy = {
    list: () => [
      { status: "running", session: { requestContext: () => ({ provider }) } },
    ],
  };
  await assert.rejects(
    switchProfile(e.service, busy, c, "default", "work"),
    /TASK_ACTIVE/,
  );
  await assert.rejects(
    switchProfile(e.service, undefined, c, "default", "work"),
    /SWITCH_UNAVAILABLE/,
  );
  await assert.rejects(
    switchProfile(undefined, idle, c, "default", "work"),
    /SWITCH_UNAVAILABLE/,
  );
  const pending = Promise.withResolvers<void>();
  const hold = c.exclusiveChange(() => pending.promise);
  assert.throws(() => c.enter(), { code: "AUTH" });
  await assert.rejects(
    switchProfile(e.service, idle, c, "default", "work"),
    /TASK_ACTIVE/,
  );
  pending.resolve();
  await hold;
  assert.deepEqual(e.read(), { mode: "account", custom: 42 });
});
test("work beginning after admission prevents the profile write", async () => {
  const c = new Catalog(),
    e = editor();
  let calls = 0;
  await assert.rejects(
    switchProfile(
      e.service,
      { list: () => (++calls === 1 ? [] : [{ status: "running" }]) },
      c,
      "default",
      "work",
    ),
    /TASK_ACTIVE/,
  );
  assert.equal(e.read().mode, "account");
  const release = c.enter();
  release();
});
test("list only available favorites while keeping the full catalog and existing selections", async () => {
  const c = new Catalog(
    async () => ({ scope: "one", access: "test" }),
    async () =>
      Response.json({
        models: ["alpha", "beta", "gamma"].map((slug) => ({
          visibility: "list",
          slug,
        })),
      }),
  );
  c.favorites = () => ["gamma", "hidden", "beta", "gamma"];
  const adapter = new ConnectAdapter(false, c);
  assert.deepEqual(
    (await adapter.listModels()).map((m) => m.id),
    ["gamma", "beta"],
  );
  assert.deepEqual(
    (await c.snapshot()).models.map((m) => m.id),
    ["alpha", "beta", "gamma"],
  );
  c.favorites = () => [];
  assert.deepEqual(await adapter.listModels(), []);
  assert.equal((await adapter.resolveModel(provider, "alpha")).id, "alpha");
  c.favorites = () => ["beta"];
  assert.deepEqual(
    (await adapter.listModels()).map((m) => m.id),
    ["beta"],
  );
  c.favorites = () => {
    throw Error("read");
  };
  assert.deepEqual(await adapter.listModels(), []);
});
