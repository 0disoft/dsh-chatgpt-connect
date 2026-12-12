// Validate with the same parser and install target builder as the local DSH CLI.
import { createRequire } from "node:module";
import { readFileSync, realpathSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const cli = realpathSync(
  execFileSync("which", ["dsh"], { encoding: "utf8" }).trim(),
);
const api = createRequire(cli).resolve("@deepseek-ai/dsh-plugin-market-index");
const { parseMarketIndex, marketInstallTarget } = await import(
  pathToFileURL(api).href
);
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const manifest = json("package.json");
const url =
  "https://raw.githubusercontent.com/0disoft/dsh-chatgpt-connect/main/market/index.json";
const data = process.argv.includes("--live")
  ? await (await fetch(url, { redirect: "error" })).json()
  : json("market/index.json");
const index = parseMarketIndex(data, url);
const plugin = index.plugins.find((p) => p.name === manifest.name);
const release = plugin.versions.find((v) => v.version === manifest.version);
assert.equal(release.engines.dsh, manifest.engines.dsh);
const { spec } = marketInstallTarget(plugin.name, release);
assert.match(
  spec,
  /^git\+https:\/\/github\.com\/0disoft\/dsh-chatgpt-connect\.git#[a-f0-9]{40}$/,
);
console.log(spec);
