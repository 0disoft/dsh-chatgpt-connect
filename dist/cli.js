#!/usr/bin/env node
var __rewriteRelativeImportExtension = (this && this.__rewriteRelativeImportExtension) || function (path, preserveJsx) {
    if (typeof path === "string" && /^\.\.?\//.test(path)) {
        return path.replace(/\.(tsx)$|((?:\.d)?)((?:\.[^./]+?)?)\.([cm]?)ts$/i, function (m, tsx, d, ext, cm) {
            return tsx ? preserveJsx ? ".jsx" : ".js" : d && (!ext || !cm) ? m : (d + ext + "." + cm.toLowerCase() + "js");
        });
    }
    return path;
};
import { translator, resolveLocale, diagnosticLabels } from "./locale.js";
import { usagePeriodLabels, defaultUsageDays } from "./usage-period.js";
import { restoreSections } from "./contract.js";
import { restoreFlags } from "./restore.js";
import { checkUpdate } from "./update.js";
import { backupLimit, readBackupFile, writeBackupFile } from "./backup.js";
import { csv } from "./export.js";
import { acceptsHost, matrix, support, inspectHarness, supported, } from "./harness.js";
import { clearAccountMetaSafely, preferences, recorder } from "./preferences.js";
import { hostRoot, moduleVersion } from "./platform.js";
import { openBrowser } from "./browser.js";
import { registration, selection } from "./registry.js";
import { registeredIds, slotId } from "./vault.js";
import { createRequire, registerHooks } from "node:module";
import { readFileSync, existsSync, realpathSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { hints, publicCode, retrySeconds } from "./errors.js";
import { environment, diagnose } from "./doctor.js";
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const root = dirname(fileURLToPath(import.meta.url));
const pkg = json(join(root, basename(root) === "dist" ? ".." : "../..", "package.json"));
function defaultProfileDirectory() {
    for (let dir = root; dir !== dirname(dir); dir = dirname(dir)) {
        if (basename(dirname(dir)) === "profiles" &&
            existsSync(join(dir, "package.json")))
            return dir;
    }
}
function validLoginArgs(args) {
    return (!args.length ||
        (args.length === 1 && ["--firefox", "--browser"].includes(args[0])));
}
export async function runCli(rawArgv, deps = {}) {
    const argv = [...rawArgv];
    const env = deps.env ?? process.env;
    const writeOut = deps.stdout ?? ((text) => process.stdout.write(text));
    const writeErr = deps.stderr ?? ((text) => process.stderr.write(text));
    const log = (...parts) => writeOut(parts.map(String).join(" ") + "\n");
    const err = (...parts) => writeErr(parts.map(String).join(" ") + "\n");
    const findHost = deps.hostRoot ?? hostRoot;
    const listRegistered = deps.registeredIds ?? registeredIds;
    const resolveReg = deps.registration ?? registration;
    const resolveUpdate = deps.checkUpdate ?? checkUpdate;
    const launchBrowser = deps.openBrowser ?? openBrowser;
    const profileDirectory = deps.profileDirectory ?? defaultProfileDirectory;
    const langAt = argv.indexOf("--lang");
    const override = langAt >= 0 ? argv.splice(langAt, 2)[1] : undefined;
    const t = translator(resolveLocale(override || env.LC_ALL || env.LC_MESSAGES || env.LANG));
    const ownedPrefs = !deps.prefs;
    const prefs = deps.prefs ?? preferences(undefined, true);
    let exitCode = 0;
    const selectionKey = () => profileDirectory() ?? "standalone";
    // Use DSH's patch composition and refuse to guess when the profile cannot be read.
    async function selected(explicit) {
        if (explicit !== undefined)
            return resolveReg(explicit);
        const saved = prefs.cli(selectionKey());
        if (saved !== undefined) {
            const binding = resolveReg(saved);
            if (!(await (await binding.manager()).registered()))
                throw Error("ACCOUNT_REMOVED");
            return binding;
        }
        const profile = profileDirectory();
        if (!profile)
            return resolveReg("default");
        try {
            const host = findHost();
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
            return resolveReg(selection(config));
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
            const dir = findHost();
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
            if (!acceptsHost(dsh.version))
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
            catalog.checks.store = prefs.probeStore(binding.accountId, dsh.version);
            catalog.onDiscovery = (models) => prefs.observeCatalog(binding.accountId, models);
            catalog.options = () => prefs.options(binding.accountId);
            catalog.onAttempt = recorder(prefs, binding.accountId, (message) => err(message));
            if (command === "doctor")
                return print(await diagnose(host, binding.manager, catalog));
            if (command === "models") {
                const { auth, models } = await catalog.snapshot(true);
                if (!auth)
                    throw Error("LOGIN_REQUIRED");
                return log(JSON.stringify(models, null, 2));
            }
            const { checkModel } = await import("./check.js");
            if (!(await checkModel(catalog, args[1], args[2] === "--tool")))
                throw Error("MISMATCH");
            log(t("cli.verified"));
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
                log(JSON.stringify(data));
            else {
                log("ChatGPT Connect", pkg.version, data.environment);
                const { labels, statuses, support } = diagnosticLabels(t);
                if (harness)
                    log("DSH", harness.version, support[harness.status] ?? harness.status);
                for (const key of Object.keys(report.checks))
                    log(labels[key], statuses[report.checks[key]]);
                if (report.error)
                    log(report.error, t(hints[report.error]));
            }
            if (report.error)
                exitCode = 1;
        }
    }
    async function runSession(command, explicit, flag) {
        const binding = await selected(explicit);
        const session = await binding.manager();
        if (command === "login") {
            const abort = new AbortController();
            const onSigint = () => abort.abort();
            process.once("SIGINT", onSigint);
            try {
                const result = await session.login(async (url) => {
                    log(t("cli.signIn"));
                    if (flag)
                        await launchBrowser(url, flag === "--firefox");
                    else
                        log(t("cli.private"), url);
                }, abort.signal);
                clearAccountMetaSafely(prefs, "cli.accountMeta");
                log(JSON.stringify(result));
            }
            finally {
                process.off("SIGINT", onSigint);
            }
        }
        else if (command === "status")
            log(JSON.stringify({
                ...(binding.accountId === "default"
                    ? {}
                    : { accountId: binding.accountId }),
                ...(await session.status()),
            }));
        else {
            const result = await session.logout(command === "forget");
            try {
                if (command === "forget")
                    prefs.forget(binding.accountId);
                else if (!prefs.advisor(binding.accountId)?.provider)
                    prefs.setAdvisor(binding.accountId);
            }
            finally {
                clearAccountMetaSafely(prefs, "cli.accountMeta");
            }
            log(JSON.stringify(result));
            if (result.revoked === false) {
                err(t("cli.revoke"));
                exitCode = 1;
            }
        }
    }
    try {
        const [command, ...args] = argv;
        if (langAt >= 0 &&
            (!override || override.startsWith("-") || argv.includes("--lang")))
            throw Error("INVALID_REQUEST");
        let explicit;
        const at = args.indexOf("--account");
        if (at >= 0) {
            explicit = slotId(args[at + 1]);
            args.splice(at, 2);
            if (args.includes("--account"))
                throw Error("INVALID_ACCOUNT");
        }
        if (command === "check-update" && !args.length && !explicit) {
            const dir = findHost();
            let host;
            try {
                if (dir)
                    host = json(join(dir, "package.json")).version;
            }
            catch { }
            log(JSON.stringify(await resolveUpdate(pkg.version, host), null, 2));
            return exitCode;
        }
        if (command === "backup" || command === "restore") {
            const [file, ...flags] = args;
            if (!file || file.startsWith("-"))
                throw Error("INVALID_REQUEST");
            const { usage, apply, options } = restoreFlags(command, flags);
            const { accountId } = await selected(explicit);
            if (command === "backup") {
                const data = prefs.backup(accountId, usage);
                let text = JSON.stringify(data, null, 2) + "\n";
                if (Buffer.byteLength(text) > backupLimit) {
                    text = JSON.stringify(data);
                    if (Buffer.byteLength(text) > backupLimit)
                        throw Error("INVALID_BACKUP");
                }
                try {
                    writeBackupFile(file, text);
                }
                catch {
                    throw Error("BACKUP_IO");
                }
                log(JSON.stringify({ accountId, exported: true, usage }));
                return exitCode;
            }
            let input;
            try {
                input = readBackupFile(file);
            }
            catch {
                throw Error("INVALID_BACKUP");
            }
            log(JSON.stringify({
                accountId,
                ...prefs.restore(accountId, input, apply, usage, options),
            }));
            return exitCode;
        }
        if (command === "accounts" && !args.length && !explicit) {
            log(JSON.stringify(await listRegistered()));
            return exitCode;
        }
        if (command === "account" && !explicit) {
            const [action, id, ...rest] = args;
            if (action === "reset" && args.length === 1) {
                prefs.resetCli(selectionKey());
                log(JSON.stringify({ reset: true }));
                return exitCode;
            }
            const target = slotId(id);
            if (action === "add" && validLoginArgs(rest)) {
                if (await (await resolveReg(target).manager()).registered())
                    throw Error("ACCOUNT_EXISTS");
                await runSession("login", target, rest[0]);
                return exitCode;
            }
            else if (action === "remove" && !rest.length) {
                await runSession("forget", target);
                return exitCode;
            }
            else if (action === "alias" && rest.length === 1) {
                if (!(await (await resolveReg(target).manager()).registered()))
                    throw Error("LOGIN_REQUIRED");
                const { alias } = prefs.rename(target, rest[0]);
                log(JSON.stringify({ accountId: target, alias }));
                return exitCode;
            }
            else if (action === "use" && !rest.length) {
                if (!(await (await resolveReg(target).manager()).status()).connected)
                    throw Error("LOGIN_REQUIRED");
                prefs.selectCli(selectionKey(), target);
                log(JSON.stringify({ cliAccount: target }));
                return exitCode;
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
                writeOut(csv(data));
                return exitCode;
            }
            log(JSON.stringify({ accountId, ...data }, null, 2));
            return exitCode;
        }
        if (command === "compatibility" && args.length <= 1) {
            const dir = findHost();
            if (!args.length && !dir)
                throw Error("UNAVAILABLE");
            const version = args[0] ?? json(join(dir, "package.json")).version;
            const status = support(version);
            log(JSON.stringify({
                version,
                status,
                eligible: acceptsHost(version),
                matrix,
            }));
            if (status === "unverified")
                exitCode = 1;
            return exitCode;
        }
        if (command === "--version" && !args.length) {
            log(pkg.version);
            return exitCode;
        }
        if ((command === "doctor" &&
            (!args.length || (args.length === 1 && flag === "--json"))) ||
            (command === "models" && !args.length) ||
            (command === "test" &&
                flag === "--model" &&
                args[1]?.trim() &&
                !args[1].startsWith("-") &&
                (args.length === 2 || (args.length === 3 && args[2] === "--tool")))) {
            await diagnostics(command, args, explicit);
            return exitCode;
        }
        if (command === "login" && validLoginArgs(args)) {
            await runSession(command, explicit, flag);
            return exitCode;
        }
        if (!args.length &&
            (command === "status" || command === "logout" || command === "forget")) {
            await runSession(command, explicit);
            return exitCode;
        }
        log("dsh-chatgpt-connect account add <id> [--browser|--firefox] | account use <id> | account alias <id> <name> | account remove <id> | account reset\n" +
            t("cli.preference") +
            "\ndsh-chatgpt-connect backup <file> [--include-usage] | restore <file> [--only " +
            restoreSections.join(",") +
            "] [--merge] [--apply] [--include-usage]\n" +
            t("cli.restore") +
            "\n | check-update | accounts | login [--browser|--firefox] | status | logout | forget | compatibility [version] | doctor [--json] | models | usage [--days " +
            usagePeriodLabels.join("|") +
            "] [--format json|csv] | test --model <id> [--tool] | --version [--lang en|ko|zh-Hans|hi|es|fr]\n" +
            t("cli.account") +
            "\n" +
            t("cli.cost"));
        if (command && command !== "--help")
            exitCode = 2;
        return exitCode;
    }
    catch (e) {
        const code = publicCode(e);
        err(code, t(hints[code]));
        const seconds = retrySeconds(e);
        if (seconds)
            err(t("cli.retry", seconds));
        return 1;
    }
    finally {
        if (ownedPrefs)
            prefs.close();
    }
}
function isDirectMain() {
    if (!process.argv[1])
        return false;
    try {
        return (realpathSync(process.argv[1]) ===
            realpathSync(fileURLToPath(import.meta.url)));
    }
    catch {
        return false;
    }
}
if (isDirectMain()) {
    runCli(process.argv.slice(2)).then((code) => {
        if (code)
            process.exitCode = code;
    });
}
