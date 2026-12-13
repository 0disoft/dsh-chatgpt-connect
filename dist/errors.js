// Only these public codes and static recovery hints may cross a diagnostic boundary.
export const hints = {
    INVALID_BACKUP: [
        "백업 버전과 파일 내용을 확인하세요.",
        "Check the backup format and schema version.",
    ],
    BACKUP_IO: [
        "백업 경로와 권한을 확인하세요. 기존 파일은 덮어쓰지 않아요.",
        "Check the backup path and permissions. Existing files are never overwritten.",
    ],
    UPDATE_INVALID: [
        "릴리스와 마켓 정보를 확인할 수 없어요.",
        "Release and market metadata could not be verified.",
    ],
    UPDATE_UNAVAILABLE: [
        "업데이트 정보를 가져오지 못했어요.",
        "Release information unavailable. Retry later.",
    ],
    DATABASE_VERSION: [
        "새 버전에서 만든 설정이에요. 플러그인을 업데이트하세요.",
        "Update the plugin to read this newer settings database.",
    ],
    ACCOUNT_REMOVED: [
        "삭제된 계정이에요. account use <id>로 다시 선택하거나 account reset으로 프로필 기본값을 확인하세요.",
        "Account removed. Select with account use <id> or return to the profile with account reset.",
    ],
    KEYRING_SIZE: [
        "인증 정보가 키링 저장 한도를 초과했어요.",
        "The registration exceeds keyring storage limits.",
    ],
    BROWSER_FAILED: [
        "브라우저를 열지 못했어요. 실행 옵션 없이 다시 로그인하세요.",
        "Cannot launch the browser. Retry login without a browser flag.",
    ],
    PRESET_LIMIT: [
        "프리셋 병합 결과가 32개를 초과해요.",
        "Merging would exceed 32 presets.",
    ],
    PRESET_EXISTS: [
        "같은 이름의 프리셋이 있어요. 다른 이름을 입력하세요.",
        "A preset with that name already exists. Choose a different name.",
    ],
    INVALID_MODEL_OPTIONS: [
        "모델의 컨텍스트 한도와 지원 추론 수준을 확인하세요.",
        "Check the model context limit and supported reasoning levels.",
    ],
    TASK_ACTIVE: [
        "진행 중인 작업이 끝난 뒤 다시 시도하세요.",
        "Wait for active tasks to finish and try again.",
    ],
    SWITCH_UNAVAILABLE: [
        "프로필 설정 편집기를 사용할 수 없어요.",
        "The profile editor is unavailable.",
    ],
    INVALID_ALIAS: [
        "별칭은 48자까지 사용할 수 있어요.",
        "Use a label of up to 48 characters.",
    ],
    ACCOUNT_EXISTS: [
        "이미 등록된 ID예요. 목록에서 다시 로그인하세요.",
        "This ID is registered. Sign in again from the list.",
    ],
    INVALID_ACCOUNT: [
        "계정 ID와 프로필 설정을 확인하세요. 소문자로 시작하는 영문 소문자, 숫자, 하이픈을 48자까지 사용할 수 있어요.",
        "Check the profile and account ID. Start with a lowercase letter and use up to 48 lowercase letters, digits or hyphens.",
    ],
    INVALID_MODE: [
        "하네스의 플러그인 모드를 확인하세요.",
        "Check the plugin mode in this profile.",
    ],
    LOGIN_TIMEOUT: [
        "승인 시간이 지나서 로그인을 다시 시작해야 해요.",
        "Sign-in timed out. Start again.",
    ],
    LOGIN_CANCELLED: [
        "로그인이 취소됐어요. 필요할 때 다시 시도하세요.",
        "Sign-in cancelled. Start again when ready.",
    ],
    ALREADY_CONNECTED: [
        "이미 연결됐어요. 상태를 새로고침하세요.",
        "Already connected. Refresh status.",
    ],
    CONSENT_INCOMPLETE: [
        "승인이 완료되지 않았어요. 워크스페이스 선택과 권한을 확인하세요.",
        "Finish consent for the intended workspace.",
    ],
    SESSION_CHANGED: [
        "계정 상태가 변경됐어요. 새로고침하세요.",
        "Account changed. Refresh status.",
    ],
    SESSION_BUSY: [
        "다른 작업이 세션을 사용 중이에요. 잠시 후 다시 시도하세요.",
        "Session in use. Wait and retry.",
    ],
    LOGIN_REQUIRED: ["ChatGPT에 로그인하세요.", "Sign in to ChatGPT."],
    ACCOUNT_MISMATCH: [
        "등록된 계정으로 다시 로그인하세요.",
        "Sign in with the previously registered account.",
    ],
    INVALID_CLIENT: [
        "등록이 유효하지 않아요. 계정 연결을 초기화한 뒤 다시 로그인하세요.",
        "Invalid registration. Forget the account and sign in again.",
    ],
    EXCHANGE_FAILED: [
        "인증 코드 교환 실패. 로그인을 다시 시작하세요.",
        "Code exchange failed. Restart sign-in.",
    ],
    REFRESH_FAILED: [
        "세션 갱신 실패. 네트워크 확인 후 다시 시도하세요.",
        "Refresh failed. Check connectivity and retry.",
    ],
    REVOCATION_UNCONFIRMED: [
        "ChatGPT 설정에서 앱 연결 해제를 확인하세요.",
        "Check revocation in ChatGPT settings.",
    ],
    TOKEN_INVALID: [
        "인증 응답이 올바르지 않아요. 다시 로그인하세요.",
        "Invalid token response. Sign in again.",
    ],
    PLAN_RESIDENCY_RESTRICTED: [
        "이 워크스페이스의 데이터 보관 위치 요건으로 플랜 공유가 차단됐어요. 허용되는 다른 워크스페이스를 선택하세요.",
        "Data residency rules block plan sharing in this workspace. Choose another eligible workspace.",
    ],
    PLAN_NOT_GRANTED: [
        "계정의 플랜 사용 권한과 워크스페이스 정책을 확인하세요.",
        "Check plan permission and workspace policy.",
    ],
    IDENTITY: [
        "계정 검증 실패. 시스템 시각과 로그인 계정을 확인하세요.",
        "Identity check failed. Check the system clock and account.",
    ],
    VAULT_INVALID: [
        "저장된 등록 정보를 읽을 수 없어요. 키링과 파일 권한을 확인하세요.",
        "Check keyring data and directory permissions.",
    ],
    HOST_ID: ["호스트 ID 파일을 확인하세요.", "Check the host ID file."],
    KEYRING: [
        "운영체제 키링을 잠금 해제하고 다시 시도하세요.",
        "Unlock the OS keyring and retry.",
    ],
    TRANSPORT: ["네트워크 연결을 확인하세요.", "Check network connectivity."],
    TIMEOUT: [
        "요청 시간이 초과됐어요. 연결을 확인하세요.",
        "Request timed out. Check connectivity.",
    ],
    AUTH: [
        "인증 상태와 계정 권한을 확인하세요.",
        "Check sign-in and account permissions.",
    ],
    RATE_LIMIT: [
        "사용 한도를 확인하고 잠시 후 다시 시도하세요.",
        "Check usage limits and retry later.",
    ],
    SERVER: [
        "모델 서비스가 일시적으로 응답하지 않아요. 잠시 후 다시 시도하세요.",
        "Service unavailable. Retry later.",
    ],
    INVALID_CATALOG: [
        "모델 목록 형식이 달라졌어요. 플러그인 업데이트를 확인하세요.",
        "Invalid catalog. Check plugin updates.",
    ],
    NO_MODELS: [
        "표시 가능한 모델이 없어요. 플랜을 확인하세요.",
        "No visible models. Check plan access.",
    ],
    UNKNOWN_MODEL: [
        "모델 목록을 동기화한 뒤 사용 가능한 모델을 선택하세요.",
        "Sync models and choose an available ID.",
    ],
    SIGN_IN: [
        "계정과 승인 상태를 확인하고 다시 로그인하세요.",
        "Check consent and retry sign-in.",
    ],
    STALE: [
        "이전 모델 목록을 표시하고 있어요. 다시 동기화하세요.",
        "Showing cached models. Sync again.",
    ],
    MISMATCH: [
        "테스트 응답이 일치하지 않아요. 선택한 모델을 확인하세요.",
        "Unexpected test response. Check the selected model.",
    ],
    STREAM_CLOSED: [
        "응답이 중단됐어요. 재시도 전에 실행 결과를 확인하세요.",
        "Stream ended early. Review results before retrying.",
    ],
    MALFORMED_RESPONSE: [
        "응답 형식을 확인할 수 없어요. 플러그인 버전을 확인하세요.",
        "Malformed response. Check plugin compatibility.",
    ],
    UNAVAILABLE: [
        "하네스의 계정 모드와 설치 상태를 확인하세요.",
        "Check Harness installation and account mode.",
    ],
    POPUP: ["팝업을 허용한 뒤 다시 시도하세요.", "Allow pop-ups and retry."],
    INVALID_REQUEST: [
        "요청 옵션과 진행 중인 작업을 확인하세요.",
        "Check request options and active operations.",
    ],
    CONTENT_REFUSED: [
        "모델이 응답을 거절했어요. 요청을 확인하세요.",
        "The model declined. Review the request.",
    ],
    EMPTY_RESPONSE: [
        "표시할 응답이 없어요. 모델 지원 범위를 확인하세요.",
        "No output. Check model capabilities.",
    ],
    INVALID_RESPONSE: [
        "모델 응답 실패. 작업 결과를 확인하세요.",
        "Model response failed. Review the result.",
    ],
    UNSUPPORTED_CONTENT: [
        "지원하는 입력 형식을 확인하세요.",
        "Check supported input formats.",
    ],
    UNKNOWN: [
        "연결 진단을 실행하고 하네스 상태를 확인하세요.",
        "Run diagnostics and check Harness.",
    ],
};
export function publicCode(error, fallback = "UNKNOWN") {
    if (error instanceof Error) {
        if (error.name === "TimeoutError")
            return "TIMEOUT";
        for (const value of [
            "code" in error ? error.code : undefined,
            error.message,
        ])
            if (typeof value === "string" && Object.hasOwn(hints, value))
                return value;
    }
    return fallback;
}
// CLI diagnostics must work before the optional Harness peer is resolved.
export function retrySeconds(e) {
    if (!(e instanceof Error) || !("failure" in e))
        return;
    const failure = e.failure;
    if (!failure ||
        typeof failure !== "object" ||
        !("providerRetryAfterMs" in failure))
        return;
    const ms = failure.providerRetryAfterMs;
    if (typeof ms === "number" && ms > 0 && ms <= 7 * 86400000)
        return Math.ceil(ms / 1000);
}
