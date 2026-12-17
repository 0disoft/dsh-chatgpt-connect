import { dsh, isolated, installedCli } from "./platform.mjs";
import { checkArchive } from "./archive.mjs";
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
  execFileSync(process.execPath, [dsh, ...args], {
    cwd: folder,
    env: {
      ...process.env,
      DSH_HOME: home,
      PTC_PROBE: ptc ? "1" : "0",
      DSH_PERMISSION_MODE: "workspace-write",
      ...(args[0] === "--profile" ? { ...isolated(folder) } : {}),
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
checkArchive(archive);
try {
  copyFileSync(resolve(archive), join(folder, archive));
  run("plugin", "--profile", "probe", "add", join(folder, archive));
  if (process.env.TEST_KEYRING === "1") {
    const status = execFileSync(
      process.execPath,
      [installedCli(profile), "status"],
      { encoding: "utf8", env: { ...process.env, ...isolated(folder) } },
    );
    assert.deepEqual(JSON.parse(status), { connected: false });
    const doctor = spawnSync(
      process.execPath,
      [installedCli(profile), "doctor", "--json"],
      { encoding: "utf8", env: { ...process.env, ...isolated(folder) } },
    );
    assert.equal(doctor.status, 1);
    const report = JSON.parse(doctor.stdout);
    assert.equal(report.version, manifest.version);
    assert.deepEqual(report.environment, {
      os: process.platform,
      arch: process.arch,
      node: process.versions.node,
    });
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
        (process.env.TEST_KEYRING === "1" && (ptc || mode === "account")
          ? `- id: ${ptc ? "llm-deepseek-account" : "llm-deepseek"}\n  disabled: true\n`
          : "") +
        observer,
    );
    writeFileSync(join(profile, "expected"), ptc ? "account" : mode);
    const config = run("--profile", "probe", "--dump-config");
    assert.equal(config.includes(manifest.name), mode !== "removed");
    if (ptc) {
      const status = execFileSync(
        process.execPath,
        [installedCli(profile), "status"],
        { encoding: "utf8", env: { ...process.env, ...isolated(folder) } },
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
      assert.ok(output.includes("PASS advisor"));
      console.log(
        "Harness advisor gate, file edit, shell, child activation, task claim and completion passed",
      );
    }
    console.log("Harness profile passed:", mode);
  }
} finally {
  rmSync(folder, { recursive: true, force: true });
}
