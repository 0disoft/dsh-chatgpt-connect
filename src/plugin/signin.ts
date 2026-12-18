import type { AuthorizationService } from "@deepseek-ai/dsh-authorization";
import { publicCode } from "./errors.ts";
import { registration, type Binding } from "./registry.ts";
export function signIn(
  auth: Pick<AuthorizationService, "begin" | "cancel">,
  key: Binding["credential"],
  panel?: { id: string; dir?: string },
  onComplete?: () => void,
) {
  let additional: AbortController | undefined;
  let adding: string | undefined;
  function cancel() {
    if (additional) additional.abort();
    else if (pending) auth.cancel(key);
  }
  async function add(id: string, reconnect: boolean) {
    if (pending) throw Error("INVALID_REQUEST");
    if (!panel || panel.id === id) throw Error("INVALID_ACCOUNT");
    const other = await registration(id, panel.dir).manager();
    if ((await other.registered()) !== reconnect)
      throw Error(reconnect ? "SESSION_CHANGED" : "ACCOUNT_EXISTS");
    if (pending) throw Error("INVALID_REQUEST");
    pending = true;
    adding = id;
    lastError = undefined;
    const controller = (additional = new AbortController());
    return new Promise<string | undefined>((resolve) => {
      void other
        .login((url) => {
          resolve(url);
        }, controller.signal)
        .catch((e) => {
          lastError = publicCode(e, "SIGN_IN");
        })
        .finally(() => {
          additional = undefined;
          adding = undefined;
          pending = false;
          onComplete?.();
          resolve(undefined);
        });
    });
  }
  let pending = false,
    lastError: string | undefined;
  function login() {
    if (pending) throw Error("INVALID_REQUEST");
    pending = true;
    lastError = undefined;
    return new Promise<string | undefined>((resolve) => {
      const run = async () =>
        auth.begin({
          key,
          interaction: {
            notify(notice) {
              if (
                notice.url &&
                new URL(notice.url).origin === "https://auth.openai.com"
              )
                resolve(notice.url);
            },
            async prompt() {
              throw Error("Unexpected login prompt");
            },
          },
        });
      void run()
        .then(
          (outcome) => {
            if (outcome.status === "cancelled") lastError = "LOGIN_CANCELLED";
          },
          (e) => {
            lastError = publicCode(e, "SIGN_IN");
          },
        )
        .finally(() => {
          pending = false;
          onComplete?.();
          resolve(undefined);
        });
    });
  }
  return {
    login,
    add,
    cancel,
    get pending() {
      return pending;
    },
    get adding() {
      return adding;
    },
    get error() {
      return lastError;
    },
    reset() {
      lastError = undefined;
    },
  };
}
