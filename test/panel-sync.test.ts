import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { setImmediate as flush } from "node:timers/promises";

// One mount per case. Only supply the host's React lifecycle primitives;
// the panel's effects, request arbitration and request handlers run together.
const react =
  "data:text/javascript," +
  encodeURIComponent(`
  export const useState = init => [init()];
  export const useRef = current => ({ current });
  export const useCallback = callback => callback;
  export function useEffect(setup) {
    const cleanup = setup();
    if (cleanup) document.addEventListener("unmount", cleanup, { once: true });
  }
`);
const hooks = registerHooks({
  resolve(id, context, next) {
    return id === "react"
      ? { url: react, shortCircuit: true }
      : next(id, context);
  },
});
const { usePanelSync } = await import("../src/client/usePanelSync.ts");
const { usePanelActions } = await import("../src/client/usePanelActions.ts");
hooks.deregister();

for (const pending of ["local", "status"] as const) {
  test(`tab return during a background ${pending} request leaves one status timer until unmount`, async (t) => {
    t.mock.timers.enable({ apis: ["setTimeout"] });
    const tab = Object.assign(new EventTarget(), { hidden: false });
    Object.defineProperty(globalThis, "document", {
      value: tab,
      configurable: true,
    });
    t.after(() => {
      Reflect.deleteProperty(globalThis, "document");
    });
    const visibility = (hidden: boolean) => {
      tab.hidden = hidden;
      tab.dispatchEvent(new Event("visibilitychange"));
    };
    const held = Promise.withResolvers<void>();
    const state = {
      accountId: "work",
      connected: true,
      pending: false,
      models: [],
      revision: 1,
    };
    const calls: string[] = [];
    let notified = false;
    let waiting: AbortSignal | undefined;
    t.mock.method(
      globalThis,
      "fetch",
      async (_url: string, init: RequestInit) => {
        const op = new Headers(init.headers).get("x-connect-action");
        if (op === "revision") {
          if (!notified) {
            notified = true;
            return Response.json(2);
          }
          // Hold the next long poll until the effect is disposed.
          const signal = init.signal;
          assert.ok(signal);
          waiting = signal;
          return new Promise<Response>((_, reject) => {
            signal.addEventListener("abort", () => reject(signal.reason), {
              once: true,
            });
          });
        }
        if (!op) throw Error("missing action");
        calls.push(op);
        if (calls.length === 2 && op === pending) await held.promise;
        return Response.json({ ...state, revision: notified ? 2 : 1 });
      },
    );
    const actions = usePanelActions(
      () => {},
      state.accountId,
      undefined,
      false,
      () => {},
    );
    const run = t.mock.method(actions, "run");
    // In the status case no registration revision is being watched.
    usePanelSync(
      actions,
      pending === "local" ? state : { ...state, revision: undefined },
      true,
      "",
      false,
      "",
    );
    await flush();
    assert.deepEqual(calls, ["status"]);
    t.mock.timers.tick(pending === "local" ? 2000 : 60000);
    await flush();
    assert.deepEqual(calls, ["status", pending]);
    assert.equal(actions.requests.busy, true);
    visibility(true);
    visibility(false);
    held.resolve();
    await flush();
    assert.equal(actions.requests.busy, false);
    t.mock.timers.tick(59999);
    await flush();
    assert.equal(run.mock.callCount(), 2);
    t.mock.timers.tick(1);
    await flush();
    assert.equal(run.mock.callCount(), 3);
    assert.deepEqual(calls, ["status", pending, "status"]);
    tab.dispatchEvent(new Event("unmount"));
    if (pending === "local") assert.equal(waiting?.aborted, true);
    visibility(true);
    visibility(false);
    t.mock.timers.tick(120000);
    await flush();
    assert.equal(run.mock.callCount(), 3);
  });
}

test("usePanelSync uses SSE push when state.events is true and falls back to revision long-poll on SSE error", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const tab = Object.assign(new EventTarget(), { hidden: false });
  Object.defineProperty(globalThis, "document", {
    value: tab,
    configurable: true,
  });
  t.after(() => {
    Reflect.deleteProperty(globalThis, "document");
  });
  const state = {
    accountId: "work",
    connected: true,
    pending: false,
    models: [],
    revision: 1,
    events: true,
  };
  const ops: string[] = [];
  let sseAttempts = 0;
  let streamController!: ReadableStreamDefaultController<Uint8Array>;
  t.mock.method(
    globalThis,
    "fetch",
    async (_url: string, init: RequestInit) => {
      const op = new Headers(init.headers).get("x-connect-action");
      ops.push(op ?? "");
      if (op === "events") {
        sseAttempts++;
        if (sseAttempts === 1) {
          return new Response(
            new ReadableStream({
              start(controller) {
                streamController = controller;
              },
            }),
            { headers: { "content-type": "text/event-stream; charset=utf-8" } },
          );
        }
        return new Response("{}", {
          status: 503,
          headers: { "content-type": "application/json" },
        });
      }
      if (op === "revision") return Response.json(3);
      return Response.json(state);
    },
  );
  const actions = usePanelActions(
    () => {},
    state.accountId,
    undefined,
    false,
    () => {},
  );
  usePanelSync(actions, state, true, "", false, "");
  await flush();
  assert.deepEqual(ops, ["status"]);
  t.mock.timers.tick(2000);
  await flush();
  assert.ok(ops.includes("events"));
  streamController.enqueue(
    new TextEncoder().encode('event: revision\ndata: {"revision":2}\n\n'),
  );
  await flush();
  await flush();
  assert.ok(ops.includes("local"));
  streamController.close();
  await flush();
  t.mock.timers.tick(2000);
  await flush();
  t.mock.timers.tick(2000);
  await flush();
  assert.ok(ops.includes("revision"));
  tab.dispatchEvent(new Event("unmount"));
});

test("usePanelSync defers SSE revision push arriving during a busy quiet request instead of dropping it", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const tab = Object.assign(new EventTarget(), { hidden: false });
  Object.defineProperty(globalThis, "document", {
    value: tab,
    configurable: true,
  });
  t.after(() => {
    Reflect.deleteProperty(globalThis, "document");
  });
  const state = {
    accountId: "work",
    connected: true,
    pending: false,
    models: [],
    revision: 1,
    events: true,
  };
  const ops: string[] = [];
  let streamController!: ReadableStreamDefaultController<Uint8Array>;
  let statusCount = 0;
  const heldStatus = Promise.withResolvers<void>();
  t.mock.method(
    globalThis,
    "fetch",
    async (_url: string, init: RequestInit) => {
      const op = new Headers(init.headers).get("x-connect-action");
      ops.push(op ?? "");
      if (op === "events") {
        return new Response(
          new ReadableStream({
            start(controller) {
              streamController = controller;
            },
          }),
          { headers: { "content-type": "text/event-stream; charset=utf-8" } },
        );
      }
      if (op === "status") {
        statusCount++;
        if (statusCount === 2) await heldStatus.promise;
      }
      return Response.json(state);
    },
  );
  const actions = usePanelActions(
    () => {},
    state.accountId,
    undefined,
    false,
    () => {},
  );
  usePanelSync(actions, state, true, "", false, "");
  await flush();
  t.mock.timers.tick(2000);
  await flush();
  assert.ok(ops.includes("events"));
  // Trigger the 60s periodic status poll so requests.busy becomes true.
  t.mock.timers.tick(58000);
  await flush();
  assert.equal(actions.requests.busy, true);
  // Push revision 2 via SSE while status is still in flight.
  streamController.enqueue(
    new TextEncoder().encode('event: revision\ndata: {"revision":2}\n\n'),
  );
  await flush();
  assert.equal(ops.includes("local"), false);
  // Complete the in-flight status request, then advance the 250ms retry timer.
  heldStatus.resolve();
  await flush();
  assert.equal(actions.requests.busy, false);
  t.mock.timers.tick(250);
  await flush();
  await flush();
  assert.ok(ops.includes("local"));
  streamController.close();
  tab.dispatchEvent(new Event("unmount"));
});
