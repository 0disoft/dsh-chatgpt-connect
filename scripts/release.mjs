import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { checkArchive } from "./archive.mjs";
const pkg = JSON.parse(readFileSync("package.json"));
const [tag, mode, ...extra] = process.argv.slice(2);
assert.equal(extra.length, 0);
assert.ok(["--stage", "--verify", undefined].includes(mode));
assert.match(pkg.version, /^\d+\.\d+\.\d+$/);
assert.equal(tag, "v" + pkg.version, "Expected v" + pkg.version);
assert.equal(
  JSON.parse(readFileSync("package-lock.json")).packages[""].version,
  pkg.version,
);
const archive =
  pkg.name.slice(1).replace("/", "-") + "-" + pkg.version + ".tgz";
checkArchive(archive);
const digest = createHash("sha256").update(readFileSync(archive)).digest("hex");
const sums = digest + "  " + archive + "\n";
if (mode !== undefined) assert.equal(readFileSync("SHA256SUMS", "utf8"), sums);
else writeFileSync("SHA256SUMS", sums);
if (mode === "--stage") {
  const git = (...args) =>
    execFileSync("git", args, { encoding: "utf8" }).trim();
  assert.equal(
    git(
      "status",
      "--porcelain",
      "--",
      "package.json",
      "dist",
      "src",
      "README.md",
      "cordis.patch.yml",
      "icon.svg",
      "locale/en.json",
      "market/index.json",
    ),
    "",
    "Commit before staging",
  );
  const commit = git("rev-parse", "HEAD");
  const path = "market/index.json";
  const data = JSON.parse(readFileSync(path));
  const plugin = data.plugins.find((p) => p.name === pkg.name);
  const prior = plugin.versions.find((v) => v.version === pkg.version);
  if (prior)
    assert.equal(
      prior.source.commit,
      commit,
      "Refusing to replace an existing pin",
    );
  else {
    plugin.versions.unshift({
      version: pkg.version,
      publishTimestamp: Number(git("log", "-1", "--format=%ct")),
      source: { type: "git", url: pkg.homepage.split("#")[0], commit },
      engines: { dsh: pkg.engines.dsh },
    });
    writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
  }
}
console.log(sums.trim());
