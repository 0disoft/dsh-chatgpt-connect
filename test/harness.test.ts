import {
  cpSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import {
  matrix,
  support,
  imageLimits,
  compatibility,
} from "../src/plugin/harness.ts";
test("known, experimental, unknown and incompatible hosts stay distinct", () => {
  assert.equal(support("0.2.2-rc.5"), "verified");
  assert.equal(support("0.3.0-alpha.1"), "experimental");
  assert.equal(support("0.3.0-rc.1"), "experimental");
  for (const v of ["0.2.2", "0.3.0-alpha.2", "constructor", "__proto__"])
    assert.equal(support(v), "unverified");
  assert.equal(support("0.2.2-rc.5", false), "unsupported");
  assert.equal(compatibility({ listProviders: () => [] }), "MISSING_LLM_API");
  assert.deepEqual(imageLimits(42), {
    maxBytes: 42,
    maxImageBytes: 42,
    imageTargetBytes: 42,
  });
});
test("offline compatibility CLI handles unlisted versions without loading a host", () => {
  for (const version of [
    "0.2.2-rc.5",
    "0.3.0-alpha.1",
    "0.3.0-rc.1",
    "0.3.0-rc.2",
    "0.3.0-rc.4",
    "99.99.99",
  ]) {
    const r = spawnSync(
      process.execPath,
      ["src/plugin/cli.ts", "compatibility", version],
      { encoding: "utf8", env: { ...process.env, DSH_ROOT: "nonexistent" } },
    );
    assert.equal(r.status, version === "99.99.99" ? 1 : 0, r.stderr);
    assert.equal(JSON.parse(r.stdout).status, support(version));
    assert.equal(JSON.parse(r.stdout).eligible, true);
  }
});
test("release preflight rejects a mismatched tag before creating checksums", () => {
  const r = spawnSync(process.execPath, ["scripts/release.mjs", "v0.0.0"], {
    encoding: "utf8",
  });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /Expected v/);
});

test("candidate preparation synchronizes only the disposable host matrix, CI and both manifests", (t) => {
  const cwd = realpathSync(mkdtempSync(join(tmpdir(), "connect-hosts-")));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const path of [
    "scripts/discover.mjs",
    "scripts/matrix.mjs",
    "src/plugin/hosts.json",
    "src/plugin/host-policy.ts",
    "package.json",
    "package-lock.json",
  ])
    cpSync(path, join(cwd, path));
  const candidate = "98.0.0-rc.9";
  const output = join(cwd, "out");
  const run = (script: string, ...args: string[]) =>
    spawnSync(process.execPath, [script, ...args], {
      cwd,
      encoding: "utf8",
      env: {
        ...process.env,
        PROBE_DIR: cwd,
        CANDIDATE: candidate,
        GITHUB_OUTPUT: output,
      },
    });
  const result = run("scripts/discover.mjs", "--prepare");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(support(candidate), "unverified");
  const versions = [...Object.keys(matrix), candidate];
  const ci = run("scripts/matrix.mjs", "--ci");
  assert.equal(ci.status, 0, ci.stderr);
  assert.equal(
    readFileSync(output, "utf8").trim(),
    "versions=" + JSON.stringify(versions),
  );
  const read = (file: string) =>
    JSON.parse(readFileSync(join(cwd, file), "utf8"));
  const lock = read("package-lock.json");
  for (const pkg of [read("package.json"), lock.packages[""]]) {
    assert.equal(pkg.engines.dsh, ">=0.2.2-rc.5");
    assert.equal(pkg.peerDependencies["@deepseek-ai/dsh-llm"], pkg.engines.dsh);
  }
  lock.packages[""].engines.dsh = "*";
  writeFileSync(join(cwd, "package-lock.json"), JSON.stringify(lock));
  assert.match(
    run("scripts/matrix.mjs").stderr,
    /package-lock.json DSH versions differ/,
  );
});
