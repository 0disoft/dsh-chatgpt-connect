// Rebuild previous packages from pinned repository objects, never from mutable registry tags.
import { execFileSync as run } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
const json = (p) => JSON.parse(readFileSync(p));
const pkg = json("package.json");
const rows = json("market/index.json").plugins.find(
  (p) => p.name === pkg.name,
).versions;
const milestones = ["0.15.0", "0.24.2", "0.32.1", "0.38.3"];
const fullHistory = [
  "0.10.0",
  "0.11.0",
  "0.12.0",
  "0.13.0",
  "0.14.0",
  "0.15.0",
  "0.16.0",
  "0.17.0",
  "0.18.0",
  "0.19.0",
  "0.20.0",
  "0.21.0",
  "0.22.0",
  "0.23.0",
  "0.24.2",
  "0.25.0",
  "0.32.1",
  "0.38.3",
];
for (const version of process.argv.includes("--all") ? fullHistory : milestones) {
  const { commit } = rows.find((v) => v.version === version).source;
  assert.match(commit, /^[a-f0-9]{40}$/);
  run("git", ["merge-base", "--is-ancestor", commit, "HEAD"]);
  const dir = mkdtempSync(join(tmpdir(), "connect-upgrade-"));
  try {
    run("tar", ["-xf", "-", "-C", dir], {
      input: run("git", ["archive", commit], { maxBuffer: 32 * 1024 * 1024 }),
    });
    const old = json(join(dir, "package.json"));
    assert.equal(old.version, version);
    assert.equal(old.name, pkg.name);
    const archive = run(
      process.execPath,
      [process.env.npm_execpath, "pack", "--ignore-scripts", "--silent"],
      {
        cwd: dir,
        encoding: "utf8",
      },
    ).trim();
    run(process.execPath, ["scripts/lifecycle.mjs"], {
      stdio: "inherit",
      env: { ...process.env, PREVIOUS_BUNDLE: join(dir, archive) },
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
