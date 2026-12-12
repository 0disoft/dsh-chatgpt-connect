#!/usr/bin/env node
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { account } from "./account.js";
import { keyring } from "./vault.js";
import { createRequire, registerHooks } from "node:module";
import { readFileSync, realpathSync, existsSync } from "node:fs";
import { basename, dirname, join, delimiter, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { hints, publicCode } from "./errors.js";
import { diagnose } from "./doctor.js";
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const language = (process.env.LC_ALL ||
    process.env.LC_MESSAGES ||
    process.env.LANG ||
    "").startsWith("ko")
    ? 0
    : 1;
const root = dirname(fileURLToPath(import.meta.url));
const pkg = json(join(root, basename(root) === "dist" ? ".." : "../..", "package.json"));
// DSH injects the optional peer into its process, but a profile's .bin does not.
function hostRoot() {
    if (process.env.DSH_ROOT)
        return resolve(process.env.DSH_ROOT);
    for (const dir of (process.env.PATH ?? "").split(delimiter).filter(Boolean)) {
        const bin = join(dir, process.platform === "win32" ? "dsh.cmd" : "dsh");
        if (existsSync(bin)) {
            const path = dirname(realpathSync(bin));
            return process.platform === "win32"
                ? join(path, "node_modules/@deepseek-ai/dsh")
                : resolve(path, "..");
        }
    }
}
function profile() {
    for (let dir = root; dir !== dirname(dir); dir = dirname(dir)) {
        if (basename(dirname(dir)) !== "profiles")
            continue;
        const row = json(join(dir, "package.json"));
        return row.dsh?.profile?.bundles?.includes(pkg.name)
            ? "configured"
            : "failed";
    }
    return "unknown";
}
async function diagnostics(command, args) {
    const host = {
        installation: "failed",
        compatibility: "skipped",
        provider: "unknown",
    };
    try {
        const dir = hostRoot();
        if (!dir)
            throw Error("UNAVAILABLE");
        const path = join(dir, "package.json");
        const dsh = json(path);
        if (dsh.name !== "@deepseek-ai/dsh")
            throw Error("UNAVAILABLE");
        host.installation = "ok";
        host.compatibility = "failed";
        if (!pkg.engines.dsh.split(" || ").includes(dsh.version))
            throw Error("UNAVAILABLE");
        const llm = pathToFileURL(createRequire(path).resolve("@deepseek-ai/dsh-llm")).href;
        registerHooks({
            resolve(id, ctx, next) {
                return id === "@deepseek-ai/dsh-llm"
                    ? { url: llm, shortCircuit: true }
                    : next(id, ctx);
            },
        });
        const { Catalog } = await import("./catalog.js");
        host.compatibility = "ok";
        host.provider = profile();
        const catalog = new Catalog();
        if (command === "doctor")
            return print(await diagnose(host, async () => account(await keyring()), catalog));
        if (command === "models") {
            const { auth, models } = await catalog.snapshot(true);
            if (!auth)
                throw Error("LOGIN_REQUIRED");
            return console.log(JSON.stringify(models, null, 2));
        }
        const { checkModel } = await import("./check.js");
        if (!(await checkModel(catalog, args[1], args[2] === "--tool")))
            throw Error("MISMATCH");
        console.log("Model check passed.");
    }
    catch (e) {
        if (command !== "doctor")
            throw e;
        print({
            checks: {
                ...host,
                keyring: "skipped",
                login: "skipped",
                models: "skipped",
            },
            error: "UNAVAILABLE",
        });
    }
    function print(report) {
        const data = { version: pkg.version, ...report };
        if (args.includes("--json"))
            console.log(JSON.stringify(data));
        else {
            console.log("ChatGPT Connect", pkg.version);
            for (const [key, value] of Object.entries(report.checks))
                console.log(key, value);
            if (report.error)
                console.log(report.error, hints[report.error][language]);
        }
        if (report.error)
            process.exitCode = 1;
    }
}
async function main() {
    const [command, ...args] = process.argv.slice(2);
    const [flag] = args;
    if (command === "--version" && !args.length)
        return console.log(pkg.version);
    if ((command === "doctor" &&
        (!args.length || (args.length === 1 && flag === "--json"))) ||
        (command === "models" && !args.length) ||
        (command === "test" &&
            flag === "--model" &&
            args[1]?.trim() &&
            !args[1].startsWith("-") &&
            (args.length === 2 || (args.length === 3 && args[2] === "--tool"))))
        return diagnostics(command, args);
    if (!["login", "status", "logout", "forget"].includes(command) ||
        (args.length &&
            !(args.length === 1 && command === "login" && flag === "--firefox"))) {
        console.log("dsh-chatgpt-connect login [--firefox] | status | logout | forget | doctor [--json] | models | test --model <id> [--tool] | --version\nTest uses plan allowance (one request, up to two with --tool).");
        if (command && command !== "--help")
            process.exitCode = 2;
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
    const code = publicCode(e);
    console.error(code, hints[code][language]);
    process.exitCode = 1;
});
