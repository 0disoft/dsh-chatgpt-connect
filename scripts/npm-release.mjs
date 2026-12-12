import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const [tag, dir] = process.argv.slice(2);
const { name, version } = JSON.parse(readFileSync("package.json"));
assert.equal(name, "@0disoft/dsh-chatgpt-connect");
assert.match(version, /^\d+\.\d+\.\d+$/);
assert.equal(tag, "v" + version);
const file = resolve(dir, "0disoft-dsh-chatgpt-connect-" + version + ".tgz");
const integrity =
  "sha512-" + createHash("sha512").update(readFileSync(file)).digest("base64");

async function registry() {
  const response = await fetch(
    "https://registry.npmjs.org/@0disoft%2fdsh-chatgpt-connect",
    {
      signal: AbortSignal.timeout(15000),
      headers: { "cache-control": "no-cache" },
    },
  );
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.name, name);
  const latest = data["dist-tags"].latest;
  assert.match(latest, /^\d+\.\d+\.\d+$/);
  assert.ok(
    latest.localeCompare(version, "en", { numeric: true }) <= 0,
    "Refusing to downgrade latest",
  );
  const existing = data.versions[version];
  if (existing)
    assert.equal(
      existing.dist.integrity,
      integrity,
      "Registry archive mismatch",
    );
  return { exists: !!existing, latest };
}

let state = await registry();
if (!state.exists) {
  assert.notEqual(state.latest, version);
  assert.equal(process.env.GITHUB_ACTIONS, "true");
  assert.equal(process.env.GITHUB_REF, "refs/tags/" + tag);
  assert.ok(process.env.ACTIONS_ID_TOKEN_REQUEST_URL);
  execFileSync(
    "npm",
    [
      "publish",
      file,
      "--ignore-scripts",
      "--access",
      "public",
      "--tag",
      "latest",
      "--provenance",
    ],
    { stdio: "inherit" },
  );
}
for (let i = 0; i < 30 && (!state.exists || state.latest !== version); i++) {
  await sleep(10000);
  state = await registry();
}
assert.ok(
  state.exists && state.latest === version,
  "Registry publication still pending. Check npm before rerunning.",
);
console.log(
  name,
  version,
  "verified on npm with matching SHA-512 and latest tag",
);
