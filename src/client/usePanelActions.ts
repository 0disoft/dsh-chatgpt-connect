import { runChecks, type Plan } from "./batch.ts";
import {
  panelRequests,
  confirmProfile,
  isDesktop,
  settingsFetch,
  withPanelDeadline,
} from "./requests.ts";
import {
  requestPayload,
  rpcHeaders,
  usesSelectedModel,
  type Action,
  type Reply,
  type PanelArgs,
} from "../plugin/contract.ts";
import { useCallback, useRef, useState, type Dispatch } from "react";
import type { transition } from "./connectionState.ts";
import { publicCode } from "../plugin/errors.ts";
export async function send<A extends Action>(
  op: A,
  owner: AbortSignal,
  accountId = "",
  target = "",
  label = "",
  showAccounts = false,
  since?: number,
  checkContext?: string,
): Promise<Reply<A>> {
  return withPanelDeadline(op, owner, async (signal) => {
    const r = await settingsFetch({
      method: "POST",
      signal,
      headers: rpcHeaders(op, showAccounts, since),
      body: JSON.stringify(
        requestPayload(
          op,
          accountId,
          target,
          label,
          showAccounts,
          since,
          checkContext,
        ),
      ),
      cache: "no-store",
      redirect: "error",
    });
    if (
      r.status === 404 ||
      !r.headers.get("content-type")?.includes("application/json")
    )
      throw Error("UNAVAILABLE");
    const data = await r.json();
    if (!r.ok)
      throw Object.assign(Error(data.error || "HOST"), {
        retrySeconds: data.retrySeconds,
      });
    return data;
  });
}
export function usePanelActions(
  dispatch: Dispatch<Parameters<typeof transition>[1]>,
  accountId: string | undefined,
  modelId: string | undefined,
  managing: boolean,
  choose: (id: string) => void,
) {
  const [requests] = useState(panelRequests);
  const failures = useRef(0);
  const authTab = useRef<Window | null>(null);
  const context = useRef({ accountId, modelId, managing });
  context.current = { accountId, modelId, managing };
  const run = useCallback(
    async function run(...args: PanelArgs) {
      const [op, quiet = false, target = "", label = ""] = args;
      const { accountId, modelId, managing } = context.current;
      const signal = requests.start(quiet);
      if (!signal) return;
      if (!quiet) {
        dispatch({ type: "begin", op });
      }
      let popup: Window | null = null;
      try {
        if (op === "cancel") {
          authTab.current?.close();
          authTab.current = null;
        }
        const signingIn = ["login", "add", "reconnect"].includes(op);
        if (signingIn && !isDesktop()) {
          popup = window.open("about:blank", "_blank");
          if (!popup) throw Error("POPUP");
          popup.opener = null;
          authTab.current = popup;
        }
        let data = await send(
          op,
          signal,
          accountId,
          usesSelectedModel(op) ? modelId : target,
          label,
          managing || op === "accounts",
        );
        if (data.switched) {
          data = await confirmProfile(data.switched, signal, (readSignal) =>
            send("status", readSignal, "", "", "", true),
          );
        }
        if (signal.aborted) {
          popup?.close();
          return;
        }
        failures.current = 0;
        if (signingIn && data.url) {
          const url = new URL(data.url);
          if (url.origin !== "https://auth.openai.com" ||
              url.pathname !== "/api/accounts/authorize" || url.username || url.password)
            throw Error("INVALID_REQUEST");
          // Electron denies blank windows and forwards HTTPS links to the OS.
          if (popup) popup.location.replace(url.href);
          else window.open(url.href, "_blank", "noopener,noreferrer");
        } else {
          popup?.close();
        }
        delete data.url;
        dispatch({ type: "result", op, data, quiet });
        if (op === "configure" && !data.error) choose(target);
        return true;
      } catch (e) {
        popup?.close();
        if (!signal.aborted) {
          failures.current++;
          const wait =
            e instanceof Error && "retrySeconds" in e
              ? e.retrySeconds
              : undefined;
          dispatch({
            type: "failed",
            error: publicCode(e),
            retrySeconds:
              typeof wait === "number" && Number.isSafeInteger(wait) && wait > 0
                ? wait
                : undefined,
          });
        }
      } finally {
        if (requests.finish(signal) && !quiet) dispatch({ type: "end" });
      }
    },
    [requests, dispatch, choose],
  );
  const batch = useCallback(
    async function batch(
      plan: Plan,
      checkContext: string,
      caller: AbortSignal,
      progress: (n: number) => void,
    ) {
      const { accountId, managing } = context.current;
      const owner = requests.start(false);
      if (!owner) return false;
      const signal = AbortSignal.any([owner, caller]);
      const op = plan.kind === "tool" ? "test-tool" : "test";
      dispatch({ type: "begin", op });
      try {
        await runChecks(
          plan,
          signal,
          (action, id) =>
            send(
              action,
              signal,
              accountId,
              id,
              "",
              managing,
              undefined,
              checkContext,
            ),
          (data, n) => {
            dispatch({
              type: "result",
              op: "local",
              data: { ...data, verified: undefined },
              quiet: false,
            });
            progress(n);
          },
        );
        return true;
      } catch (error) {
        if (!signal.aborted)
          dispatch({
            type: "failed",
            error: publicCode(error),
            retrySeconds:
              error instanceof Error &&
              "retrySeconds" in error &&
              typeof error.retrySeconds === "number"
                ? error.retrySeconds
                : undefined,
          });
        return false;
      } finally {
        if (requests.finish(owner)) dispatch({ type: "end" });
      }
    },
    [requests, dispatch],
  );
  return { requests, failures, run, batch };
}
