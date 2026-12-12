import { existsSync, readFileSync, realpathSync } from "node:fs";
import { dirname, join, resolve, win32, posix } from "node:path";
import { fileURLToPath } from "node:url";
export function candidates(bin, os = process.platform) {
    const path = os === "win32" ? win32 : posix;
    const dir = path.dirname(bin);
    return [
        path.resolve(dir, ".."),
        path.join(dir, "node_modules", "@deepseek-ai", "dsh"),
        path.resolve(dir, "..", "@deepseek-ai", "dsh"),
    ];
}
export function hostRoot(env = process.env, os = process.platform) {
    if (env.DSH_ROOT)
        return resolve(env.DSH_ROOT);
    for (const segment of (env.PATH ?? "")
        .split(os === "win32" ? ";" : ":")
        .filter(Boolean)) {
        const bin = join(segment.replace(/^"(.+)"$/, "$1"), os === "win32" ? "dsh.cmd" : "dsh");
        if (!existsSync(bin))
            continue;
        for (const root of candidates(realpathSync(bin), os)) {
            try {
                if (JSON.parse(readFileSync(join(root, "package.json"), "utf8")).name ===
                    "@deepseek-ai/dsh")
                    return root;
            }
            catch { }
        }
        return undefined;
    }
}
// Resolve the module actually loaded by the running web process, independent of PATH.
export function moduleVersion(url, name) {
    try {
        for (let dir = dirname(fileURLToPath(url)); dir !== dirname(dir); dir = dirname(dir)) {
            const file = join(dir, "package.json");
            if (!existsSync(file))
                continue;
            const pkg = JSON.parse(readFileSync(file, "utf8"));
            if (pkg.name === name &&
                typeof pkg.version === "string" &&
                /^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/.test(pkg.version))
                return pkg.version;
        }
    }
    catch { }
    return undefined;
}
