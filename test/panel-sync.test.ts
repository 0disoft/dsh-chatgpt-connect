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
const { usePanelActions, send } = await import("../src/client/usePanelActions.ts");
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
  usePanelSync(actions, state, true, "", "");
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
  usePanelSync(actions, state, true, "", "");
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

test("usePanelActions validates OAuth redirect URLs, closes popups on failure, filters retrySeconds and strips verified in batch progress", async (t) => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  t.after(() => {
    if (prevWindow === undefined) Reflect.deleteProperty(globalThis, "window");
    else Object.defineProperty(globalThis, "window", { value: prevWindow, configurable: true });
  });

  // 1) Invalid OAuth redirect URLs reject with INVALID_REQUEST and close popup.
  for (const badUrl of [
    "https://evil.example/api/accounts/authorize",
    "https://auth.openai.com/other",
    "https://user:pass@auth.openai.com/api/accounts/authorize",
  ]) {
    let closed = false;
    const events: unknown[] = [];
    Object.defineProperty(globalThis, "window", {
      value: {
        location: { href: "http://127.0.0.1:3080/" },
        open: () => ({
          opener: {},
          location: { replace: () => assert.fail("must not navigate") },
          close: () => {
            closed = true;
          },
        }),
      },
      configurable: true,
    });
    const fetchMock = t.mock.method(globalThis, "fetch", async () =>
      Response.json({ connected: false, pending: true, models: [], url: badUrl }),
    );
    const actions = usePanelActions(
      (e) => events.push(e),
      "work",
      undefined,
      false,
      () => {},
    );
    await actions.run("login");
    fetchMock.mock.restore();
    assert.equal(closed, true);
    assert.ok(
      events.some(
        (e) =>
          typeof e === "object" &&
          e !== null &&
          "type" in e &&
          e.type === "failed" &&
          "error" in e &&
          e.error === "INVALID_REQUEST",
      ),
    );
  }

  // 2) Blocked popup returns POPUP error.
  {
    const events: unknown[] = [];
    Object.defineProperty(globalThis, "window", {
      value: { location: { href: "http://127.0.0.1:3080/" }, open: () => null },
      configurable: true,
    });
    const actions = usePanelActions(
      (e) => events.push(e),
      "work",
      undefined,
      false,
      () => {},
    );
    await actions.run("login");
    assert.ok(
      events.some(
        (e) =>
          typeof e === "object" &&
          e !== null &&
          "type" in e &&
          e.type === "failed" &&
          "error" in e &&
          e.error === "POPUP",
      ),
    );
  }

  // 3) retrySeconds boundary filtering on run() and batch() + verified stripped in batch progress.
  for (const [raw, expected] of [
    [0, undefined],
    [-1, undefined],
    [1.5, undefined],
    ["10", undefined],
    [Number.MAX_SAFE_INTEGER + 1, undefined],
    [12, 12],
  ] as const) {
    const events: Array<{ type?: string; retrySeconds?: unknown }> = [];
    const fetchMock = t.mock.method(globalThis, "fetch", async () =>
      Response.json(
        { error: "RATE_LIMIT", retrySeconds: raw },
        { status: 429 },
      ),
    );
    const actions = usePanelActions(
      (e) => events.push(e as { type?: string; retrySeconds?: unknown }),
      "work",
      undefined,
      false,
      () => {},
    );
    await actions.run("status");
    fetchMock.mock.restore();
    const failed = events.find((e) => e.type === "failed");
    assert.equal(failed?.retrySeconds, expected);
  }

  const batchEvents: Array<{
    type?: string;
    data?: { verified?: unknown };
    retrySeconds?: unknown;
  }> = [];
  let count = 0;
  const fetchMock = t.mock.method(globalThis, "fetch", async () => {
    count++;
    if (count === 1)
      return Response.json({
        accountId: "work",
        connected: true,
        pending: false,
        models: [],
        verified: true,
      });
    return Response.json({
      accountId: "work",
      connected: true,
      pending: false,
      models: [],
      error: "RATE_LIMIT",
      retrySeconds: 1.5,
    });
  });
  const actions = usePanelActions(
    (e) => batchEvents.push(e as (typeof batchEvents)[number]),
    "work",
    undefined,
    false,
    () => {},
  );
  const progress: number[] = [];
  const ok = await actions.batch(
    { kind: "text", ids: ["a", "b"], maximum: 2 },
    "ctx",
    new AbortController().signal,
    (n) => progress.push(n),
  );
  fetchMock.mock.restore();
  assert.equal(ok, false);
  assert.deepEqual(progress, [1]);
  const midResult = batchEvents.find((e) => e.type === "result");
  assert.equal(midResult?.data?.verified, undefined);
  const batchFailed = batchEvents.find((e) => e.type === "failed");
  assert.equal(batchFailed?.retrySeconds, undefined);
});

test("the panel uses light status reads and explicitly requests lists only for selection", async t => {
  const modes: string[] = [];
  t.mock.method(globalThis, "fetch", async (_url: string, options: RequestInit) => {
    const headers = new Headers(options.headers);
    modes.push(headers.get("x-connect-action") + "/" + headers.get("x-connect-view"));
    return Response.json({accountId:"work",models:[],connected:true,pending:false});
  });
  const signal = new AbortController().signal;
  await send("status", signal);
  await send("local", signal, "work");
  await send("local", signal, "work", "", "", false, undefined, undefined, "advisors");
  assert.deepEqual(modes, ["status/summary","local/summary","local/advisors"]);
});
