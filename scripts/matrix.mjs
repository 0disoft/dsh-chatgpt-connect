import { matrix } from "../src/plugin/harness.ts";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const versions = Object.keys(matrix);
const range = versions.join(" || ");
const pkg = JSON.parse(readFileSync("package.json"));
const lock = JSON.parse(readFileSync("package-lock.json"));
const peer = "@deepseek-ai/dsh-llm";
assert.ok(versions.length);
for (const version of versions) {
  assert.match(
    version,
    /^\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/,
  );
  assert.ok(["verified", "experimental"].includes(matrix[version]));
}
assert.equal(matrix[pkg.devDependencies[peer]], "verified");
for (const [path, file, root] of [
  ["package.json", pkg, pkg],
  ["package-lock.json", lock, lock.packages[""]],
]) {
  if (process.argv[2] === "--write") {
    root.engines.dsh = range;
    root.peerDependencies[peer] = range;
    writeFileSync(path, JSON.stringify(file, null, 2) + "\n");
  }
  assert.equal(
    root.engines.dsh,
    range,
    path + " DSH versions differ. Run npm run sync:hosts",
  );
  assert.equal(
    root.peerDependencies[peer],
    range,
    path + " LLM peer differs. Run npm run sync:hosts",
  );
}
if (process.argv[2] === "--ci") {
  assert.ok(process.env.GITHUB_OUTPUT);
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    "versions=" + JSON.stringify(versions) + "\n",
  );
}
console.log(matrix);
