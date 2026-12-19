import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { account } from "../src/plugin/account.ts";
import { keyring, type Registration, type Vault } from "../src/plugin/vault.ts";
import { listen } from "../src/plugin/auth.ts";

function memory(): Vault {
  let state: Registration | null = null;
  let queue = Promise.resolve();
  return {
    host: "mock",
    read: async () => state,
    write: async (r) => {
      state = r;
    },
    exclusive(fn) {
      const done = queue.then(fn);
      queue = done.then(
        () => {},
        () => {},
      );
      return done;
    },
  };
}
async function consent(url: string) {
  const params = new URL(url).searchParams;
  const cb = new URL(params.get("redirect_uri")!);
  cb.searchParams.set("state", params.get("state")!);
  cb.searchParams.set("code", "example");
  if (params.get("client_id") === "dynamic_agent_client")
    cb.searchParams.set("client_id", "registered");
  else {
    assert.equal(params.get("client_id"), "registered");
    assert.equal(params.has("agent_name_hint"), false);
  }
  assert.equal((await fetch(cb)).status, 200);
}
function fixture(store = memory()) {
  const events: string[] = [];
  const options = {
    sub: "alice",
    scope: "resource.invoke chatgpt.tokens.use.direct",
    ttl: 3600,
    refreshStatus: 200,
    revokeStatus: 200,
  };
  const manager = account(store, {
    delay: async () => {},
    verify: async () => ({
      sub: options.sub,
      "https://api.openai.com/auth": { chatgpt_plan_type: "business" },
    }),
    post: async (path, fields) => {
      assert.equal(fields.client_id, "registered");
      if (path === "revoke") {
        events.push("revoke:" + fields.token);
        return new Response(null, { status: options.revokeStatus });
      }
      events.push(fields.grant_type);
      if (fields.grant_type === "refresh_token") {
        assert.equal(fields.refresh_token, "mock-refresh");
        if (options.refreshStatus !== 200)
          return Response.json(
            { error: "invalid_grant" },
            { status: options.refreshStatus },
          );
        return Response.json({
          access_token: "rotated-access",
          refresh_token: "rotated-refresh",
          expires_in: 3600,
          token_type: "bearer",
        });
      }
      return Response.json({
        access_token: "mock-access",
        refresh_token: "mock-refresh",
        scope: options.scope,
        expires_in: options.ttl,
        id_token: "mock-id",
        token_type: "Bearer",
      });
    },
  });
  return { manager, events, options, store };
}
test("discard unused exchange and revoke bodies before returning or retrying", async () => {
  const { manager, store } = fixture();
  const events: string[] = [];
  const statuses = [503, 503, 200];
  const client = account(store, {
    post: async (path) => {
      const status = statuses.shift();
      events.push(path);
      return new Response(
        new ReadableStream({
          cancel() {
            events.push("cancel:" + status);
          },
        }),
        { status },
      );
    },
    delay: async () => {
      events.push("delay");
    },
  });
  await assert.rejects(client.login(consent), /EXCHANGE_FAILED/);
  assert.deepEqual(events, ["token", "cancel:503"]);
  await manager.login(consent);
  assert.equal((await client.logout()).revoked, true);
  assert.deepEqual(events.slice(2), [
    "revoke",
    "cancel:503",
    "delay",
    "revoke",
    "cancel:200",
  ]);
});

test("login, redacted status, logout and reauthorization", async () => {
  const { manager, events, store } = fixture();
  assert.deepEqual(await manager.status(), { connected: false });
  await manager.login(consent);
  assert.equal((await manager.status()).business, true);
  assert.doesNotMatch(
    JSON.stringify(await manager.status()),
    /alice|mock-|registered/,
  );
  await assert.rejects(manager.login(consent), /ALREADY_CONNECTED/);
  assert.equal((await manager.logout()).revoked, true);
  assert.equal((await store.read())?.grant, undefined);
  await manager.login(consent);
  await manager.logout(true);
  assert.equal(await store.read(), null);
  assert.deepEqual(events, [
    "authorization_code",
    "revoke:mock-refresh",
    "authorization_code",
    "revoke:mock-refresh",
  ]);
});
test("one rotating refresh across concurrent requests", async () => {
  const { manager, events, options } = fixture();
  options.ttl = 1;
  await manager.login(consent);
  assert.deepEqual(await Promise.all([manager.access(), manager.access()]), [
    "rotated-access",
    "rotated-access",
  ]);
  await manager.logout();
  assert.deepEqual(events, [
    "authorization_code",
    "refresh_token",
    "revoke:rotated-refresh",
  ]);
});
test("rollback when Harness commit fails", async () => {
  const { manager, store, events } = fixture();
  await assert.rejects(
    manager.login(consent, undefined, async () => {
      throw Error("commit");
    }),
    /commit/,
  );
  assert.equal(await store.read(), null);
  assert.equal(events.at(-1), "revoke:mock-refresh");
});
test("plan consent and verified subject enforced", async () => {
  const { manager, options, store } = fixture();
  await manager.login(consent);
  await manager.logout();
  options.sub = "bob";
  await assert.rejects(manager.login(consent), /ACCOUNT_MISMATCH/);
  options.sub = "alice";
  options.scope = "openid";
  await assert.rejects(manager.login(consent), /PLAN_NOT_GRANTED/);
  assert.equal((await store.read())?.grant, undefined);
});
test("invalid grant clears session but transient failure preserves it", async () => {
  const { manager, options, store } = fixture();
  options.ttl = 30;
  await manager.login(consent);
  options.refreshStatus = 503;
  await assert.rejects(manager.status(), /REFRESH_FAILED/);
  assert.ok((await store.read())?.grant);
  options.refreshStatus = 400;
  await assert.rejects(manager.access(), /LOGIN_REQUIRED/);
  assert.deepEqual(await manager.status(), { connected: false });
});
test("unsuccessful revocation warns after retry and clears tokens", async () => {
  const { manager, events, options } = fixture();
  await manager.login(consent);
  options.revokeStatus = 503;
  assert.equal((await manager.logout()).revoked, false);
  assert.deepEqual(events.slice(1), [
    "revoke:mock-refresh",
    "revoke:mock-refresh",
  ]);
  assert.deepEqual(await manager.status(), { connected: false });
});
test("cancellation stops an outstanding sign-in", async () => {
  const { manager, events } = fixture();
  const controller = new AbortController();
  await assert.rejects(
    manager.login(() => controller.abort(), controller.signal),
    /LOGIN_CANCELLED/,
  );
  assert.deepEqual(events, []);
});
test("callback cannot replace issued client", async () => {
  const { pending, result } = await listen("mock", 2000, "old");
  const check = assert.rejects(result, /CONSENT_INCOMPLETE/);
  await fetch(
    pending.redirect + "?code=example&client_id=other&state=" + pending.state,
  );
  await check;
});
test("browser launch failure closes callback", async () => {
  const { manager } = fixture();
  await assert.rejects(
    manager.login(() => {
      throw Error("browser");
    }),
    /browser/,
  );
});
test(
  "real OS keyring persists across independent clients and serializes rotation",
  { skip: process.env.TEST_KEYRING !== "1" },
  async () => {
    const dir = mkdtempSync(join(tmpdir(), "chatgpt-vault-"));
    const store = await keyring(dir);
    try {
      const a = fixture(store),
        b = fixture(await keyring(dir));
      a.options.ttl = 1;
      await a.manager.login(consent);
      assert.deepEqual(
        await Promise.all([a.manager.access(), b.manager.access()]),
        ["rotated-access", "rotated-access"],
      );
      assert.equal(
        [...a.events, ...b.events].filter((x) => x === "refresh_token").length,
        1,
      );
      await b.manager.logout(true);
      assert.equal(await store.read(), null);
    } finally {
      await store.write(null);
      rmSync(dir, { force: true, recursive: true });
    }
  },
);
test("a terminal nested refresh error requires fresh authorization", async () => {
  const { manager, store, options } = fixture();
  options.ttl = 20;
  await manager.login(consent);
  const second = account(store, {
    post: async () =>
      Response.json(
        { error: { code: "refresh_token_reused" } },
        { status: 401 },
      ),
  });
  await assert.rejects(second.status(), /LOGIN_REQUIRED/);
  assert.deepEqual(await manager.status(), { connected: false });
});
test("two sign-ins cannot overwrite each other", async () => {
  const { manager, events } = fixture();
  await assert.rejects(
    manager.login(async (url) => {
      await manager.login(consent);
      await consent(url);
    }),
    /SESSION_CHANGED/,
  );
  assert.deepEqual(events, ["authorization_code"]);
  assert.equal((await manager.status()).connected, true);
});
test("already aborted requests do not open a browser", async () => {
  const { manager } = fixture();
  let opened = false;
  await assert.rejects(
    manager.login(() => {
      opened = true;
    }, AbortSignal.abort()),
    { name: "AbortError" },
  );
  assert.equal(opened, false);
});
test("two 401 handlers rotate once and cannot rotate a replacement account", async () => {
  const { manager, events } = fixture();
  await manager.login(consent);
  const prior = (await manager.session())!;
  const both = await Promise.all([
    manager.session(prior),
    manager.session(prior),
  ]);
  assert.equal(both[0]?.access, "rotated-access");
  assert.deepEqual(both[0], both[1]);
  await manager.logout(true);
  await manager.login(consent);
  await assert.rejects(manager.session(prior), /SESSION_CHANGED/);
  assert.equal(events.filter((x) => x === "refresh_token").length, 1);
});

for (const failure of [
  "identity",
  "permission",
  "commit",
  "revocation",
  "success",
]) {
  test("production login cleanup and redaction on " + failure, async () => {
    const store = memory(),
      events: string[] = [];
    const manager = account(store, {
      delay: async () => {},
      verify: async () => {
        if (failure === "identity") throw Error("IDENTITY");
        return { sub: "private-user" };
      },
      post: async (path, fields) => {
        events.push(path);
        assert.equal(fields.client_id, "registered");
        if (path === "revoke") {
          assert.equal(fields.token, "private-refresh");
          return new Response(null, {
            status: failure === "revocation" ? 503 : 200,
          });
        }
        assert.equal(fields.code, "example");
        return Response.json({
          id_token: "fake",
          access_token: "private-access",
          refresh_token: "private-refresh",
          expires_in: 3600,
          token_type: "bearer",
          scope:
            failure === "permission"
              ? "openid"
              : "resource.invoke chatgpt.tokens.use.direct",
        });
      },
    });
    const operation = manager.login(consent, undefined, async () => {
      if (failure === "commit") throw Error("COMMIT");
    });
    if (["identity", "permission", "commit"].includes(failure)) {
      await assert.rejects(operation, /IDENTITY|PLAN_NOT_GRANTED|COMMIT/);
    } else {
      assert.doesNotMatch(JSON.stringify(await operation), /private-/);
      assert.equal(
        (await manager.logout(true)).revoked,
        failure !== "revocation",
      );
    }
    assert.deepEqual(
      events,
      failure === "revocation"
        ? ["token", "revoke", "revoke"]
        : ["token", "revoke"],
    );
    assert.equal(await store.read(), null);
  });
}

test("invalid token response bodies retain a public error and never replace the grant", async () => {
  const { store, manager, options } = fixture();
  const malformed = (body: string) =>
    account(store, { post: async () => new Response(body) });
  for (const body of ["null", "{", "[]"]) {
    await assert.rejects(
      malformed(body).login(consent),
      /^Error: TOKEN_INVALID$/,
    );
    assert.equal(await store.read(), null);
  }
  options.ttl = 30;
  await manager.login(consent);
  const original = await store.read();
  for (const body of ["null", "{", "[]"]) {
    await assert.rejects(malformed(body).status(), /^Error: TOKEN_INVALID$/);
    assert.deepEqual(await store.read(), original);
  }
  for (const [name, code] of [
    ["TimeoutError", "TIMEOUT"],
    ["NetworkError", "TRANSPORT"],
  ]) {
    const broken = account(store, {
      post: async () =>
        new Response(
          new ReadableStream({
            start(controller) {
              controller.error(new DOMException("fixture", name));
            },
          }),
        ),
    });
    await assert.rejects(broken.status(), { message: code });
    assert.deepEqual(await store.read(), original);
  }
});

for (const revokeStatus of [200, 503]) {
  test(
    "failed rotation write disconnects the prior grant after revoke HTTP " +
      revokeStatus,
    async () => {
      const db = memory();
      let rejectedWrites = 0;
      const { manager, options, events } = fixture({
        ...db,
        async write(record) {
          if (record?.grant?.refresh === "rotated-refresh") {
            rejectedWrites++;
            throw Error("KEYRING");
          }
          await db.write(record);
        },
      });
      options.revokeStatus = revokeStatus;
      await manager.login(consent);
      const prior = await manager.session();
      const before = await db.read();
      assert.ok(prior && before?.grant);
      await assert.rejects(manager.session(prior), {
        message: revokeStatus === 200 ? "KEYRING" : "REVOCATION_UNCONFIRMED",
      });
      assert.equal(rejectedWrites, 1);
      const after = await db.read();
      assert.ok(after);
      assert.equal(after.client, before.client);
      assert.equal(after.subject, before.subject);
      assert.notEqual(after.revision, before.revision);
      assert.equal(after.grant, undefined);
      assert.equal(await manager.session(), null);
      await assert.rejects(manager.access(), { message: "LOGIN_REQUIRED" });
      assert.deepEqual(events, [
        "authorization_code",
        "refresh_token",
        "revoke:rotated-refresh",
        ...(revokeStatus === 503 ? ["revoke:rotated-refresh"] : []),
      ]);
    },
  );
}

test("cancelling during a queued vault read never launches the browser", async () => {
  const store = memory();
  const { manager, events } = fixture(store);
  const controller = new AbortController();
  let release!: () => void;
  const held = store.exclusive(
    () =>
      new Promise<void>((resolve) => {
        release = resolve;
      }),
  );
  await Promise.resolve();
  let opened = false;
  const pending = manager.login(() => {
    opened = true;
  }, controller.signal);
  controller.abort();
  release();
  await held;
  await assert.rejects(pending, /LOGIN_CANCELLED/);
  assert.equal(opened, false);
  assert.deepEqual(events, []);
  assert.equal(await store.read(), null);
});

test("failed reauthorization restores the exact signed-out registration and permits another login", async () => {
  const { manager, store, events } = fixture();
  await manager.login(consent);
  await manager.logout();
  const before = structuredClone(await store.read());
  assert.ok(before);
  assert.equal(before.grant, undefined);
  const failure = new Error("Harness commit failed");
  const start = events.length;
  await assert.rejects(
    manager.login(consent, undefined, async () => {
      const pending = await store.read();
      assert.ok(pending?.grant);
      assert.notEqual(pending.revision, before.revision);
      throw failure;
    }),
    (error) => error === failure,
  );
  assert.deepEqual(events.slice(start), [
    "authorization_code",
    "revoke:mock-refresh",
  ]);
  assert.deepEqual(await store.read(), before);
  assert.equal(await manager.registered(), true);
  assert.equal(await manager.session(), null);
  await manager.login(async (url) => {
    assert.equal(new URL(url).searchParams.get("client_id"), before.client);
    await consent(url);
  });
  assert.equal((await manager.status()).connected, true);
  assert.notEqual((await store.read())?.revision, before.revision);
});

test("failed rollback on commit error preserves the original error and does not revoke the persisted grant", async () => {
  const { manager, events, store } = fixture();
  const origWrite = store.write.bind(store);
  let writes = 0;
  store.write = async (value) => {
    writes++;
    if (writes === 2) throw Error("KEYRING");
    return origWrite(value);
  };
  await assert.rejects(
    manager.login(consent, undefined, async () => {
      throw Error("COMMIT_BOOM");
    }),
    /COMMIT_BOOM/,
  );
  assert.deepEqual(events, ["authorization_code"]);
  assert.equal((await store.read())?.grant?.refresh, "mock-refresh");
});
