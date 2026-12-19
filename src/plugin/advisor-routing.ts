import type { UserMessage } from "@deepseek-ai/dsh-llm";

export const presets = [
  "balanced",
  "architect",
  "reviewer",
  "performance",
  "devil",
] as const;
export type Preset = (typeof presets)[number];
export const triggers = ["always", "smart", "manual"] as const;
export type Trigger = (typeof triggers)[number];
export const focus: Record<Preset, string> = {
  balanced:
    "Balance correctness, risks, and missing verification. Prioritize the most consequential issues.",
  architect:
    "Review architecture, module boundaries, data flow, migration and compatibility. Recommend the smallest viable design.",
  reviewer:
    "Review correctness, edge cases, state transitions, concurrency and regression tests.",
  performance:
    "Review algorithmic complexity, I/O, memory and contention. Identify likely bottlenecks and propose measurements.",
  devil:
    "Challenge the strongest assumptions. Give concrete counterexamples, alternatives and evidence that could disprove your objection.",
};
export function parseAdvice(
  text: string,
): { preset?: Preset; dual?: true; question: string } | undefined {
  const match = /^\/advise(?:\s+([\s\S]*))?$/iu.exec(text.trim());
  if (!match) return;
  const input = (match[1] ?? "").trim();
  const [word] = input.split(/\s+/, 1);
  if (word.toLowerCase() === "dual") {
    const rest = input.slice(word.length).trim();
    const [second] = rest.split(/\s+/, 1);
    const preset = presets.find((p) => p === second.toLowerCase());
    return {
      preset,
      dual: true,
      question: preset ? rest.slice(second.length).trim() : rest,
    };
  }
  const preset = presets.find((p) => p === word.toLowerCase());
  return { preset, question: preset ? input.slice(word.length).trim() : input };
}

// Only skip short, clearly routine prompts. Unknown tasks keep the review gate.
const routine =
  /\b(?:typos?|spelling|whitespace|punctuation|reword|button colou?r|font size|text colou?r|errata|ortografía|couleur du bouton|faute de frappe|orthographe)\b|오타|맞춤법|띄어쓰기|문구|버튼\s*(색|컬러)|글자\s*크기|错别字|按钮颜色|拼写|वर्तनी|टाइपो|बटन का रंग/iu;
const design =
  /\b(?:design(?:s|ed|ing)?|architect(?:ure|ural)?|plans?|planning|blueprint|roadmap|diseño|diseñar|conception|concevoir)\b|디자인|설계|기획|계획|구조안|로드맵|设计|架构|方案|规划|डिज़ाइन|डिजाइन|योजना/iu;
const task =
  /\b(?:build|create|fix|change|write|code|develop|update|add|remove|debug|review|test|edit|install|configure|optimize|analy[sz]e)\b|만들|개발|수정|고쳐|코딩|추가|삭제|작성|검토|분석|개선|테스트|작업|업데이트|최적화|구축|구성|제안|도입|생성|개편|변경|创建|修改|修复|开发|crear|corregir|créer|modifier|बनाओ/iu;
export function needsReview(messages: readonly UserMessage[]) {
  return messages.some(
    (m) =>
      m.source.kind === "user" &&
      m.content.some(
        (b) =>
          b.type !== "text" ||
          design.test(b.text) ||
          task.test(b.text) ||
          complex.test(b.text) ||
          b.text.length > 160,
      ),
  );
}
const complex =
  /refactor|migrat|database|schema|auth|architect|concurren|multi[- ]?file|implement|new feature|deploy|security|리팩[터토]|마이그레이션|데이터베이스|인증|아키텍처|구현|신규|여러\s*파일|배포|보안|重构|迁移|数据库|架构|实现|认证|desplegar|arquitect|implem|implément|seguridad|sécurité|base de donn|base de datos|डेटाबेस|माइग्रेशन|सुरक्षा|आर्किटेक्चर/iu;
export function isComplexPrompt(messages: readonly UserMessage[]) {
  const prompts = messages.filter((m) => m.source.kind === "user");
  const request = prompts
    .map((m) =>
      m.content
        .map((b) => (b.type === "text" ? b.text : ""))
        .join(" ")
        .trim(),
    )
    .join("\n");
  return design.test(request) || complex.test(request) || request.length > 160;
}
export function routeReview(
  messages: readonly UserMessage[],
  trigger: Trigger,
  preferred: Preset,
): { manual: boolean; preset: Preset; dual?: true } {
  const prompts = messages.filter((m) => m.source.kind === "user");
  const texts = prompts.map((m) =>
    m.content
      .map((b) => (b.type === "text" ? b.text : ""))
      .join(" ")
      .trim(),
  );
  const request = texts.join("\n");
  const command = texts.map(parseAdvice).find(Boolean);
  if (command)
    return {
      manual: true,
      preset: command.preset ?? preferred,
      ...(command.dual ? { dual: true } : {}),
    };
  if (trigger === "manual") return undefined as never;
  if (
    trigger === "smart" &&
    prompts.length === 1 &&
    prompts[0].content.every((b) => b.type === "text") &&
    request.length <= 160 &&
    routine.test(request) &&
    !design.test(request) &&
    !complex.test(request)
  )
    return undefined as never;
  return { manual: false, preset: preferred };
}
