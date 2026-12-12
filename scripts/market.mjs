// Validate with the same parser and install target builder as the local DSH CLI.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

import { dsh } from "./platform.mjs";
const cli = dsh;
const api = createRequire(cli).resolve("@deepseek-ai/dsh-plugin-market-index");
const { parseMarketIndex, marketInstallTarget } = await import(
  pathToFileURL(api).href
);
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const manifest = json("package.json");
const url =
  "https://raw.githubusercontent.com/0disoft/dsh-chatgpt-connect/main/market/index.json";
const data = process.argv.includes("--fetched")
  ? JSON.parse(
      execFileSync("git", ["show", "FETCH_HEAD:market/index.json"], {
        encoding: "utf8",
      }),
    )
  : process.argv.includes("--live")
    ? await (await fetch(url, { redirect: "error" })).json()
    : json("market/index.json");
const head = () =>
  execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
if (process.argv.includes("--candidate")) {
  assert.ok(!process.argv.includes("--live"));
  const rows = data.plugins.find((p) => p.name === manifest.name).versions;
  const probe = process.argv.includes("--probe");
  if (probe) {
    assert.equal(process.cwd(), process.env.PROBE_DIR);
    const i = rows.findIndex((v) => v.version === manifest.version);
    if (i >= 0) rows.splice(i, 1);
  }
  if (!rows.some((v) => v.version === manifest.version))
    rows.unshift({
      version: manifest.version,
      publishTimestamp: probe
        ? Math.floor(Date.now() / 1000)
        : Number(execFileSync("git", ["log", "-1", "--format=%ct"])),
      source: {
        type: "git",
        url: manifest.homepage.split("#")[0],
        commit: probe ? process.env.GITHUB_SHA : head(),
      },
      engines: { dsh: manifest.engines.dsh },
    });
}
const index = parseMarketIndex(data, url);
const plugin = index.plugins.find((p) => p.name === manifest.name);
assert.equal(plugin.icon, new URL("../icon.svg", url).href);
const release = plugin.versions.find((v) => v.version === manifest.version);
assert.equal(release.engines.dsh, manifest.engines.dsh);
const { spec } = marketInstallTarget(plugin.name, release);
assert.match(
  spec,
  /^git\+https:\/\/github\.com\/0disoft\/dsh-chatgpt-connect\.git#[a-f0-9]{40}$/,
);
if (process.argv.includes("--head")) assert.ok(spec.endsWith("#" + head()));
console.log(spec);
