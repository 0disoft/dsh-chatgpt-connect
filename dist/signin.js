import { publicCode } from "./errors.js";
import { registration } from "./registry.js";
export function signIn(auth, key, panel, onComplete) {
    let additional;
    let adding;
    function cancel() {
        if (additional)
            additional.abort();
        else if (pending)
            auth.cancel(key);
    }
    async function add(id, reconnect) {
        if (pending)
            throw Error("INVALID_REQUEST");
        if (!panel || panel.id === id)
            throw Error("INVALID_ACCOUNT");
        const other = await registration(id, panel.dir).manager();
        if ((await other.registered()) !== reconnect)
            throw Error(reconnect ? "SESSION_CHANGED" : "ACCOUNT_EXISTS");
        if (pending)
            throw Error("INVALID_REQUEST");
        pending = true;
        adding = id;
        lastError = undefined;
        const controller = (additional = new AbortController());
        return new Promise((resolve) => {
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
    let pending = false, lastError;
    function login() {
        if (pending)
            throw Error("INVALID_REQUEST");
        pending = true;
        lastError = undefined;
        return new Promise((resolve) => {
            const run = async () => auth.begin({
                key,
                interaction: {
                    notify(notice) {
                        if (notice.url &&
                            new URL(notice.url).origin === "https://auth.openai.com")
                            resolve(notice.url);
                    },
                    async prompt() {
                        throw Error("Unexpected login prompt");
                    },
                },
            });
            void run()
                .then((outcome) => {
                if (outcome.status === "cancelled")
                    lastError = "LOGIN_CANCELLED";
            }, (e) => {
                lastError = publicCode(e, "SIGN_IN");
            })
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
