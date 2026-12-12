import { hostRoot } from "../src/plugin/platform.ts";
import { join } from "node:path";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const dir = hostRoot();
assert.ok(dir, "DSH installation unavailable");
const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
assert.equal(pkg.name, "@deepseek-ai/dsh");
export const dsh = join(dir, pkg.bin.dsh);
export const installedCli = (profile) =>
  join(
    profile,
    "node_modules",
    "@0disoft",
    "dsh-chatgpt-connect",
    "dist",
    "cli.js",
  );
export const isolated = (root) => ({
  // Keep macOS Keychain on the runner's user domain while the CLI and
  // Harness store all fixture files and registration IDs in the temporary home.
  ...(process.platform === "darwin"
    ? { CFFIXED_USER_HOME: process.env.CFFIXED_USER_HOME || process.env.HOME }
    : {}),
  HOME: root,
  USERPROFILE: root,
  DSH_ROOT: dir,
});
