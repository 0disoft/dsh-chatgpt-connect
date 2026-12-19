import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { preferences } from "../src/plugin/preferences.ts";
import { currentSchemaVersion, database } from "../src/plugin/database.ts";
import { schema } from "../src/plugin/meter.ts";
import { Catalog } from "../src/plugin/catalog.ts";
import { watchPreferences } from "../src/plugin/refresh.ts";
import { transition, initialState } from "../src/client/connectionState.ts";
import {
  parseRequest,
  requestHeaders,
  rankModels,
} from "../src/plugin/contract.ts";
function setup(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "cgpc-16-")),
    path = join(dir, "preferences.sqlite");
  const a = preferences(dir, true),
    b = preferences(dir, true);
  t.after(() => {
    a.close();
    b.close();
    rmSync(dir, { force: true, recursive: true });
  });
  return { dir, path, a, b };
}
const ok = { outcome: "completed", elapsedMs: 5 } as const;
test("unversioned registration, model, history and selection survive migration and legacy writes", (t) => {
  const { a, b, path } = setup(t);
  const old = new DatabaseSync(path);
  try {
    old.exec(`${schema}
 CREATE TABLE prefs(id TEXT PRIMARY KEY,alias TEXT,favorites TEXT,recent TEXT);
 CREATE TABLE cli(name TEXT PRIMARY KEY,account TEXT);
 CREATE TABLE model_options(id TEXT,model TEXT,cap INTEGER,effort TEXT,PRIMARY KEY(id,model));
 INSERT INTO prefs VALUES('work','업무','["m"]','["n"]');
 INSERT INTO cli VALUES('web','work');
 INSERT INTO model_options VALUES('work','m',512,'low');
 INSERT INTO usage_daily VALUES('work','2026-01-01','m',1,1,0,0,0,1,12,2,4,2,55);`);
    assert.equal(a.cli("web"), "work");
    assert.deepEqual(a.read("work"), {
      alias: "업무",
      favorites: ["m"],
      recent: ["n"],
    });
    assert.equal(b.usage("work", 1, Date.UTC(2026, 0, 1)).totals.total, 18);
    assert.deepEqual(b.options("work").get("m"), {
      context: 512,
      effort: "low",
    });
    assert.equal(old.prepare("PRAGMA user_version").get()?.user_version, 1);
    const before = b.revision("work");
    old.exec("UPDATE model_options SET cap=256 WHERE id='work'");
    assert.ok(b.revision("work") > before);
    assert.equal(a.options("work").get("m")?.context, 256);
    assert.equal(a.revision("other"), 0);
  } finally {
    old.close();
  }
});
test("future databases fail closed and connections are reused only until disposal", (t) => {
  const { dir, path, a } = setup(t);
  const d = database(dir, true);
  const x = d.use((db) => db);
  assert.equal(
    d.use((db) => db),
    x,
  );
  x.exec("PRAGMA user_version=500");
  d.close();
  assert.throws(() => d.use(() => 0), /SESSION_CHANGED/);
  assert.throws(() => a.read("work"), /DATABASE_VERSION/);
  const check = new DatabaseSync(path);
  try {
    assert.equal(check.prepare("PRAGMA user_version").get()?.user_version, 500);
  } finally {
    check.close();
  }
});
test("failed recent write rolls back accounting and permits subsequent writes", (t) => {
  const { path, a, b } = setup(t);
  a.rename("work", "test");
  const db = new DatabaseSync(path);
  try {
    db.exec(
      "CREATE TRIGGER stop BEFORE INSERT ON prefs BEGIN SELECT RAISE(ABORT,'stop'); END;",
    );
    assert.throws(() => a.record("work", "m", ok), /stop/);
    assert.equal(b.usage("work").totals.requests, 0);
    assert.deepEqual(b.read("work").recent, []);
    db.exec("DROP TRIGGER stop");
    a.record("work", "m", ok);
    const revision = a.revision("work");
    b.record("work", "n", { ...ok, outcome: "failed" });
    assert.equal(a.revision("work"), revision);
    assert.deepEqual(a.read("work").recent, ["m"]);
    assert.equal(a.usage("work").totals.requests, 2);
  } finally {
    db.close();
  }
});
test("running profiles apply settings without refetching or extending catalog freshness", async (t) => {
  const { a, b } = setup(t);
  let gets = 0,
    events = 0;
  const c = new Catalog(
    async () => ({ scope: "one", access: "fixture" }),
    async () => {
      gets++;
      return Response.json({
        models: [
          {
            slug: "m",
            visibility: "list",
            context_window: 4000,
            supported_reasoning_levels: ["low", "high"],
          },
        ],
      });
    },
    () => events++,
  );
  c.options = () => a.options("work");
  c.revision = () => a.revision("work");
  await c.snapshot();
  const updated = c.updated;
  b.configure("other", "m", { context: 10 });
  c.syncPreferences();
  assert.equal(events, 1);
  const stop = watchPreferences(c);
  try {
    b.configure("work", "m", { context: 2000, effort: "high" });
    const start = Date.now();
    while (events < 2 && Date.now() - start < 5000)
      await new Promise((resolve) => setTimeout(resolve, 50));
    assert.ok(Date.now() - start < 5000);
    const { model } = await c.prepare("m");
    assert.equal(model.context?.contextWindow, 2000);
    assert.equal(model.reasoning?.defaultEffort, "high");
    assert.equal(c.advertised("m")?.context?.contextWindow, 4000);
    b.configure("work", "m", {});
    c.syncPreferences();
    assert.equal((await c.resolve("m")).model.context?.contextWindow, 4000);
    assert.equal(c.updated, updated);
    assert.equal(gets, 1);
  } finally {
    stop();
    c.dispose();
  }
});
test("wire contract rejects unexpected commands, stale tabs and conflicting fields", () => {
  const parse = (h: Record<string, string | string[] | undefined>) =>
    parseRequest(h, "work");
  assert.equal(
    parse(requestHeaders("rename", "work", "other", "업무")).label,
    "업무",
  );
  assert.equal(parse(requestHeaders("favorite", "work", "a/b")).model, "a/b");
  assert.throws(
    () => parse(requestHeaders("clear-usage", "other", "30")),
    /SESSION_CHANGED/,
  );
  for (const bad of [
    requestHeaders("usage", "work", "31"),
    requestHeaders("status", "work", "unexpected"),
    requestHeaders("favorite", "work", "m", "Images"),
    requestHeaders("test", "work", ""),
    { "x-connect-action": "constructor" },
    { "x-connect-action": ["status", "remove"] },
    { ...requestHeaders("test", "work", "m"), "x-connect-model": "%xx" },
  ])
    assert.throws(() => parse(bad), /INVALID_REQUEST/);
  assert.deepEqual(
    rankModels([{ id: "a" }, { id: "b" }, { id: "c" }], ["c", "c", "a"]).map(
      (m) => m.id,
    ),
    ["c", "a", "b"],
  );
});
test("client transitions preserve active account during login and reset selection on switch", () => {
  const state = {
    connected: true,
    models: [],
    pending: false,
    accountId: "work",
  };
  const prev = { ...initialState, state, query: "term", chosen: "m" };
  const adding = transition(prev, {
    type: "result",
    op: "add",
    quiet: false,
    data: { ...state, connected: false, adding: "two" },
  });
  assert.equal(adding.state?.connected, true);
  assert.equal(adding.state?.pending, true);
  const failedAdd = transition(prev, {
    type: "result",
    op: "add",
    quiet: false,
    data: {
      connected: false,
      pending: false,
      models: [],
      error: "SIGN_IN",
    },
  });
  assert.equal(failedAdd.state?.connected, true);
  assert.equal(failedAdd.state?.pending, false);
  assert.equal(failedAdd.state?.adding, undefined);
  assert.equal(failedAdd.state?.error, "SIGN_IN");
  assert.deepEqual(failedAdd.state?.models, state.models);
  assert.equal(failedAdd.chosen, prev.chosen);
  assert.equal(failedAdd.notice, prev.notice);
  const changed = transition(adding, {
    type: "result",
    op: "switch",
    quiet: false,
    data: { ...state, accountId: "two" },
  });
  assert.equal(changed.query, "");
  assert.equal(changed.chosen, "");
  const warning = transition(changed, {
    type: "result",
    op: "forget",
    quiet: false,
    data: { ...state, connected: false, revoked: false },
  });
  assert.equal(
    transition(warning, {
      type: "result",
      op: "status",
      quiet: true,
      data: { ...state, connected: false },
    }).error,
    "REVOCATION_UNCONFIRMED",
  );
});

test("SQLite automatic rollback preserves the original failure and releases the writer", (t) => {
  const { path, a, b } = setup(t);
  a.rename("work", "original");
  const db = new DatabaseSync(path);
  try {
    db.exec(`CREATE TRIGGER reject_change BEFORE INSERT ON prefs
      BEGIN SELECT RAISE(ROLLBACK, 'forced rollback of recent model'); END;`);
    assert.throws(
      () => a.record("work", "m", ok),
      /forced rollback of recent model/,
    );
    assert.equal(b.usage("work").totals.requests, 0);
    assert.deepEqual(b.read("work").recent, []);
    db.exec("DROP TRIGGER reject_change");
    a.record("work", "m", ok);
    assert.equal(b.usage("work").totals.requests, 1);
  } finally {
    db.close();
  }
});

test("schema upgrades run once and reject unknown extensions without changing rollback compatibility", (t) => {
  const { dir, path } = setup(t);
  const prefs = preferences(dir);
  prefs.rename("work", "saved");
  const db = new DatabaseSync(path);
  try {
    db.exec(
      "DROP TABLE connect_schema; DROP TRIGGER clear_receipts; DROP TABLE usage_receipts",
    );
    assert.equal(prefs.read("work").alias, "saved");
    assert.equal(db.prepare("PRAGMA user_version").get()?.user_version, 1);
    assert.equal(
      db.prepare("SELECT version FROM connect_schema").get()?.version,
      2,
    );
    assert.equal(
      db.prepare("SELECT version FROM schema_migrations WHERE version=?").get(currentSchemaVersion)?.version,
      currentSchemaVersion,
    );
    assert.equal(existsSync(path + ".v39.bak"), true);
    const exec = DatabaseSync.prototype.exec;
    const ddl: string[] = [];
    t.mock.method(
      DatabaseSync.prototype,
      "exec",
      function (this: DatabaseSync, sql: string) {
        if (/CREATE|ALTER|DROP/i.test(sql)) ddl.push(sql);
        return exec.call(this, sql);
      },
    );
    for (let n = 0; n < 5; n++)
      assert.equal(preferences(dir).read("work").alias, "saved");
    db.exec("INSERT INTO schema_migrations(version,applied_at) VALUES(99,0)");
    assert.throws(() => prefs.read("work"), /DATABASE_VERSION/);
    db.exec("DELETE FROM schema_migrations WHERE version=99");
    db.exec("UPDATE connect_schema SET version=99");
    assert.throws(() => prefs.read("work"), /DATABASE_VERSION/);
    assert.deepEqual(ddl, []);
  } finally {
    db.close();
  }
});

test("v5 migration rebuilds legacy workload_daily table safely when clear_workload trigger exists", (t) => {
  const { dir, path } = setup(t);
  const prefs = preferences(dir);
  prefs.rename("work", "saved");
  const db = new DatabaseSync(path);
  try {
    db.exec(`
      DROP TRIGGER IF EXISTS clear_workload;
      DROP TABLE IF EXISTS workload_daily;
      CREATE TABLE workload_daily(
        id TEXT NOT NULL,day TEXT NOT NULL,model TEXT NOT NULL,
        mode TEXT NOT NULL CHECK(mode IN ('text','tools','call','image','mixed','probe')),
        size TEXT NOT NULL CHECK(size IN ('small','medium','large','unknown')),
        n INTEGER NOT NULL,completed INTEGER NOT NULL,failed INTEGER NOT NULL,limited INTEGER NOT NULL,cancelled INTEGER NOT NULL,
        text_n INTEGER NOT NULL,text_ms INTEGER NOT NULL,speed_n INTEGER NOT NULL,output INTEGER NOT NULL,ms INTEGER NOT NULL,
        PRIMARY KEY(id,day,model,mode,size)) WITHOUT ROWID;
      CREATE TRIGGER clear_workload AFTER DELETE ON usage_daily BEGIN
        DELETE FROM workload_daily WHERE id=OLD.id AND day=OLD.day AND model=OLD.model;
      END;
      DELETE FROM schema_migrations;
      UPDATE connect_schema SET version=2;
    `);
    assert.equal(prefs.read("work").alias, "saved");
    prefs.record("work", "gpt-5", {
      mode: "advisor",
      outcome: "completed",
      elapsedMs: 10,
    });
    assert.equal(
      db.prepare("SELECT version FROM connect_schema").get()?.version,
      2,
    );
    assert.equal(
      db.prepare("SELECT MAX(version) AS v FROM schema_migrations").get()?.v,
      currentSchemaVersion,
    );
  } finally {
    db.close();
  }
});

test("probe feedback follows the selected model and the exact check across panel refreshes", () => {
  for (const op of ["test", "test-tool"] as const) {
    const kind = op === "test" ? "text" : "tool";
    for (const passed of [true, false]) {
      const model = (id: string) => ({
        id,
        name: id,
        efforts: [],
        image: false,
        checks: { [kind]: { at: 42, passed } },
      });
      const data = {
        accountId: "work",
        connected: true,
        pending: false,
        models: [model("a"), model("b")],
        prefs: { alias: "", favorites: [], recent: ["a"] },
      };
      const checked = transition(
        { ...initialState, state: data },
        {
          type: "result",
          op,
          quiet: false,
          data: { ...data, verified: passed, checkedAt: 42 },
        },
      );
      const poll = { type: "result", op: "local", quiet: true, data } as const;
      const refreshed = transition(checked, poll);
      assert.equal(refreshed.error, passed ? "" : "MISMATCH");
      assert.equal(
        refreshed.notice,
        passed ? (op === "test" ? "verified" : "tool-verified") : "",
      );
      const manual = transition(refreshed, { type: "chosen", value: "b" });
      for (const next of [
        manual,
        transition(manual, poll),
        transition(refreshed, {
          ...poll,
          data: { ...data, prefs: { ...data.prefs, recent: ["b"] } },
        }),
        transition(refreshed, {
          ...poll,
          data: {
            ...data,
            models: [{ ...model("a"), checks: {} }, model("b")],
          },
        }),
      ]) {
        assert.equal(next.notice, "");
        assert.equal(next.error, "");
      }
      assert.deepEqual(manual.state?.models, data.models);
    }
  }
});

test("SQLite uses WAL mode, avoids write locks on non-expired usage reads and ignores recent-only revision churn", async (t) => {
  const { path, a } = setup(t);
  a.rename("work", "team");
  const check = new DatabaseSync(path);
  try {
    assert.equal(check.prepare("PRAGMA journal_mode").get()?.journal_mode, "wal");
    assert.equal(check.prepare("PRAGMA foreign_keys").get()?.foreign_keys, 1);
  } finally {
    check.close();
  }
  const revAfterRename = a.revision("work");
  a.record("work", "m", ok);
  assert.deepEqual(a.read("work").recent, ["m"]);
  // Updating recent on an existing registration must not trigger revision storms.
  assert.equal(a.revision("work"), revAfterRename);
  a.favorite("work", "m", true);
  assert.ok(a.revision("work") > revAfterRename);

  const exec = DatabaseSync.prototype.exec;
  const begins: string[] = [];
  t.mock.method(
    DatabaseSync.prototype,
    "exec",
    function (this: DatabaseSync, sql: string) {
      if (sql.startsWith("BEGIN ")) begins.push(sql);
      return exec.call(this, sql);
    },
  );
  const report = a.usage("work", 7);
  assert.equal(report.totals.requests, 1);
  assert.deepEqual(begins, ["BEGIN DEFERRED"]);
});

test("catalog.reconfigure skips notifications when projected models and favorites are unchanged", async () => {
  let notifications = 0;
  let cap: number | undefined;
  let favs = ["m"];
  const catalog = new Catalog(
    async () => ({ scope: "s", access: "a" }),
    async () =>
      Response.json({
        models: [{ slug: "m", visibility: "list", context_window: 8192 }],
      }),
    () => {
      notifications++;
    },
  );
  catalog.options = () => (cap ? new Map([["m", { context: cap }]]) : new Map());
  catalog.favorites = () => favs;
  await catalog.snapshot();
  assert.equal(notifications, 1);
  catalog.reconfigure();
  assert.equal(notifications, 1);
  cap = 4096;
  catalog.reconfigure();
  assert.equal(notifications, 2);
  catalog.reconfigure();
  assert.equal(notifications, 2);
  favs = [];
  catalog.reconfigure();
  assert.equal(notifications, 3);
});

test("connectionState transition covers doctor report, reconnect, checkedAt, sync notice, revocation warning and logout reset", () => {
  const base = {
    accountId: "work",
    connected: true,
    pending: false,
    models: [
      { id: "a", name: "a", efforts: [], image: false },
      { id: "b", name: "b", efforts: [], image: false },
    ],
    checkedAt: 100,
    prefs: { alias: "", favorites: [], recent: ["a"] },
  };
  const loaded = transition(initialState, {
    type: "result",
    op: "status",
    quiet: false,
    data: base,
  });

  // doctor sets report, quiet poll preserves it, non-quiet result clears it
  const report = {
    harness: { version: "0.2.2-rc.5", status: "verified" },
    checks: {
      installation: "ok" as const,
      compatibility: "ok" as const,
      provider: "ok" as const,
      keyring: "ok" as const,
      login: "ok" as const,
      models: "ok" as const,
    },
  };
  const withDoctor = transition(loaded, {
    type: "result",
    op: "doctor",
    quiet: false,
    data: { ...base, report },
  });
  assert.deepEqual(withDoctor.report, report);
  const quietPoll = transition(withDoctor, {
    type: "result",
    op: "local",
    quiet: true,
    data: { ...base, checkedAt: undefined },
  });
  assert.deepEqual(quietPoll.report, report);
  // checkedAt preserved when incoming result omits checkedAt
  assert.equal(quietPoll.state?.checkedAt, 100);
  const nonQuiet = transition(withDoctor, {
    type: "result",
    op: "accounts",
    quiet: false,
    data: base,
  });
  assert.equal(nonQuiet.report, undefined);
  assert.equal(nonQuiet.managing, true);

  // reconnect failure preserves active connected state and surfaces error
  const failedReconnect = transition(loaded, {
    type: "result",
    op: "reconnect",
    quiet: false,
    data: { connected: false, pending: false, models: [], error: "TRANSPORT" },
  });
  assert.equal(failedReconnect.state?.connected, true);
  assert.equal(failedReconnect.state?.error, "TRANSPORT");

  // sync sets "synced" notice only when data.error is absent; chosen change keeps it
  const synced = transition(loaded, {
    type: "result",
    op: "sync",
    quiet: false,
    data: base,
  });
  assert.equal(synced.notice, "synced");
  const changedModel = transition(synced, { type: "chosen", value: "b" });
  assert.equal(changedModel.notice, "synced");
  const syncErr = transition(loaded, {
    type: "result",
    op: "sync",
    quiet: false,
    data: { ...base, error: "RATE_LIMIT", retrySeconds: 9 },
  });
  assert.equal(syncErr.notice, "");
  assert.equal(syncErr.retrySeconds, 9);

  // REVOCATION_UNCONFIRMED survives quiet poll without error and clears on non-quiet or data.error
  const unrevoked = transition(loaded, {
    type: "result",
    op: "logout",
    quiet: false,
    data: { ...base, revoked: false },
  });
  assert.equal(unrevoked.error, "REVOCATION_UNCONFIRMED");
  assert.equal(
    transition(unrevoked, { type: "chosen", value: "b" }).error,
    "REVOCATION_UNCONFIRMED",
  );
  assert.equal(
    transition(unrevoked, { type: "result", op: "local", quiet: true, data: base }).error,
    "REVOCATION_UNCONFIRMED",
  );
  assert.equal(
    transition(unrevoked, { type: "result", op: "status", quiet: false, data: base }).error,
    "",
  );
  assert.equal(
    transition(unrevoked, {
      type: "result",
      op: "local",
      quiet: true,
      data: { ...base, error: "STALE" },
    }).error,
    "",
  );

  // logout resets chosen/query/notice even if accountId and connected happen to match
  const withSelection = transition(
    transition(synced, { type: "chosen", value: "b" }),
    { type: "query", value: "filter" },
  );
  const loggedOut = transition(withSelection, {
    type: "result",
    op: "logout",
    quiet: false,
    data: base,
  });
  assert.equal(loggedOut.chosen, "");
  assert.equal(loggedOut.query, "");
  assert.equal(loggedOut.notice, "");
});
