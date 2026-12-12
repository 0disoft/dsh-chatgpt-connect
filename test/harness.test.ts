import assert from "node:assert/strict";
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import { support, imageLimits, compatibility } from "../src/plugin/harness.ts";
test("known, experimental, unknown and incompatible hosts stay distinct", () => {
  assert.equal(support("0.2.2-rc.5"), "verified");
  assert.equal(support("0.3.0-alpha.1"), "experimental");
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
  for (const version of ["0.2.2-rc.5", "0.3.0-alpha.1", "99.99.99"]) {
    const r = spawnSync(
      process.execPath,
      ["src/plugin/cli.ts", "compatibility", version],
      { encoding: "utf8", env: { ...process.env, DSH_ROOT: "nonexistent" } },
    );
    assert.equal(r.status, version === "99.99.99" ? 1 : 0, r.stderr);
    assert.equal(JSON.parse(r.stdout).status, support(version));
  }
});
test("release preflight rejects a mismatched tag before creating checksums", () => {
  const r = spawnSync(process.execPath, ["scripts/release.mjs", "v0.0.0"], {
    encoding: "utf8",
  });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /Expected v/);
});
