import { matrix } from "../src/plugin/harness.ts";
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const valid = /^\d+\.\d+\.\d+(?:-[0-9a-zA-Z]+(?:[.-][0-9a-zA-Z]+)*)?$/;
export function candidates(data, known = Object.keys(matrix)) {
  const { time, "dist-tags": tags } = Array.isArray(data) ? data[0] : data;
  const baseline = Math.max(...known.map((v) => Date.parse(time[v])));
  assert.ok(Number.isFinite(baseline), "Incomplete registry timeline");
  const newer = Object.keys(time).filter((v) => Date.parse(time[v]) > baseline);
  return [...new Set([...Object.values(tags), ...newer])]
    .filter(
      (v) =>
        typeof v === "string" &&
        valid.test(v) &&
        !known.includes(v) &&
        Object.hasOwn(time, v),
    )
    .sort((a, b) => Date.parse(time[b]) - Date.parse(time[a]));
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const version = process.env.CANDIDATE;
  if (process.argv[2] === "--prepare") {
    // Only patch a disposable unpacked tree, never the supported matrix in the checkout.
    assert.equal(process.cwd(), process.env.PROBE_DIR);
    assert.ok(
      version && valid.test(version) && !Object.hasOwn(matrix, version),
    );
    const pkg = JSON.parse(readFileSync("package.json"));
    pkg.engines.dsh += " || " + version;
    pkg.peerDependencies["@deepseek-ai/dsh-llm"] = pkg.engines.dsh;
    writeFileSync("package.json", JSON.stringify(pkg, null, 2) + "\n");
    const file = "src/plugin/harness.ts",
      source = readFileSync(file, "utf8");
    const patched = source.replace(
      "export const matrix = {",
      'export const matrix = {\n  "' + version + '": "experimental",',
    );
    assert.notEqual(source, patched);
    writeFileSync(file, patched);
  } else {
    const data = JSON.parse(
      execFileSync(
        "npm",
        [
          "view",
          "@deepseek-ai/dsh",
          "time",
          "dist-tags",
          "--json",
          "--registry=https://registry.npmjs.org/",
        ],
        { encoding: "utf8", timeout: 60000 },
      ),
    );
    const all = candidates(data);
    if (version)
      assert.ok(valid.test(version) && !Object.hasOwn(matrix, version));
    const targets = version ? [version] : all.slice(0, 6);
    console.log({ detected: all, targets });
    if (process.env.GITHUB_OUTPUT)
      appendFileSync(
        process.env.GITHUB_OUTPUT,
        "targets=" + JSON.stringify(targets) + "\n",
      );
    if (process.env.GITHUB_STEP_SUMMARY)
      appendFileSync(
        process.env.GITHUB_STEP_SUMMARY,
        "Unlisted DSH releases or tags: " +
          (all.join(", ") || "none") +
          ". Up to six newest releases run automatically. Dispatch an exact version for other probes.\n",
      );
  }
}
