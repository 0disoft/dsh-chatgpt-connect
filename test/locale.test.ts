import { listen } from "../src/plugin/auth.ts";
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import { hints } from "../src/plugin/errors.ts";
import { resolveLocale, translator } from "../src/plugin/locale.ts";

const examples = [
  ["en-US", "en", "Sign in to ChatGPT.", "Test uses plan allowance"],
  ["ko_KR.UTF-8", "ko", "ChatGPT에 로그인하세요.", "테스트는 플랜"],
  ["zh-CN", "zh-Hans", "请登录 ChatGPT。", "测试消耗"],
  ["hi_IN", "hi", "ChatGPT में लॉग इन करें।", "परीक्षण में"],
  ["es-MX", "es", "Inicia sesión en ChatGPT.", "La prueba usa"],
  ["fr-CA", "fr", "Connectez-vous à ChatGPT.", "Le test consomme"],
] as const;

test("regional locales and translated diagnostic hints", () => {
  for (const [regional, lang, login] of examples) {
    assert.equal(resolveLocale(regional), lang);
    const t = translator(lang);
    assert.equal(t(...hints.LOGIN_REQUIRED), login);
    for (const [ko, en] of Object.values(hints)) {
      const value = t(ko, en);
      assert.ok(value.trim());
      if (lang !== "en") assert.notEqual(value, en);
    }
    const days = t("{n}일", "{n} days", 30);
    assert.match(days, /30/);
    assert.doesNotMatch(days, /\{n\}/);
  }
  assert.equal(resolveLocale("zh-Hans"), "zh-Hans");
  assert.equal(resolveLocale("C.UTF-8"), "en");
  assert.equal(resolveLocale("constructor"), "en");
});
function cli(...args: string[]) {
  const r = spawnSync(process.execPath, ["src/plugin/cli.ts", ...args], {
    encoding: "utf8",
    env: {
      ...process.env,
      LC_ALL: "fr_CA.UTF-8",
      LC_MESSAGES: "es",
      LANG: "hi",
    },
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}
test("CLI language overrides locale without changing command syntax or JSON", () => {
  assert.match(cli("--help"), /Le test consomme/);
  for (const [, lang, , phrase] of examples) {
    const help = cli("--help", "--lang", lang);
    assert.ok(help.includes(phrase), lang);
    assert.ok(help.includes("account use <id>"));
    assert.ok(help.includes("--include-usage"));
  }
  assert.equal(
    cli("--lang", "hi", "compatibility", "0.2.2-rc.5"),
    cli("compatibility", "0.2.2-rc.5", "--lang", "es"),
  );
});

test("the sign-in callback follows the browser language without echoing credentials", async () => {
  const { pending, result } = await listen("mock", 5000);
  const url = new URL(pending.redirect);
  url.search = new URLSearchParams({
    state: pending.state,
    client_id: "test",
    code: "private-code",
  }).toString();
  const response = await fetch(url, {
    headers: { "Accept-Language": "fr-CA,fr;q=0.9,en;q=0.8" },
  });
  assert.deepEqual(await result, { client: "test", code: "private-code" });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-language"), "fr");
  assert.equal(
    await response.text(),
    "Réponse reçue. Revenez dans l’application pour confirmer la connexion.",
  );
});
