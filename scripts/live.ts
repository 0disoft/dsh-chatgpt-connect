// Explicit opt-in diagnostic. No workspace content is sent.
import { Catalog, provider } from "../src/plugin/catalog.ts";
import { ConnectAdapter } from "../src/plugin/index.ts";
import { LlmError } from "@deepseek-ai/dsh-llm";

async function main() {
  const catalog = new Catalog();
  const { auth, models } = await catalog.snapshot(true);
  if (!auth)
    throw new LlmError("Sign in first with npm run auth -- login", "AUTH");
  if (!process.argv.includes("--astra")) {
    console.log(JSON.stringify(models, null, 2));
    return;
  }
  const model = "gpt-6.3-astra";
  const adapter = new ConnectAdapter(false, catalog);
  const call = await adapter.prepareCall(provider, model);
  const marker = "OK-" + crypto.randomUUID().slice(0, 8);
  let answer = "",
    finished = false;
  for await (const c of call.stream({
    provider,
    model,
    messages: [
      {
        role: "user",
        content: [{ type: "text", text: "Reply only with " + marker }],
      },
    ],
  })) {
    if (c.type === "text-delta") answer += c.text;
    if (c.type === "finish") finished = c.reason.kind === "stop";
  }
  if (!finished || answer.trim() !== marker)
    throw new LlmError("Response mismatch", "INVALID_RESPONSE");
  console.log("Astra streamed the expected test marker.");
}
main().catch((e) => {
  console.error(e instanceof LlmError ? e.code : "CHECK_FAILED");
  process.exitCode = 1;
});
