import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { checkArchive } from "./archive.mjs";

// Run in the checked-out tag. Compare the downloaded bytes with a fresh pack
// and the asset digests returned by GitHub independently of SHA256SUMS.
const [dir, metadata, tag] = process.argv.slice(2);
const pkg = JSON.parse(readFileSync("package.json"));
const release = JSON.parse(readFileSync(metadata));
assert.equal(tag, "v" + pkg.version);
assert.equal(release.tagName, tag);
assert.equal(release.isDraft, false);
assert.equal(release.isPrerelease, false);
const git = (ref) =>
  execFileSync("git", ["rev-parse", "--verify", ref], {
    encoding: "utf8",
  }).trim();
assert.equal(git("refs/tags/" + tag + "^{commit}"), git("HEAD"));
const file = pkg.name.slice(1).replace("/", "-") + "-" + pkg.version + ".tgz";
const names = [file, "SHA256SUMS"].sort();
assert.deepEqual(readdirSync(dir).sort(), names);
assert.deepEqual(release.assets.map((a) => a.name).sort(), names);
for (const name of names) {
  const data = readFileSync(join(dir, name));
  const digest = createHash("sha256").update(data).digest("hex");
  assert.equal(
    release.assets.find((a) => a.name === name).digest,
    "sha256:" + digest,
  );
  assert.ok(
    data.equals(readFileSync(name)),
    "Release differs from build: " + name,
  );
  if (name === file)
    assert.equal(
      readFileSync(join(dir, "SHA256SUMS"), "utf8"),
      digest + "  " + name + "\n",
    );
}
checkArchive(join(dir, file));
console.log(
  "Release tag, uploaded digests, checksums and packaged files verified",
  tag,
);
