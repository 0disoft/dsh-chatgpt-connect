import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import {
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { windowsEntry } from "../src/plugin/windows.ts";
import { candidates, hostRoot, moduleVersion } from "../src/plugin/platform.ts";
import { browserCommand, openBrowser } from "../src/plugin/browser.ts";
import {
  inspectHarness,
  supported,
  supportsNestedAuth,
} from "../src/plugin/harness.ts";
import { preferences } from "../src/plugin/preferences.ts";
import { keyring } from "../src/plugin/vault.ts";
function folder(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "cgpc platform-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
test("local and global Windows shims, spaces, non-ASCII and unknown launchers", (t) => {
  assert.ok(
    candidates("C:\\Program Files\\npm\\dsh.cmd", "win32").includes(
      "C:\\Program Files\\npm\\node_modules\\@deepseek-ai\\dsh",
    ),
  );
  assert.ok(
    candidates("C:\\테스트\\node_modules\\.bin\\dsh.cmd", "win32").includes(
      "C:\\테스트\\node_modules\\@deepseek-ai\\dsh",
    ),
  );
  const dir = folder(t);
  writeFileSync(
    join(dir, process.platform === "win32" ? "dsh.cmd" : "dsh"),
    "",
  );
  const env = { PATH: '"' + dir + '"' };
  assert.equal(hostRoot(env), undefined);
  const root = join(dir, "node_modules", "@deepseek-ai", "dsh");
  mkdirSync(root, { recursive: true });
  writeFileSync(
    join(root, "package.json"),
    JSON.stringify({ name: "@deepseek-ai/dsh", version: "0.2.2-rc.5" }),
  );
  assert.equal(hostRoot(env), realpathSync(root));
  assert.equal(
    moduleVersion(
      pathToFileURL(join(root, "lib", "bin.js")).href,
      "@deepseek-ai/dsh",
    ),
    "0.2.2-rc.5",
  );
});
test("browser handoff keeps OAuth query as one argument and rejects foreign origins", () => {
  const url =
    "https://auth.openai.com/api/accounts/authorize?state=one%20two&nonce=test";
  for (const os of ["win32", "darwin", "linux"] as const)
    for (const firefox of [false, true]) {
      const { args, file } = browserCommand(url, firefox, os);
      assert.equal(args.at(-1), url);
      assert.ok(!file.includes("?"));
    }
  assert.equal(
    browserCommand(url, false, "win32", "C:\\Windows").file,
    "C:\\Windows\\System32\\rundll32.exe",
  );
  assert.throws(
    () => browserCommand("https://example.com/api/accounts/authorize"),
    /INVALID_REQUEST/,
  );
});

test("hostRoot skips an unrelated dsh binary earlier in PATH", (t) => {
  const first = folder(t);
  const second = folder(t);
  const exe = process.platform === "win32" ? "dsh.cmd" : "dsh";
  const sep = process.platform === "win32" ? ";" : ":";
  writeFileSync(join(first, exe), "");
  writeFileSync(join(second, exe), "");
  const root = join(second, "node_modules", "@deepseek-ai", "dsh");
  mkdirSync(root, { recursive: true });
  writeFileSync(
    join(root, "package.json"),
    JSON.stringify({ name: "@deepseek-ai/dsh", version: "0.2.2-rc.5" }),
  );
  assert.equal(hostRoot({ PATH: first + sep + second }), realpathSync(root));
});

test("openBrowser falls back to firefox on PATH when Linux systemd-run fails", async () => {
  const url = "https://auth.openai.com/api/accounts/authorize?state=ok";
  const calls: [string, string[]][] = [];
  await openBrowser(
    url,
    true,
    async (file, args) => {
      calls.push([file, args]);
      if (file === "systemd-run") throw Error("ENOENT");
    },
    "linux",
  );
  assert.deepEqual(calls, [
    [
      "systemd-run",
      [
        "--user",
        "--quiet",
        "--wait",
        "--collect",
        "--description=ChatGPT Connect sign-in",
        "/usr/bin/firefox",
        "--new-tab",
        url,
      ],
    ],
    ["firefox", ["--new-tab", url]],
  ]);
  await assert.rejects(
    openBrowser(
      url,
      true,
      async () => {
        throw Error("ENOENT");
      },
      "linux",
    ),
    /BROWSER_FAILED/,
  );
});
test("web and CLI probes reject missing exports, unknown versions and mixed installations", () => {
  const api = {
    LlmAdapter: class {},
    projectToolUpdates() {},
    requiredImageOffload() {},
    offloadedImageText() {},
  };
  assert.ok(supported(inspectHarness("0.3.0-alpha.1", api)));
  assert.ok(supported(inspectHarness("0.2.2-rc.5", api)));
  assert.ok(!supported(inspectHarness("0.2.2-rc.4", api)));
  assert.ok(!supported(inspectHarness(undefined, api)));
  assert.ok(!supported(inspectHarness("invalid", api)));
  for (const v of ["0.3.0-rc.3", "1.0.0", "2.1.0-beta.1"]) {
    const info = inspectHarness(v, api);
    assert.equal(info.status, "unverified");
    assert.ok(supported(info));
    assert.ok(!supported(inspectHarness(v, {})));
    assert.ok(!supported(inspectHarness(v, api, "0.3.0-rc.1")));
  }
  assert.equal(inspectHarness("0.2.2-rc.5", {}).status, "unsupported");
  assert.equal(inspectHarness(undefined, api).status, "unverified");
  assert.equal(
    inspectHarness("0.2.2-rc.5", api, "0.3.0-alpha.1").status,
    "unsupported",
  );
  assert.equal(supportsNestedAuth(undefined), false);
  assert.equal(supportsNestedAuth("0.2.2-rc.5"), false);
  assert.equal(supportsNestedAuth("0.3.0-alpha.1"), true);
  assert.equal(supportsNestedAuth("0.3.0-rc.4"), true);
  assert.equal(supportsNestedAuth("0.4.0"), true);
  assert.equal(supportsNestedAuth("1.0.0"), true);
});
test("deleting an override leaves all affected profiles blocked until reset or reselection", (t) => {
  const home = folder(t),
    p = preferences(join(home, ".config", "dsh-chatgpt-connect"));
  p.selectCli("standalone", "work");
  p.selectCli("web", "work");
  p.selectCli("other", "personal");
  p.forget("work");
  assert.equal(p.cli("other"), "personal");
  assert.throws(() => p.cli("web"), /ACCOUNT_REMOVED/);
  const cli = (...args: string[]) =>
    spawnSync(process.execPath, ["src/plugin/cli.ts", ...args], {
      encoding: "utf8",
      env: { ...process.env, HOME: home, USERPROFILE: home },
    });
  const result = cli("usage");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /ACCOUNT_REMOVED/);
  assert.equal(
    JSON.parse(cli("usage", "--account", "personal").stdout).accountId,
    "personal",
  );
  assert.equal(cli("account", "reset").status, 0);
  assert.equal(p.cli("standalone"), undefined);
  p.selectCli("web", "personal");
  assert.equal(p.cli("web"), "personal");
});
function mock() {
  const map = new Map<string, string>();
  let fail = "";
  const entry = (name: string) => ({
    async getPassword() {
      return map.get(name) ?? null;
    },
    async setPassword(value: string) {
      if (name.endsWith(fail) && fail) throw Error("write failed");
      assert.ok(value.length <= 1000);
      map.set(name, value);
    },
    async deletePassword() {
      map.delete(name);
    },
  });
  return {
    map,
    fail: (name: string) => {
      fail = name;
    },
    open: () => windowsEntry(entry("main"), entry),
  };
}
const long = "한글-token-".repeat(450);
test("long credentials rotate, reopen and delete without plaintext fragments", async () => {
  const { map, open } = mock();
  await open().setPassword("legacy");
  assert.equal(map.get("main"), "legacy");
  await open().setPassword(long);
  assert.ok(map.size > 2);
  assert.ok([...map.values()].every((v) => !v.includes("token")));
  assert.equal(await open().getPassword(), long);
  await open().setPassword(long + "2");
  assert.equal(await open().getPassword(), long + "2");
  await open().setPassword("small");
  assert.equal(map.size, 1);
  await open().setPassword(long);
  await open().deletePassword();
  assert.equal(map.size, 0);
});
test("failed part, failed commit and capacity errors preserve the active registration", async () => {
  const { open, map, fail } = mock();
  await open().setPassword(long);
  const before = new Map(map);
  for (const name of ["-2", "main"]) {
    fail(name);
    await assert.rejects(open().setPassword(long + "new"), /write failed/);
    assert.deepEqual(map, before);
    assert.equal(await open().getPassword(), long);
  }
  await assert.rejects(open().setPassword("a".repeat(50000)), /KEYRING_SIZE/);
  assert.deepEqual(map, before);
});
test("missing and corrupted fragments fail closed", async () => {
  const { open, map } = mock();
  await open().setPassword(long);
  const key = [...map.keys()].find((v) => v.endsWith("-0"))!;
  map.set(key, "a".repeat(1000));
  await assert.rejects(open().getPassword(), /VAULT_INVALID/);
  map.delete(key);
  await assert.rejects(open().getPassword(), /VAULT_INVALID/);
});
test(
  "native keyring round trip in another process with a large synthetic grant",
  { skip: process.env.TEST_KEYRING !== "1", timeout: 30000 },
  async (t) => {
    const dir = folder(t),
      store = await keyring(dir, "large");
    const data = {
      subject: "fixture",
      client: "fixture",
      revision: "1",
      grant: {
        business: false,
        access: long,
        refresh: "mock",
        expires: Date.now() + 3600000,
      },
    };
    try {
      await store.exclusive(() => store.write(data));
      const result = spawnSync(
        process.execPath,
        [
          "--input-type=module",
          "-e",
          `import {keyring} from "./src/plugin/vault.ts";const v=await keyring(process.argv[1],"large");const r=await v.exclusive(()=>v.read());if(r?.grant?.access!=="한글-token-".repeat(450))process.exitCode=1;`,
          dir,
        ],
        { timeout: 15000 },
      );
      assert.equal(result.status, 0);
    } finally {
      await store.exclusive(() => store.write(null));
    }
    assert.equal(await store.read(), null);
  },
);
test(
  "split entry protocol with native keyring entries supports reopen, rotation and removal",
  { skip: process.env.TEST_KEYRING !== "1", timeout: 30000 },
  async () => {
    const { AsyncEntry } = await import("@napi-rs/keyring");
    const id = crypto.randomUUID();
    const entry = (key: string) =>
      new AsyncEntry("dsh-chatgpt-connect-test", id + "/" + key, {
        linux: { store: "secret-service" },
      });
    const open = () => windowsEntry(entry("root"), entry);
    try {
      await open().setPassword(long);
      assert.ok((await open().getPassword()) === long);
      await open().setPassword(long + "rotated");
      assert.ok((await open().getPassword()) === long + "rotated");
    } finally {
      await open().deletePassword();
    }
    assert.equal(await open().getPassword(), null);
  },
);
