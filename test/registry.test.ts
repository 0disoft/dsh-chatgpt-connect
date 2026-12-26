import { preferences } from "../src/plugin/preferences.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, rmSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { account } from "../src/plugin/account.ts";
import { selection, registration } from "../src/plugin/registry.ts";
import {
  keyring,
  slotId,
  decodeRegistration,
  registeredIds,
  type Registration,
  type Vault,
} from "../src/plugin/vault.ts";
import { Catalog, provider } from "../src/plugin/catalog.ts";
import { ConnectAdapter } from "../src/plugin/index.ts";

const entry = (name = "work"): Registration => ({
  client: "client-" + name,
  subject: "subject-" + name,
  revision: "revision-" + name,
  grant: {
    access: "access-" + name,
    refresh: "refresh-" + name,
    expires: Date.now() + 3600000,
    business: false,
  },
});
const list = () =>
  Response.json({ models: [{ slug: "demo", visibility: "list" }] });
const options = { provider, model: "demo", messages: [] };
function memory(id: string, data: Registration | null): Vault {
  return {
    accountId: id,
    host: "same-host",
    exclusive: (fn) => fn(),
    read: async () => data,
    write: async (v) => {
      data = v;
    },
  };
}
test("profile mode requires an explicit, safe, non-default registration", () => {
  assert.equal(selection({}), "default");
  assert.equal(selection({ mode: "profile", accountId: "work-2" }), "work-2");
  for (const id of [
    undefined,
    null,
    23,
    "",
    "A",
    "work/home",
    "../key",
    "work\n",
    "한",
    "a".repeat(49),
    "a_b",
    "1",
    "a@b",
  ])
    assert.throws(() => slotId(id), /INVALID_ACCOUNT/);
  for (const config of [
    { mode: "profile" },
    { mode: "profile", accountId: "default" },
    { mode: "account", accountId: "work" },
    { mode: "mock", accountId: "work" },
    { accountId: "work" },
  ])
    assert.throws(() => selection(config), /INVALID_ACCOUNT/);
  assert.equal(
    registration("default").credential,
    "dsh-chatgpt-connect/default",
  );
  assert.equal(registration("work").credential, "dsh-chatgpt-connect/work");
});
test("legacy records are accepted in place only for default and malformed envelopes fail closed", () => {
  const data = entry();
  const legacy = JSON.stringify(data);
  const named = JSON.stringify({
    version: 1,
    accountId: "work",
    registration: data,
  });
  assert.deepEqual(decodeRegistration(legacy, "default"), data);
  assert.deepEqual(decodeRegistration(named, "work"), data);
  for (const [record, id] of [
    [legacy, "work"],
    [named, "other"],
    [named, "default"],
    [named.replace('"version":1', '"version":2'), "work"],
    ["{", "default"],
  ])
    assert.throws(() => decodeRegistration(record, id), /VAULT_INVALID/);
});
test("registration ID isolates scopes even with identical grants", async () => {
  const data = entry();
  const a = account(memory("a", data)),
    b = account(memory("b", data));
  const first = (await a.session())!;
  assert.notEqual(first.scope, (await b.session())!.scope);
  await assert.rejects(b.session(first), /SESSION_CHANGED/);
  let session = first,
    posts = 0;
  const catalog = new Catalog(
    async () => session,
    async (_, init) => {
      if (init?.method === "POST") posts++;
      return list();
    },
  );
  const call = await new ConnectAdapter(false, catalog).prepareCall(
    provider,
    "demo",
  );
  session = (await b.session())!;
  await assert.rejects(Array.fromAsync(call.stream(options)), { code: "AUTH" });
  assert.equal(posts, 0);
});
test("retiring a profile invalidates prepared calls and cancels a running stream", async () => {
  let sends = 0;
  const start = Promise.withResolvers<void>();
  const catalog = new Catalog(
    async () => ({ access: "test", scope: "old" }),
    async (_, init) => {
      if (init?.method === "GET") return list();
      sends++;
      start.resolve();
      return new Response(new ReadableStream({}));
    },
  );
  const call = await new ConnectAdapter(false, catalog).prepareCall(
    provider,
    "demo",
  );
  const pending = Array.fromAsync(call.stream(options));
  await start.promise;
  await new Promise((resolve) => setImmediate(resolve));
  catalog.dispose();
  await assert.rejects(pending, { code: "AUTH" });
  await assert.rejects(Array.fromAsync(call.stream(options)), { code: "AUTH" });
  assert.equal(sends, 1);
});
test("failed additional authorization leaves the first registration and selection untouched", async () => {
  const first = entry("default"),
    original = memory("default", first),
    added = memory("work", null);
  const calls: string[] = [];
  const manager = account(added, {
    verify: async () => ({ sub: "second" }),
    post: async (path) => {
      calls.push(path);
      if (path === "revoke") return new Response(null, { status: 200 });
      return Response.json({
        scope: "openid",
        token_type: "bearer",
        access_token: "fixture",
        refresh_token: "fixture2",
        expires_in: 600,
      });
    },
  });
  await assert.rejects(
    manager.login(async (url) => {
      const params = new URL(url).searchParams;
      assert.equal(params.get("client_id"), "dynamic_agent_client");
      const callback = new URL(params.get("redirect_uri")!);
      callback.search = new URLSearchParams({
        state: params.get("state")!,
        client_id: "second-client",
        code: "fixture",
      }).toString();
      assert.equal((await fetch(callback)).status, 200);
    }),
    /PLAN_NOT_GRANTED/,
  );
  assert.deepEqual(calls, ["token", "revoke"]);
  assert.equal(await added.read(), null);
  assert.deepEqual(await original.read(), first);
});
test(
  "keyring rotation, logout, deletion and inventory are isolated by registration",
  { skip: process.env.TEST_KEYRING !== "1", timeout: 15000 },
  async () => {
    const dir = mkdtempSync(join(tmpdir(), "cgpc-slots-"));
    const a = await keyring(dir),
      b = await keyring(dir, "work");
    try {
      assert.equal(a.host, b.host);
      const primary = entry("default"),
        other = entry();
      await a.exclusive(() => a.write(primary));
      await b.exclusive(() => b.write(other));
      assert.deepEqual(await registeredIds(dir), ["default", "work"]);
      const secondary = registration("work", dir);
      assert.equal((await secondary.session())?.access, other.grant?.access);
      const previous = (await secondary.session())!;
      let refreshes = 0;
      const post = async (path: string, fields: Record<string, string>) => {
        assert.equal(fields.client_id, "client-work");
        if (path === "revoke") {
          assert.equal(fields.token, "next-refresh");
          return new Response(null, { status: 200 });
        }
        assert.equal(fields.refresh_token, "refresh-work");
        refreshes++;
        return Response.json({
          access_token: "next-access",
          refresh_token: "next-refresh",
          token_type: "bearer",
          expires_in: 3600,
        });
      };
      const client = account(b, { post });
      const otherClient = account(await keyring(dir, "work"), { post });
      await a.exclusive(async () => {
        const rotated = await Promise.all([
          client.session(previous),
          otherClient.session(previous),
        ]);
        assert.equal(rotated[0]?.access, "next-access");
        assert.deepEqual(rotated[0], rotated[1]);
      });
      assert.equal(refreshes, 1);
      assert.equal((await client.logout()).revoked, true);
      assert.equal(await client.registered(), true);
      assert.equal(await secondary.session(), null);
      assert.deepEqual(await a.read(), primary);
      await client.logout(true);
      assert.deepEqual(await registeredIds(dir), ["default"]);
      assert.deepEqual(await a.read(), primary);
      for (const file of readdirSync(dir))
        assert.doesNotMatch(
          readFileSync(join(dir, file), "utf8"),
          /access-default|refresh-work|client-work|subject-work|next-refresh/,
        );
    } finally {
      await a.write(null);
      await b.write(null);
      rmSync(dir, { recursive: true, force: true });
    }
  },
);
test("retiring a profile while a tool block is buffered cannot finalize that tool", async () => {
  const message = {
    type: "response.completed",
    response: {
      status: "completed",
      output: [
        {
          type: "function_call",
          call_id: "call-1",
          name: "read",
          arguments: "{}",
        },
      ],
    },
  };
  const c = new Catalog(
    async () => ({ scope: "first", access: "fixture" }),
    async (_, init) =>
      init?.method === "POST"
        ? new Response("data: " + JSON.stringify(message) + "\n\n")
        : list(),
  );
  const stream = new ConnectAdapter(false, c).stream({
    ...options,
    tools: [
      { name: "read", description: "fixture", parameters: { type: "object" } },
    ],
  });
  assert.equal((await stream.next()).value.type, "block-start");
  c.dispose();
  await assert.rejects(stream.next(), { code: "AUTH" });
});

test("provider history stays isolated by registration and excludes credential scope", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "provider-history-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const prefs = preferences(dir);
  const choice = { model: "astra", scope: "private-login" };
  for (const id of ["work", "home"]) {
    prefs.favorite(id, choice.model, true);
    prefs.setAdvisor(id, choice);
  }
  const { ticket } = prefs.reserveReview("work", choice, 0, Date.now(), {
    main: "flash", mainProvider: "commandcode", manual: false, stage: "plan", preset: "balanced",
  });
  assert.ok(ticket);
  prefs.finishReview("work", ticket, { success: true, elapsed: 8 });
  const report = prefs.advisorReport("work");
  assert.equal(report.history.recent[0].mainProvider, "commandcode");
  assert.doesNotMatch(JSON.stringify(report), /private-login/);
  assert.deepEqual(prefs.advisorReport("home").history.byPair30d, []);
});
