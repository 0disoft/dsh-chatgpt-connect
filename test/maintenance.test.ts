import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  appendFileSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { backupLimit, readBackupFile } from "../src/plugin/backup.ts";
import { settingsLimit } from "../src/plugin/backup-format.ts";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { DatabaseSync } from "node:sqlite";
import { preferences } from "../src/plugin/preferences.ts";
import { checkUpdate } from "../src/plugin/update.ts";
function setup(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), "connect-settings-"));
  const dir = join(root, ".config", "dsh-chatgpt-connect");
  const p = preferences(dir, true);
  t.after(() => {
    p.close();
    rmSync(root, { recursive: true, force: true });
  });
  p.rename("work", "개발");
  p.favorite("work", "sample", true);
  p.configure("work", "sample", { context: 2026, effort: "low" });
  p.preset("work", "분석", "sample", { effort: "high" });
  p.budget("work", { dayRequests: 2 });
  p.selectCli("private-path", "work");
  p.record("work", "private-model", {
    stage: "idle",
    outcome: "completed",
    textMs: 10,
    firstMs: 5,
    elapsedMs: 110,
    tokens: { inputTokens: 8, outputTokens: 2 },
  });
  return { root, dir, p };
}
test("settings transfers omit identity, recent activity, history and CLI selection by default", (t) => {
  const { p } = setup(t);
  const file = JSON.stringify(p.backup("work"));
  assert.doesNotMatch(
    file,
    /private-|work|recent|usage|account|grant|access|refresh/i,
  );
  const data = JSON.parse(file);
  p.rename("dest", "old");
  p.recent("dest", "preserve");
  assert.equal(p.restore("dest", data).applied, false);
  assert.equal(p.read("dest").alias, "old");
  const rev = p.revision("dest");
  p.restore("dest", data, true);
  assert.ok(p.revision("dest") > rev);
  assert.deepEqual(p.read("dest"), {
    alias: "개발",
    favorites: ["sample"],
    recent: ["preserve"],
  });
  assert.deepEqual(p.options("dest"), p.options("work"));
  assert.deepEqual(p.presets("dest"), p.presets("work"));
  assert.equal(p.usage("dest").limits.dayRequests, 2);
  assert.equal(p.cli("private-path"), "work");
});
test("history needs explicit selection on both sides and replaces without doubling", (t) => {
  const { p } = setup(t);
  const data = JSON.parse(JSON.stringify(p.backup("work", true)));
  p.restore("dest", data, true);
  assert.equal(p.usage("dest").totals.requests, 0);
  for (let i = 0; i < 2; i++) p.restore("dest", data, true, true);
  assert.deepEqual(p.usage("dest"), p.usage("work"));
  assert.throws(
    () => p.restore("dest", p.backup("work"), true, true),
    /INVALID_BACKUP/,
  );
  assert.equal(p.usage("dest").totals.requests, 1);
});
test("restore rejects secrets, invalid fields, duplicate presets and forged usage without changes", (t) => {
  const { p } = setup(t);
  const data = p.backup("work", true);
  for (const change of [
    { version: 2 },
    { format: "x" },
    { access_token: "x" },
    { budget: { invalid: 2 } },
    { alias: "\n" },
    { favorites: ["x", "x"] },
    { models: [{ model: "x", context: -5 }] },
    { presets: [...data.presets, ...data.presets] },
    { usage: { ...data.usage, usage_daily: [] } },
    { usage: { ...data.usage, stream_daily: [{ token: "x" }] } },
  ])
    assert.throws(
      () => p.restore("dest", { ...data, ...change }, true, true),
      /INVALID_BACKUP/,
    );
  assert.equal(p.revision("dest"), 0);
});
test("a late SQLite failure rolls back settings and usage together", (t) => {
  const { p, dir } = setup(t);
  const second = new DatabaseSync(join(dir, "preferences.sqlite"));
  try {
    second.exec(
      "CREATE TRIGGER broken BEFORE INSERT ON speed_daily BEGIN SELECT RAISE(ABORT,'fixture'); END;",
    );
  } finally {
    second.close();
  }
  p.rename("dest", "old");
  const rev = p.revision("dest");
  assert.throws(
    () => p.restore("dest", p.backup("work", true), true, true),
    /fixture/,
  );
  assert.equal(p.revision("dest"), rev);
  assert.equal(p.read("dest").alias, "old");
  assert.equal(p.usage("dest").totals.requests, 0);
});
test("CLI creates exclusive backups, previews restore and never needs a host", (t) => {
  const { root, p } = setup(t);
  const run = (...args: string[]) =>
    spawnSync(process.execPath, ["src/plugin/cli.ts", ...args], {
      env: {
        ...process.env,
        HOME: root,
        USERPROFILE: root,
        DSH_ROOT: join(root, "absent"),
      },
      encoding: "utf8",
    });
  const file = join(root, "backup.json");
  const a = run("backup", file, "--account", "work");
  assert.equal(a.status, 0, a.stderr);
  if (process.platform !== "win32")
    assert.equal(statSync(file).mode & 0o777, 0o600);
  assert.equal(run("backup", file, "--account", "dest").status, 1);
  assert.equal(JSON.parse(readFileSync(file, "utf8")).alias, "개발");
  const args = ["restore", file, "--account", "dest"];
  assert.equal(JSON.parse(run(...args).stdout).applied, false);
  assert.equal(p.read("dest").alias, "");
  assert.equal(run(...args, "--apply").status, 0);
  assert.equal(p.read("dest").alias, "개발");
});
const repo = "https://github.com/0disoft/dsh-chatgpt-connect";
const row = {
  version: "0.19.0",
  source: { type: "git", url: repo, commit: "a".repeat(40) },
  engines: { dsh: "0.2.2-rc.5 || 0.3.0-alpha.1" },
};
const release = {
  tag_name: "v0.19.0",
  html_url: repo + "/releases/tag/v0.19.0",
  draft: false,
  prerelease: false,
  assets: [
    { name: "0disoft-dsh-chatgpt-connect-0.19.0.tgz" },
    { name: "SHA256SUMS" },
  ],
};
const mock =
  (info = release, pin = row): typeof fetch =>
  async (url, init) => {
    assert.equal(init?.redirect, "error");
    assert.equal(init?.credentials, "omit");
    assert.ok(!new Headers(init?.headers).has("authorization"));
    if (
      String(url) ===
      "https://api.github.com/repos/0disoft/dsh-chatgpt-connect/releases/latest"
    )
      return Response.json(info);
    assert.equal(
      String(url),
      "https://raw.githubusercontent.com/0disoft/dsh-chatgpt-connect/main/market/index.json",
    );
    return Response.json({
      format: 1,
      plugins: [{ name: "@0disoft/dsh-chatgpt-connect", versions: [pin] }],
    });
  };
test("update check cancels unfinished error bodies from either endpoint", async () => {
  for (const failAt of [1, 2]) {
    let calls = 0;
    let cancelled = 0;
    await assert.rejects(
      checkUpdate("0.18.0", undefined, async () => {
        if (++calls < failAt) return Response.json(release);
        return new Response(
          new ReadableStream({
            cancel() {
              cancelled++;
            },
          }),
          { status: 503 },
        );
      }),
      /UPDATE_UNAVAILABLE/,
    );
    assert.equal(calls, failAt);
    assert.equal(cancelled, 1);
  }
});

test("update check compares numeric stable versions and reports exact host support", async () => {
  const info = await checkUpdate("0.9.0", "0.3.0-alpha.1", mock());
  assert.equal(info.updateAvailable, true);
  assert.equal(info.hostCompatible, true);
  assert.equal(
    (await checkUpdate("1.0.0", "unknown", mock())).updateAvailable,
    false,
  );
  assert.equal(
    (await checkUpdate("0.19.0", undefined, mock())).hostCompatible,
    null,
  );
});
test("update check rejects drafts, foreign links, missing assets and unpinned sources", async () => {
  for (const bad of [
    { draft: true },
    { prerelease: true },
    { assets: [] },
    { html_url: "https://example.invalid" },
    { tag_name: "v0.19.0-rc" },
  ])
    await assert.rejects(
      checkUpdate("0.18.0", undefined, mock({ ...release, ...bad })),
      /UPDATE_INVALID/,
    );
  await assert.rejects(
    checkUpdate(
      "0.18.0",
      undefined,
      mock(release, { ...row, source: { ...row.source, commit: "main" } }),
    ),
    /UPDATE_INVALID/,
  );
  await assert.rejects(
    checkUpdate("0.18.0", undefined, async () => {
      throw Error("private");
    }),
    /^Error: UPDATE_UNAVAILABLE$/,
  );
});

test("restore cannot charge tokens for a day and model without usage reports", (t) => {
  const { p } = setup(t);
  p.record("work", "unreported", { outcome: "failed", elapsedMs: 11 });
  p.budget("work", { dayTokens: 400 });
  const data = p.backup("work", true);
  p.restore("dest", data, true, true);
  const before = p.backup("dest", true);
  const row = data.usage!.usage_daily.find((r) => r.model === "unreported")!;
  for (const field of ["input", "cached", "output"]) {
    row[field] = 500;
    for (const apply of [false, true])
      assert.throws(() => p.restore("dest", data, apply, true), /INVALID_BACKUP/);
    row[field] = 0;
  }
  assert.deepEqual(p.backup("dest", true), before);
  assert.deepEqual(p.usage("dest").alerts, []);
});

test("restore requires at least one millisecond per classified and legacy speed sample", (t) => {
  const { p } = setup(t);
  for (let i = 0; i < 4; i++)
    p.record("mixed", "a", {
      outcome: "completed",
      elapsedMs: 10,
      textMs: 9,
      mode: i < 2 ? "text" : undefined,
      tokens: { inputTokens: 1, outputTokens: 10 },
    });
  const data = p.backup("mixed", true);
  const usage = data.usage!;
  const [speed] = usage.speed_daily;
  const [work] = usage.workload_daily!;
  p.restore("dest", data, true, true);
  assert.equal(p.usage("dest").models[0].tps, 10000);
  const before = p.backup("dest", true);
  for (const change of [
    { speed_daily: [{ ...speed, ms: 3 }], workload_daily: [] },
    { workload_daily: [{ ...work, ms: 1 }] },
    { workload_daily: [{ ...work, ms: 3 }] },
  ]) {
    const bad = { ...data, usage: { ...usage, ...change } };
    for (const apply of [false, true])
      assert.throws(() => p.restore("dest", bad, apply, true), /INVALID_BACKUP/);
  }
  assert.deepEqual(p.backup("dest", true), before);
});

test("restore bounds timing and speed samples by the matching daily attempts", (t) => {
  const { p } = setup(t);
  const data = p.backup("work", true);
  const usage = data.usage!;
  const [stream] = usage.stream_daily;
  const [speed] = usage.speed_daily;
  for (const change of [
    { speed_daily: [{ ...speed, n: 50 }] },
    { speed_daily: [{ ...speed, output: 3 }] },
    { speed_daily: [{ ...speed, ms: 111 }] },
    { stream_daily: [{ ...stream, text_n: 25 }] },
    { stream_daily: [{ ...stream, first_n: 0 }] },
    { stream_daily: [{ ...stream, text_n: 0 }] },
    { stream_daily: [{ ...stream, first_ms: 111 }] },
    { stream_daily: [{ ...stream, generation_ms: 101 }] },
    { stream_daily: [{ ...stream, first_n: 2 }] },
    { stream_daily: [{ ...stream, outcome: "failed" }] },
    { stream_daily: [stream, { ...stream, stage: "total" }] },
  ]) {
    const invalid = { ...data, usage: { ...usage, ...change } };
    for (const apply of [false, true])
      assert.throws(
        () => p.restore("dest", invalid, apply, true),
        /INVALID_BACKUP/,
      );
  }
  assert.equal(p.revision("dest"), 0);
  p.record("work", "private-model", { outcome: "completed", elapsedMs: 1 });
  p.restore("dest", p.backup("work", true), true, true);
  const [model] = p.usage("dest").models;
  assert.equal(model.requests, 2);
  assert.equal(model.textSamples, 1);
  assert.equal(model.speedSamples, 1);
});

test("restored stream durations share one daily elapsed total across outcomes", (t) => {
  const { p } = setup(t);
  p.record("work", "private-model", {
    outcome: "cancelled",
    stage: "total",
    elapsedMs: 20,
    firstMs: 3,
    textMs: 5,
  });
  const file = p.backup("work", true);
  p.restore("copy", file, true, true);
  assert.equal(p.usage("copy").totals.elapsed, 130);
  const row = file.usage!.stream_daily.find((r) => r.outcome === "cancelled");
  assert.ok(row);
  row.generation_ms = 16;
  for (const apply of [false, true])
    assert.throws(() => p.restore("copy", file, apply, true), /INVALID_BACKUP/);
  assert.equal(
    p
      .backup("copy", true)
      .usage?.stream_daily.find((r) => r.outcome === "cancelled")
      ?.generation_ms,
    15,
  );
});

test("speed samples can equal both daily totals when text starts at zero", (t) => {
  const { p } = setup(t);
  p.record("source", "model", {
    outcome: "completed",
    textMs: 0,
    elapsedMs: 100,
    tokens: { inputTokens: 8, outputTokens: 2 },
  });
  const file = p.backup("source", true);
  p.restore("dest", file, true, true);
  assert.equal(p.usage("dest").models[0].tps, 20);
});

test("CLI restore rejects malformed UTF-8 before decoding or writing settings", (t) => {
  const { root, p } = setup(t);
  const path = join(root, "settings.json");
  const data = { ...p.backup("work"), alias: "개발�" };
  const bytes = Buffer.from(JSON.stringify(data));
  writeFileSync(path, bytes);
  assert.deepEqual(readBackupFile(path), JSON.parse(JSON.stringify(data)));
  bytes[bytes.indexOf("개발")] = 0xff;
  writeFileSync(path, bytes);
  assert.throws(() => readBackupFile(path), /INVALID_BACKUP/);
  const result = spawnSync(
    process.execPath,
    ["src/plugin/cli.ts", "restore", path, "--account", "dest", "--apply"],
    {
      env: { ...process.env, HOME: root, USERPROFILE: root },
      encoding: "utf8",
    },
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /INVALID_BACKUP/);
  assert.equal(p.revision("dest"), 0);
  assert.deepEqual(p.history("dest"), []);
});

test("restore enforces the byte limit on a regular file and rejects links", (t) => {
  const { root, p } = setup(t);
  const path = join(root, "settings.json");
  const text = JSON.stringify(p.backup("work"));
  const padding = 8 * 1024 * 1024 - Buffer.byteLength(text);
  writeFileSync(path, text + " ".repeat(padding));
  assert.deepEqual(readBackupFile(path), JSON.parse(text));
  assert.throws(() => readBackupFile(root), /INVALID_BACKUP/);
  if (process.platform !== "win32") {
    const link = join(root, "linked.json");
    symlinkSync(path, link);
    assert.throws(() => readBackupFile(link), /INVALID_BACKUP/);
  }
  appendFileSync(path, " ");
  const result = spawnSync(
    process.execPath,
    ["src/plugin/cli.ts", "restore", path, "--account", "dest", "--apply"],
    {
      env: { ...process.env, HOME: root, USERPROFILE: root },
      encoding: "utf8",
    },
  );
  assert.equal(result.status, 1);
  assert.match(result.stderr, /INVALID_BACKUP/);
  assert.equal(p.revision("dest"), 0);
});

test(
  "a partial backup write releases its destination for a retry",
  {
    skip: process.platform !== "linux",
  },
  (t) => {
    const { root, p } = setup(t);
    p.favorite("work", "m".repeat(500), true);
    p.favorite("work", "n".repeat(500), true);
    const file = join(root, "partial.json");
    const args = ["src/plugin/cli.ts", "backup", file, "--account", "work"];
    const env = { ...process.env, HOME: root };
    // The subprocess can write only 1 KiB per file. The database already exists.
    const result = spawnSync(
      "bash",
      [
        "-c",
        'ulimit -f 1 && trap "" XFSZ && exec "$@"',
        "test",
        process.execPath,
        ...args,
      ],
      { env, encoding: "utf8" },
    );
    assert.equal(result.status, 1);
    assert.match(result.stderr, /BACKUP_IO/);
    assert.equal(statSync(file, { throwIfNoEntry: false }), undefined);
    const retry = spawnSync(process.execPath, args, { env, encoding: "utf8" });
    assert.equal(retry.status, 0, retry.stderr);
    assert.ok(statSync(file).size > 1024);
    assert.deepEqual(
      readBackupFile(file),
      JSON.parse(JSON.stringify(p.backup("work"))),
    );
  },
);

test("CLI restore only replaces existing usage on explicit apply and rolls back a late failure", (t) => {
  const { root, dir, p } = setup(t);
  p.rename("dest", "old");
  p.record("dest", "old-model", {
    outcome: "completed",
    stage: "idle",
    firstMs: 10,
    textMs: 15,
    elapsedMs: 215,
    tokens: { inputTokens: 20, outputTokens: 40 },
  });
  const source = p.backup("work", true);
  const before = p.backup("dest", true);
  assert.equal(before.usage?.speed_daily.length, 1);
  const file = join(root, "history.json");
  function cli(command: string, account: string, ...flags: string[]) {
    return spawnSync(
      process.execPath,
      ["src/plugin/cli.ts", command, file, "--account", account, ...flags],
      {
        env: {
          ...process.env,
          HOME: root,
          USERPROFILE: root,
          DSH_ROOT: join(root, "absent"),
        },
        encoding: "utf8",
      },
    );
  }
  const backup = cli("backup", "work", "--include-usage");
  assert.equal(backup.status, 0, backup.stderr);
  const preview = cli("restore", "dest", "--include-usage");
  assert.equal(preview.status, 0, preview.stderr);
  assert.equal(JSON.parse(preview.stdout).applied, false);
  assert.deepEqual(p.backup("dest", true), before);

  const db = new DatabaseSync(join(dir, "preferences.sqlite"));
  try {
    db.exec(
      "CREATE TRIGGER reject_sample BEFORE INSERT ON speed_daily WHEN NEW.id='dest' BEGIN SELECT RAISE(ABORT,'fixture'); END;",
    );
    assert.equal(
      cli("restore", "dest", "--apply", "--include-usage").status,
      1,
    );
    assert.deepEqual(p.backup("dest", true), before);
    db.exec("DROP TRIGGER reject_sample");
  } finally {
    db.close();
  }
  const settings = cli("restore", "dest", "--apply");
  assert.equal(settings.status, 0, settings.stderr);
  assert.deepEqual(p.backup("dest", true), { ...source, usage: before.usage });
  const full = cli("restore", "dest", "--apply", "--include-usage");
  assert.equal(full.status, 0, full.stderr);
  assert.deepEqual(p.backup("dest", true), source);
  assert.deepEqual(p.backup("work", true), source);
  assert.deepEqual(p.read("dest").recent, ["old-model"]);
});

test("restore ages all usage tables against the destination UTC day", (t) => {
  const now = Date.UTC(2026, 0, 20);
  t.mock.timers.enable({ apis: ["Date"], now });
  const { p } = setup(t);
  const day = 86400000;
  p.record(
    "work",
    "boundary",
    {
      outcome: "completed",
      stage: "idle",
      firstMs: 1,
      textMs: 2,
      elapsedMs: 10,
      tokens: { inputTokens: 1, outputTokens: 1 },
    },
    now + day,
  );
  t.mock.timers.tick(day);
  const saved = p.backup("work", true);
  assert.equal(saved.usage?.usage_daily.length, 2);
  t.mock.timers.tick(29 * day);
  const preview = p.restore("dest", saved, false, true, { only: "usage" });
  assert.deepEqual(preview.usage, { before: 0, after: 1, expired: 1 });
  p.restore("dest", saved, true, true);
  const result = p.backup("dest", true);
  assert.deepEqual(
    result.usage?.latency_daily.map((row) => row.model),
    ["boundary", "boundary"],
  );
  for (const table of ["usage_daily", "stream_daily", "speed_daily"])
    assert.deepEqual(
      result.usage?.[table].map((row) => row.model),
      ["boundary"],
    );
});

test("preset rename rolls back the original and its note when writing the new note fails", (t) => {
  const { p, dir } = setup(t);
  p.preset("work", "분석", "sample", { description: "original", context: 500 });
  const before = p.presets("work");
  const revision = p.revision("work");
  const db = new DatabaseSync(join(dir, "preferences.sqlite"));
  try {
    db.exec(
      "CREATE TRIGGER block_note BEFORE INSERT ON preset_notes BEGIN SELECT RAISE(ABORT,'reject note'); END;",
    );
    assert.throws(
      () =>
        p.preset(
          "work",
          "new",
          "other",
          { description: "replacement" },
          { source: "분석", copy: false },
        ),
      /reject note/,
    );
    assert.deepEqual(p.presets("work"), before);
    assert.equal(p.revision("work"), revision);
  } finally {
    db.close();
  }
});

test("each restore section replaces only its own data and preserves local recent selections", (t) => {
  const { p } = setup(t);
  const source = p.backup("work", true);
  for (const only of [
    "alias",
    "favorites",
    "models",
    "presets",
    "budget",
    "usage",
  ] as const) {
    const id = "target-" + only;
    p.rename(id, "local");
    p.favorite(id, "existing", true);
    p.configure(id, "existing", { effort: "high" });
    p.preset(id, "existing", "existing", { description: "note" });
    p.budget(id, { dayTokens: 400 });
    p.record(id, "existing", { outcome: "failed", elapsedMs: 1 });
    p.recent(id, "keep-this");
    const old = p.backup(id, true),
      rev = p.revision(id);
    const usage = only === "usage";
    const preview = p.restore(id, source, false, usage, { only });
    assert.deepEqual(preview.selected, [only]);
    assert.deepEqual(Object.keys(preview.changes), usage ? [] : [only]);
    assert.doesNotMatch(
      JSON.stringify(preview),
      /private-model|개발|existing|분석/,
    );
    assert.equal(p.revision(id), rev);
    assert.deepEqual(p.backup(id, true), old);
    const result = p.restore(id, source, true, usage, { only });
    assert.deepEqual(result, { ...preview, applied: true });
    assert.ok(p.revision(id) > rev);
    assert.deepEqual(p.backup(id, true), { ...old, [only]: source[only] });
    assert.deepEqual(p.read(id).recent, ["keep-this"]);
  }
});
test("merge adds missing values, keeps conflicting entries and is idempotent", (t) => {
  const { p } = setup(t);
  p.favorite("work", "new", true);
  p.configure("work", "new", { context: 900 });
  p.preset("work", "new", "new", { description: "imported" });
  p.budget("work", { dayRequests: 2, weekRequests: 50 });
  const data = p.backup("work");
  p.rename("dest", "local");
  p.favorite("dest", "existing", true);
  p.favorite("dest", "sample", true);
  p.configure("dest", "sample", { context: 10 });
  p.preset("dest", "분석", "other", { description: "local note" });
  p.budget("dest", { dayRequests: 3 });
  const result = p.restore("dest", data, true, false, { merge: true });
  assert.equal(result.mode, "merge");
  for (const k of ["alias", "presets", "models", "budget"])
    assert.equal(result.changes[k].keptConflicts, 1);
  assert.deepEqual(p.read("dest"), {
    alias: "local",
    favorites: ["sample", "existing", "new"],
    recent: [],
  });
  assert.equal(p.options("dest").get("sample")?.context, 10);
  assert.equal(p.options("dest").get("new")?.context, 900);
  assert.deepEqual(
    p.presets("dest").map((v) => v.description),
    ["imported", "local note"],
  );
  assert.deepEqual(p.usage("dest").limits, {
    dayRequests: 3,
    weekRequests: 50,
  });
  const rev = p.revision("dest");
  p.restore("dest", data, true, false, { merge: true });
  assert.equal(p.revision("dest"), rev);
});
test("replacement handles order-only changes and empty preset sections", (t) => {
  const { p } = setup(t);
  p.favorite("work", "second", true);
  const data = p.backup("work");
  const rev = p.revision("work");
  const result = p.restore(
    "work",
    { ...data, favorites: [...data.favorites].reverse() },
    true,
    false,
    { only: "favorites" },
  );
  assert.match(JSON.stringify(result.changes.favorites), /"reordered":true/);
  assert.deepEqual(p.read("work").favorites, ["sample", "second"]);
  assert.ok(p.revision("work") > rev);
  const before = p.revision("work");
  p.restore("work", p.backup("empty"), true, false, { only: "presets" });
  assert.deepEqual(p.presets("work"), []);
  assert.ok(p.revision("work") > before);
});
test("invalid sections, unselected malformed records and overflow fail without partial writes", (t) => {
  const { p } = setup(t);
  const data = p.backup("work", true);
  for (const only of [
    "",
    "models,models",
    "alias,",
    "unknown",
    "usage",
    "presets,usage",
  ])
    assert.throws(
      () => p.restore("dest", data, true, false, { only }),
      /INVALID_REQUEST/,
    );
  for (const options of [{ only: "alias" }, { merge: true }])
    assert.throws(
      () => p.restore("dest", data, true, true, options),
      /INVALID_REQUEST/,
    );
  assert.throws(
    () =>
      p.restore("dest", { ...data, budget: { secret: "bad" } }, true, false, {
        only: "alias",
      }),
    /INVALID_BACKUP/,
  );
  assert.equal(p.revision("dest"), 0);
  for (let i = 0; i < 32; i++) p.preset("dest", "p" + i, "a", {});
  const rev = p.revision("dest");
  for (const apply of [false, true])
    assert.throws(
      () => p.restore("dest", data, apply, false, { merge: true }),
      /PRESET_LIMIT/,
    );
  assert.equal(p.revision("dest"), rev);
  assert.equal(p.read("dest").alias, "");
  p.restore("dest", data, true, false, { merge: true, only: "alias" });
  assert.equal(p.read("dest").alias, "개발");
});
test("a late failure during selective merge rolls back all changes", (t) => {
  const { p, dir } = setup(t);
  const db = new DatabaseSync(join(dir, "preferences.sqlite"));
  try {
    db.exec(
      "CREATE TRIGGER stop_merge BEFORE INSERT ON local_limits BEGIN SELECT RAISE(ABORT,'merge failure'); END;",
    );
  } finally {
    db.close();
  }
  const before = p.backup("dest", true);
  assert.throws(
    () =>
      p.restore("dest", p.backup("work"), true, false, {
        merge: true,
        only: "models,presets,budget",
      }),
    /merge failure/,
  );
  assert.deepEqual(p.backup("dest", true), before);
  assert.equal(p.revision("dest"), 0);
});
test("CLI selective restore previews by default and refuses conflicting flags", (t) => {
  const { root, p } = setup(t);
  const file = join(root, "history.json");
  const cli = (...args: string[]) =>
    spawnSync(process.execPath, ["src/plugin/cli.ts", ...args], {
      env: { ...process.env, HOME: root, USERPROFILE: root },
      encoding: "utf8",
    });
  assert.equal(
    cli("backup", file, "--account", "work", "--include-usage").status,
    0,
  );
  const run = (...args: string[]) =>
    cli("restore", file, "--account", "dest", ...args);
  for (const args of [
    ["--only"],
    ["--only", "alias", "--only", "models"],
    ["--merge", "--merge"],
    ["--include-usage", "--merge"],
    ["--only", "usage"],
  ])
    assert.equal(run("--apply", ...args).status, 1);
  const args = ["--only", "presets,budget", "--merge"];
  const preview = JSON.parse(run(...args).stdout);
  assert.equal(preview.applied, false);
  assert.equal(preview.changes.presets.added, 1);
  assert.equal(p.revision("dest"), 0);
  assert.equal(run(...args, "--apply").status, 0);
  assert.deepEqual(p.presets("dest"), p.presets("work"));
  assert.equal(p.read("dest").alias, "");
  assert.equal(p.usage("dest").totals.requests, 0);
  const history = run("--only", "usage", "--include-usage", "--apply");
  assert.deepEqual(JSON.parse(history.stdout).usage, {
    before: 0,
    after: 1,
    expired: 0,
  });
  assert.equal(p.usage("dest").latency?.completion.n, 1);
});

test("restore rejects unsafe retained sums before replacing readable history", (t) => {
  const { p } = setup(t);
  p.record("dest", "keep", { outcome: "failed", elapsedMs: 10 });
  const before = p.backup("dest", true);
  const data = p.backup("work", true);
  const row = data.usage!.usage_daily[0];
  row.input = Number.MAX_SAFE_INTEGER;
  for (const apply of [false, true])
    assert.throws(() => p.restore("dest", data, apply, true), /INVALID_BACKUP/);
  row.input = Number.MAX_SAFE_INTEGER - Number(row.output);
  data.usage!.usage_daily.push({ ...row, model: "second", input: 0 });
  assert.throws(() => p.restore("dest", data, true, true), /INVALID_BACKUP/);
  assert.deepEqual(p.backup("dest", true), before);
  assert.equal(p.usage("dest").totals.requests, 1);
  data.usage!.usage_daily.pop();
  p.restore("dest", data, true, true);
  assert.equal(p.usage("dest").totals.total, Number.MAX_SAFE_INTEGER);
});

test("restore keeps model references identical across JSON and SQLite", (t) => {
  const { p } = setup(t);
  const before = p.backup("work");
  for (const model of ["model\uD800", "model\uDC00"]) {
    for (const section of [
      { favorites: [model] },
      { models: [{ model, context: 1024 }] },
      { presets: [{ name: "task", model }] },
    ]) {
      const data = { ...before, ...section };
      for (const apply of [false, true])
        assert.throws(() => p.restore("work", data, apply), /INVALID_BACKUP/);
      assert.deepEqual(p.backup("work"), before);
    }
  }
  const model = "모델🚀";
  const data = {
    ...before,
    favorites: [model],
    models: [{ model, context: 1024 }],
    presets: [{ name: "task", model }],
  };
  p.restore("work", data, true);
  const restored = p.backup("work");
  assert.deepEqual(restored.favorites, [model]);
  assert.equal(restored.models[0].model, model);
  assert.equal(restored.presets[0].model, model);
});

test("preset names cannot collide during SQLite UTF-8 conversion", (t) => {
  const { p } = setup(t);
  p.preset("dest", "task\uFFFD", "keep", {});
  const before = p.backup("dest");
  const options = { only: "presets", merge: true };
  for (const name of ["task\uD800", "task\uDC00"]) {
    const bad = { ...before, presets: [{ name, model: "other" }] };
    for (const apply of [false, true])
      assert.throws(
        () => p.restore("dest", bad, apply, false, options),
        /INVALID_BACKUP/,
      );
    assert.throws(() => p.preset("dest", name, "other", {}), /INVALID_REQUEST/);
    assert.throws(() => p.preset("dest", name, "keep"), /INVALID_REQUEST/);
    assert.deepEqual(p.backup("dest"), before);
  }
  p.preset("work", "task🚀", "other", {});
  p.restore("dest", p.backup("work"), true, false, options);
  const models = new Map(p.presets("dest").map((v) => [v.name, v.model]));
  assert.equal(models.get("task🚀"), "other");
  assert.equal(models.get("task\uFFFD"), "keep");
});

test("selective merge recomputes conflicts after another profile edits the destination", (t) => {
  const { dir, p } = setup(t);
  p.preset("work", "extra", "sample", {
    context: 1200,
    description: "incoming",
  });
  p.budget("work", { dayRequests: 2, weekTokens: 500 });
  const data = p.backup("work", true);
  const options = { only: "presets,budget", merge: true };
  const preview = p.restore("dest", data, false, false, options);
  const empty = {
    before: 0,
    after: 2,
    added: 2,
    changed: 0,
    removed: 0,
    keptConflicts: 0,
  };
  assert.deepEqual(preview.changes, { presets: empty, budget: empty });
  const other = preferences(dir, true);
  try {
    other.preset("dest", "분석", "local", {
      effort: "low",
      description: "keep",
    });
    other.budget("dest", { dayRequests: 9, dayTokens: 70 });
    other.rename("dest", "latest");
    other.favorite("dest", "local", true);
    const latest = other.backup("dest", true);
    const applied = p.restore("dest", data, true, false, options);
    const counts = {
      before: 1,
      after: 2,
      added: 1,
      changed: 0,
      removed: 0,
      keptConflicts: 1,
    };
    assert.deepEqual(applied.changes, {
      presets: counts,
      budget: { ...counts, before: 2, after: 3 },
    });
    const imported = data.presets.find((v) => v.name === "extra");
    assert.ok(imported);
    assert.deepEqual(other.backup("dest", true), {
      ...latest,
      presets: [imported, ...latest.presets],
      budget: { ...latest.budget, weekTokens: 500 },
    });
  } finally {
    other.close();
  }
});

test("replacement preview counts removals separately from changed and unchanged models", (t) => {
  const { p } = setup(t);
  p.configure("work", "unchanged", { context: 900 });
  p.configure("work", "new", { context: 10 });
  p.configure("dest", "unchanged", { context: 900 });
  p.configure("dest", "sample", { context: 2026, effort: "high" });
  p.configure("dest", "obsolete", { context: 600 });
  const data = p.backup("work"),
    options = { only: "models" };
  const prior = p.options("dest");
  const preview = p.restore("dest", data, false, false, options);
  assert.deepEqual(preview.changes.models, {
    before: 3,
    after: 3,
    added: 1,
    changed: 1,
    removed: 1,
    keptConflicts: 0,
  });
  assert.deepEqual(p.options("dest"), prior);
  const applied = p.restore("dest", data, true, false, options);
  assert.deepEqual(applied.changes, preview.changes);
  assert.deepEqual(p.options("dest"), p.options("work"));
});

test("copy previews destination compatibility, binds both sides and excludes private sections", (t) => {
  const { p } = setup(t);
  p.rename("dest", "Local");
  p.favorite("work", "absent", true);
  const op = {
    op: "copy",
    source: "work",
    only: "favorites,models,presets,budget",
    merge: true,
  } as const;
  const models = [
    {
      id: "sample",
      name: "Sample",
      limit: 4096,
      efforts: ["low"],
      image: false,
    },
  ];
  const plan = p.transfer("dest", op, models);
  assert.deepEqual(plan.missing, ["absent"]);
  assert.deepEqual(plan.invalid, ["분석 (sample)"]);
  assert.deepEqual(p.history("dest"), []);
  assert.throws(
    () => p.transfer("dest", { ...op, only: "alias" }, models),
    /INVALID_BACKUP/,
  );
  assert.throws(
    () => p.transfer("dest", { ...op, only: "usage", merge: false }, models),
    /INVALID_BACKUP/,
  );
  p.favorite("work", "other", true);
  assert.throws(
    () => p.transfer("dest", { ...op, confirm: plan.token }, models),
    /RESTORE_CHANGED/,
  );
  const next = p.transfer("dest", op, models);
  p.rename("dest", "Temporary");
  p.rename("dest", "Local");
  assert.throws(
    () => p.transfer("dest", { ...op, confirm: next.token }, models),
    /RESTORE_CHANGED/,
  );
  p.transfer(
    "dest",
    { ...op, confirm: p.transfer("dest", op, models).token },
    models,
  );
  assert.deepEqual(p.backup("dest"), { ...p.backup("work"), alias: "Local" });
  assert.equal(p.usage("dest").totals.requests, 0);
  const undo = p.transfer("dest", { op: "undo" }, models);
  p.favorite("dest", "later", true);
  assert.throws(
    () => p.transfer("dest", { op: "undo", confirm: undo.token }, models),
    /RESTORE_CHANGED/,
  );
  assert.equal(p.history("dest").length, 1);
});
test("history bounded per account, selective undo, expiration and forget", (t) => {
  const { p, dir } = setup(t);
  const file = p.backup("work");
  for (let i = 0; i < 7; i++)
    p.restore("dest", { ...file, alias: "alias" + i }, true, false, {
      only: "alias",
    });
  assert.equal(p.history("dest").length, 5);
  p.favorite("dest", "keep", true);
  const undo = p.transfer("dest", { op: "undo" }, []);
  p.transfer("dest", { op: "undo", confirm: undo.token }, []);
  assert.equal(p.read("dest").alias, "alias5");
  assert.deepEqual(p.read("dest").favorites, ["keep"]);
  assert.equal(p.history("dest").length, 4);
  const db = new DatabaseSync(join(dir, "preferences.sqlite"));
  db.exec(
    "UPDATE restore_history SET at=0 WHERE seq=(SELECT min(seq) FROM restore_history)",
  );
  assert.equal(p.history("dest").length, 3);
  db.exec(
    "CREATE TRIGGER reject_history BEFORE INSERT ON restore_history BEGIN SELECT RAISE(ABORT,'rejected'); END",
  );
  assert.throws(() => p.restore("dest", file, true), /rejected/);
  assert.equal(p.read("dest").alias, "alias5");
  db.close();
  p.forget("dest");
  assert.deepEqual(p.history("dest"), []);
});
test("usage replacement supports undo and clearing usage removes matching snapshots", (t) => {
  const { p } = setup(t);
  const op = {
    op: "import",
    file: p.backup("dest", true),
    only: "usage",
    merge: false,
  } as const;
  const apply = () =>
    p.transfer(
      "work",
      { ...op, confirm: p.transfer("work", op, []).token },
      [],
    );
  apply();
  assert.equal(p.usage("work").totals.requests, 0);
  const undo = p.transfer("work", { op: "undo" }, []);
  p.transfer("work", { op: "undo", confirm: undo.token }, []);
  assert.equal(p.usage("work").totals.requests, 1);
  apply();
  p.clearUsage("work");
  assert.deepEqual(p.history("work"), []);
});

test("usage confirmation expires when the retained window changes at UTC midnight", (t) => {
  t.mock.timers.enable({
    apis: ["Date"],
    now: Date.parse("2026-12-14T23:59:59Z"),
  });
  const { p } = setup(t);
  p.record(
    "source",
    "old",
    { stage: "idle", outcome: "completed", elapsedMs: 20 },
    Date.parse("2026-11-15T10:00:00Z"),
  );
  const op = {
    op: "import",
    file: p.backup("source", true),
    only: "usage",
    merge: false,
  } as const;
  const before = p.backup("work", true);
  const preview = p.transfer("work", op, []);
  assert.deepEqual(preview.usage, { before: 1, after: 1, expired: 0 });
  t.mock.timers.tick(1000);
  assert.throws(
    () => p.transfer("work", { ...op, confirm: preview.token }, []),
    /RESTORE_CHANGED/,
  );
  assert.deepEqual(p.backup("work", true), before);
  assert.deepEqual(p.history("work"), []);
  const fresh = p.transfer("work", op, []);
  assert.deepEqual(fresh.usage, { before: 1, after: 0, expired: 1 });
  assert.equal(
    p.transfer("work", { ...op, confirm: fresh.token }, []).applied,
    true,
  );
  assert.equal(p.usage("work").totals.requests, 0);
});

test("undo rolls back settings, usage, revision and history if consuming the snapshot fails", (t) => {
  t.mock.timers.enable({
    apis: ["Date"],
    now: Date.parse("2026-12-14T12:00:00Z"),
  });
  const { p, dir } = setup(t);
  const original = p.backup("work", true);
  const empty = p.backup("dest", true);
  const request = {
    op: "import",
    only: "alias,favorites,models,presets,budget,usage",
    merge: false,
    file: empty,
  } as const;
  const preview = p.transfer("work", request, []);
  p.transfer("work", { ...request, confirm: preview.token }, []);
  assert.deepEqual(p.backup("work", true), empty);
  const revision = p.revision("work");
  const history = p.history("work");
  assert.equal(history.length, 1);
  const { token } = p.transfer("work", { op: "undo" }, []);
  const undo = () => p.transfer("work", { op: "undo", confirm: token }, []);
  const db = new DatabaseSync(join(dir, "preferences.sqlite"));
  try {
    db.exec(
      "CREATE TRIGGER reject_undo AFTER DELETE ON restore_history BEGIN SELECT RAISE(ABORT,'undo failure'); END",
    );
    assert.throws(undo, /undo failure/);
    assert.deepEqual(p.backup("work", true), empty);
    assert.equal(p.revision("work"), revision);
    assert.deepEqual(p.history("work"), history);
    db.exec("DROP TRIGGER reject_undo");
  } finally {
    db.close();
  }
  assert.equal(undo().applied, true);
  assert.deepEqual(p.backup("work", true), original);
  assert.deepEqual(p.history("work"), []);
  assert.throws(undo, /RESTORE_CHANGED/);
  assert.deepEqual(p.backup("work", true), original);
});

test("copy confirmation rejects changed mode, sections and catalog warnings without modifying the destination", (t) => {
  const { p } = setup(t);
  p.favorite("dest", "local-only", true);
  const before = p.backup("dest", true);
  const revision = p.revision("dest");
  const request = {
    op: "copy",
    source: "work",
    only: "favorites,models",
    merge: true,
  } as const;
  const model = {
    id: "sample",
    name: "Sample",
    limit: 4096,
    efforts: ["low"],
    image: false,
  };
  const preview = p.transfer("dest", request, [model]);
  assert.deepEqual(preview.invalid, []);
  assert.deepEqual(preview.missing, []);
  assert.equal(preview.changes.favorites.removed, 0);
  const confirmed = { ...request, confirm: preview.token };
  const reduced = { ...model, limit: 1024 };
  assert.deepEqual(p.transfer("dest", request, [reduced]).invalid, ["sample"]);
  assert.deepEqual(p.transfer("dest", request, []).missing, ["sample"]);
  for (const apply of [
    () => p.transfer("dest", { ...confirmed, merge: false }, [model]),
    () =>
      p.transfer("dest", { ...confirmed, only: "favorites,models,budget" }, [
        model,
      ]),
    () => p.transfer("dest", confirmed, [reduced]),
    () => p.transfer("dest", confirmed, []),
  ]) {
    assert.throws(apply, /RESTORE_CHANGED/);
    assert.deepEqual(p.backup("dest", true), before);
    assert.equal(p.revision("dest"), revision);
    assert.deepEqual(p.history("dest"), []);
  }
  assert.equal(p.transfer("dest", confirmed, [model]).applied, true);
  assert.deepEqual(p.backup("dest", true), {
    ...before,
    favorites: ["local-only", "sample"],
    models: p.backup("work").models,
  });
  assert.equal(p.history("dest").length, 1);
});

test("update checks accept open DSH ranges including future prereleases and retain the minimum", async () => {
  const send = mock(release, { ...row, engines: { dsh: ">=0.2.2-rc.5" } });
  for (const host of ["0.2.2-rc.5", "0.3.0-rc.2", "0.4.0-alpha.1", "3.0.0"])
    assert.equal(
      (await checkUpdate("0.18.0", host, send)).hostCompatible,
      true,
    );
  assert.equal(
    (await checkUpdate("0.18.0", "0.2.2-rc.4", send)).hostCompatible,
    false,
  );
  assert.equal(
    (await checkUpdate("0.18.0", "0.3.0-rc.2", mock())).hostCompatible,
    false,
  );
  for (const dsh of ["*", ">=", ">=bad"])
    await assert.rejects(
      checkUpdate(
        "0.18.0",
        "0.3.0-rc.2",
        mock(release, { ...row, engines: { dsh } }),
      ),
      /UPDATE_INVALID/,
    );
});

test("local edits at the backup limit preserve export and undo", (t) => {
  const { p } = setup(t);
  const favorites = Array.from({ length: settingsLimit }, (_, i) => "m" + i);
  const file = {
    ...p.backup("dest"),
    favorites,
    models: favorites.map((model) => ({ model, context: 500 })),
  };
  p.restore("dest", file, true);
  const rev = p.revision("dest");
  assert.throws(() => p.favorite("dest", "extra", true), /INVALID_REQUEST/);
  assert.throws(
    () => p.configure("dest", "extra", { context: 800 }),
    /INVALID_REQUEST/,
  );
  assert.equal(p.revision("dest"), rev);
  const snapshot = p.backup("dest");
  assert.deepEqual(snapshot.favorites, favorites);
  assert.equal(snapshot.models.length, settingsLimit);
  const undo = p.transfer("dest", { op: "undo" }, []);
  p.transfer("dest", { op: "undo", confirm: undo.token }, []);
  assert.deepEqual(p.read("dest").favorites, []);
  assert.equal(p.options("dest").size, 0);

  p.restore("dest", file, true);
  p.favorite("dest", "m1", true);
  p.configure("dest", "m1", { context: 700 });
  p.favorite("dest", "m0", false);
  p.configure("dest", "m0", {});
  p.favorite("dest", "extra", true);
  p.configure("dest", "extra", { context: 800 });
  const edited = p.backup("dest");
  assert.deepEqual(edited.favorites, ["extra", ...favorites.slice(1)]);
  assert.equal(edited.models.length, settingsLimit);
  assert.equal(p.options("dest").get("m1")?.context, 700);
  assert.equal(p.options("dest").get("extra")?.context, 800);
});

test("restore counts only retained destination requests before and after pruning", (t) => {
  const now = Date.UTC(2026, 1, 1);
  t.mock.timers.enable({ apis: ["Date"], now });
  const { p } = setup(t);
  const day = 86400000;
  const attempt = { outcome: "completed", elapsedMs: 20 } as const;
  p.record("dest", "m", attempt, now - 30 * day);
  p.record("dest", "m", attempt, now - 29 * day);
  const file = p.backup("dest", true);
  const expected = { before: 1, after: 1, expired: 0 };
  assert.deepEqual(
    p.restore("dest", file, false, true, { only: "usage" }).usage,
    expected,
  );
  const op = { op: "import", file, only: "usage", merge: false } as const;
  const preview = p.transfer("dest", op, []);
  assert.deepEqual(preview.usage, expected);
  assert.equal(p.usage("dest", 30).totals.requests, 1);
  const result = p.transfer("dest", { ...op, confirm: preview.token }, []);
  assert.equal(result.applied, true);
  assert.deepEqual(result.usage, expected);
  assert.deepEqual(p.backup("dest", true), file);
});

test("CLI can re-export an exact-limit restore without counting JSON indentation", (t) => {
  const { root, p } = setup(t);
  const run = (...args: string[]) =>
    spawnSync(process.execPath, ["src/plugin/cli.ts", ...args, "--account", "dest"], {
      env: { ...process.env, HOME: root, USERPROFILE: root, DSH_ROOT: join(root, "absent") },
      encoding: "utf8",
    });
  const data = p.backup("dest");
  const count = 6000;
  const padding = backupLimit - Buffer.byteLength(JSON.stringify(data)) - (7 * count - 1);
  data.favorites = Array.from({ length: count }, (_, i) => {
    const bytes = Math.floor(padding / count) + Number(i < padding % count);
    return String(i).padStart(4, "0") + "가".repeat(Math.floor(bytes / 3)) + "x".repeat(bytes % 3);
  });
  const input = join(root, "input.json");
  const output = join(root, "output.json");
  writeFileSync(input, JSON.stringify(data));
  assert.equal(statSync(input).size, backupLimit);
  const restore = run("restore", input, "--apply");
  assert.equal(restore.status, 0, restore.stderr);
  const backup = run("backup", output);
  assert.equal(backup.status, 0, backup.stderr);
  assert.equal(statSync(output).size, backupLimit);
  assert.deepEqual(readBackupFile(output), JSON.parse(JSON.stringify(data)));

  p.rename("dest", "x");
  const oversized = join(root, "oversized.json");
  const rejected = run("backup", oversized);
  assert.equal(rejected.status, 1);
  assert.match(rejected.stderr, /INVALID_BACKUP/);
  assert.equal(statSync(oversized, { throwIfNoEntry: false }), undefined);

  // Only favorites changed during restore. The later alias must survive undo.
  const undo = p.transfer("dest", { op: "undo" }, []);
  assert.deepEqual(undo.selected, ["favorites"]);
  p.rename("dest", "y");
  assert.throws(
    () => p.transfer("dest", { op: "undo", confirm: undo.token }, []),
    /RESTORE_CHANGED/,
  );
  const fresh = p.transfer("dest", { op: "undo" }, []);
  const result = p.transfer("dest", { op: "undo", confirm: fresh.token }, []);
  assert.equal(result.applied, true);
  assert.deepEqual(p.read("dest").favorites, []);
  assert.equal(p.read("dest").alias, "y");
  assert.deepEqual(p.history("dest"), []);
});

test("restore reports reordered surviving favorites alongside additions and removals", (t) => {
  const { p } = setup(t);
  p.favorite("dest", "b", true);
  p.favorite("dest", "a", true);
  const request = {
    op: "import",
    file: { ...p.backup("dest"), favorites: ["b", "a", "c"] },
    only: "favorites",
    merge: false,
  } as const;
  const merge = p.transfer("dest", { ...request, merge: true }, []);
  assert.equal("reordered" in merge.changes.favorites, false);
  const insert = p.transfer("dest", {
    ...request, file: { ...request.file, favorites: ["c", "a", "b"] },
  }, []);
  assert.equal("reordered" in insert.changes.favorites, false);

  const preview = p.transfer("dest", request, []);
  assert.deepEqual(preview.changes.favorites, {
    before: 2, after: 3, added: 1, changed: 0, removed: 0, keptConflicts: 0, reordered: true,
  });
  p.transfer("dest", { ...request, confirm: preview.token }, []);
  assert.deepEqual(p.read("dest").favorites, ["b", "a", "c"]);
  const undo = p.transfer("dest", { op: "undo" }, []);
  assert.deepEqual(undo.changes.favorites, {
    before: 3, after: 2, added: 0, changed: 0, removed: 1, keptConflicts: 0, reordered: true,
  });
  p.transfer("dest", { op: "undo", confirm: undo.token }, []);
  assert.deepEqual(p.read("dest").favorites, ["a", "b"]);
});
