import { planning, transition } from "../src/plugin/advisor-state.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createUserMessage } from "@deepseek-ai/dsh-llm";
import {
  isComplexPrompt,
  parseAdvice,
  routeReview,
  presets,
  focus,
} from "../src/plugin/advisor-routing.ts";
import { parsePolicy, defaults } from "../src/plugin/advisor-budget.ts";
const user = (text: string) =>
  createUserMessage({
    source: { kind: "user" },
    content: [{ type: "text", text }],
  });
test("smart review exempts only short routine edits, keeping complex, mixed and ambiguous requests gated", () => {
  for (const text of [
    "오타 고쳐 줘",
    "fix typo",
    "修正错别字",
    "वर्तनी सुधारें",
    "corrige una errata",
    "corriger une faute de frappe",
  ]) {
    assert.equal(routeReview([user(text)], "smart", "balanced"), undefined);
    assert.equal(
      routeReview([user(text)], "always", "balanced")?.manual,
      false,
    );
  }
  for (const text of [
    "인증 모듈 리팩토링과 문구 수정",
    "database migration and typo",
    "new feature",
    "이거 고쳐줘",
    "a".repeat(161) + " typo",
  ]) {
    assert.deepEqual(routeReview([user(text)], "smart", "reviewer"), {
      manual: false,
      preset: "reviewer",
    });
  }
  assert.ok(
    routeReview(
      [user("typo"), user("also change this file")],
      "smart",
      "balanced",
    ),
  );
});
test("manual command overrides the trigger and only the explicit first preset word overrides the saved focus", () => {
  assert.equal(parseAdvice("/adviser"), undefined);
  assert.equal(
    routeReview([user("discuss /advise architect")], "manual", "balanced"),
    undefined,
  );
  for (const text of [
    "/advise",
    "/advise 기존 계획 검토",
    "/advise architecture decisions",
  ])
    assert.deepEqual(routeReview([user(text)], "manual", "devil"), {
      manual: true,
      preset: "devil",
    });
  assert.deepEqual(parseAdvice("/advise ARCHITECT  design\nrisks"), {
    preset: "architect",
    question: "design\nrisks",
  });
  for (const preset of presets) {
    assert.deepEqual(
      routeReview([user("/advise " + preset + " typo")], "smart", "balanced"),
      { manual: true, preset },
    );
    assert.ok(focus[preset].length > 20);
  }
  assert.equal(new Set(Object.values(focus)).size, 5);
  const injected = createUserMessage({
    source: { kind: "chatgpt-connect-advisor", form: "instructions" },
    content: [{ type: "text", text: "/advise developer" }],
  });
  assert.equal(routeReview([injected], "manual", "balanced"), undefined);
});
test("0.34 policies retain their defaults and unknown routing options are rejected", () => {
  assert.deepEqual(parsePolicy(JSON.stringify(defaults)), defaults);
  for (const field of [
    { trigger: null },
    { trigger: "enabled" },
    { preset: "other" },
    { preset: ["architect"] },
    { secondary: { model: "" } },
    { secondary: { model: "gemini::pro", mode: "sometimes" } },
    { secondary: { model: "gemini::pro", preset: "unknown" } },
    { secondary: { model: "gemini::pro", extra: true } },
    { secondary: { model: "bad model" } },
  ])
    assert.throws(
      () => parsePolicy(JSON.stringify({ ...defaults, ...field })),
      /INVALID_MODEL_OPTIONS/,
    );
  const validDual = {
    ...defaults,
    secondary: {
      model: "google::gemini-2.5-pro",
      preset: "devil",
      effort: "high",
      mode: "conditional",
    },
  };
  assert.deepEqual(parsePolicy(JSON.stringify(validDual)), validDual);
});
test("parseAdvice dual syntax and isComplexPrompt detection", () => {
  assert.deepEqual(parseAdvice("/advise dual"), {
    preset: undefined,
    dual: true,
    question: "",
  });
  assert.deepEqual(parseAdvice("/advise DUAL devil check race"), {
    preset: "devil",
    dual: true,
    question: "check race",
  });
  assert.deepEqual(parseAdvice("/advise dual compare tradeoffs"), {
    preset: undefined,
    dual: true,
    question: "compare tradeoffs",
  });
  assert.deepEqual(
    routeReview([user("/advise dual architect design")], "manual", "balanced"),
    { manual: true, preset: "architect", dual: true },
  );
  assert.equal(isComplexPrompt([user("fix typo")]), false);
  assert.equal(isComplexPrompt([user("refactor auth module")]), true);
  assert.equal(isComplexPrompt([user("a".repeat(161))]), true);
});

test("design work takes precedence over smart cosmetic skips and respects manual mode", () => {
  for (const text of [
    "버튼 색상과 계산기 설계안",
    "design a button color palette",
    "按钮颜色设计方案",
    "conception et couleur du bouton",
    "diseño y ortografía",
    "डिजाइन और टाइपो",
  ]) {
    assert.equal(isComplexPrompt([user(text)]), true);
    assert.equal(routeReview([user(text)], "smart", "balanced")?.manual, false);
    assert.equal(routeReview([user(text)], "manual", "balanced"), undefined);
  }
});


test("only two reminders are allowed per required stage", () => {
  const stop = { kind: "stop" } as const;
  const initial = planning(false);
  assert.equal(transition(initial, stop).action, "none");
  const first = transition(transition(initial, { kind: "require" }).flow, stop);
  const second = transition(first.flow, stop);
  assert.equal(first.action, "remind");
  assert.equal(second.action, "remind");
  const final = transition(second.flow, stop);
  assert.equal(final.action, "missed");
  assert.equal(final.flow.phase, "failed");
  assert.equal(transition(final.flow, stop).action, "none");
});
