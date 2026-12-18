import { matrix, hostRange } from "./host-policy.js";
import satisfies from "semver/functions/satisfies.js";
export const provider = "chatgpt-connect";
export function attachmentService(source) {
    try {
        const service = source?.();
        if (typeof service?.readImageRequest === "function")
            return service;
    }
    catch {
        // Optional services may be unavailable while the host reloads.
    }
}
export { matrix };
export function acceptsHost(version, range = hostRange) {
    return satisfies(version, range, { includePrerelease: true });
}
export function supportsNestedAuth(version) {
    return !!version && satisfies(version, ">=0.3.0-alpha.0", { includePrerelease: true });
}
export function support(version, interfacesAvailable = true) {
    if (!interfacesAvailable)
        return "unsupported";
    return Object.hasOwn(matrix, version)
        ? matrix[version]
        : "unverified";
}
export function imageLimits(maxBytes) {
    // 0.2 reads maxBytes. 0.3 separates the preferred and hard limits.
    return { maxBytes, maxImageBytes: maxBytes, imageTargetBytes: maxBytes };
}
export function compatibility(service) {
    if (typeof service?.registerAdapter !== "function" ||
        typeof service.listProviders !== "function")
        return "MISSING_LLM_API";
    let providers;
    try {
        providers = service.listProviders();
    }
    catch {
        return "PROVIDER_LIST_UNAVAILABLE";
    }
    if (!Array.isArray(providers) ||
        providers.some((p) => typeof p?.id !== "string"))
        return "INVALID_PROVIDER_LIST";
    if (providers.some((p) => p.id === provider))
        return "ROUTE_OCCUPIED";
    return "READY";
}
// rc.4's desktop host creates a private owner peer outside the DeviceHub.
// Ask Harness to verify its own credential in isolation and match the route peer.
export function authenticatedDesktop(connection, req, owner) {
    const cookie = req.headers.cookie;
    if (!cookie || !/^dsh-desktop-session=[^;\s]+$/.test(cookie))
        return false;
    const result = connection.admit(req);
    return "peer" in result && result.peer === owner;
}
export function admitted(connection, req, peer, isDesktop) {
    // 0.3 provides a distinct authenticated browser peer to the route itself.
    // 0.2 requires explicit admission against the singleton browser peer.
    if (req.headers.authorization)
        return 403;
    if (peer !== undefined) {
        if (peer?.principal?.kind !== "owner" ||
            peer.signal?.aborted ||
            !req.headers.cookie)
            return 403;
    }
    else {
        if (typeof connection?.admit !== "function")
            return 403;
        const check = connection.admit(req);
        if ("rejection" in check)
            return check.rejection;
        if (!check.peer || check.peer !== connection.browserPeer)
            return 403;
    }
    if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress ?? ""))
        return 403;
    if (req.method !== "POST")
        return 405;
    const scheme = "encrypted" in req.socket && req.socket.encrypted ? "https" : "http";
    if (!req.headers.host ||
        !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/i.test(req.headers.host) ||
        (req.headers["sec-fetch-site"] !== undefined &&
            req.headers["sec-fetch-site"] !== "same-origin") ||
        (req.headers.origin === undefined
            ? !peer || req.headers["x-chatgpt-desktop"] !== "1" || !isDesktop?.(peer)
            : req.headers.origin !== scheme + "://" + req.headers.host) ||
        req.headers["x-chatgpt-connect"] !== "1")
        return 403;
    return 200;
}
export function inspectHarness(version, api, runtimeVersion = version) {
    const available = [
        "LlmAdapter",
        "projectToolUpdates",
        "requiredImageOffload",
        "offloadedImageText",
    ].every((key) => typeof api[key] === "function");
    const status = support(version ?? "", available && (!version || version === runtimeVersion));
    return { version: version ?? "unknown", status };
}
export function supported(info) {
    return info.status !== "unsupported" && acceptsHost(info.version);
}
