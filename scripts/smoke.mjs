import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdtempSync,
  writeFileSync,
  readFileSync,
  rmSync,
  copyFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";

const folder = mkdtempSync(join(tmpdir(), "dsh-chatgpt-smoke-"));
const home = join(folder, "home");
const profile = join(home, "profiles", "probe");
let ptc = false;
const run = (...args) =>
  execFileSync("dsh", args, {
    cwd: folder,
    env: {
      ...process.env,
      DSH_HOME: home,
      PTC_PROBE: ptc ? "1" : "0",
      DSH_PERMISSION_MODE: "workspace-write",
      ...(args[0] === "--profile" ? { HOME: folder } : {}),
    },
    encoding: "utf8",
    timeout: 90000,
    killSignal: "SIGKILL",
  });
const manifest = JSON.parse(readFileSync("package.json", "utf8"));
const archive =
  manifest.name.replace(/^@/, "").replace("/", "-") +
  "-" +
  manifest.version +
  ".tgz";
const list = execFileSync("tar", ["tzf", archive], { encoding: "utf8" })
  .trim()
  .split("\n")
  .sort();
assert.deepEqual(list, [
  "package/LICENSE",
  "package/README.md",
  "package/cordis.patch.yml",
  "package/dist/account.js",
  "package/dist/auth.js",
  "package/dist/catalog.js",
  "package/dist/check.js",
  "package/dist/cli.js",
  "package/dist/client.js",
  "package/dist/doctor.js",
  "package/dist/errors.js",
  "package/dist/http.js",
  "package/dist/images.js",
  "package/dist/index.js",
  "package/dist/meter.js",
  "package/dist/payload.js",
  "package/dist/preferences.js",
  "package/dist/refresh.js",
  "package/dist/registry.js",
  "package/dist/responses.js",
  "package/dist/stream.js",
  "package/dist/switch.js",
  "package/dist/tools.js",
  "package/dist/transport.js",
  "package/dist/usage.js",
  "package/dist/vault.js",
  "package/dist/web.js",
  "package/package.json",
]);
try {
  copyFileSync(resolve(archive), join(folder, archive));
  run("plugin", "--profile", "probe", "add", join(folder, archive));
  if (process.env.TEST_KEYRING === "1") {
    const status = execFileSync(
      join(profile, "node_modules", ".bin", "dsh-chatgpt-connect"),
      ["status"],
      { encoding: "utf8", env: { ...process.env, HOME: folder } },
    );
    assert.deepEqual(JSON.parse(status), { connected: false });
    const doctor = spawnSync(
      join(profile, "node_modules", ".bin", "dsh-chatgpt-connect"),
      ["doctor", "--json"],
      { encoding: "utf8", env: { ...process.env, HOME: folder } },
    );
    assert.equal(doctor.status, 1);
    const report = JSON.parse(doctor.stdout);
    assert.equal(report.version, manifest.version);
    assert.equal(report.checks.provider, "configured");
    assert.equal(report.error, "LOGIN_REQUIRED");
  }
  const patch = join(profile, "cordis.patch.yml");
  const observer =
    "- insert:\n    - id: verify-connect\n      name: ./verify.mjs\n";
  copyFileSync("scripts/agents.mjs", join(profile, "agents.mjs"));
  copyFileSync("scripts/verify.mjs", join(profile, "verify.mjs"));
  const executor = run("--profile", "probe", "--dump-config").includes(
    "tool-registry-ptc",
  )
    ? "tool-registry"
    : "tool-executor";
  for (const mode of [
    "account",
    ...(process.env.TEST_KEYRING === "1" ? ["ptc"] : []),
    "mock",
    "removed",
  ]) {
    ptc = mode === "ptc";
    if (mode === "removed")
      run("plugin", "--profile", "probe", "remove", manifest.name);
    writeFileSync(
      patch,
      (mode === "mock"
        ? "- id: chatgpt-connect\n  config:\n    mode: mock\n"
        : ptc
          ? `- id: chatgpt-connect\n  config:\n    mode: profile\n    accountId: work\n- id: ${executor}-native\n  disabled: true\n- id: ${executor}-ptc\n  disabled: false\n`
          : "") +
        "- id: session-title-llm\n  disabled: true\n" +
        observer,
    );
    writeFileSync(join(profile, "expected"), ptc ? "account" : mode);
    const config = run("--profile", "probe", "--dump-config");
    assert.equal(config.includes(manifest.name), mode !== "removed");
    if (ptc) {
      const status = execFileSync(
        join(profile, "node_modules", ".bin", "dsh-chatgpt-connect"),
        ["status"],
        { encoding: "utf8", env: { ...process.env, HOME: folder } },
      );
      assert.deepEqual(JSON.parse(status), {
        connected: false,
        accountId: "work",
      });
    }
    const output = run("--profile", "probe");
    assert.ok(output.includes("PASS " + (ptc ? "account" : mode)), output);
    if ((ptc || mode === "account") && process.env.TEST_KEYRING === "1") {
      assert.ok(output.includes("PASS signed session"));
      assert.ok(output.includes("PASS agent loop"));
      console.log(
        "Harness file edit, Bash, child activation, task claim and completion passed",
      );
    }
    console.log("Harness profile passed:", mode);
  }
} finally {
  rmSync(folder, { recursive: true, force: true });
}
