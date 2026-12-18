import type { Catalog } from "./catalog.ts";
import type { account } from "./account.ts";
import {
  publicCode,
  recentDiagnostics,
  type DiagnosticEvent,
  type PublicCode,
} from "./errors.ts";
export type Checks = Record<
  | "installation"
  | "compatibility"
  | "provider"
  | "keyring"
  | "login"
  | "models",
  "ok" | "failed" | "skipped" | "configured" | "unknown"
>;
export function environment() {
  return {
    os: process.platform,
    arch: process.arch,
    node: process.versions.node,
  };
}
export type Report = {
  environment?: ReturnType<typeof environment>;
  harness?: import("./harness.ts").HarnessReport;
  features?: { login: boolean; images: boolean; switching: boolean };
  checks: Checks;
  error?: PublicCode;
  count?: number;
  recent?: DiagnosticEvent[];
};
export async function diagnose(
  host: Pick<Checks, "installation" | "compatibility" | "provider">,
  manager: () => Promise<ReturnType<typeof account>>,
  catalog: Catalog,
  signal?: AbortSignal,
): Promise<Report> {
  const checks: Checks = {
    ...host,
    keyring: "skipped",
    login: "skipped",
    models: "skipped",
  };
  const result: Report = { checks, environment: environment() };
  if (Object.values(host).includes("failed")) result.error = "UNAVAILABLE";
  try {
    checks.keyring = "failed";
    const session = await manager();
    const registered = await session.registered();
    checks.keyring = "ok";
    checks.login = "failed";
    if (!registered || !(await session.status()).connected)
      throw Error("LOGIN_REQUIRED");
    checks.login = "ok";
    checks.models = "failed";
    const snap = await catalog.snapshot(true, signal);
    if (!snap.auth) throw Error("SESSION_CHANGED");
    if (catalog.stale) throw Error("STALE");
    result.count = snap.models.length;
    if (!result.count) throw Error("NO_MODELS");
    checks.models = "ok";
  } catch (e) {
    signal?.throwIfAborted();
    result.error ??= publicCode(
      e,
      checks.keyring === "failed" ? "KEYRING" : "UNKNOWN",
    );
  }
  const recent = recentDiagnostics();
  if (recent.length) result.recent = recent;
  return result;
}
