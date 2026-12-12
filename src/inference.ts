import { api } from "./auth.ts";
export const target = "gpt-6.3-astra";
export function catalog(data: any) {
  if (!Array.isArray(data.models)) throw Error("CATALOG_FORMAT");
  return data.models
    .filter((m: any) => m?.visibility === "list" && typeof m.slug === "string")
    .map((m: any) => m.slug) as string[];
}
export const input = [
  {
    type: "additional_tools",
    role: "developer",
    tools: [
      {
        type: "function",
        name: "run_code",
        description: "Mock probe. Returns a marker without executing code.",
        strict: true,
        parameters: {
          type: "object",
          properties: {
            code: { type: "string" },
            description: { type: "string" },
          },
          required: ["code", "description"],
          additionalProperties: false,
        },
      },
    ],
  },
  {
    role: "user",
    content:
      'Call run_code exactly once with code "1+1" and description "probe". After the tool responds, reply with its exact returned marker only.',
  },
];
export function request(items: unknown[]) {
  return { model: target, stream: true, store: false, input: items };
}
export async function completed(response: Response) {
  if (!response.ok) throw Error("INFERENCE_HTTP_" + response.status);
  if (!response.body) throw Error("NO_BODY");
  let buffer = "";
  for await (const part of response.body.pipeThrough(new TextDecoderStream())) {
    buffer += part;
    let match;
    while ((match = /\r?\n\r?\n/.exec(buffer))) {
      const data = buffer
        .slice(0, match.index)
        .split(/\r?\n/)
        .filter((x) => x.startsWith("data:"))
        .map((x) => x.slice(5).trimStart())
        .join("\n");
      buffer = buffer.slice(match.index + match[0].length);
      if (!data || data === "[DONE]") continue;
      const event = JSON.parse(data);
      if (
        ["error", "response.failed", "response.incomplete"].includes(event.type)
      )
        throw Error("STREAM_FAILED");
      if (
        event.type === "response.completed" &&
        event.response?.status === "completed" &&
        Array.isArray(event.response.output)
      )
        return event.response.output;
    }
  }
  throw Error("STREAM_TRUNCATED");
}
export async function probe(
  token: string,
  send: typeof fetch = fetch,
  report = console.log,
) {
  const headers = {
    authorization: "Bearer " + token,
    "content-type": "application/json",
  };
  const get = await send(api + "/models", {
    headers,
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
  if (!get.ok) throw Error("MODELS_HTTP_" + get.status);
  const models = catalog(await get.json());
  report("visible_models=" + models.length);
  if (!models.includes(target)) throw Error("ASTRA_NOT_LISTED");
  report("astra_listed=true");
  const infer = async (items: unknown[]) =>
    completed(
      await send(api + "/responses", {
        method: "POST",
        headers,
        body: JSON.stringify(request(items)),
        redirect: "error",
        signal: AbortSignal.timeout(90000),
      }),
    );
  const first = await infer(input);
  const calls = first.filter((x: any) => x.type === "function_call");
  const call = calls[0];
  if (calls.length !== 1 || call.name !== "run_code" || !call.call_id)
    throw Error("TOOL_CALL");
  const args = JSON.parse(call.arguments);
  if (args.code !== "1+1" || args.description !== "probe")
    throw Error("TOOL_ARGS");
  report("run_code_schema=true");
  const marker = "OK-" + crypto.randomUUID().slice(0, 8);
  const reply = await infer([
    ...input,
    ...first.filter(
      (x: any) =>
        x.type === "function_call" ||
        x.type === "message" ||
        x.encrypted_content,
    ),
    { type: "function_call_output", call_id: call.call_id, output: marker },
  ]);
  if (
    !reply.some(
      (x: any) =>
        x.type === "message" &&
        x.content.some(
          (c: any) => c.type === "output_text" && c.text.trim() === marker,
        ),
    )
  )
    throw Error("MARKER_MISMATCH");
  report("astra_tool_roundtrip=true");
}
