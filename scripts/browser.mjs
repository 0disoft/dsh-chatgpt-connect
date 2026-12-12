import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { execFileSync, spawn } from "node:child_process";
import {
  mkdtempSync,
  rmSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { keyring } from "../dist/vault.js";
const root = mkdtempSync(join(tmpdir(), "cgpc-browser-"));
const env = { ...process.env, DSH_HOME: join(root, "dsh") };
const profile = join(env.DSH_HOME, "profiles/web");
const manifest = JSON.parse(readFileSync("package.json"));
const file = join(root, "bundle.tgz");
let server, browser, store, primary;
try {
  copyFileSync(
    manifest.name.replace(/^@/, "").replace("/", "-") +
      "-" +
      manifest.version +
      ".tgz",
    file,
  );
  execFileSync("dsh", ["plugin", "--profile", "web", "add", file], {
    cwd: root,
    env,
    timeout: 60000,
  });
  copyFileSync("scripts/web-fixture.mjs", join(profile, "web-fixture.mjs"));
  writeFileSync(
    join(profile, "cordis.patch.yml"),
    "- id: chatgpt-connect\n  config:\n    mode: profile\n    accountId: work\n- insert:\n    - id: cgpc-web-fixture\n      name: ./web-fixture.mjs\n",
  );
  const dir = join(root, ".config/dsh-chatgpt-connect");
  store = await keyring(dir, "work");
  primary = await keyring(dir);
  await primary.write({
    client: "default-client",
    subject: "private",
    revision: "untouched",
  });
  assert.equal(await store.read(), null);
  server = spawn(
    "dsh",
    ["web", "--no-open", "--host", "127.0.0.1", "--port", "0"],
    { cwd: root, env: { ...env, HOME: root } },
  );
  let startup = "";
  for (const pipe of [server.stdout, server.stderr])
    pipe.on("data", (chunk) => {
      startup += chunk;
    });
  for (
    let i = 0;
    i < 300 && !startup.includes("dsh web: ") && server.exitCode === null;
    i++
  )
    await sleep(100);
  const url = startup.match(/dsh web: (http:\/\/127\.0\.0\.1:\d+\/\S+)/)?.[1];
  if (!url) throw Error("Harness web failed to start");
  browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN ?? "/usr/bin/google-chrome",
    headless: true,
  });
  const context = await browser.newContext({
    locale: "ko-KR",
    colorScheme: "dark",
    viewport: { width: 1280, height: 1200 },
  });
  await context.route("https://auth.openai.com/**", (r) =>
    r.fulfill({ body: "Sign-in stub" }),
  );
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => console.log(e.name));
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).last().click();
  const visible = (text) =>
    page.getByText(text, { exact: true }).last().waitFor({ state: "visible" });
  await page.goto(url);
  await click("Continue");
  await click("Account menu");
  await page.getByText("Settings", { exact: true }).first().click();
  await page.getByText("ChatGPT", { exact: true }).first().click();
  await visible("연결 안 됨");
  await visible("work");
  console.log("Korean section loaded for work");
  await click("진단 실행");
  await visible("LOGIN_REQUIRED");
  const popup = context.waitForEvent("page");
  await click("ChatGPT로 계속하기");
  const tab = await popup;
  await visible("승인 대기 중");
  await click("로그인 취소");
  await visible("연결 안 됨");
  if (!tab.isClosed()) await tab.close();
  await click("EN");
  await visible("Disconnected");
  await store.write({
    client: "test",
    subject: "test",
    revision: "test",
    grant: {
      access: "test-access",
      refresh: "test-refresh",
      account: "d•••@example.com",
      expires: Date.now() + 3600000,
      business: true,
    },
  });
  await click("Refresh status");
  await visible("Connected");
  const stale = await page.evaluate(async () => {
    const r = await fetch("./chatgpt-connect/settings", {
      method: "POST",
      headers: {
        "x-chatgpt-connect": "1",
        "x-connect-action": "forget",
        "x-connect-account": "default",
      },
    });
    return [r.status, (await r.json()).error];
  });
  assert.deepEqual(stale, [400, "SESSION_CHANGED"]);
  assert.ok((await store.read()).grant);
  await click("Run diagnostics");
  await visible("Copy diagnostics");
  assert.equal(await page.locator(".cg-check .cg-good").count(), 6);
  await page.bringToFront();
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await click("Copy diagnostics");
  await visible("Copied.");
  const report = await page.evaluate(() => navigator.clipboard.readText());
  assert.doesNotMatch(
    report,
    /example.com|test-access|test-refresh|https?:|gpt-6/,
  );
  assert.equal(JSON.parse(report).count, 3);
  await click("Sync models");
  await visible("Models synced.");
  const search = page.getByRole("searchbox");
  await search.fill("sol");
  assert.equal(await page.locator(".cg-list b").count(), 1);
  await search.clear();
  page.once("dialog", (d) => d.dismiss());
  await click("Test response");
  assert.equal(await page.getByText("Response verified").count(), 0);
  await page
    .getByRole("combobox", { name: "Test model" })
    .selectOption("gpt-6.3-sol");
  page.once("dialog", (d) => d.accept());
  await click("Test response");
  await visible("Response verified");
  await click("한국어");
  await visible("응답 테스트 통과");
  if (process.env.UI_PREVIEW)
    await page
      .locator(".cgpc")
      .first()
      .screenshot({ path: resolve(process.env.UI_PREVIEW) });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  assert.ok(
    await page
      .locator(".cgpc")
      .first()
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );
  await page.setViewportSize({ width: 1280, height: 940 });
  await page.getByText("Models", { exact: true }).first().click();
  await click("계정 관리");
  await visible("연결됨");
  page.once("dialog", (d) => d.accept());
  await click("로그아웃");
  await visible("연결 안 됨");
  assert.equal((await store.read()).grant, undefined);
  page.once("dialog", (d) => d.accept());
  await click("계정 연결 초기화");
  await page
    .getByText("계정 연결 초기화", { exact: true })
    .waitFor({ state: "hidden" });
  assert.equal(await store.read(), null);
  assert.equal((await primary.read()).revision, "untouched");
  console.log(
    "Browser verification passed: login cancellation, localization, account, catalog, search, response, Models footer, logout and reset",
  );
} finally {
  await browser?.close();
  if (server?.exitCode === null) {
    server.kill();
    for (let i = 0; i < 40 && server.exitCode === null; i++) await sleep(50);
    if (server.exitCode === null) server.kill("SIGKILL");
  }
  await store?.write(null);
  await primary?.write(null);
  rmSync(root, { recursive: true, force: true });
}
