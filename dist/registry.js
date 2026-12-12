import { account } from "./account.js";
import { keyring, slotId } from "./vault.js";
// A named account requires a distinct mode so older plugins disable the route
// on rollback instead of silently spending the default account's allowance.
export function selection(config) {
    const mode = config.mode === undefined ? "account" : config.mode;
    if (mode === "profile") {
        const id = slotId(config.accountId);
        if (id === "default")
            throw Error("INVALID_ACCOUNT");
        return id;
    }
    if (typeof mode !== "string" ||
        !["account", "mock", "disconnected"].includes(mode))
        throw Error("INVALID_MODE");
    if (config.accountId !== undefined)
        throw Error("INVALID_ACCOUNT");
    return "default";
}
// Bind once per plugin activation. No mutable process-wide current account.
export function registration(id, dir) {
    const accountId = slotId(id);
    const manager = async () => account(await keyring(dir, accountId));
    return Object.freeze({
        accountId,
        credential: ("dsh-chatgpt-connect/" + accountId),
        manager,
        session: async (rejected) => (await manager()).session(rejected),
    });
}
