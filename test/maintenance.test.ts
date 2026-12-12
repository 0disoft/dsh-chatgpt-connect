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
import { readBackupFile } from "../src/plugin/backup.ts";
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

test("restore bounds timing and speed samples by the matching daily attempts", (t) => {
  const { p } = setup(t);
  const data = p.backup("work", true);
  const usage = data.usage!;
  const [stream] = usage.stream_daily;
  const [speed] = usage.speed_daily;
  for (const change of [
    { speed_daily: [{ ...speed, n: 50 }] },
    { stream_daily: [{ ...stream, text_n: 25 }] },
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

test("restore ages all three usage tables against the destination UTC day", (t) => {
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
  p.restore("dest", saved, true, true);
  const result = p.backup("dest", true);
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
