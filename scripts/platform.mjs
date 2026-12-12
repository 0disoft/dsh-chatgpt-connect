import { hostRoot } from "../src/plugin/platform.ts";
import { fileURLToPath } from "node:url";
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
const preload = fileURLToPath(new URL("./isolated-home.cjs", import.meta.url));
export const isolated = (root) => ({
  ...(process.platform === "darwin"
    ? {
        CONNECT_FIXTURE_HOME: root,
        NODE_OPTIONS: [
          process.env.NODE_OPTIONS,
          "--require=" + JSON.stringify(preload),
        ]
          .filter(Boolean)
          .join(" "),
      }
    : { HOME: root, USERPROFILE: root }),
  DSH_ROOT: dir,
});
