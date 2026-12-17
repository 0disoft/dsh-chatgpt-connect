import { execFileSync } from "node:child_process";
import { readFileSync, mkdtempSync, rmSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
import { dsh, isolated, installedCli } from "./platform.mjs";

const pkg = JSON.parse(readFileSync("package.json"));
const [assets, spec] = process.argv.slice(2);
const commit = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
assert.equal(
  spec,
  "git+https://github.com/0disoft/dsh-chatgpt-connect.git#" + commit,
);
const archive = resolve(
  assets,
  pkg.name.slice(1).replace("/", "-") + "-" + pkg.version + ".tgz",
);
// A local rehearsal still checks the exact market pin, using this repository as its Git transport.
const source =
  process.argv[4] === "--local"
    ? "git+" + pathToFileURL(process.cwd()).href + "#" + commit
    : spec;
for (const target of [archive, source]) {
  const root = mkdtempSync(join(tmpdir(), "delivery-"));
  try {
    const home = join(root, "dsh"),
      profile = join(home, "profiles", "check");
    const options = {
      cwd: root,
      env: { ...process.env, ...isolated(root), DSH_HOME: home },
      timeout: 120000,
      encoding: "utf8",
    };
    execFileSync(
      process.execPath,
      [dsh, "plugin", "--profile", "check", "add", target],
      options,
    );
    assert.equal(
      execFileSync(
        process.execPath,
        [installedCli(profile), "--version"],
        options,
      ).trim(),
      pkg.version,
    );
    const base = join(profile, "node_modules", pkg.name);
    const manifest = JSON.parse(readFileSync(join(base, "package.json")));
    assert.equal(manifest.name, pkg.name);
    assert.equal(manifest.version, pkg.version);
    assert.deepEqual(manifest.engines, pkg.engines);
    assert.equal(manifest.icon, "./icon.svg");
    assert.equal(manifest.exports["./locale/en.json"], "./locale/en.json");
    assert.equal(
      JSON.parse(readFileSync(join(base, "locale/en.json"))).meta.title,
      "ChatGPT Connect",
    );
    for (const file of [
      "cordis.patch.yml",
      "icon.svg",
      "locale/en.json",
      "dist/hosts.json",
      ...readdirSync("dist")
        .filter((f) => f.endsWith(".js"))
        .map((f) => "dist/" + f),
    ])
      assert.ok(
        readFileSync(file).equals(readFileSync(join(base, file))),
        "Installed content mismatch: " + file,
      );
    console.log("DSH installation verified", target);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
