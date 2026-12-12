#!/usr/bin/env node
var __rewriteRelativeImportExtension = (this && this.__rewriteRelativeImportExtension) || function (path, preserveJsx) {
    if (typeof path === "string" && /^\.\.?\//.test(path)) {
        return path.replace(/\.(tsx)$|((?:\.d)?)((?:\.[^./]+?)?)\.([cm]?)ts$/i, function (m, tsx, d, ext, cm) {
            return tsx ? preserveJsx ? ".jsx" : ".js" : d && (!ext || !cm) ? m : (d + ext + "." + cm.toLowerCase() + "js");
        });
    }
    return path;
};
import { usagePeriodLabels, defaultUsageDays } from "./usage-period.js";
import { restoreFlags } from "./restore.js";
import { checkUpdate } from "./update.js";
import { backupLimit, readBackupFile, writeBackupFile } from "./backup.js";
import { csv } from "./export.js";
import { matrix, support, inspectHarness, supported } from "./harness.js";
import { preferences } from "./preferences.js";
import { hostRoot, moduleVersion } from "./platform.js";
import { openBrowser } from "./browser.js";
import { registration, selection } from "./registry.js";
import { registeredIds, slotId } from "./vault.js";
import { createRequire, registerHooks } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { hints, publicCode, retrySeconds } from "./errors.js";
import { environment, diagnose } from "./doctor.js";
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const language = (process.env.LC_ALL ||
    process.env.LC_MESSAGES ||
    process.env.LANG ||
    "").startsWith("ko")
    ? 0
    : 1;
const root = dirname(fileURLToPath(import.meta.url));
const pkg = json(join(root, basename(root) === "dist" ? ".." : "../..", "package.json"));
function profileDirectory() {
    for (let dir = root; dir !== dirname(dir); dir = dirname(dir)) {
        if (basename(dirname(dir)) === "profiles" &&
            existsSync(join(dir, "package.json")))
            return dir;
    }
}
// Use DSH's patch composition and refuse to guess when the profile cannot be read.
const prefs = preferences(undefined, true);
const selectionKey = () => profileDirectory() ?? "standalone";
async function selected(explicit) {
    if (explicit !== undefined)
        return registration(explicit);
    const saved = prefs.cli(selectionKey());
    if (saved !== undefined) {
        const binding = registration(saved);
        if (!(await (await binding.manager()).registered()))
            throw Error("ACCOUNT_REMOVED");
        return binding;
    }
    const profile = profileDirectory();
    if (!profile)
        return registration("default");
    try {
        const host = hostRoot();
        if (!host)
            throw Error("UNAVAILABLE");
        const anchor = join(host, "package.json");
        if (json(anchor).name !== "@deepseek-ai/dsh")
            throw Error("UNAVAILABLE");
        const boot = await import(__rewriteRelativeImportExtension(pathToFileURL(createRequire(anchor).resolve("@deepseek-ai/dsh-app-boot"))
            .href));
        const loaded = boot.loadProfileDirectory("dsh", profile, anchor);
        const entries = boot.composeEntries([
            ...loaded.layers.map((layer) => layer.patches),
            loaded.patches,
        ]);
        const rows = entries.filter((entry) => entry.id === "chatgpt-connect");
        const row = rows[0];
        const config = row?.config === undefined ? {} : row.config;
        if (rows.length !== 1 ||
            row.name !== pkg.name ||
            row.disabled ||
            !config ||
            typeof config !== "object" ||
            Array.isArray(config) ||
            (config.mode !== undefined &&
                !["account", "profile"].includes(config.mode)))
            throw Error("UNAVAILABLE");
        return registration(selection(config));
    }
    catch (e) {
        throw Error(publicCode(e, "UNAVAILABLE"));
    }
}
async function diagnostics(command, args, explicit) {
    let harness;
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
        if (typeof dsh.version !== "string" ||
            !/^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/i.test(dsh.version))
            throw Error("UNAVAILABLE");
        harness = { version: dsh.version, status: support(dsh.version) };
        if (harness.status === "unverified")
            throw Error("UNAVAILABLE");
        const llm = pathToFileURL(createRequire(path).resolve("@deepseek-ai/dsh-llm")).href;
        registerHooks({
            resolve(id, ctx, next) {
                return id === "@deepseek-ai/dsh-llm"
                    ? { url: llm, shortCircuit: true }
                    : next(id, ctx);
            },
        });
        const api = await import(__rewriteRelativeImportExtension(llm));
        const info = inspectHarness(dsh.version, api, moduleVersion(llm, "@deepseek-ai/dsh-llm") ?? "unknown");
        harness = info;
        if (!supported(info))
            throw Error("UNAVAILABLE");
        const { Catalog } = await import("./catalog.js");
        host.compatibility = "ok";
        if (profileDirectory())
            host.provider = "failed";
        const binding = await selected(explicit);
        host.provider = profileDirectory() && !explicit ? "configured" : "unknown";
        const catalog = new Catalog(binding.session);
        catalog.onDiscovery = (models) => prefs.observeCatalog(binding.accountId, models);
        catalog.options = () => prefs.options(binding.accountId);
        catalog.onAttempt = (model, attempt) => prefs.record(binding.accountId, model, attempt);
        if (command === "doctor")
            return print(await diagnose(host, binding.manager, catalog));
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
            error: publicCode(e, "UNAVAILABLE"),
        });
    }
    function print(report) {
        const data = {
            version: pkg.version,
            harness,
            ...report,
            environment: environment(),
        };
        if (args.includes("--json"))
            console.log(JSON.stringify(data));
        else {
            console.log("ChatGPT Connect", pkg.version, data.environment);
            if (harness)
                console.log("DSH", harness.version, harness.status);
            for (const [key, value] of Object.entries(report.checks))
                console.log(key, value);
            if (report.error)
                console.log(report.error, hints[report.error][language]);
        }
        if (report.error)
            process.exitCode = 1;
    }
}
function validLoginArgs(args) {
    return (!args.length ||
        (args.length === 1 && ["--firefox", "--browser"].includes(args[0])));
}
async function main() {
    const [command, ...args] = process.argv.slice(2);
    let explicit;
    const at = args.indexOf("--account");
    if (at >= 0) {
        explicit = slotId(args[at + 1]);
        args.splice(at, 2);
        if (args.includes("--account"))
            throw Error("INVALID_ACCOUNT");
    }
    if (command === "check-update" && !args.length && !explicit) {
        const dir = hostRoot();
        let host;
        try {
            if (dir)
                host = json(join(dir, "package.json")).version;
        }
        catch { }
        return console.log(JSON.stringify(await checkUpdate(pkg.version, host), null, 2));
    }
    if (command === "backup" || command === "restore") {
        const [file, ...flags] = args;
        if (!file || file.startsWith("-"))
            throw Error("INVALID_REQUEST");
        const { usage, apply, options } = restoreFlags(command, flags);
        const { accountId } = await selected(explicit);
        if (command === "backup") {
            const text = JSON.stringify(prefs.backup(accountId, usage), null, 2) + "\n";
            if (Buffer.byteLength(text) > backupLimit)
                throw Error("INVALID_BACKUP");
            try {
                writeBackupFile(file, text);
            }
            catch {
                throw Error("BACKUP_IO");
            }
            return console.log(JSON.stringify({ accountId, exported: true, usage }));
        }
        let input;
        try {
            input = readBackupFile(file);
        }
        catch {
            throw Error("INVALID_BACKUP");
        }
        return console.log(JSON.stringify({
            accountId,
            ...prefs.restore(accountId, input, apply, usage, options),
        }));
    }
    if (command === "accounts" && !args.length && !explicit)
        return console.log(JSON.stringify(await registeredIds()));
    if (command === "account" && !explicit) {
        const [action, id, ...rest] = args;
        if (action === "reset" && args.length === 1) {
            prefs.resetCli(selectionKey());
            return console.log(JSON.stringify({ reset: true }));
        }
        const target = slotId(id);
        if (action === "add" && validLoginArgs(rest)) {
            if (await (await registration(target).manager()).registered())
                throw Error("ACCOUNT_EXISTS");
            return runSession("login", target, rest[0]);
        }
        else if (action === "remove" && !rest.length) {
            return runSession("forget", target);
        }
        else if (action === "alias" && rest.length === 1) {
            if (!(await (await registration(target).manager()).registered()))
                throw Error("LOGIN_REQUIRED");
            const { alias } = prefs.rename(target, rest[0]);
            return console.log(JSON.stringify({ accountId: target, alias }));
        }
        else if (action === "use" && !rest.length) {
            if (!(await (await registration(target).manager()).status()).connected)
                throw Error("LOGIN_REQUIRED");
            prefs.selectCli(selectionKey(), target);
            return console.log(JSON.stringify({ cliAccount: target }));
        }
        else
            throw Error("INVALID_REQUEST");
    }
    const [flag] = args;
    if (command === "usage") {
        let days = defaultUsageDays, format = "json";
        const seen = new Set();
        for (let i = 0; i < args.length; i += 2) {
            const key = args[i], v = args[i + 1];
            if (seen.has(key))
                throw Error("INVALID_REQUEST");
            seen.add(key);
            if (key === "--days" && usagePeriodLabels.includes(v))
                days = Number(v);
            else if (key === "--format" && ["json", "csv"].includes(v))
                format = v;
            else
                throw Error("INVALID_REQUEST");
        }
        const { accountId } = await selected(explicit);
        const data = prefs.usage(accountId, days);
        if (format === "csv") {
            process.stdout.write(csv(data));
            return;
        }
        return console.log(JSON.stringify({ accountId, ...data }, null, 2));
    }
    if (command === "compatibility" && args.length <= 1) {
        const dir = hostRoot();
        if (!args.length && !dir)
            throw Error("UNAVAILABLE");
        const version = args[0] ?? json(join(dir, "package.json")).version;
        const status = support(version);
        console.log(JSON.stringify({ version, status, matrix }));
        if (status === "unverified")
            process.exitCode = 1;
        return;
    }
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
        return diagnostics(command, args, explicit);
    if (command === "login" && validLoginArgs(args))
        return runSession(command, explicit, flag);
    if (!args.length &&
        (command === "status" || command === "logout" || command === "forget"))
        return runSession(command, explicit);
    console.log("dsh-chatgpt-connect account add <id> [--browser|--firefox] | account use <id> | account alias <id> <name> | account remove <id> | account reset\nThe account use command sets a CLI preference only. Switch the Harness profile in Settings.\ndsh-chatgpt-connect backup <file> [--include-usage] | restore <file> [--only alias,favorites,models,presets,budget,usage] [--merge] [--apply] [--include-usage]\nRestore previews by default. Merge keeps destination conflicts. Usage requires --include-usage and cannot be merged.\n | check-update | accounts | login [--browser|--firefox] | status | logout | forget | compatibility [version] | doctor [--json] | models | usage [--days " +
        usagePeriodLabels.join("|") +
        "] [--format json|csv] | test --model <id> [--tool] | --version\nAppend --account <id> to target a specific registration.\nTest uses plan allowance (one request, up to two with --tool).");
    if (command && command !== "--help")
        process.exitCode = 2;
}
async function runSession(command, explicit, flag) {
    const binding = await selected(explicit);
    const session = await binding.manager();
    if (command === "login") {
        const abort = new AbortController();
        process.once("SIGINT", () => abort.abort());
        const result = await session.login(async (url) => {
            console.log("Continue with ChatGPT. Choose your workspace and approve plan usage. No inference will run.");
            if (flag)
                await openBrowser(url, flag === "--firefox");
            else
                console.log("Open privately in your browser:", url);
        }, abort.signal);
        console.log(JSON.stringify(result));
    }
    else if (command === "status")
        console.log(JSON.stringify({
            ...(binding.accountId === "default"
                ? {}
                : { accountId: binding.accountId }),
            ...(await session.status()),
        }));
    else {
        const result = await session.logout(command === "forget");
        if (command === "forget")
            prefs.forget(binding.accountId);
        console.log(JSON.stringify(result));
        if (result.revoked === false) {
            console.error("Remote revocation unconfirmed. Disconnect the app in ChatGPT settings.");
            process.exitCode = 1;
        }
    }
}
main()
    .finally(() => prefs.close())
    .catch((e) => {
    const code = publicCode(e);
    console.error(code, hints[code][language]);
    const seconds = retrySeconds(e);
    if (seconds)
        console.error(language === 0
            ? seconds + "초 후 다시 시도하세요."
            : "Retry after " + seconds + " s.");
    process.exitCode = 1;
});
