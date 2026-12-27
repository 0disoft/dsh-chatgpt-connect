import { build } from "esbuild";
import { preferences } from "../dist/preferences.js";
import { dsh, isolated } from "./platform.mjs";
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
let server, browser, store, primary, added;
const trace = [];
try {
  copyFileSync(
    manifest.name.replace(/^@/, "").replace("/", "-") +
      "-" +
      manifest.version +
      ".tgz",
    file,
  );
  execFileSync(
    process.execPath,
    [dsh, "plugin", "--profile", "web", "add", file],
    {
      cwd: root,
      env,
      timeout: 60000,
    },
  );
  copyFileSync("scripts/web-fixture.mjs", join(profile, "web-fixture.mjs"));
  writeFileSync(
    join(profile, "cordis.patch.yml"),
    "- id: chatgpt-connect\n  config:\n    mode: profile\n    accountId: work\n- insert:\n    - id: cgpc-web-fixture\n      name: ./web-fixture.mjs\n",
  );
  const dir = join(root, ".config/dsh-chatgpt-connect");
  store = await keyring(dir, "work");
  primary = await keyring(dir);
  added = await keyring(dir, "demo");
  await primary.write({
    client: "default-client",
    subject: "private",
    revision: "untouched",
  });
  assert.equal(await store.read(), null);
  server = spawn(
    process.execPath,
    [dsh, "web", "--no-open", "--host", "127.0.0.1", "--port", "0"],
    { cwd: root, env: { ...env, ...isolated(root) } },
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
    ...(process.env.CHROME_BIN
      ? { executablePath: process.env.CHROME_BIN }
      : { channel: "chrome" }),
    headless: true,
  });
  const desktop = process.env.CGPC_DESKTOP_TEST === "1";
  const desktopActions = new Set();
  const context = await browser.newContext({
    ...(desktop && {
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Electron/38.0.0 Safari/537.36",
    }),
    locale: "ko-KR",
    colorScheme: "dark",
    reducedMotion: "reduce",
    viewport: { width: 1280, height: 1200 },
  });
  await context.route("https://auth.openai.com/**", (r) =>
    r.fulfill({ body: "Sign-in stub" }),
  );
  const page = await context.newPage();
  page.setDefaultTimeout(35000);
  const operations = new Set([
    "add",
    "reconnect",
    "switch",
    "status",
    "accounts",
    "cancel",
    "login",
    "logout",
    "local",
    "remove",
    "rename",
  ]);
  const record = (req, phase) => {
    const action = req.headers()["x-connect-action"];
    if (!operations.has(action)) return;
    trace.push([Date.now(), action, phase]);
    if (trace.length > 24) trace.shift();
  };
  let advisorLists = 0;
  let watchedRevisions = 0;
  let summaries = 0,
    detailReads = 0;
  page.on("request", (req) => {
    record(req, "start");
    const headers = req.headers();
    if (headers["x-connect-view"] === "advisors") advisorLists++;
    if (headers["x-connect-action"] === "usage-summary") summaries++;
    if (headers["x-connect-action"] === "usage") detailReads++;
    if (
      headers["x-connect-action"] === "events" ||
      (headers["x-connect-action"] === "revision" &&
        headers["x-connect-since"] !== undefined)
    ) {
      if (headers["x-connect-action"] === "revision")
        assert.match(headers["x-connect-since"], /^\d+$/);
      watchedRevisions++;
    }
  });
  page.on("requestfailed", (req) => record(req, "aborted or failed"));
  page.on("response", async (r) => {
    record(r.request(), r.status());
    if (r.url().endsWith("/chatgpt-connect/settings") && r.status() >= 400)
      console.log(
        "settings",
        r.status(),
        (await r.json().catch(() => ({}))).error,
      );
  });
  page.on("pageerror", (e) => console.log(e.name));
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).last().click();
  const visible = (text) =>
    page.getByText(text, { exact: true }).last().waitFor({ state: "visible" });
  const language = page.locator(".cgpc .cg-locale").first();
  const openTab = (index) =>
    page.locator('.cg-tabs [role="tab"]').nth(index).click();
  async function confirmModal(accept = true) {
    const box = page.locator('.cg-modal[role="alertdialog"]');
    await box.waitFor({ state: "visible" });
    const message = await box.locator("p").innerText();
    await box.locator("button").nth(accept ? 1 : 0).click();
    await box.waitFor({ state: "hidden" });
    return message;
  }
  // Exercise the menu logic with host projections absent from the stock profile.
  const bundle = await build({
    entryPoints: ["src/client/advisor-route.ts"],
    bundle: true, write: false, globalName: "advisorMenu", format: "iife",
  });
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  assert.deepEqual(await page.evaluate(() => {
    const main = { provider: "commandcode", model: "deepseek/deepseek-v4.1-flash" };
    const key = "gpt-6.3-astra";
    const check = (selection, allowed, advisor = key, stale = false) =>
      window.advisorMenu.menuRoute(selection, allowed, advisor, true, stale).hint ?? "ready";
    return [
      check(main, false), check(main, true), check(main, true, "commandcode::" + main.model),
      check(main, true, main.model), check({provider: main.provider}, true),
      check(main, true, key, true),
      window.advisorMenu.advisorRoute(main, true, true, key),
    ];
  }), ["advisor.selectMain", "ready", "advisor.same", "ready", "advisor.unknown", "advisor.reconnect", "child"]);
  await page.goto(url);
  await click("Continue");
  if (desktop) {
    // Install after web startup so the real Harness still boots the test page.
    await page.evaluate(() => {
      globalThis.dshDesktopBoot = {
        ready: async () => {},
        failed: async () => {},
      };
    });
    page.on("response", (response) => {
      if (response.ok() && response.headers()["x-test-origin-removed"] === "1")
        desktopActions.add(response.request().headers()["x-connect-action"]);
    });
  }
  await click("Account menu");
  await page.getByText("Settings", { exact: true }).first().click();
  await page.getByText("ChatGPT", { exact: true }).first().click();
  const settingsTabs = page.locator('.cg-tabs [role="tab"]');
  await settingsTabs.first().press("ArrowRight");
  await settingsTabs.nth(1).and(page.locator('[aria-selected="true"]:focus')).waitFor();
  await settingsTabs.nth(1).press("Home");
  await settingsTabs.first().and(page.locator('[aria-selected="true"]:focus')).waitFor();
  await visible("연결 안 됨");
  await visible("work");
  const guide = page.locator(".cg-steps");
  await guide.getByText("ChatGPT 연결 가이드").waitFor();
  await guide.locator("li").first().waitFor();
  if (process.env.SETUP_PREVIEW)
    await guide.screenshot({ path: resolve(process.env.SETUP_PREVIEW) });
  await click("로그인으로 이동");
  await page.locator("button[data-step=login]:focus").waitFor();
  assert.equal(await page.locator("button[data-step=login]:focus").count(), 1);
  await guide.getByText(/openai-codex/).waitFor();
  console.log("Korean section loaded for work");
  await openTab(3);
  await click("진단 실행");
  await visible("LOGIN_REQUIRED");
  await openTab(0);
  const popup = context.waitForEvent("page");
  await click("ChatGPT로 계속하기");
  const tab = await popup;
  await page.bringToFront();
  await visible("승인 대기 중");
  const help = page.locator(".cg-consent");
  await help.getByRole("heading").waitFor();
  await help.getByText(/데이터 보관 위치 제한/).waitFor();
  assert.match(
    await help.locator("a").first().getAttribute("href"),
    /^https:\/\/help.openai.com\//,
  );
  assert.equal(await guide.locator("li").count(), 6);
  assert.equal(
    await help
      .locator('a[href^="https://admin.openai.com/external-access"]')
      .count(),
    1,
  );
  await click("로그인 취소");
  await visible("연결 안 됨");
  if (!tab.isClosed()) await tab.close();
  const request = context.waitForEvent("page");
  await click("ChatGPT로 계속하기");
  const blockedTab = await request;
  await blockedTab.waitForURL("https://auth.openai.com/**");
  const params = new URL(blockedTab.url()).searchParams;
  const denied = new URL(params.get("redirect_uri"));
  assert.equal(denied.hostname, "127.0.0.1");
  denied.search = new URLSearchParams({
    state: params.get("state"),
    error: "access_denied",
    error_code: "3p_plan_sharing_residency_restricted",
  }).toString();
  assert.equal((await fetch(denied, { redirect: "error" })).status, 400);
  await blockedTab.close();
  await page.bringToFront();
  await visible("PLAN_RESIDENCY_RESTRICTED");
  await guide.getByText("플랜 공유 — 승인되지 않음").waitFor();
  await help.getByText(/데이터 보관 위치 제한/).waitFor();
  assert.equal(await store.read(), null);
  console.log("Workspace restriction and pending help verified");
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [name, lang, status, doctor] of [
    ["简体中文", "zh-Hans", "未连接", "运行诊断"],
    ["हिन्दी", "hi", "डिस्कनेक्ट है", "निदान चलाएँ"],
    ["Español", "es", "Desconectado", "Ejecutar diagnóstico"],
    ["Français", "fr", "Déconnecté", "Lancer le diagnostic"],
  ]) {
    await openTab(0);
    await language.selectOption({ label: name });
    await visible(status);
    await openTab(3);
    await page
      .locator('.cgpc[lang="' + lang + '"]')
      .getByRole("button", { name: doctor, exact: true })
      .first()
      .waitFor();
    assert.ok(
      await page
        .locator(".cgpc")
        .first()
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      lang + " mobile overflow",
    );
    assert.equal(
      await page.evaluate(() =>
        localStorage.getItem("dsh-chatgpt-connect.language"),
      ),
      lang,
    );
  }
  await page.setViewportSize({ width: 1280, height: 1200 });
  await openTab(0);
  assert.equal(await language.locator('option[value=""]').innerText().then(text => text.split(" · ")[0]), "Automatique");
  await language.selectOption("");
  await visible("연결 안 됨");
  assert.equal(
    await page.evaluate(() =>
      localStorage.getItem("dsh-chatgpt-connect.language"),
    ),
    null,
  );
  console.log("Six languages and automatic selection verified");
  await language.selectOption({ label: "EN" });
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
  assert.equal(await guide.locator("summary").count(), 0);
  await guide.getByText("Plan sharing — Approved").waitFor();
  await guide.getByText("Response check — Not tested").waitFor();
  await guide.getByText("Test tool call — Not tested").waitFor();
  await click("Go to response test");
  await page.locator("button[data-step=test]:focus").waitFor();
  assert.equal(await page.locator("button[data-step=test]:focus").count(), 1);
  await openTab(0);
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
  assert.deepEqual(stale, [409, "SESSION_CHANGED"]);
  assert.ok((await store.read()).grant);
  // Harness can remount the settings slot when account changes refresh models.
  async function openAccounts() {
    const toggle = page.getByRole("button", {
      name: /^(Add or switch accounts|Hide accounts)$/,
    });
    await toggle.waitFor();
    if ((await toggle.getAttribute("aria-expanded")) === "false")
      await toggle.click();
    await page
      .getByRole("button", { name: "Hide accounts", exact: true })
      .waitFor();
  }
  await openAccounts();
  await visible("Sign in again");
  // Recreate the panel as Harness does when it reconciles the profile.
  await page.getByText("Models", { exact: true }).first().click();
  await visible("Manage account");
  const fresh = page.waitForResponse(
    (r) =>
      r.request().headers()["x-connect-action"] === "status" &&
      r.request().headers()["x-connect-list"] === "1" &&
      r.ok(),
  );
  await page.getByText("ChatGPT", { exact: true }).first().click();
  assert.equal((await (await fresh).json()).accountId, "work");
  await visible("Hide accounts");
  await visible("Sign in again");
  console.log("Account list restored from a fresh profile status");
  async function addAccount() {
    await openAccounts();
    const input = page.getByRole("textbox", { name: "New account ID" });
    await input.fill("demo");
    const [popup] = await Promise.all([
      context.waitForEvent("page", { timeout: 35000 }),
      input.press("Enter"),
    ]);
    return popup;
  }
  const draft = await addAccount();
  await page.bringToFront();
  await visible("Awaiting approval");
  assert.equal(await guide.getByText("Plan sharing — Approved").count(), 1);
  await click("Cancel sign-in");
  if (!draft.isClosed()) await draft.close();
  await visible("Connected");
  assert.equal((await store.read()).grant.access, "test-access");
  await page.bringToFront();
  const approval = await addAccount();
  await approval.waitForURL("https://auth.openai.com/**");
  const authParams = new URL(approval.url()).searchParams;
  const callback = new URL(authParams.get("redirect_uri"));
  assert.equal(callback.hostname, "127.0.0.1");
  callback.search = new URLSearchParams({
    code: authParams.get("nonce"),
    state: authParams.get("state"),
    client_id: "added-client",
  }).toString();
  assert.equal((await fetch(callback, { redirect: "error" })).status, 200);
  // The callback is acknowledged before the credential write and panel refresh.
  await approval.close();
  await page.bringToFront();
  await page
    .getByRole("button", { name: "Hide accounts", exact: true })
    .waitFor();
  await visible("demo");
  assert.ok((await added.read()).grant);
  await page
    .locator(".cg-entry[data-current=true]")
    .filter({ hasText: "work" })
    .waitFor();
  await page
    .locator(".cg-entry")
    .filter({ hasText: "demo" })
    .getByRole("button", { name: "Remove" })
    .click();
  await confirmModal(true);
  await page
    .locator(".cg-entry")
    .filter({ hasText: "demo" })
    .waitFor({ state: "hidden" });
  assert.equal(await added.read(), null);
  await page
    .locator(".cg-entry[data-current=true]")
    .getByRole("button", { name: "Edit alias" })
    .click();
  await page.getByRole("textbox", { name: "Alias" }).fill("업무용");
  await click("Save");
  await visible("업무용");
  await page
    .locator(".cg-account")
    .filter({ hasText: "업무용" })
    .getByText(/d•••@example.com/)
    .waitFor();
  assert.equal(advisorLists, 0);
  const advisorList = page.waitForResponse(r => r.request().headers()["x-connect-view"] === "advisors");
  await openTab(2);
  assert.ok((await advisorList).ok());
  const dockToggle = page.getByRole("checkbox", { name: "Show review status in chat" });
  assert.ok(await dockToggle.isChecked());
  await dockToggle.uncheck();
  await openTab(1);
  await openTab(2);
  assert.equal(await dockToggle.isChecked(), false);
  await dockToggle.check();
  const advisor = page.getByRole("combobox", {
    name: "Advisor Mode",
    exact: true,
  });
  assert.ok(await advisor.isDisabled());
  await openTab(1);
  await click("Favorite GPT-6.3 Sol");
  await page.waitForSelector('.cg-star[aria-pressed="true"]');
  assert.equal(
    await page.locator(".cg-list b").first().textContent(),
    "GPT-6.3 Sol",
  );
  await openTab(2);
  assert.deepEqual(await advisor.locator("option").allTextContents(), [
    "Off",
    "GPT-6.3 Sol",
  ]);
  await advisor.selectOption("gpt-6.3-sol");
  await confirmModal(false);
  assert.equal(await advisor.inputValue(), "");
  await advisor.selectOption("gpt-6.3-sol");
  await confirmModal(true);
  await page.waitForFunction(
    () =>
      document.querySelector('select[aria-label="Advisor Mode"]')?.value ===
      "gpt-6.3-sol",
  );
  assert.equal(preferences(dir).advisor("work").model, "gpt-6.3-sol");
  const limits = page.locator(".cg-advisor");
  await limits.locator(".cg-review-stats table").waitFor();
  const preview = limits.locator(".cg-review-preview");
  await preview.getByText("Single review · 1 request").waitFor();
  assert.doesNotMatch(await preview.innerText(), /Estimated tokens/);
  const length = limits.getByLabel(/Plan length/);
  const beforePreview = preferences(dir).revision("work");
  await length.fill("300");
  assert.match(await preview.innerText(), /Estimated tokens · 950/);
  await length.fill("");
  assert.equal(preferences(dir).revision("work"), beforePreview);
  const reviewHelp = limits.locator(".cg-review-help");
  await reviewHelp.getByRole("heading").waitFor();
  await reviewHelp.getByText(/advise architect/).waitFor();
  const attempts = limits.getByLabel("Attempts per turn");
  const after = limits.getByLabel("Review changes before finishing");
  const repeat = limits.getByLabel("Ask after two matching failures");
  assert.ok(!(await after.isChecked()) && !(await repeat.isChecked()));
  await after.check();
  await repeat.check();
  assert.equal(await attempts.getAttribute("min"), "3");
  assert.equal(await attempts.inputValue(), "1");
  await limits.getByText(/at least 3 attempts/).waitFor();
  await attempts.fill("3");
  await limits.getByLabel("Daily requests").fill("5");
  await limits.getByLabel("Daily tokens budget").fill("12000");
  assert.match(await preview.innerText(), /Requests 5/);
  const trigger = limits.getByLabel("Review trigger");
  const preset = limits.getByLabel("Review focus");
  assert.equal(await trigger.inputValue(), "always");
  assert.equal(await preset.inputValue(), "balanced");
  await trigger.selectOption("manual");
  await limits
    .getByText("Reviews run only when you use /advise in chat.")
    .waitFor();
  await trigger.selectOption("smart");
  await limits.getByText("Skip simple edits such as typo fixes.").waitFor();
  await preset.selectOption("architect");
  await limits.locator('select[name="failure"]').selectOption("solo");
  assert.match(await preview.innerText(), /Continue with the main model only/);
  await limits.getByRole("button", { name: "Save" }).click();
  await limits.locator("h3.cg-budget-heading").filter({ hasText: "/ 5" }).waitFor();
  assert.deepEqual(preferences(dir).advisorReport("work").policy, {
    turn: 3,
    postReview: true,
    onRepeat: true,
    calls: 5,
    tokens: 12000,
    trigger: "smart",
    preset: "architect",
    continueOnFailure: true,
  });
  const reviews = preferences(dir);
  const choice = reviews.advisor("work");
  const { ticket } = reviews.reserveReview("work", choice, 0, Date.now(), {
    main: "deepseek-flash",
    mainProvider: "commandcode",
    stage: "plan",
    manual: false,
    preset: "architect",
  });
  reviews.finishReview("work", ticket, { success: true, elapsed: 27 });
  reviews.assessReview("work", choice.model, ticket, "partial", "agent");
  const history = limits.locator(".cg-history");
  await history.locator(":scope > h3").filter({ hasText: "1/1" }).waitFor();
  await history.locator(".cg-history-item").getByText(/commandcode \/ deepseek-flash →/).waitFor();
  await history
    .getByText("Main model · Partly applied", { exact: true })
    .waitFor();
  for (const format of ["CSV", "JSON"]) {
    const download = page.waitForEvent("download");
    await history.getByRole("button", { name: "Export " + format }).click();
    const data = readFileSync(await (await download).path(), "utf8");
    if (format === "JSON") assert.equal(JSON.parse(data)[0].mainProvider, "commandcode");
    else {
      assert.match(data, /,main_provider\n/);
      assert.match(data, /,"?commandcode"?\n/);
    }
  }
  const assessment = history.getByLabel("Your assessment");
  await assessment.selectOption("declined");
  await history
    .locator(":scope > h3")
    .filter({ hasText: "0/1" })
    .waitFor();
  assert.equal(
    reviews.advisorReport("work").history.recent[0].correction,
    "declined",
  );
  assert.match(await preview.innerText(), /Requests 4/);
  await limits.getByLabel("Daily requests").fill("1");
  assert.match(await preview.innerText(), /Review currently blocked/);
  await limits.getByLabel("Daily requests").fill("5");
  const filter = history.getByLabel("Latest 30 in 30 days");
  await filter.selectOption("diagnosis");
  await history
    .locator(":scope > h3")
    .filter({ hasText: "0/0" })
    .waitFor();
  await filter.selectOption("plan");
  await assessment.selectOption("");
  await history
    .locator(":scope > h3")
    .filter({ hasText: "1/1" })
    .waitFor();
  assert.equal(
    reviews.advisorReport("work").history.recent[0].correction,
    null,
  );
  assert.equal(await history.locator("summary").count(), 0);
  const comparisons = history.locator(".cg-pair-scroll");
  await comparisons.getByText("Insufficient data").waitFor();
  assert.equal(await comparisons.locator("button").count(), 0);
  for (let i = 0; i < 9; i++) {
    const at = Date.now() - (1 + Math.floor(i / 4)) * 86400000;
    const extra = reviews.reserveReview("work", choice, 0, at, {
      main: "deepseek-flash", mainProvider: "commandcode", stage: "plan",
      manual: false, preset: "architect",
    }).ticket;
    assert.ok(extra);
    reviews.finishReview("work", extra, { success: true, elapsed: 27 });
    reviews.assessReview("work", choice.model, extra, "partial", "agent");
  }
  await advisor.selectOption("");
  await page.waitForFunction(
    () =>
      document.querySelector('select[aria-label="Advisor Mode"]')?.value === "",
  );
  assert.equal(preferences(dir).advisor("work"), undefined);
  await comparisons.getByText(/10\/10/).waitFor();
  await comparisons.getByRole("button", { name: "Choose advisor" }).click();
  await confirmModal(false);
  assert.equal(preferences(dir).advisor("work"), undefined);
  await openTab(1);
  const row = page.locator(".cg-inspector");
  const models = page.locator(".cg-list .cg-model");
  await models.filter({ hasText: "GPT-6.3 Sol" }).click();
  await row.locator(".cg-model-spec").getByText(/Images/).waitFor();
  assert.equal(await row.locator("summary").count(), 0);
  assert.ok(await row.locator(".cg-model-spec").isVisible());
  assert.ok(await row.locator(".cg-probe-line").isVisible());
  assert.equal(await page.locator(".cg-list form").count(), 0);
  assert.equal(await row.locator("form").count(), 1);
  await row.getByLabel("Context limit").fill("64000");
  await models.filter({ hasText: /Terra/i }).click();
  assert.equal(await row.locator("form:visible").count(), 1);
  assert.equal(await row.locator(".cg-config[hidden] form").count(), 1);
  await models.filter({ hasText: "GPT-6.3 Sol" }).click();
  assert.equal(await row.getByLabel("Context limit").inputValue(), "64000");
  await row.getByRole("button", { name: "Save preset" }).click();
  assert.equal(await row.locator("[aria-expanded=true]").count(), 1);
  await row.getByLabel("Reasoning effort").selectOption("low");
  await row.getByLabel("Preset name").fill("분석");
  await row.getByLabel("Description or purpose").fill("Review settings");
  await row.getByLabel("Require image input").check();
  await row
    .getByRole("combobox", { name: "Priority", exact: true })
    .selectOption("success");
  await row.getByRole("button", { name: "Save preset" }).click();
  await page.getByRole("heading", { name: /Task presets/ }).waitFor();
  await visible("분석");
  await visible("Review settings");
  await click("Edit preset");
  await page.getByLabel("Save as", { exact: true }).fill("개발");
  await click("Save changes");
  await visible("개발");
  assert.equal(await page.getByText("분석", { exact: true }).count(), 0);
  await click("Duplicate preset");
  await page.getByLabel("Save as", { exact: true }).fill("분석");
  await page.getByLabel("Target model").selectOption("gpt-6.3-terra");
  await page.getByLabel("Task description").fill("Converted settings");
  await click("Save copy");
  await visible("Converted settings");
  const copy = page
    .locator(".cg-compare")
    .filter({ hasText: "Converted settings" });
  await copy.getByText(/gpt-6.3-terra/).waitFor();
  await copy
    .getByText("Current model does not meet the requirements.")
    .waitFor();
  assert.ok(
    await copy.getByRole("button", { name: "Apply preset" }).isDisabled(),
  );
  await copy
    .locator(".cg-alternatives button")
    .filter({ hasText: "GPT-6.3 Sol" })
    .waitFor();
  await copy
    .getByRole("button", { name: "Delete preset", exact: true })
    .click();
  await confirmModal(true);
  await copy.waitFor({ state: "hidden" });
  await visible("개발");
  console.log("Preset rename, description and cross-model duplication passed");
  assert.equal(await row.getByText(/Custom/).count(), 0);
  await click("Apply preset");
  await row.getByText(/Custom/).waitFor();
  assert.match(await row.locator(".cg-model-spec").innerText(), /64,?000/);
  await row.getByRole("button", { name: "Reset", exact: true }).click();
  await row.getByText(/Custom/).waitFor({ state: "hidden" });
  assert.equal(await row.getByLabel("Context limit").inputValue(), "");
  // Edit the same registration through an independent process connection.
  const external = preferences(dir);
  const startSync = Date.now();
  external.configure("work", "gpt-6.3-sol", { context: 32000 });
  await row.getByText(/Custom/).waitFor({ timeout: 5000 });
  assert.equal(await row.getByLabel("Context limit").inputValue(), "32000");
  console.log(
    "Cross-process settings visible in",
    Date.now() - startSync,
    "ms",
  );
  external.configure("work", "gpt-6.3-sol", {});
  await row.getByText(/Custom/).waitFor({ state: "hidden", timeout: 5000 });
  assert.ok(
    watchedRevisions > 0,
    "Expected a revision subscription from the active settings panel",
  );
  await openTab(0);
  const transfer = page.locator(".cg-transfer");
  const transferButton = (name) =>
    transfer.getByRole("button", { name, exact: true }).click();
  await transfer.locator("button").first().click();
  const downloading = page.waitForEvent("download");
  await transferButton("Download backup");
  const saved = JSON.parse(
    readFileSync(await (await downloading).path(), "utf8"),
  );
  assert.deepEqual(saved, JSON.parse(JSON.stringify(external.backup("work"))));
  const upload = transfer.locator('input[type="file"]');
  const backupFile = {
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        ...saved,
        favorites: [...saved.favorites, "missing-example"],
      }),
    ),
  };
  await upload.setInputFiles(backupFile);
  const fromAccount = transfer.getByLabel("Copy from another account");
  const includeUsage = transfer.getByLabel(/Include usage/);
  const policy = transfer
    .locator("select")
    .filter({ has: page.locator('option[value="merge"]') });
  await includeUsage.check();
  assert.equal(await policy.inputValue(), "replace");
  await fromAccount.selectOption("default");
  assert.equal(await policy.inputValue(), "merge");
  await fromAccount.selectOption("");
  assert.equal(await upload.inputValue(), "");
  assert.equal(
    await transfer
      .getByRole("button", { name: "Preview changes" })
      .isDisabled(),
    true,
  );
  assert.equal(await includeUsage.isChecked(), false);
  assert.equal(await policy.inputValue(), "merge");
  await upload.setInputFiles(backupFile);
  await transferButton("Preview changes");
  await transfer.getByText(/Missing from catalog/).waitFor();
  assert.ok(!external.read("work").favorites.includes("missing-example"));
  await transferButton("Apply");
  await transfer.getByText("Settings applied.").waitFor();
  assert.ok(external.read("work").favorites.includes("missing-example"));
  await transferButton("Preview undo of last restore");
  const transferPattern = "**/chatgpt-connect/settings";
  const transferOps = [];
  const failFirstList = async (route) => {
    if (route.request().headers()["x-connect-action"] !== "transfer")
      return route.fallback();
    const { op } = route.request().postDataJSON();
    transferOps.push(op);
    if (op === "list" && transferOps.length === 2)
      return route.fulfill({ status: 503, json: { error: "TIMEOUT" } });
    return route.fallback();
  };
  await page.route(transferPattern, failFirstList);
  try {
    await transferButton("Apply");
    const reload = "Reload accounts and restore history";
    await transfer.getByRole("button", { name: reload }).waitFor();
    await transfer.getByText("Settings applied.").waitFor();
    assert.deepEqual(external.read("work").favorites, saved.favorites);
    assert.equal(
      await transfer.getByText("Preview undo of last restore").count(),
      0,
    );
    await transferButton(reload);
    await transfer
      .getByRole("button", { name: reload })
      .waitFor({ state: "hidden" });
    assert.deepEqual(transferOps, ["undo", "list", "list"]);
    await transfer.getByText("Settings applied.").waitFor();
  } finally {
    await page.unroute(transferPattern, failFirstList);
  }
  await transfer.locator("button").first().click();
  console.log("Backup download, merge preview, apply and undo passed");
  external.favorite("default", "copy-example", true);
  await transfer.locator("button").first().click();
  await transfer
    .getByLabel("Copy from another account")
    .selectOption("default");
  await transferButton("Preview changes");
  await transfer.getByText(/Missing from catalog.*copy-example/).waitFor();
  await transferButton("Apply");
  await transfer.getByText("Settings applied.").waitFor();
  assert.ok(external.read("work").favorites.includes("copy-example"));
  await transferButton("Preview undo of last restore");
  await transferButton("Apply");
  await transfer.getByText("Settings applied.").waitFor();
  assert.deepEqual(external.read("work").favorites, saved.favorites);
  external.favorite("default", "copy-example", false);
  await transfer.locator("button").first().click();
  const rejected = await page.evaluate(async () => {
    const result = [];
    for (const body of [
      { op: "import", only: "models", merge: true, path: "settings.json" },
      { op: "copy", only: "models", merge: true, source: "absent" },
    ]) {
      const r = await fetch("./chatgpt-connect/settings", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-chatgpt-connect": "1",
          "x-connect-action": "transfer",
          "x-connect-account": "work",
        },
        body: JSON.stringify(body),
      });
      result.push([r.status, (await r.json()).error]);
    }
    return result;
  });
  assert.deepEqual(rejected, [
    [400, "INVALID_BACKUP"],
    [400, "INVALID_ACCOUNT"],
  ]);
  console.log(
    "Account copy, undo and rejection of paths and unknown accounts passed",
  );
  const old = await primary.read();
  await primary.write({
    ...old,
    grant: { ...(await store.read()).grant, account: "p•••@example.com" },
  });
  await Promise.all([
    page.waitForResponse(
      (r) => r.request().headers()["x-connect-action"] === "status" && r.ok(),
    ),
    click("Refresh status"),
  ]);
  const switchTo = async (id, expected) => {
    await openTab(0);
    await openAccounts();
    const card = page
      .locator(".cg-entry[data-current=false]")
      .filter({ hasText: id });
    const start = Date.now();
    const button = card.getByRole("button", { name: "Switch", exact: true });
    await button.waitFor({ timeout: 30000 });
    const switchResp = page.waitForResponse(
      (r) => r.request().headers()["x-connect-action"] === "switch",
      { timeout: 30000 },
    );
    await button.click();
    await confirmModal(true);
    const response = await switchResp;
    console.log("Switch request", response.status(), Date.now() - start, "ms");
    assert.equal(response.status(), 200);
    assert.equal((await response.json()).switched, expected);
    await page
      .locator(".cg-entry[data-current=true]")
      .filter({ hasText: id })
      .waitFor({ timeout: 35000 });
  };
  await switchTo("default", "default");
  await openTab(1);
  assert.equal(await page.locator(".cg-star[aria-pressed=true]").count(), 0);
  assert.match(
    readFileSync(join(profile, "cordis.patch.yml"), "utf8"),
    /cgpc-web-fixture/,
  );
  await switchTo("업무용", "work");
  assert.match(
    readFileSync(join(profile, "cordis.patch.yml"), "utf8"),
    /accountId: work/,
  );
  await openTab(1);
  assert.equal(await page.locator(".cg-star[aria-pressed=true]").count(), 1);
  await openTab(0);
  await primary.write(old);
  if (process.env.ACCOUNTS_PREVIEW) {
    await language.selectOption({ label: "한국어" });
    await visible("프로필 계정");
    await page
      .locator(".cg-dashboard")
      .first()
      .screenshot({ path: resolve(process.env.ACCOUNTS_PREVIEW) });
    await language.selectOption({ label: "EN" });
  }
  await click("Hide accounts");
  console.log(
    "Account addition cancellation, alias, profile switches and favorites passed",
  );
  assert.equal(detailReads, 0);
  await openTab(3);
  await page.locator(".cg-usage .cg-metrics, .cg-usage .cg-tune form").first().waitFor();
  assert.ok(detailReads > 0);
  await click("Run diagnostics");
  await visible("Copy diagnostics");
  assert.equal(await page.locator(".cg-check .cg-good").count(), 6);
  await visible("Temporary file written and removed");
  await page.locator(".cg-review-trace").getByText(/No confirmed invocation/).waitFor();
  assert.equal(
    await page
      .locator(".cg-feature")
      .getByText("Available", { exact: true })
      .count(),
    3,
  );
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
  assert.deepEqual(JSON.parse(report).environment, {
    os: process.platform,
    arch: process.arch,
    node: process.versions.node,
  });
  assert.ok(
    ["verified", "experimental"].includes(JSON.parse(report).harness.status),
  );
  await openTab(1);
  await page.getByText(/Model filters/).waitFor();
  await click("Images only");
  assert.equal(await page.locator(".cg-list b").count(), 1);
  await click("Clear filters");
  await click("Sync models");
  await visible("Models synced.");
  const search = page.getByRole("searchbox");
  await search.fill("sol");
  assert.equal(await page.locator(".cg-list b").count(), 1);
  await search.clear();
  await click("Test response");
  await confirmModal(false);
  assert.equal(await page.getByText("Response verified").count(), 0);
  await page
    .getByRole("combobox", { name: "Test model" })
    .selectOption("gpt-6.3-sol");
  await click("Test response");
  await confirmModal(true);
  await visible("Response verified");
  const picker = page.locator(".cg-pick").first();
  await picker.getByText("No matching candidates.").waitFor();
  await picker.getByLabel("Task goal").selectOption("image");
  await picker.locator("b").filter({ hasText: "GPT-6.3 Sol" }).waitFor();
  assert.equal(await picker.locator(".cg-candidate").count(), 1);
  console.log(
    "Preset requirements, alternatives and local model suggestions passed",
  );
  await visible("Recent");
  const matrix = page.locator(".cg-capabilities").first();
  await matrix.getByText("Maximum requests: 0").waitFor();
  const sol = matrix.locator("tbody tr").filter({ hasText: "gpt-6.3-sol" });
  await sol.getByText("Passed", { exact: true }).waitFor();
  await sol.getByText("Declared", { exact: true }).waitFor();
  await sol.getByRole("checkbox").check();
  const runBatch = matrix.getByRole("button", {
    name: "Check selected models",
  });
  assert.ok(await runBatch.isDisabled());
  await matrix.getByRole("combobox").selectOption("tool");
  await matrix.getByText("Maximum requests: 2").waitFor();
  await runBatch.click();
  await confirmModal(false);
  assert.equal(external.usage("work").totals.requests, 1);
  await openTab(3);
  const usage = page.locator(".cg-usage").first();
  assert.ok(summaries > 0);
  await usage.getByText("Local usage", { exact: true }).waitFor();
  await usage
    .locator(".cg-metrics")
    .getByText("1,350", { exact: true })
    .waitFor();
  await usage.getByText(/Connection checks ·/).waitFor();
  await visible("75%");
  await usage.getByText("Avg first event", { exact: true }).waitFor();
  await usage.getByText("Avg first text", { exact: true }).waitFor();
  await usage.getByText("Avg after first text", { exact: true }).waitFor();
  await page.getByRole("button", {name: "Compare models", exact: true}).click();
  await page.locator(".cg-usage-comparison:focus").waitFor();
  await usage.getByRole("heading", {name:"Compare models",exact:true}).waitFor();
  assert.ok(detailReads > 0);
  await usage
    .locator(".cg-latency")
    .first()
    .getByText(/Completion · n=1 · small sample/)
    .waitFor();
  await usage
    .getByRole("combobox", { name: "Sort comparison" })
    .selectOption("p95");
  const single = page.waitForEvent("download");
  await click("Model JSON");
  const selected = JSON.parse(
    readFileSync(await (await single).path(), "utf8"),
  );
  assert.equal(selected.model.model, "gpt-6.3-sol");
  assert.equal(selected.model.latency.text.n, 1);
  assert.equal(selected.daily, undefined);
  await usage.getByText("Local budgets", { exact: true }).waitFor();
  await usage.getByRole("spinbutton", { name: "Daily requests" }).fill("1");
  const budgetRevision = external.revision("work") + 1;
  const budgetSaved = page.waitForResponse(
    (r) => r.request().headers()["x-connect-action"] === "budget" && r.ok(),
  );
  await click("Save budgets");
  await budgetSaved;
  await page.getByText(/Local budget reached/).waitFor();
  assert.ok(external.revision("work") >= budgetRevision);
  for (const extension of ["csv", "json"]) {
    const download = page.waitForEvent("download");
    await click("Export " + extension.toUpperCase());
    const file = await download;
    const content = readFileSync(await file.path(), "utf8");
    if (extension === "csv") assert.match(content, /"model".*"gpt-6.3-sol"/);
    else assert.equal(JSON.parse(content).limits.dayRequests, 1);
    if (extension === "csv") assert.match(content, /completionP95Ms/);
    else assert.equal(JSON.parse(content).latency.completion.n, 1);
    assert.doesNotMatch(
      content,
      /test-access|example.com|분석|개발|Review settings/,
    );
  }
  console.log("Presets, image filter, budget alert and both exports passed");
  const month = usage.getByRole("button", { name: "30 days", exact: true });
  await month.and(page.locator(":enabled")).waitFor();
  await month.press("Enter");
  await month.and(page.locator('[aria-pressed="true"]')).waitFor();
  await usage
    .locator(".cg-days progress")
    .nth(29)
    .waitFor({ state: "attached" });
  await usage.getByText("Daily tokens", { exact: true }).waitFor();
  await page.waitForFunction(
    () => document.querySelectorAll(".cg-days progress").length === 30,
  );
  await usage.getByRole("button", { name: "Today", exact: true }).click();
  await usage
    .locator(".cg-metrics")
    .getByText("1,350", { exact: true })
    .waitFor();
  await language.selectOption({ label: "한국어" });
  await visible("응답 테스트 통과");
  await visible("총 토큰");
  if (process.env.USAGE_PREVIEW) {
    const viewport = page.viewportSize();
    await page.setViewportSize({ width: 1280, height: 2200 });
    // Expand the host's fixed-height settings viewport only for the capture.
    const style = await page.addStyleTag({
      content:
        "*:has(.cg-usage) { max-height: 2100px !important; height: auto !important; overflow: visible !important; }",
    });
    await usage.evaluate((node) => node.scrollIntoView({ block: "center" }));
    await usage.screenshot({ path: resolve(process.env.USAGE_PREVIEW) });
    await style.evaluate((node) => node.remove());
    await page.setViewportSize(viewport);
  }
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
  await click("사용량 기록 삭제");
  await confirmModal(true);
  await visible("이 기간의 요청이 없어요.");
  console.log("Local usage, date range, token totals and deletion passed");
  await openTab(1);
  const details = page.locator(".cg-section.cg-probes");
  await details.getByText(/응답 · 통과/).waitFor();
  await details.getByText(/도구 · 미검사/).waitFor();
  await click("도구 호출 검사");
  await confirmModal(false);
  await details.getByText(/도구 · 미검사/).waitFor();
  await click("도구 호출 검사");
  await confirmModal(true);
  await visible("도구 호출 검사 통과");
  await details.getByText(/도구 · 통과/).waitFor();
  assert.equal(external.usage("work").totals.requests, 2);
  if (process.env.PROBE_PREVIEW)
    await details.screenshot({ path: resolve(process.env.PROBE_PREVIEW) });
  await openTab(0);
  await guide.getByText("응답 확인 — 통과", { exact: true }).waitFor();
  await guide.getByText("도구 호출 검사 — 통과", { exact: true }).waitFor();
  console.log("Web tool round trip and request accounting passed");
  await openTab(1);
  await matrix
    .locator("tbody tr")
    .filter({ hasText: "gpt-6.3-sol" })
    .getByRole("checkbox")
    .check();
  await matrix.getByRole("combobox").selectOption("tool");
  await matrix.getByText("최대 요청 횟수 0회").waitFor();
  await matrix.getByLabel("완료된 검사도 다시 실행").check();
  await matrix.getByText("최대 요청 횟수 2회").waitFor();
  // Hold one request at the fetch boundary. Removing a paused browser route
  // can let Chromium forward it to Harness before cancellation settles.
  await page.evaluate(() => {
    const original = window.fetch;
    window.fetch = function (input, init) {
      if (new Headers(init?.headers).get("x-connect-action") !== "test-tool")
        return original.call(window, input, init);
      window.fetch = original;
      const signal = init.signal;
      if (!signal || signal.aborted)
        throw Error("Expected a live batch signal");
      document.documentElement.dataset.batchRequest = "held";
      return new Promise((_, reject) => {
        signal.addEventListener(
          "abort",
          () => {
            document.documentElement.dataset.batchRequest = "aborted";
            reject(signal.reason);
          },
          { once: true },
        );
      });
    };
  });
  await matrix.getByRole("button", { name: "선택 모델 검사" }).click();
  await confirmModal(true);
  const cancelBatch = matrix.getByRole("button", { name: "취소", exact: true });
  await cancelBatch.waitFor();
  await page.waitForFunction(
    () => document.documentElement.dataset.batchRequest === "held",
    undefined,
    { timeout: 5000 },
  );
  await cancelBatch.click();
  await matrix.getByText(/검사 중단.*0\/1/).waitFor();
  assert.equal(
    await page.evaluate(() => document.documentElement.dataset.batchRequest),
    "aborted",
  );
  assert.equal(external.usage("work").totals.requests, 2);
  await matrix.getByRole("button", { name: "선택 모델 검사" }).click();
  await confirmModal(true);
  await matrix.getByRole("status").filter({ hasText: "1/1" }).waitFor();
  assert.equal(external.usage("work").totals.requests, 4);
  console.log("Batch cost, skip, confirmation, recheck and accounting passed");
  external.configure("work", "gpt-6.3-sol", {
    context: 900000,
    effort: "high",
  });
  const review = page.getByText(/검토할 모델 설정/);
  await review.waitFor({ timeout: 5000 });
  await details.getByText(/도구 · 미검사/).waitFor();
  await details.getByText(/응답 · 미검사/).waitFor();
  assert.equal(await matrix.locator("summary").count(), 0);
  await page.getByText(/컨텍스트 한도 변경/).waitFor();
  await click("호환되는 값만 유지");
  await confirmModal(true);
  await review.waitFor({ state: "hidden" });
  assert.deepEqual(external.options("work").get("gpt-6.3-sol"), {
    context: undefined,
    effort: "high",
  });
  console.log("Invalidated old checks and preserved compatible effort");
  await page.getByText("Models", { exact: true }).first().click();
  await click("계정 관리");
  await visible("연결됨");
  await click("로그아웃");
  await confirmModal(true);
  await visible("연결 안 됨");
  assert.equal((await store.read()).grant, undefined);
  await visible("다시 로그인");
  await click("계정 연결 초기화");
  const warning = await confirmModal(false);
  for (const term of [
    "work",
    "모든 프로필",
    "프리셋",
    "예산",
    "로컬 사용 기록",
  ])
    assert.ok(warning.includes(term));
  assert.ok(await store.read());
  await click("계정 연결 초기화");
  await confirmModal(true);
  await page
    .getByText("계정 연결 초기화", { exact: true })
    .waitFor({ state: "hidden" });
  assert.equal(await store.read(), null);
  assert.equal((await primary.read()).revision, "untouched");
  if (desktop) {
    for (const op of ["status", "login", "transfer", "logout"])
      assert.ok(desktopActions.has(op), "Missing desktop response for " + op);
  }
  console.log(
    "Browser verification passed: login cancellation, localization, account, catalog, search, response, Models footer, logout and reset",
  );
} catch (error) {
  console.error(
    "Recent account requests (time, action, status)",
    JSON.stringify(trace),
  );
  throw error;
} finally {
  await browser?.close();
  if (server?.exitCode === null) {
    server.kill();
    for (let i = 0; i < 40 && server.exitCode === null; i++) await sleep(50);
    if (server.exitCode === null) server.kill("SIGKILL");
  }
  await store?.write(null);
  await primary?.write(null);
  await added?.write(null);
  rmSync(root, { recursive: true, force: true });
}
