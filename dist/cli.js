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
import { restoreFlags } from "./restore.js";
import { checkUpdate } from "./update.js";
import { backupLimit, readBackupFile, writeBackupFile } from "./backup.js";
import { csv } from "./export.js";
import { matrix, support, inspectHarness, supported } from "./harness.js";
import { preferences, recorder } from "./preferences.js";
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
const argv = process.argv.slice(2);
const langAt = argv.indexOf("--lang");
const override = langAt >= 0 ? argv.splice(langAt, 2)[1] : undefined;
const t = translator(resolveLocale(override ||
    process.env.LC_ALL ||
    process.env.LC_MESSAGES ||
    process.env.LANG));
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
        catalog.onAttempt = recorder(prefs, binding.accountId, (message) => console.error(message));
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
        console.log(t("모델 검사 통과.", "Model check passed."));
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
            const { labels, statuses, support } = diagnosticLabels(t);
            if (harness)
                console.log("DSH", harness.version, support[harness.status] ?? harness.status);
            for (const key of Object.keys(report.checks))
                console.log(labels[key], statuses[report.checks[key]]);
            if (report.error)
                console.log(report.error, t(hints[report.error][0], hints[report.error][1]));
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
    console.log("dsh-chatgpt-connect account add <id> [--browser|--firefox] | account use <id> | account alias <id> <name> | account remove <id> | account reset\n" +
        t("account use는 CLI 기본값만 바꿉니다. Harness 프로필은 설정에서 전환하세요.", "The account use command sets a CLI preference only. Switch the Harness profile in Settings.") +
        "\ndsh-chatgpt-connect backup <file> [--include-usage] | restore <file> [--only alias,favorites,models,presets,budget,usage] [--merge] [--apply] [--include-usage]\n" +
        t("복원은 기본적으로 미리보기입니다. 병합 시 기존 값을 유지합니다. 사용량은 --include-usage가 필요하며 병합할 수 없습니다.", "Restore previews by default. Merge keeps destination conflicts. Usage requires --include-usage and cannot be merged.") +
        "\n | check-update | accounts | login [--browser|--firefox] | status | logout | forget | compatibility [version] | doctor [--json] | models | usage [--days " +
        usagePeriodLabels.join("|") +
        "] [--format json|csv] | test --model <id> [--tool] | --version [--lang en|ko|zh-Hans|hi|es|fr]\n" +
        t("특정 계정을 지정하려면 --account <id>를 추가하세요.", "Append --account <id> to target a specific registration.") +
        "\n" +
        t("테스트는 플랜 요청 1회, --tool 사용 시 최대 2회를 사용합니다.", "Test uses plan allowance (one request, up to two with --tool)."));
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
            console.log(t("ChatGPT에서 워크스페이스를 선택하고 플랜 사용을 승인하세요. 추론 요청은 보내지 않아요.", "Continue with ChatGPT. Choose your workspace and approve plan usage. No inference will run."));
            if (flag)
                await openBrowser(url, flag === "--firefox");
            else
                console.log(t("브라우저에서 비공개로 여세요.", "Open privately in your browser:"), url);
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
            console.error(t("원격 권한 취소를 확인하지 못했어요. ChatGPT 설정에서 앱 연결을 해제하세요.", "Remote revocation unconfirmed. Disconnect the app in ChatGPT settings."));
            process.exitCode = 1;
        }
    }
}
main()
    .finally(() => prefs.close())
    .catch((e) => {
    const code = publicCode(e);
    console.error(code, t(hints[code][0], hints[code][1]));
    const seconds = retrySeconds(e);
    if (seconds)
        console.error(t("{n}초 후 다시 시도하세요.", "Retry after {n} s.", seconds));
    process.exitCode = 1;
});
