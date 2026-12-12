#!/usr/bin/env node
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { account } from "./account.js";
import { keyring } from "./vault.js";
async function main() {
    const [command, flag] = process.argv.slice(2);
    if (!["login", "status", "logout", "forget"].includes(command) ||
        (flag && !(command === "login" && flag === "--firefox"))) {
        console.log("dsh-chatgpt-connect login [--firefox] | status | logout | forget");
        return;
    }
    const session = account(await keyring());
    if (command === "login") {
        const abort = new AbortController();
        process.once("SIGINT", () => abort.abort());
        const result = await session.login(async (url) => {
            console.log("Continue with ChatGPT. Choose your workspace and approve plan usage. No inference will run.");
            if (flag === "--firefox") {
                await promisify(execFile)("systemd-run", [
                    "--user",
                    "--quiet",
                    "--wait",
                    "--collect",
                    "--description=ChatGPT Connect sign-in",
                    "/usr/bin/firefox",
                    "--new-tab",
                    url,
                ], { timeout: 20000 });
            }
            else
                console.log("Open privately in your browser:", url);
        }, abort.signal);
        console.log(JSON.stringify(result));
    }
    else if (command === "status")
        console.log(JSON.stringify(await session.status()));
    else {
        const result = await session.logout(command === "forget");
        console.log(JSON.stringify(result));
        if (result.revoked === false) {
            console.error("Remote revocation unconfirmed. Disconnect the app in ChatGPT settings.");
            process.exitCode = 1;
        }
    }
}
main().catch((e) => {
    const safe = [
        "LOGIN_TIMEOUT",
        "LOGIN_CANCELLED",
        "ALREADY_CONNECTED",
        "CONSENT_INCOMPLETE",
        "SESSION_CHANGED",
        "SESSION_BUSY",
        "LOGIN_REQUIRED",
        "ACCOUNT_MISMATCH",
        "INVALID_CLIENT",
        "EXCHANGE_FAILED",
        "REFRESH_FAILED",
        "REVOCATION_UNCONFIRMED",
        "TOKEN_INVALID",
        "PLAN_NOT_GRANTED",
        "IDENTITY",
        "VAULT_INVALID",
    ];
    console.error(safe.includes(e.message)
        ? e.message
        : "Sign-in or keyring operation failed. Check the browser, network and OS keyring.");
    process.exitCode = 1;
});
