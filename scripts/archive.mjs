import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));

function expectedEntries() {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  const entries = new Set(["LICENSE", "README.md", "package.json"]);
  const pluginModules = readdirSync(join(repoRoot, "src", "plugin"))
    .filter((f) => f.endsWith(".ts"))
    .map((f) => "dist/" + f.replace(/\.ts$/, ".js"));
  for (const pattern of pkg.files) {
    if (pattern === "dist/*.js") {
      for (const file of pluginModules) entries.add(file);
      entries.add("dist/client.js");
    } else {
      assert.ok(!pattern.includes("*"), "Unsupported files glob: " + pattern);
      entries.add(pattern);
    }
  }
  return [...entries].map((f) => "package/" + f).sort();
}

export function checkArchive(archive) {
  const list = execFileSync("tar", ["tzf", archive], { encoding: "utf8" })
    .trim()
    .split("\n")
    .sort();
  assert.deepEqual(list, expectedEntries());
  for (const entry of list) {
    const content = execFileSync("tar", ["xOf", archive, entry]);
    assert.ok(
      content.equals(readFileSync(entry.slice(8))),
      "Archive mismatch " + entry,
    );
  }
}
