import { dayMs, weekDays } from "./usage-period.ts";
// Only these public codes and static recovery hints may cross a diagnostic boundary.
export const hints = {
  RESTORE_CHANGED: "transfer.stale",
  INVALID_BACKUP: "errors.INVALID_BACKUP",
  BACKUP_IO: "errors.BACKUP_IO",
  UPDATE_INVALID: "errors.UPDATE_INVALID",
  UPDATE_UNAVAILABLE: "errors.UPDATE_UNAVAILABLE",
  DATABASE_VERSION: "errors.DATABASE_VERSION",
  ACCOUNT_REMOVED: "errors.ACCOUNT_REMOVED",
  KEYRING_SIZE: "errors.KEYRING_SIZE",
  BROWSER_FAILED: "errors.BROWSER_FAILED",
  PRESET_LIMIT: "errors.PRESET_LIMIT",
  PRESET_EXISTS: "errors.PRESET_EXISTS",
  INVALID_MODEL_OPTIONS: "errors.INVALID_MODEL_OPTIONS",
  TASK_ACTIVE: "errors.TASK_ACTIVE",
  SWITCH_UNAVAILABLE: "errors.SWITCH_UNAVAILABLE",
  INVALID_ALIAS: "errors.INVALID_ALIAS",
  ACCOUNT_EXISTS: "errors.ACCOUNT_EXISTS",
  INVALID_ACCOUNT: "errors.INVALID_ACCOUNT",
  INVALID_MODE: "errors.INVALID_MODE",
  LOGIN_TIMEOUT: "errors.LOGIN_TIMEOUT",
  LOGIN_CANCELLED: "errors.LOGIN_CANCELLED",
  ALREADY_CONNECTED: "errors.ALREADY_CONNECTED",
  CONSENT_INCOMPLETE: "errors.CONSENT_INCOMPLETE",
  SESSION_CHANGED: "errors.SESSION_CHANGED",
  SESSION_BUSY: "errors.SESSION_BUSY",
  LOGIN_REQUIRED: "errors.LOGIN_REQUIRED",
  ACCOUNT_MISMATCH: "errors.ACCOUNT_MISMATCH",
  INVALID_CLIENT: "errors.INVALID_CLIENT",
  EXCHANGE_FAILED: "errors.EXCHANGE_FAILED",
  REFRESH_FAILED: "errors.REFRESH_FAILED",
  REVOCATION_UNCONFIRMED: "errors.REVOCATION_UNCONFIRMED",
  TOKEN_INVALID: "errors.TOKEN_INVALID",
  PLAN_RESIDENCY_RESTRICTED: "errors.PLAN_RESIDENCY_RESTRICTED",
  PLAN_NOT_GRANTED: "errors.PLAN_NOT_GRANTED",
  IDENTITY: "errors.IDENTITY",
  VAULT_INVALID: "errors.VAULT_INVALID",
  HOST_ID: "errors.HOST_ID",
  KEYRING: "errors.KEYRING",
  TRANSPORT: "errors.TRANSPORT",
  TIMEOUT: "errors.TIMEOUT",
  AUTH: "errors.AUTH",
  RATE_LIMIT: "errors.RATE_LIMIT",
  SERVER: "errors.SERVER",
  INVALID_CATALOG: "errors.INVALID_CATALOG",
  NO_MODELS: "errors.NO_MODELS",
  UNKNOWN_MODEL: "errors.UNKNOWN_MODEL",
  SIGN_IN: "errors.SIGN_IN",
  STALE: "errors.STALE",
  MISMATCH: "errors.MISMATCH",
  STREAM_CLOSED: "errors.STREAM_CLOSED",
  MALFORMED_RESPONSE: "errors.MALFORMED_RESPONSE",
  UNAVAILABLE: "errors.UNAVAILABLE",
  POPUP: "errors.POPUP",
  INVALID_REQUEST: "errors.INVALID_REQUEST",
  CONTENT_REFUSED: "errors.CONTENT_REFUSED",
  EMPTY_RESPONSE: "errors.EMPTY_RESPONSE",
  INVALID_RESPONSE: "errors.INVALID_RESPONSE",
  UNSUPPORTED_CONTENT: "errors.UNSUPPORTED_CONTENT",
  UNKNOWN: "errors.UNKNOWN",
} as const;
export type PublicCode = keyof typeof hints;
export function publicCode(
  error: unknown,
  fallback: PublicCode = "UNKNOWN",
): PublicCode {
  if (error instanceof Error) {
    if (error.name === "TimeoutError") return "TIMEOUT";
    for (const value of [
      "code" in error ? error.code : undefined,
      error.message,
    ])
      if (typeof value === "string" && Object.hasOwn(hints, value))
        return value as PublicCode;
  }
  return fallback;
}

// CLI diagnostics must work before the optional Harness peer is resolved.
export function retrySeconds(e: unknown) {
  if (!(e instanceof Error) || !("failure" in e)) return;
  const failure = e.failure;
  if (
    !failure ||
    typeof failure !== "object" ||
    !("providerRetryAfterMs" in failure)
  )
    return;
  const ms = failure.providerRetryAfterMs;
  if (typeof ms === "number" && ms > 0 && ms <= weekDays * dayMs)
    return Math.ceil(ms / 1000);
}

export type DiagnosticEvent = {
  at: number;
  stage: string;
  code: PublicCode;
  retrySeconds?: number;
};
const ring: DiagnosticEvent[] = [];
const ringLimit = 50;
export function recordDiagnostic(
  stage: string,
  error: unknown,
  fallback: PublicCode = "UNKNOWN",
) {
  const code = publicCode(error, fallback);
  const wait = retrySeconds(error);
  ring.push({
    at: Date.now(),
    stage,
    code,
    ...(wait !== undefined ? { retrySeconds: wait } : {}),
  });
  if (ring.length > ringLimit) ring.shift();
  return code;
}
export function recentDiagnostics(limit = 20): DiagnosticEvent[] {
  return ring.slice(-limit);
}
export function clearDiagnostics() {
  ring.length = 0;
}
