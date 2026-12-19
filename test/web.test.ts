import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { preferences } from "../src/plugin/preferences.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import type { IncomingMessage, ServerResponse } from "node:http";
import { admitted, controls, credential, mount } from "../src/plugin/web.ts";
import { RevisionFeed } from "../src/plugin/refresh.ts";
import {
  clearDiagnostics,
  recentDiagnostics,
  recordDiagnostic,
} from "../src/plugin/errors.ts";
import { signIn } from "../src/plugin/signin.ts";
import { authenticatedDesktop } from "../src/plugin/harness.ts";
import { Catalog } from "../src/plugin/catalog.ts";
import { account } from "../src/plugin/account.ts";
import type { Registration, Vault } from "../src/plugin/vault.ts";

const browserPeer = {};
const req = (
  origin = "http://127.0.0.1:3080",
  method = "POST",
  remoteAddress = "127.0.0.1",
) =>
  ({
    headers: { host: "127.0.0.1:3080", origin, "x-chatgpt-connect": "1" },
    socket: { remoteAddress },
    method,
  }) as unknown as IncomingMessage;
const connection = { browserPeer, admit: () => ({ peer: browserPeer }) };
test("requires authenticated Harness owner browser on loopback", () => {
  assert.equal(admitted(connection, req()), 200);
  assert.equal(
    admitted({ ...connection, admit: () => ({ rejection: 401 }) }, req()),
    401,
  );
  assert.equal(
    admitted({ ...connection, admit: () => ({ peer: {} }) }, req()),
    403,
  );
  assert.equal(
    admitted(connection, req(undefined, undefined, "192.0.2.1")),
    403,
  );
});
test("rejects cross-origin requests, missing client header and GET", () => {
  assert.equal(admitted(connection, req("https://untrusted.example")), 403);
  const missing = req();
  delete missing.headers["x-chatgpt-connect"];
  assert.equal(admitted(connection, missing), 403);
  assert.equal(admitted(connection, req(undefined, "GET")), 405);
});
const dummyAuth = {
  begin: async () => ({ status: "cancelled" as const }),
  cancel: () => {},
};
function setup(dir?: string) {
  let state: Registration | null = {
    subject: "private-subject",
    client: "private-client",
    revision: "one",
    grant: {
      account: "a•••@example.com",
      business: true,
      access: "private-access",
      refresh: "private-refresh",
      expires: Date.now() + 3600000,
    },
  };
  const vault: Vault = {
    host: "fixture",
    read: async () => state,
    write: async (data) => {
      state = data;
    },
    exclusive: (fn) => fn(),
  };
  const session = account(vault, {
    post: async () => new Response(null, { status: 400 }),
  });
  let fetches = 0;
  const catalog = new Catalog(session.session, async () => {
    fetches++;
    return Response.json({
      models: [
        {
          slug: "fixture",
          display_name: "Sample",
          visibility: "list",
          ...(dir
            ? { context_window: 1024, supported_reasoning_levels: ["low"] }
            : {}),
        },
        { slug: "hidden", visibility: "hide" },
      ],
    });
  });
  if (dir) catalog.options = () => preferences(dir).options("work");
  const ui = controls(
    dummyAuth,
    catalog,
    async () => session,
    undefined,
    undefined,
    dir ? { id: "work", dir } : undefined,
  );
  return { ui, catalog, session, fetches: () => fetches };
}
test("views exclude grants, raw identifiers and hidden models", async () => {
  const { ui, fetches } = setup();
  const view = await ui.action("status");
  assert.equal(view.account, "a•••@example.com");
  assert.equal(view.models.length, 1);
  assert.doesNotMatch(JSON.stringify(view), /private-|hidden/);
  await ui.action("status");
  assert.equal(fetches(), 1);
  await ui.action("sync");
  assert.equal(fetches(), 2);
});
test("logout warns on failed revocation, forget removes registration", async () => {
  const { ui } = setup();
  assert.equal((await ui.action("logout")).revoked, false);
  assert.equal((await ui.action("status")).registered, true);
  await ui.action("forget");
  assert.equal((await ui.action("status")).registered, false);
});
test("refuses invalid actions and unlisted test models", async () => {
  const { ui, fetches } = setup();
  await assert.rejects(ui.action("test", "other"), { code: "UNKNOWN_MODEL" });
  await assert.rejects(ui.action("bad"), { code: "INVALID_REQUEST" });
  assert.equal(fetches(), 1);
});
test("sign-in failure details never reach the user interface", async () => {
  const ui = controls(
    {
      ...dummyAuth,
      begin: async () => {
        throw Error("sensitive data");
      },
    },
    new Catalog(async () => null),
  );
  assert.deepEqual(await ui.action("login"), {
    connected: false,
    pending: false,
    models: [],
    url: undefined,
    error: "SIGN_IN",
  });
});
test("new Harness peers require an active cookie owner, local authority and same-origin browser", () => {
  const owner = { principal: { kind: "owner" } };
  const request = req();
  request.headers.cookie = "fixture";
  const strict = {
    ...connection,
    admit: () => {
      throw Error("unexpected legacy admission");
    },
  };
  assert.equal(admitted(strict, request, owner), 200);
  assert.equal(admitted(strict, request, { principal: { kind: "user" } }), 403);
  assert.equal(
    admitted(strict, request, { ...owner, signal: AbortSignal.abort() }),
    403,
  );
  assert.equal(admitted(strict, req(), owner), 403);
  request.headers.authorization = "Bearer fixture";
  assert.equal(admitted(strict, request, owner), 403);
  delete request.headers.authorization;
  request.headers["sec-fetch-site"] = "cross-site";
  assert.equal(admitted(strict, request, owner), 403);
  delete request.headers["sec-fetch-site"];
  request.headers.host = "other.example";
  request.headers.origin = "http://other.example";
  assert.equal(admitted(strict, request, owner), 403);
});
test("only host-bound local desktop owners can send settings without Origin", () => {
  const owner = { principal: { kind: "owner" } };
  const desktop = (peer: object) => peer === owner;
  const request = req();
  request.headers.cookie = "fixture";
  delete request.headers.origin;
  const check = () => admitted(connection, request, owner, desktop);
  assert.equal(check(), 403);
  request.headers["x-chatgpt-desktop"] = "1";
  assert.equal(check(), 200);
  assert.equal(admitted(connection, request), 403);
  assert.equal(admitted(connection, request, owner), 403);
  assert.equal(admitted(connection, request, { ...owner }, desktop), 403);
  assert.equal(
    admitted(connection, request, { principal: { kind: "user" } }, () => true),
    403,
  );
  for (const origin of ["", "null", "https://other.example"]) {
    request.headers.origin = origin;
    assert.equal(check(), 403);
  }
  delete request.headers.origin;
  request.headers["sec-fetch-site"] = "cross-site";
  assert.equal(check(), 403);
  delete request.headers["sec-fetch-site"];
  delete request.headers.cookie;
  assert.equal(check(), 403);
});
test("desktop settings require the same authenticated owner without a DeviceHub binding", () => {
  const owner = { principal: { kind: "owner" } };
  const request = req();
  delete request.headers.origin;
  request.headers["x-chatgpt-desktop"] = "1";
  request.headers.cookie = "dsh-desktop-session=fixture";
  const host = {
    ...connection,
    admit: ({ headers }: IncomingMessage) =>
      headers.cookie === "dsh-desktop-session=fixture" ? { peer: owner } : { rejection: 401 },
  };
  const check = (peer = owner) => admitted(host, request, peer, (p) =>
    authenticatedDesktop(host, request, p));
  assert.equal(check(), 200);
  assert.equal(check({ ...owner }), 403);
  assert.equal(authenticatedDesktop(connection, request, owner), false);
  for (const cookie of ["dsh-desktop-session=invalid", "browser=fixture", "dsh-desktop-session=fixture; other=1"]) {
    request.headers.cookie = cookie;
    assert.equal(check(), 403);
  }
});
test("doctor checks discovery without including account details or inference", async () => {
  const { ui, fetches } = setup();
  const { report } = await ui.action("doctor");
  assert.equal(fetches(), 1);
  assert.equal(report?.count, 1);
  assert.deepEqual(Object.values(report!.checks), Array(6).fill("ok"));
  assert.deepEqual(report?.features, {
    login: true,
    images: false,
    switching: false,
  });
  assert.doesNotMatch(
    JSON.stringify(report),
    /private|fixture|@|example|https?:/,
  );
  await ui.action("logout");
  const next = (await ui.action("doctor")).report;
  assert.equal(next?.error, "LOGIN_REQUIRED");
  assert.equal(next?.checks.models, "skipped");
  assert.equal(fetches(), 1);
});
test("a locked keyring has its own diagnostic stage", async () => {
  const ui = controls(dummyAuth, new Catalog(async () => null), async () => {
    throw Error("private keyring details");
  });
  const { report } = await ui.action("doctor");
  assert.equal(report?.error, "KEYRING");
  assert.equal(report?.checks.login, "skipped");
  assert.doesNotMatch(JSON.stringify(report), /private/);
});
for (const code of [
  "ACCOUNT_MISMATCH",
  "LOGIN_TIMEOUT",
  "PLAN_NOT_GRANTED",
  "PLAN_RESIDENCY_RESTRICTED",
  "SESSION_BUSY",
  "TRANSPORT",
  "REFRESH_FAILED",
]) {
  test("web login preserves public code " + code, async () => {
    const ui = controls(
      {
        ...dummyAuth,
        begin: async () => {
          throw Error(code);
        },
      },
      new Catalog(async () => null),
    );
    assert.equal((await ui.action("login")).error, code);
  });
}
test("unknown diagnostic details including arbitrary codes are never echoed", async () => {
  const ui = controls(dummyAuth, new Catalog(async () => null), async () => {
    throw Object.assign(Error("private-subject"), { code: "private-access" });
  });
  const report = (await ui.action("doctor")).report;
  assert.equal(report?.error, "KEYRING");
  assert.doesNotMatch(JSON.stringify(report), /private-/);
});

test("model settings validate the raw catalog and reconfigure without network refresh", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "web-settings-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const { ui, fetches } = setup(dir);
  const configure = (value: unknown) =>
    ui.action(
      "configure",
      "fixture",
      undefined,
      undefined,
      undefined,
      JSON.stringify(value),
    );
  await assert.rejects(configure({ context: 512 }), /STALE/);
  assert.equal(fetches(), 0);
  await ui.action("status");
  for (const value of [
    { context: 1025 },
    { context: 0 },
    { context: 4.2 },
    { context: "100" },
    { effort: "high" },
    { image: true },
    null,
  ])
    await assert.rejects(configure(value), /INVALID_MODEL_OPTIONS/);
  assert.equal(preferences(dir).options("work").size, 0);
  const changed = (await configure({ context: 512, effort: "low" })).models[0];
  assert.equal(changed.context, 512);
  assert.equal(changed.limit, 1024);
  assert.equal(changed.effort, "low");
  assert.equal((await configure({ context: 800 })).models[0].context, 800);
  assert.equal((await configure({})).models[0].context, 1024);
  assert.equal(fetches(), 1);
});

test("forget invalidates the catalog even when SQLite cleanup rolls back", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "connect-forget-"));
  const { catalog, session } = setup(dir);
  const prefs = preferences(dir, true);
  t.after(() => {
    catalog.dispose();
    prefs.close();
    rmSync(dir, { recursive: true, force: true });
  });
  prefs.rename("work", "local");
  prefs.replaceAccountMeta([{ id: "work", connected: true }]);
  const db = new DatabaseSync(join(dir, "preferences.sqlite"));
  try {
    db.exec(
      "CREATE TRIGGER fail_cleanup BEFORE DELETE ON prefs BEGIN SELECT RAISE(ABORT,'cleanup failed'); END;",
    );
  } finally {
    db.close();
  }
  const ui = controls(
    dummyAuth,
    catalog,
    async () => session,
    undefined,
    undefined,
    { id: "work", dir, agents: { list: () => [] } },
    prefs,
  );
  await catalog.snapshot();
  assert.ok(catalog.advertised("fixture"));
  await assert.rejects(ui.action("forget"), /cleanup failed/);
  assert.equal(await session.registered(), false);
  assert.equal(prefs.read("work").alias, "local");
  assert.equal(catalog.advertised("fixture"), undefined);
  assert.deepEqual(prefs.accountMeta(), []);
  await assert.rejects(catalog.prepare("fixture"), { code: "AUTH" });
});

test("connected panel status reads the vault once instead of twice", async () => {
  let reads = 0;
  const state: Registration = {
    subject: "s",
    client: "c",
    revision: "r",
    grant: {
      account: "a•••@example.com",
      business: true,
      access: "access-token",
      refresh: "refresh-token",
      expires: Date.now() + 3600000,
    },
  };
  const vault: Vault = {
    host: "fixture",
    read: async () => {
      reads++;
      return state;
    },
    write: async () => {},
    exclusive: (fn) => fn(),
  };
  const session = account(vault);
  const catalog = new Catalog(session.session, async () =>
    Response.json({
      models: [{ slug: "fixture", display_name: "Sample", visibility: "list" }],
    }),
  );
  const ui = controls(dummyAuth, catalog, async () => session);
  const first = await ui.action("status");
  assert.equal(first.connected, true);
  assert.equal(first.account, "a•••@example.com");
  assert.equal(first.business, true);
  // First snapshot reads once to obtain credentials and once after network fetch.
  const afterFirst = reads;
  const second = await ui.action("status");
  assert.equal(second.connected, true);
  assert.equal(second.account, "a•••@example.com");
  assert.equal(reads - afterFirst, 1);
});

test("signIn.add rejects concurrent invocation while another sign-in is pending", async () => {
  let release!: () => void;
  const flow = signIn(
    {
      begin: () =>
        new Promise((resolve) => {
          release = () => resolve({ status: "cancelled" });
        }),
      cancel: () => release(),
    },
    credential,
    { id: "default" },
  );
  const pending = flow.login();
  await assert.rejects(flow.add("work", false), /INVALID_REQUEST/);
  flow.cancel();
  await pending;
});

test("granular panel locks allow settings edits during a slow probe while blocking concurrent probes and auth", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "panel-locks-"));
  let releaseProbe!: () => void;
  const state: Registration = {
    subject: "s",
    client: "c",
    revision: "r",
    grant: {
      account: "a•••@example.com",
      business: false,
      access: "access-token",
      refresh: "refresh-token",
      expires: Date.now() + 3600000,
    },
  };
  const vault: Vault = {
    host: "fixture",
    read: async () => state,
    write: async () => {},
    exclusive: (fn) => fn(),
  };
  const session = account(vault);
  const catalog = new Catalog(session.session, async (url) => {
    if (String(url).endsWith("/models"))
      return Response.json({
        models: [{ slug: "fixture", display_name: "Sample", visibility: "list" }],
      });
    await new Promise<void>((resolve) => {
      releaseProbe = resolve;
    });
    return new Response(
      'data: {"type":"response.completed","response":{"status":"completed","output":[{"type":"message","content":[{"type":"output_text","text":"OK"}]}]}}\n\n',
      { headers: { "content-type": "text/event-stream" } },
    );
  });
  const prefs = preferences(dir, true);
  t.after(() => {
    catalog.dispose();
    prefs.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const ui = controls(
    dummyAuth,
    catalog,
    async () => session,
    undefined,
    undefined,
    { id: "work", dir, agents: { list: () => [] } },
    prefs,
  );
  await ui.action("status");
  const probing = ui.action("test", "fixture");
  while (!releaseProbe) await new Promise((r) => setTimeout(r, 5));
  // Settings mutations succeed while a probe is running.
  await ui.action("favorite", "fixture");
  assert.deepEqual(prefs.read("work").favorites, ["fixture"]);
  // Second probe and auth mutations are blocked during probe.
  await assert.rejects(ui.action("test", "fixture"), /Busy/);
  await assert.rejects(ui.action("logout"), /Busy/);
  releaseProbe();
  await probing;
});

test("diagnostic ring buffer bounds entries, redacts private text and surfaces in doctor reports", async () => {
  clearDiagnostics();
  for (let i = 0; i < 60; i++) {
    recordDiagnostic(
      "test.stage",
      Object.assign(Error("private-secret-" + i), { code: "RATE_LIMIT" }),
    );
  }
  const all = recentDiagnostics(60);
  assert.equal(all.length, 50);
  assert.equal(all.at(-1)?.code, "RATE_LIMIT");
  assert.doesNotMatch(JSON.stringify(all), /private-secret/);
  const { ui } = setup();
  const { report } = await ui.action("doctor");
  assert.ok(report?.recent && report.recent.length > 0);
  assert.doesNotMatch(JSON.stringify(report), /private-secret/);
  clearDiagnostics();
});

test("SSE events stream closes on revisions.close() and handles pre-stream sample errors without ERR_HTTP_HEADERS_SENT", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "sse-web-"));
  const prefs = preferences(dir, true);
  t.after(() => {
    prefs.close();
    rmSync(dir, { recursive: true, force: true });
  });
  let handler!: (
    req: IncomingMessage,
    res: ServerResponse,
    peer?: { signal?: AbortSignal },
  ) => Promise<void>;
  let rev = 1;
  let shouldThrow = false;
  const revisions = new RevisionFeed(() => {
    if (shouldThrow) throw Error("SESSION_CHANGED");
    return rev;
  }, "work");
  let cleanup: (() => void) | undefined;
  mount(
    {
      authorization: dummyAuth as any,
      get: () => undefined,
      connection,
      webServer: {
        register(route) {
          handler = route.handler;
          return () => {};
        },
      },
      effect(fn) {
        cleanup = fn();
      },
    },
    new Catalog(),
    {
      accountId: "work",
      credential,
      manager: async () =>
        ({
          status: async () => ({ connected: false }),
          registered: async () => false,
        }) as any,
      session: async () => null,
    },
    () => true,
    prefs,
    revisions,
  );
  t.after(() => cleanup?.());

  function fakeRes() {
    const emitter = new EventEmitter();
    const writes: string[] = [];
    let status = 200;
    const res = Object.assign(emitter, {
      destroyed: false,
      headersSent: false,
      writableEnded: false,
      setHeader() {},
      writeHead(code: number) {
        if (res.headersSent) throw Error("ERR_HTTP_HEADERS_SENT");
        res.headersSent = true;
        status = code;
        return res;
      },
      write(chunk: string) {
        writes.push(chunk);
        return true;
      },
      end(chunk?: string) {
        if (chunk) writes.push(chunk);
        res.writableEnded = true;
        return res;
      },
    });
    return { res: res as unknown as ServerResponse, writes, status: () => status };
  }

  const sseReq = {
    headers: {
      host: "127.0.0.1:3080",
      origin: "http://127.0.0.1:3080",
      "x-chatgpt-connect": "1",
      "x-connect-action": "events",
      "x-connect-account": "work",
      accept: "text/event-stream",
    },
    socket: { remoteAddress: "127.0.0.1" },
    method: "POST",
  } as unknown as IncomingMessage;

  shouldThrow = true;
  const errRes = fakeRes();
  await handler(sseReq, errRes.res);
  assert.equal(errRes.status(), 409);
  assert.deepEqual(JSON.parse(errRes.writes.join("")), {
    error: "SESSION_CHANGED",
  });

  shouldThrow = false;
  const liveRes = fakeRes();
  const running = handler(sseReq, liveRes.res);
  await new Promise((r) => setTimeout(r, 10));
  rev = 2;
  revisions.sample();
  assert.match(liveRes.writes.join(""), /"revision":2/);
  revisions.close();
  await running;
  assert.equal(liveRes.res.writableEnded, true);
});

test("SSE events stream cleans up on res.write() error, socket error event, and 16-subscriber cap", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "sse-err-"));
  const prefs = preferences(dir, true);
  t.after(() => {
    prefs.close();
    rmSync(dir, { recursive: true, force: true });
  });
  let handler!: (
    req: IncomingMessage,
    res: ServerResponse,
  ) => Promise<void>;
  let rev = 1;
  const revisions = new RevisionFeed(() => rev, "work");
  let cleanup: (() => void) | undefined;
  mount(
    {
      authorization: dummyAuth as any,
      get: () => undefined,
      connection,
      webServer: {
        register(route) {
          handler = route.handler;
          return () => {};
        },
      },
      effect(fn) {
        cleanup = fn();
      },
    },
    new Catalog(),
    {
      accountId: "work",
      credential,
      manager: async () =>
        ({
          status: async () => ({ connected: false }),
          registered: async () => false,
        }) as any,
      session: async () => null,
    },
    () => true,
    prefs,
    revisions,
  );
  t.after(() => {
    revisions.close();
    cleanup?.();
  });

  function makeRes(throwOnWrite?: boolean) {
    const emitter = new EventEmitter();
    const writes: string[] = [];
    let status = 200;
    const res = Object.assign(emitter, {
      destroyed: false,
      headersSent: false,
      writableEnded: false,
      setHeader() {},
      writeHead(code: number) {
        if (res.headersSent) throw Error("ERR_HTTP_HEADERS_SENT");
        res.headersSent = true;
        status = code;
        return res;
      },
      write(chunk: string) {
        if (throwOnWrite) throw Error("ERR_STREAM_DESTROYED");
        writes.push(chunk);
        return true;
      },
      end(chunk?: string) {
        if (chunk) writes.push(chunk);
        res.writableEnded = true;
        return res;
      },
    });
    return {
      emitter,
      res: res as unknown as ServerResponse,
      writes,
      status: () => status,
    };
  }

  const sseReq = {
    headers: {
      host: "127.0.0.1:3080",
      origin: "http://127.0.0.1:3080",
      "x-chatgpt-connect": "1",
      "x-connect-action": "events",
      "x-connect-account": "work",
      accept: "text/event-stream",
    },
    socket: { remoteAddress: "127.0.0.1" },
    method: "POST",
  } as unknown as IncomingMessage;

  // (a) Initial synchronous res.write() throw exits cleanly without leaking error listener
  const broken = makeRes(true);
  await handler(sseReq, broken.res);
  assert.equal(broken.emitter.listenerCount("error"), 0);

  // (b) Mid-stream socket error event closes stream and detaches listener
  const sockErr = makeRes();
  const runningErr = handler(sseReq, sockErr.res);
  await new Promise((r) => setTimeout(r, 10));
  sockErr.emitter.emit("error", Error("ECONNRESET"));
  await runningErr;
  assert.equal(sockErr.emitter.listenerCount("error"), 0);

  // (c) 17th subscriber at cap receives UNAVAILABLE JSON without leaking error listener
  const holders = Array.from({ length: 16 }, () => makeRes());
  const holderRuns = holders.map((h) => handler(sseReq, h.res));
  await new Promise((r) => setTimeout(r, 10));
  const overflow = makeRes();
  await handler(sseReq, overflow.res);
  assert.equal(overflow.status(), 503);
  assert.deepEqual(JSON.parse(overflow.writes.join("")), { error: "UNAVAILABLE" });
  assert.equal(overflow.emitter.listenerCount("error"), 0);
  revisions.close();
  await Promise.all(holderRuns);
});
