import { acceptsHost } from "./harness.js";
import valid from "semver/functions/valid.js";
const repo = "0disoft/dsh-chatgpt-connect";
const project = "https://github.com/" + repo;
function stable(v) {
    if (typeof v !== "string" ||
        !/^(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})\.(0|[1-9]\d{0,8})$/.test(v))
        throw Error("UPDATE_INVALID");
    return v.split(".").map(Number);
}
export async function checkUpdate(installed, host, send = fetch) {
    const deadline = AbortSignal.timeout(12000);
    async function get(url) {
        const r = await send(url, {
            signal: deadline,
            redirect: "error",
            credentials: "omit",
            headers: { accept: "application/json" },
        });
        if (!r.ok || !r.body) {
            void r.body?.cancel().catch(() => { });
            throw Error("UPDATE_UNAVAILABLE");
        }
        const chunks = [];
        let size = 0;
        for await (const chunk of r.body) {
            size += chunk.length;
            if (size > 2097152)
                throw Error("UPDATE_INVALID");
            chunks.push(chunk);
        }
        return JSON.parse(Buffer.concat(chunks).toString());
    }
    try {
        const release = await get("https://api.github.com/repos/" + repo + "/releases/latest");
        const latest = release.tag_name?.slice(1);
        const a = stable(installed), b = stable(latest);
        const notes = project + "/releases/tag/v" + latest;
        if (release.draft !== false ||
            release.prerelease !== false ||
            release.tag_name !== "v" + latest ||
            release.html_url !== notes)
            throw Error("UPDATE_INVALID");
        const files = release.assets.map((item) => item.name);
        if (!files.includes("SHA256SUMS") ||
            !files.includes("0disoft-dsh-chatgpt-connect-" + latest + ".tgz"))
            throw Error("UPDATE_INVALID");
        const index = await get("https://raw.githubusercontent.com/" + repo + "/main/market/index.json");
        const row = index.plugins
            .find((p) => p.name === "@" + repo)
            ?.versions.find((v) => v.version === latest);
        if (index.format !== 1 ||
            row?.source?.type !== "git" ||
            row.source.url !== project ||
            !/^[a-f0-9]{40}$/.test(row.source.commit) ||
            typeof row.engines?.dsh !== "string")
            throw Error("UPDATE_INVALID");
        const supported = row.engines.dsh.split(" || ");
        if (!supported.every((v) => {
            const version = v.startsWith(">=") ? v.slice(2) : v;
            return valid(version) === version;
        }))
            throw Error("UPDATE_INVALID");
        const difference = b.findIndex((part, i) => part !== a[i]);
        return {
            installed,
            latest,
            updateAvailable: difference !== -1 && b[difference] > a[difference],
            notes,
            supported,
            hostCompatible: host ? acceptsHost(host, row.engines.dsh) : null,
        };
    }
    catch (e) {
        throw Error(e instanceof Error && e.message === "UPDATE_INVALID"
            ? "UPDATE_INVALID"
            : "UPDATE_UNAVAILABLE");
    }
}
