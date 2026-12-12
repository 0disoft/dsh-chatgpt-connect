// Verify an actual profile transition, including unrelated rows and settings.
// The previous local artifact may be supplied by CI or by a separate build.
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  rmSync,
  existsSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
import { keyring } from "../dist/vault.js";
const root = mkdtempSync(join(tmpdir(), "cgpc-lifecycle-"));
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
  execFileSync("dsh", args, {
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
let store;
try {
  const start = previous ? resolve(previous) : archive;
  const old = JSON.parse(
    execFileSync("tar", ["xOf", start, "package/package.json"], {
      encoding: "utf8",
    }),
  );
  assert.equal(old.name, manifest.name);
  if (previous) assert.notEqual(old.version, manifest.version);
  plugin("add", start);
  const before = fingerprint();
  writeFileSync(patch, sentinel);
  check(before, old.version);
  if (process.env.TEST_KEYRING === "1") {
    const dir = join(root, ".config", "dsh-chatgpt-connect");
    store = await keyring(dir);
    assert.equal(await store.read(), null);
    await store.write({
      client: "fixture",
      subject: "user",
      revision: "original",
    });
  }
  if (previous) {
    plugin("add", archive);
    check(before, manifest.version);
    plugin("add", start);
    check(before, old.version);
    console.log(
      "Upgrade and rollback verified:",
      old.version,
      manifest.version,
    );
  }
  plugin("remove", manifest.name);
  check(before, null);
  plugin("add", archive);
  check(before, manifest.version);
  if (store) assert.equal((await store.read()).revision, "original");
  console.log(
    "Remove, reinstall and profile preservation passed on",
    run("--version").trim(),
  );
} finally {
  await store?.write(null);
  rmSync(root, { recursive: true, force: true });
}
