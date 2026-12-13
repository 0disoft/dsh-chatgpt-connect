import { createAssistantMessage, createToolResultMessage, } from "@deepseek-ai/dsh-llm";
import { provider } from "./catalog.js";
import { generate } from "./responses.js";
// Never run model-supplied code. The only tool result is a fresh random marker.
export async function checkModel(catalog, model, tool = false, caller, expectedContext) {
    const marker = "OK-" + crypto.randomUUID().slice(0, 8);
    const deadline = AbortSignal.timeout(tool ? 120000 : 60000);
    const signal = caller ? AbortSignal.any([caller, deadline]) : deadline;
    const { auth, model: info } = await catalog.resolve(model, signal);
    const raw = catalog.advertised(model);
    if (!raw ||
        (expectedContext !== undefined &&
            expectedContext !== catalog.checks.context))
        throw Error("SESSION_CHANGED");
    const complete = catalog.checks.begin(raw, info, tool ? "tool" : "text");
    const passed = await probe();
    signal.throwIfAborted();
    return complete(passed);
    async function probe() {
        const options = {
            provider,
            model,
            signal,
            messages: [
                {
                    role: "user",
                    content: [
                        {
                            type: "text",
                            text: tool
                                ? 'Call run_code once with code "1+1" and description "probe". Reply with only the returned marker.'
                                : "Reply only with " + marker,
                        },
                    ],
                },
            ],
        };
        if (tool)
            options.tools = [
                {
                    name: "run_code",
                    description: "Returns a test marker. No code is executed.",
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
            ];
        for (let round = 0; round < (tool ? 2 : 1); round++) {
            let answer = "", finish = "";
            const calls = [];
            for await (const c of generate(catalog, options, {
                scope: auth.scope,
                probe: true,
                model: info,
            })) {
                if (c.type === "text-delta")
                    answer += c.text;
                if (c.type === "block-end" && c.block.type === "tool-call")
                    calls.push(c.block);
                if (c.type === "finish")
                    finish = c.reason.kind;
            }
            if (!tool || round === 1)
                return !calls.length && finish === "stop" && answer.trim() === marker;
            const call = calls[0];
            if (finish !== "tool-calls" ||
                calls.length !== 1 ||
                call.name !== "run_code")
                return false;
            const args = JSON.parse(call.arguments);
            if (args.code !== "1+1" ||
                args.description !== "probe" ||
                Object.keys(args).length !== 2)
                return false;
            options.messages.push(createAssistantMessage({
                source: { provider, model },
                content: [call],
            }), createToolResultMessage({
                callId: call.id,
                content: [{ type: "text", text: marker }],
                isError: false,
            }));
        }
        return false;
    }
}
