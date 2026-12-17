// Exercise delivery checks without publishing, creating a tag in the checkout,
// or trusting a remote index. All Git state lives inside a disposable directory.
import {
  mkdtempSync,
  cpSync,
  rmSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { candidates } from "./discover.mjs";
const directory = mkdtempSync(join(tmpdir(), "connect-delivery-"));
const run = (cmd, ...args) =>
  execFileSync(cmd, args, { cwd: directory, encoding: "utf8", stdio: "pipe" });
const git = (...args) => run("git", ...args).trim();
const script = (name, ...args) =>
  run(process.execPath, resolve("scripts", name + ".mjs"), ...args);
const json = (file, obj) =>
  writeFileSync(join(directory, file), JSON.stringify(obj));
try {
  const known = ["1.0.0"];
  assert.deepEqual(
    candidates(
      {
        "dist-tags": { latest: "1.0.0", next: "1.2.0-rc.1", bad: "bad" },
        time: {
          "1.0.0": "2025-02-01",
          "1.1.0": "2025-02-02",
          "1.2.0-rc.1": "2025-02-03",
          "0.9.0": "2025-01-02",
          bad: "2025-02-04",
        },
      },
      known,
    ),
    ["1.2.0-rc.1", "1.1.0"],
  );
  const pkg = JSON.parse(readFileSync("package.json"));
  const tag = "v" + pkg.version;
  const file = pkg.name.slice(1).replace("/", "-") + "-" + pkg.version + ".tgz";
  for (const name of [
    "package.json",
    "dist",
    "README.md",
    "docs",
    "LICENSE",
    "cordis.patch.yml",
    "icon.svg",
    "locale",
    file,
    "SHA256SUMS",
  ])
    cpSync(name, join(directory, name), { recursive: true });
  git("init", "-q");
  git(
    "add",
    "package.json",
    "dist",
    "README.md",
    "docs",
    "LICENSE",
    "cordis.patch.yml",
    "icon.svg",
    "locale",
  );
  git(
    "-c",
    "user.name=Fixture",
    "-c",
    "user.email=fixture@example.invalid",
    "commit",
    "-qm",
    "fixture",
  );
  git("tag", tag);
  const row = {
    version: pkg.version,
    engines: { dsh: pkg.engines.dsh },
    source: {
      type: "git",
      url: pkg.homepage.split("#")[0],
      commit: git("rev-parse", "HEAD"),
    },
  };
  const index = { format: 1, plugins: [{ name: pkg.name, versions: [row] }] };
  json("index.json", index);
  script("verify-pin", "index.json");
  row.source.commit = "a".repeat(40);
  json("index.json", index);
  assert.throws(() => script("verify-pin", "index.json"));
  mkdirSync(join(directory, "assets"));
  const assets = [file, "SHA256SUMS"].map((name) => {
    cpSync(name, join(directory, "assets", name));
    return {
      name,
      digest:
        "sha256:" +
        createHash("sha256").update(readFileSync(name)).digest("hex"),
    };
  });
  const release = { tagName: tag, isDraft: false, isPrerelease: false, assets };
  const verify = () => script("verify-assets", "assets", "release.json", tag);
  json("release.json", release);
  verify();
  json("release.json", { ...release, isDraft: true });
  assert.throws(verify);
  json("release.json", { ...release, tagName: "v0.0.0" });
  assert.throws(verify);
  json("release.json", release);
  writeFileSync(join(directory, "assets", "SHA256SUMS"), "wrong");
  assert.throws(verify);
  cpSync("SHA256SUMS", join(directory, "assets", "SHA256SUMS"));
  git("tag", "-d", tag);
  assert.throws(verify);
  console.log(
    "Discovery, delivery metadata, checksum, tag and pin checks passed",
  );
} finally {
  rmSync(directory, { recursive: true, force: true });
}
