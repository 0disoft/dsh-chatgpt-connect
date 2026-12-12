import type { IncomingMessage } from "node:http";
import type { LlmRuntime } from "@deepseek-ai/dsh-llm";

export const provider = "chatgpt-connect";
export const matrix = {
  "0.2.2-rc.5": "verified",
  "0.3.0-alpha.1": "experimental",
} as const;
export function support(version: string, interfacesAvailable = true) {
  if (!interfacesAvailable) return "unsupported";
  return Object.hasOwn(matrix, version)
    ? matrix[version as keyof typeof matrix]
    : "unverified";
}
export function imageLimits(maxBytes: number) {
  // 0.2 reads maxBytes. 0.3 separates the preferred and hard limits.
  return { maxBytes, maxImageBytes: maxBytes, imageTargetBytes: maxBytes };
}
export function compatibility(
  service:
    Partial<Pick<LlmRuntime, "registerAdapter" | "listProviders">> | undefined,
) {
  if (
    typeof service?.registerAdapter !== "function" ||
    typeof service.listProviders !== "function"
  )
    return "MISSING_LLM_API";
  let providers;
  try {
    providers = service.listProviders();
  } catch {
    return "PROVIDER_LIST_UNAVAILABLE";
  }
  if (
    !Array.isArray(providers) ||
    providers.some((p) => typeof p?.id !== "string")
  )
    return "INVALID_PROVIDER_LIST";
  if (providers.some((p) => p.id === provider)) return "ROUTE_OCCUPIED";
  return "READY";
}

export type WebPeer = { principal?: { kind: string }; signal?: AbortSignal };
export type Connection = {
  browserPeer: object;
  admit(req: IncomingMessage): { peer: object } | { rejection: number };
};
export function admitted(
  connection: Connection,
  req: IncomingMessage,
  peer?: WebPeer,
) {
  // 0.3 provides a distinct authenticated browser peer to the route itself.
  // 0.2 requires explicit admission against the singleton browser peer.
  if (req.headers.authorization) return 403;
  if (peer !== undefined) {
    if (
      peer?.principal?.kind !== "owner" ||
      peer.signal?.aborted ||
      !req.headers.cookie
    )
      return 403;
  } else {
    if (typeof connection?.admit !== "function") return 403;
    const check = connection.admit(req);
    if ("rejection" in check) return check.rejection;
    if (!check.peer || check.peer !== connection.browserPeer) return 403;
  }
  if (
    !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
      req.socket.remoteAddress ?? "",
    )
  )
    return 403;
  if (req.method !== "POST") return 405;
  const scheme =
    "encrypted" in req.socket && req.socket.encrypted ? "https" : "http";
  if (
    !req.headers.host ||
    !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::[0-9]+)?$/i.test(
      req.headers.host,
    ) ||
    (req.headers["sec-fetch-site"] !== undefined &&
      req.headers["sec-fetch-site"] !== "same-origin") ||
    req.headers.origin !== scheme + "://" + req.headers.host ||
    req.headers["x-chatgpt-connect"] !== "1"
  )
    return 403;
  return 200;
}

export function inspectHarness(
  version: string | undefined,
  api: Record<string, unknown>,
  runtimeVersion = version,
) {
  const available = [
    "LlmAdapter",
    "projectToolUpdates",
    "requiredImageOffload",
    "offloadedImageText",
  ].every((key) => typeof api[key] === "function");
  const status = support(
    version ?? "",
    available && (!version || version === runtimeVersion),
  );
  return { version: version ?? "unknown", status };
}
export type HarnessReport = ReturnType<typeof inspectHarness>;
export function supported(info: HarnessReport) {
  return info.status === "verified" || info.status === "experimental";
}
