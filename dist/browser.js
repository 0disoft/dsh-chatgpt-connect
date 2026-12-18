import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { win32 } from "node:path";
import { issuer } from "./transport.js";
export function browserCommand(raw, firefox = false, os = process.platform, root = process.env.SystemRoot ?? "C:\\Windows") {
    const url = new URL(raw);
    if (url.origin !== issuer ||
        url.pathname !== "/api/accounts/authorize" ||
        url.username ||
        url.password)
        throw Error("INVALID_REQUEST");
    if (firefox && os === "linux")
        return {
            file: "systemd-run",
            args: [
                "--user",
                "--quiet",
                "--wait",
                "--collect",
                "--description=ChatGPT Connect sign-in",
                "/usr/bin/firefox",
                "--new-tab",
                url.href,
            ],
        };
    if (firefox)
        return {
            file: os === "darwin" ? "/usr/bin/open" : "firefox.exe",
            args: os === "darwin" ? ["-a", "Firefox", url.href] : ["--new-tab", url.href],
        };
    if (os === "win32")
        return {
            file: win32.join(root, "System32", "rundll32.exe"),
            args: ["url.dll,FileProtocolHandler", url.href],
        };
    return {
        file: os === "darwin" ? "/usr/bin/open" : "xdg-open",
        args: [url.href],
    };
}
export async function openBrowser(url, firefox, run = promisify(execFile), os = process.platform) {
    const { file, args } = browserCommand(url, firefox, os);
    const options = {
        windowsHide: true,
        timeout: 20000,
        shell: false,
    };
    try {
        await run(file, args, options);
    }
    catch {
        if (firefox && os === "linux") {
            try {
                await run("firefox", ["--new-tab", args.at(-1)], options);
                return;
            }
            catch { }
        }
        throw Error("BROWSER_FAILED");
    }
}
