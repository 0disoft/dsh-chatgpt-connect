import { LlmError, ToolCallId, } from "@deepseek-ai/dsh-llm";
export function declarations(tools) {
    const seen = new Set();
    const functions = tools.map(({ name, description, parameters }) => {
        if (typeof name !== "string" || !name.trim() || seen.has(name))
            throw new LlmError("Duplicate or empty tool name", "INVALID_REQUEST");
        seen.add(name);
        return { type: "function", name, description, parameters, strict: false };
    });
    return { type: "additional_tools", role: "developer", tools: functions };
}
function materialize(pending) {
    if (pending.pieces.length || pending.tail.length) {
        pending.block.arguments += pending.pieces.join("") + pending.tail.join("");
        pending.pieces.length = 0;
        pending.tail.length = 0;
    }
    return pending.block.arguments;
}
function pushFragment(pending, delta) {
    if (!delta)
        return;
    pending.tail.push(delta);
    if (pending.tail.length === 128) {
        pending.pieces.push(pending.tail.join(""));
        pending.tail.length = 0;
    }
}
function invalid() {
    throw new LlmError("Invalid or inconsistent ChatGPT tool call", "MALFORMED_RESPONSE");
}
function validArguments(raw) {
    if (typeof raw !== "string")
        invalid();
    let args;
    try {
        args = JSON.parse(raw);
    }
    catch {
        invalid();
    }
    if (!args || typeof args !== "object" || Array.isArray(args))
        invalid();
}
// Deltas are for progress only. An executable block is closed only after the
// final response agrees with all announcements, fragments and completed items.
export class ToolStream {
    calls = new Map();
    ids = new Set();
    itemIds = new Set();
    allowed;
    allocate;
    constructor(allocate, tools) {
        this.allocate = allocate;
        if (tools)
            this.allowed = new Set(tools.map((t) => t.name));
    }
    get size() {
        return this.calls.size;
    }
    check(item) {
        if (!item ||
            item.type !== "function_call" ||
            !item.name ||
            typeof item.name !== "string" ||
            typeof item.call_id !== "string" ||
            !item.call_id ||
            typeof item.arguments !== "string")
            invalid();
        if (this.allowed && !this.allowed.has(item.name))
            throw new LlmError("Tool was not offered for this turn", "UNSUPPORTED_CONTENT");
    }
    match(output, itemId) {
        const c = this.calls.get(output);
        if (!c)
            invalid();
        if (itemId !== undefined) {
            if (typeof itemId !== "string" || !itemId)
                invalid();
            if (c.itemId === undefined) {
                if (this.itemIds.has(itemId))
                    invalid();
                this.itemIds.add(itemId);
                c.itemId = itemId;
            }
            else if (c.itemId !== itemId)
                invalid();
        }
        return c;
    }
    *start(output, item) {
        this.check(item);
        if (!Number.isSafeInteger(output) ||
            output < 0 ||
            this.calls.has(output) ||
            (item.id !== undefined &&
                (!item.id ||
                    typeof item.id !== "string" ||
                    this.itemIds.has(item.id))) ||
            this.ids.has(item.call_id))
            invalid();
        this.ids.add(item.call_id);
        if (item.id)
            this.itemIds.add(item.id);
        const index = this.allocate();
        const id = ToolCallId(item.call_id);
        this.calls.set(output, {
            index,
            itemId: item.id,
            pieces: [],
            tail: [],
            block: {
                type: "tool-call",
                id,
                name: item.name,
                arguments: item.arguments,
            },
            sealed: false,
        });
        yield { type: "block-start", index, blockType: "tool-call" };
        yield {
            type: "tool-call-delta",
            index,
            id,
            name: item.name,
            argumentsDelta: item.arguments,
        };
    }
    *fragment(output, itemId, value, final = false, name) {
        const c = this.match(output, itemId);
        if ((name !== undefined && name !== c.block.name) ||
            typeof value !== "string" ||
            (c.sealed && (!final || value !== c.block.arguments)))
            invalid();
        if (c.sealed)
            return; // Identical terminal events were already validated.
        let delta;
        if (final) {
            const existing = materialize(c);
            if (!value.startsWith(existing))
                invalid();
            delta = value.slice(existing.length);
            c.block.arguments = value;
            validArguments(c.block.arguments);
            c.sealed = true;
        }
        else {
            delta = value;
            pushFragment(c, delta);
        }
        if (delta)
            yield {
                type: "tool-call-delta",
                index: c.index,
                id: c.block.id,
                argumentsDelta: delta,
            };
    }
    *item(output, item) {
        this.check(item);
        if (item.status !== undefined && item.status !== "completed")
            invalid();
        if (!this.calls.has(output))
            yield* this.start(output, item);
        const c = this.match(output, item.id);
        if (c.block.id !== item.call_id || c.block.name !== item.name)
            invalid();
        yield* this.fragment(output, item.id, item.arguments, true);
    }
    *complete(output) {
        for (const [position, c] of this.calls) {
            if (output[position]?.type !== "function_call" || !c.sealed)
                invalid();
        }
        for (const c of this.calls.values())
            yield { type: "block-end", index: c.index, block: c.block };
    }
}
