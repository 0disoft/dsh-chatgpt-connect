import { dsh, isolated, installedCli } from "./platform.mjs";
// Verify an actual profile transition, including unrelated rows and settings.
// The previous local artifact may be supplied by CI or by a separate build.
import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
  existsSync,
} from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
import { preferences } from "../dist/preferences.js";
import { keyring } from "../dist/vault.js";
const root = mkdtempSync(join(tmpdir(), "cgpc-lifecycle-"));
const prefs = preferences(join(root, ".config", "dsh-chatgpt-connect"));
const home = join(root, "home"),
  profile = join(home, "profiles/web");
const manifest = JSON.parse(readFileSync("package.json", "utf8"));
const archive = resolve(
  manifest.name.replace(/^@/, "").replace("/", "-") +
    "-" +
    manifest.version +
    ".tgz",
);
const previous = process.env.PREVIOUS_BUNDLE;
const run = (...args) =>
  execFileSync(process.execPath, [dsh, ...args], {
    cwd: root,
    env: { ...process.env, DSH_HOME: home },
    encoding: "utf8",
    timeout: 90000,
  });
const plugin = (...args) => run("plugin", "--profile", "web", ...args);
const patch = join(profile, "cordis.patch.yml");
const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const installed = join(profile, "node_modules", manifest.name, "package.json");
const sentinel =
  "# preserve my settings\n- id: session-title-llm\n  disabled: true\n";
const fingerprint = () =>
  read(join(profile, "package.json")).dsh.profile.bundles.filter(
    (s) => s !== manifest.name,
  );
function check(before, version) {
  assert.deepEqual(fingerprint(), before);
  assert.equal(readFileSync(patch, "utf8"), sentinel);
  assert.equal(existsSync(installed), !!version);
  if (version) assert.equal(read(installed).version, version);
  const dump = run("--profile", "web", "--dump-config");
  assert.equal(
    (dump.match(/name: ["']?@0disoft\/dsh-chatgpt-connect["']?\s/g) ?? [])
      .length,
    version ? 1 : 0,
  );
}
let store, secondary;
const cli = (...args) =>
  JSON.parse(
    execFileSync(process.execPath, [installedCli(profile), ...args], {
      cwd: root,
      encoding: "utf8",
      timeout: 30000,
      env: { ...process.env, ...isolated(root), DSH_HOME: home },
    }),
  );
const selected =
  sentinel +
  "- id: chatgpt-connect\n  config:\n    mode: profile\n    accountId: work\n";

try {
  const start = previous ? resolve(previous) : archive;
  const old = JSON.parse(
    execFileSync("tar", ["xOf", basename(start), "package/package.json"], {
      cwd: dirname(start),
      encoding: "utf8",
    }),
  );
  assert.equal(old.name, manifest.name);
  if (previous) assert.notEqual(old.version, manifest.version);
  const host = run("--version").trim();
  // Historical manifests list exact versions. A new host must refuse an
  // incompatible downgrade and leave the installed plugin intact.
  const acceptsHost = (pkg) => pkg.engines.dsh.split(" || ").includes(host);
  assert.ok(acceptsHost(manifest));
  const upgrade = previous && acceptsHost(old);
  plugin("add", upgrade ? start : archive);
  const before = fingerprint();
  writeFileSync(patch, sentinel);
  check(before, upgrade ? old.version : manifest.version);
  if (process.env.TEST_KEYRING === "1") {
    const dir = join(root, ".config", "dsh-chatgpt-connect");
    store = await keyring(dir);
    assert.equal(await store.read(), null);
    await store.write({
      client: "fixture",
      subject: "user",
      revision: "original",
      grant: {
        access: "fixture-one",
        refresh: "fixture-two",
        business: false,
        expires: Date.now() + 3600000,
      },
    });
  }
  if (upgrade) {
    if (store && /^0\.(1[1-9]|2[0-3])\./.test(old.version)) {
      cli("account", "alias", "default", "before");
      assert.equal(prefs.read("default").alias, "before");
    }
    plugin("add", archive);
    prefs.configure("default", "fixture", { context: 4096 });
    prefs.budget("default", { dayRequests: 1 });
    prefs.preset("default", "demo", "fixture", {
      context: 4096,
      description: "Rollback sample",
      requirements: { minContext: 2048, image: true, priority: "speed" },
    });
    prefs.record("default", "fixture", {
      mode: "call",
      outcome: "completed",
      elapsedMs: 10,
    });
    check(before, manifest.version);
    if (store) {
      assert.equal(cli("status").connected, true);
      assert.equal(cli("usage", "--days", "1").totals.requests, 1);
      secondary = await keyring(
        join(root, ".config", "dsh-chatgpt-connect"),
        "work",
      );
      await secondary.exclusive(() =>
        secondary.write({
          client: "work-client",
          subject: "work-subject",
          revision: "work-original",
        }),
      );
      writeFileSync(patch, selected);
      assert.deepEqual(cli("status"), { accountId: "work", connected: false });
      assert.equal(cli("status", "--account", "default").connected, true);
      assert.deepEqual(cli("accounts"), ["default", "work"]);
      assert.equal(cli("account", "alias", "work", "업무용").alias, "업무용");
      assert.equal(cli("account", "use", "default").cliAccount, "default");
      assert.equal(cli("status").connected, true);
      assert.equal(cli("account", "reset").reset, true);
      assert.equal(cli("status").accountId, "work");
      assert.equal(readFileSync(patch, "utf8"), selected);
      assert.equal((await store.read()).revision, "original");
    }
    const host = run("--version").trim();
    // Historical manifests list exact versions. A new host must refuse an
    // incompatible downgrade and leave the installed plugin intact.
    const acceptsHost = (pkg) => pkg.engines.dsh.split(" || ").includes(host);
    assert.ok(acceptsHost(manifest));
    const upgrade = previous && acceptsHost(old);
    plugin("add", upgrade ? start : archive);
    if (store) {
      assert.equal(readFileSync(patch, "utf8"), selected);
      assert.match(run("--profile", "web", "--dump-config"), /mode: profile/);
      if (/^0\.[789]\./.test(old.version)) {
        // Observe the actual rollback process, without probing a real model.
        writeFileSync(
          join(profile, "rollback.mjs"),
          `export const inject=["llm","authorization"];
export function apply(ctx){
 setTimeout(()=>{
 const found=ctx.llm.listProviders().some(p=>p.id==="chatgpt-connect");
 const login=ctx.authorization.describe("dsh-chatgpt-connect/default");
 if(found||login?.methods?.length)process.exit(1);
 console.log("PASS legacy disabled");
 process.exit(0)
 },1200)
}`,
        );
        writeFileSync(
          patch,
          selected +
            "- insert:\n    - id: rollback-check\n      name: ./rollback.mjs\n",
        );
        const result = spawnSync(
          process.execPath,
          [dsh, "web", "--no-open", "--host", "127.0.0.1", "--port", "0"],
          {
            cwd: root,
            env: { ...process.env, DSH_HOME: home, ...isolated(root) },
            timeout: 60000,
            killSignal: "SIGKILL",
            encoding: "utf8",
          },
        );
        assert.equal(result.status, 0, "Rollback web profile failed to boot");
        assert.ok(
          result.stdout.includes("PASS legacy disabled"),
          "Rollback guard did not run",
        );
        console.log(
          "Legacy profile rejected the named account without default fallback",
        );
      }
      writeFileSync(patch, sentinel);
      assert.equal(cli("status").connected, true);
      assert.equal((await secondary.read()).revision, "work-original");
    }
    if (store && /^0\.(1[1-9]|2[0-3])\./.test(old.version)) {
      cli("account", "alias", "default", "after");
      assert.equal(prefs.read("default").alias, "after");
    }
    check(before, old.version);
    console.log(
      "Upgrade and rollback verified:",
      old.version,
      manifest.version,
    );
  }
  if (previous && !upgrade) {
    assert.throws(
      () => plugin("add", start),
      (error) =>
        error.stderr?.includes(
          old.name + "@" + old.version + " is incompatible with dsh " + host,
        ) === true,
    );
    check(before, manifest.version);
    if (store) assert.equal(cli("status").connected, true);
    console.log(
      "Incompatible downgrade refused and current profile preserved",
      old.version,
      host,
    );
  }
  plugin("remove", manifest.name);
  check(before, null);
  plugin("add", archive);
  check(before, manifest.version);
  if (upgrade) {
    assert.equal(prefs.usage("default").totals.requests, 1);
    assert.equal(prefs.usage("default").latency?.completion.n, 1);
    assert.deepEqual(prefs.usage("default").alerts, ["dayRequests"]);
    assert.equal(prefs.presets("default")[0].context, 4096);
    assert.equal(prefs.presets("default")[0].description, "Rollback sample");
    assert.deepEqual(prefs.presets("default")[0].requirements, {
      minContext: 2048,
      image: true,
      priority: "speed",
    });
    assert.equal(prefs.usage("default").workloads[0].mode, "call");
    assert.equal(prefs.options("default").get("fixture")?.context, 4096);
  }
  if (store) {
    assert.equal((await store.read()).revision, "original");
    assert.equal(cli("status").connected, true);
    if (secondary) assert.deepEqual(cli("accounts"), ["default", "work"]);
  }
  console.log(
    "Remove, reinstall and profile preservation passed on",
    run("--version").trim(),
  );
} finally {
  await store?.write(null);
  await secondary?.write(null);
  rmSync(root, { recursive: true, force: true });
}
