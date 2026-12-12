import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const pkg = JSON.parse(readFileSync("package.json"));
const data = JSON.parse(readFileSync(process.argv[2]));
assert.equal(data.format, 1);
const rows = data.plugins
  .filter((p) => p.name === pkg.name)
  .flatMap((p) => p.versions)
  .filter((v) => v.version === pkg.version);
assert.equal(rows.length, 1);
const head = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
assert.deepEqual(rows[0].source, {
  type: "git",
  url: "https://github.com/0disoft/dsh-chatgpt-connect",
  commit: head,
});
assert.equal(rows[0].engines.dsh, pkg.engines.dsh);
