# DSH ChatGPT Connect

[English](../README.md) · [한국어](ko.md) · [简体中文](zh-Hans.md) · [हिन्दी](hi.md) · [Español](es.md) · [Français](fr.md) · [호환성](compatibility.md) · [변경 내역](../CHANGELOG.md) · [기여](../CONTRIBUTING.md)

[DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)(DSH)에 프로필별 ChatGPT 계정을 연결하는 플러그인입니다. 브라우저 OAuth 로그인, 모델 자동 탐색, 스트리밍 응답, 도구 호출, 이미지 첨부, 선택형 Advisor 모드를 제공합니다.

현재 릴리스: `v0.51.1` (`@0disoft/dsh-chatgpt-connect`, MIT). OpenAI 및 DeepSeek과 무관한 독립 프로젝트입니다.

## 주요 기능

- **프로필별 계정 관리** — `default` 또는 이름 있는 로컬 ID로 ChatGPT 계정을 여러 개 등록하고 OS 키링에 저장합니다.
- **모델 탐색 및 프리셋** — 6시간 캐시와 수동 동기화로 사용 가능한 모델을 불러옵니다. 즐겨찾기, 기능 필터, 최대 32개 프리셋, 컨텍스트·추론 수준 재정의, 모의 응답/도구 검사를 지원합니다.
- **무상태 스트리밍 및 도구 호출** — OpenAI Responses 엔드포인트로 대화 전체를 재전송하는 SSE 요청을 보내며, Harness 네이티브 모드와 PTC(`run_code`) 모드를 모두 지원합니다.
- **이미지 첨부** — `image` 입력을 명시한 모델에 PNG, JPEG, WebP 이미지를 인라인으로 첨부합니다.
- **Advisor 모드** — 메인 모델에 읽기 전용 검토 모델 1~2개(외부 Harness 공급자 포함)를 연결해 설계·진단·구현 후 검토 및 `/advise` 자문을 실행하고, 일일 한도와 검토 이력을 관리합니다.
- **로컬 사용량 및 백업** — 최근 30일(UTC) 요청·토큰 집계, 지연시간 지표, 경고 전용 예산을 로컬 SQLite에 저장합니다. JSON/CSV 내보내기와 미리보기·되돌리기를 포함한 설정 백업/복원을 지원합니다.
- **다국어 UI 및 CLI** — 영어, 한국어, 중국어 간체, 힌디어, 스페인어, 프랑스어(`en`, `ko`, `zh-Hans`, `hi`, `es`, `fr`)를 지원합니다.

## 요구 사항 및 호환성

- **Node.js** `>=22.18` (CI는 Node 24, 26에서 실행)
- **OS 키링** — 잠금 해제된 Secret Service(Linux), 자격 증명 관리자(Windows), 키체인(macOS)
- **DeepSeek Harness** `>=0.2.2-rc.5`

| 상태 | DSH 버전 | 비고 |
| --- | --- | --- |
| 검증됨 | `0.2.2-rc.5` | Ubuntu 로컬 및 CI에서 확인 |
| 실험 지원 | `0.3.0-alpha.1`, `0.3.0-rc.1`, `0.3.0-rc.2`, `0.3.0-rc.4` | 상위 API 변경에 따라 동작이 달라질 수 있음 |
| 미검증 | 그 외 `>=0.2.2-rc.5` | 설치 가능하며 실행 시 필수 API를 검사 |

호환 여부는 오프라인 또는 설치된 호스트 기준으로 확인할 수 있습니다.

```sh
dsh-chatgpt-connect compatibility
dsh-chatgpt-connect compatibility 0.3.0-rc.4
```

자동 검증은 모의 OpenAI 엔드포인트를 사용합니다. 실제 Business 로그인과 계정별 모델 접근 가능 여부는 워크스페이스 정책에 따라 달라지며 미검증 상태입니다. Windows에서는 DSH `0.3.0-rc.4`로 로그인과 플랜 승인을 수동 확인했습니다. 플랫폼별 상태와 오류 복구 코드는 [compatibility.md](compatibility.md)를 참고하세요.

## 설치

**0.46.4에서 업데이트할 때** — 모든 하네스 프로필을 종료한 뒤 `preferences.sqlite`와 같은 이름의 `-wal`, `-shm` 파일이 있으면 함께 백업하세요. 새 버전이 DB를 열면 스키마가 5에서 6으로 바뀌며 0.46.4는 이를 열 수 없습니다. 되돌릴 때는 새 기록을 따로 보관한 뒤 이행 전 복사본을 사용하세요. 설정 내보내기에는 검토 이력이 포함되지 않습니다.

npm 패키지 이름은 **`@0disoft/dsh-chatgpt-connect`**입니다(스코프 없는 패키지는 다른 프로젝트입니다). 테스트할 때는 별도 프로필을 권장합니다.

### 플러그인 마켓

1. Harness에서 **Plugins → Experimental plugins → Custom plugin indexes**를 켭니다.
2. **Discover → Add index source**에 아래 주소를 추가합니다.

   ```text
   https://raw.githubusercontent.com/0disoft/dsh-chatgpt-connect/main/market/index.json
   ```

3. **ChatGPT Connect**를 선택하고 고정된 Git 리비전을 확인한 뒤 설치합니다.

### 릴리스 아카이브

[GitHub Releases](https://github.com/0disoft/dsh-chatgpt-connect/releases)에서 tarball과 `SHA256SUMS`를 내려받아 같은 영구 경로에 보관합니다.

Linux:

```sh
sha256sum -c SHA256SUMS
dsh plugin --profile web add "$PWD/0disoft-dsh-chatgpt-connect-0.51.1.tgz"
```

Windows(PowerShell):

```powershell
Get-FileHash .\0disoft-dsh-chatgpt-connect-0.51.1.tgz -Algorithm SHA256
dsh.cmd plugin --profile demo add "$PWD\0disoft-dsh-chatgpt-connect-0.51.1.tgz"
```

### 빠른 시작

1. 대상 프로필을 재시작합니다.
2. **설정 → ChatGPT**에서 언어를 선택하고 브라우저 로그인을 마친 뒤 **모델 동기화**를 누릅니다.
3. 사용할 모델에 별표(☆)를 표시한 다음 채팅의 **ChatGPT Connect**에서 선택합니다.

이 플러그인은 별도 `chatgpt-connect` 경로를 등록하며 내장 `openai-codex` 설정을 변경하지 않습니다.

삭제 시 로컬 인증 정보를 지우려면 먼저 설정에서 계정을 삭제한 뒤 아래 명령을 실행합니다.

```sh
dsh plugin --profile web remove @0disoft/dsh-chatgpt-connect
```

## 사용법

### 프로필별 계정 선택

기본값은 `default` 등록입니다. 다른 계정을 추가하려면 **설정 → ChatGPT → 계정 추가 및 전환**에서 민감하지 않은 로컬 ID(영문 소문자로 시작하는 1~48자 소문자·숫자·하이픈)를 입력하고 브라우저 승인을 마칩니다. **전환**으로 현재 프로필의 기본 계정을 바꾸고, **별칭 편집**으로 표시 이름을 지정하며, **다시 로그인**으로 재인증하거나 **삭제**로 해당 ID를 공유하는 모든 프로필에서 제거합니다.

대상 프로필의 `cordis.patch.yml`에 직접 지정할 수도 있습니다.

```yaml
- id: chatgpt-connect
  config:
    mode: profile
    accountId: work
```

프로필을 재시작한 뒤 **설정 → ChatGPT**에서 로그인합니다. 로컬 ID는 OpenAI 승인 화면의 워크스페이스를 대신 선택하지 않습니다. 워크스페이스를 바꿀 때는 이전 대화 내용이 다른 계정으로 전송되지 않도록 새 대화를 시작하세요.

채팅 모델 목록에는 즐겨찾기로 표시한 모델만 나타납니다. 설정 화면에서는 전체 모델 목록을 볼 수 있으며 즐겨찾기와 최근 모델 최대 5개가 먼저 표시됩니다.

### 모델 설정, 검사 및 프리셋

**설정 → ChatGPT**에서 각 모델의 **모델 설정**을 열어 컨텍스트 한도와 추론 수준을 재정의할 수 있습니다(**초기화**로 카탈로그 기본값 복구). 턴별 추론 수준이 지정되면 해당 값이 우선합니다.

- **연결 검사** — **응답 테스트**는 모의 요청 1회, **도구 호출 검사**는 최대 2회를 사용해 코드 실행 없이 함수 호출 응답을 검증합니다. 결과는 웹 패널과 CLI가 공유하며 세션, 모델 사양, 적용값 또는 DSH 버전이 바뀌면 무효화됩니다.
- **프리셋** — 등록당 최대 32개까지 저장하며 설명(최대 160자), 요구 조건, 컨텍스트·추론 기본값을 지정할 수 있습니다. 적용 시 채팅 모델은 그대로 두고 해당 모델의 기본값과 테스트 대상만 바꿉니다.
- **비교 및 추천** — 이미지 지원, 최소 컨텍스트, 최근 오류 여부로 필터링하고 서로 달랐던 최근 두 카탈로그를 비교하거나 일괄 검사를 순서대로 실행합니다. 선택한 사용 기간을 기준으로 작업별 추천(`빠른 응답`, `장시간 코딩`, `이미지 분석`, `안정성`, `대규모 컨텍스트`)도 확인할 수 있습니다.

### 스크린샷 첨부

`input_modalities`에 `image`가 명시된 모델만 PNG, JPEG, WebP 이미지를 인라인으로 전송합니다.

| 항목 | 제한 |
| --- | --- |
| 요청당 이미지 수 | 8장 |
| 전체 base64 크기 | 16 MiB |
| 인코딩 전 이미지당 크기 | 4 MiB |
| 긴 변 최대 길이 | 2048 px |

컨텍스트 추정치는 32 × 32 px 패치당 1토큰이며 실제 사용량은 서버 응답 기준입니다. 합계 한도를 초과하면 Harness가 오래된 이미지를 제외할 수 있습니다. 이미지 생성과 별도 파일 업로드는 지원하지 않습니다.

### Advisor 모드

메인 에이전트가 설계·구현·마무리 전에 읽기 전용 검토를 요청하는 기능입니다. 기본값은 **꺼짐**이며 같은 등록을 공유하는 모든 프로필에 적용됩니다.

**설정**

1. 채팅에서 메인 모델을 선택합니다(기본값은 내장 DeepSeek 계정·공식 API 경로이며, `allMainProviders` 옵션으로 다른 공급자도 허용 가능).
2. **설정 → ChatGPT**에서 조언자 모델에 별표를 표시합니다(외부 Harness 공급자 모델도 선택 가능).
3. 입력창 모델 메뉴 또는 **설정 → ChatGPT → 어드바이저 모드**에서 활성화합니다.

Command Code의 DeepSeek을 메인으로 쓰려면 **DeepSeek 외 메인 모델에서도 사용**을 켜세요. 공급자와 모델 ID가 모두 같으면 자기 검토를 막습니다. **실행 시 확인**은 하네스에서 모델 정보를 아직 받지 못했다는 뜻입니다. 메뉴 확인에는 자문 요청을 보내지 않습니다.

**사용량 · 진단 → 진단 실행**에서 최근 30분 이내의 마지막 자문 단계를 확인할 수 있습니다. 호출 진입이 확인되지 않으면 하네스 실행 기록을 먼저 확인하세요. 임시 파일 검사는 플러그인 프로세스에서만 실행하며 PTC 작업자의 성공 여부를 보장하지 않습니다.

**동작 방식**

- `request_advice` 호출 전에는 Harness 권한 범위에서 읽기 전용 조사 도구(`read`, `read_image`, `glob`, `grep`, `web_search`, `web_fetch`, `context7_search`, `context7_get_docs`)를 사용할 수 있습니다.
- 설계·계획·구현 요청은 파일 편집, 셸 실행, 하위 에이전트 위임 전에 검토를 거쳐야 합니다. 필수 검토 없이 종료하려 하면 최대 2회 안내 후 오류로 턴을 중단합니다.
- 입력창 독을 지원하는 호스트에서는 단계별 진행 상태와 접을 수 있는 피드백 패널이 표시됩니다. 이 데이터는 메모리에만 보관되며(최대 30분, 32개 세션) 닫거나 **설정 → ChatGPT → 어드바이저 모드 → 채팅에 검토 상태 표시**에서 숨길 수 있습니다.
- 검토 요청에는 지시문과 메인 모델이 작성한 요약(최대 8,000자)만 전송하며 파일·diff·로그 원문을 자동 첨부하지 않습니다. 조언자에게는 도구 권한이 부여되지 않습니다. 공유 가능한 작업에서만 사용하세요.

**검토 시점** (**조언 예산과 사용량**)

- **설계·구현 검토**(기본값) — 파일 변경이 없는 설계 요청도 검토합니다.
- **스마트** — 6개 언어 키워드 규칙으로 오타·글자 크기·버튼 색 등 짧고 단순한 텍스트 요청을 건너뜁니다.
- **수동 전용** — `/advise` 명령을 쓸 때만 검토합니다.

**`/advise` 명령**

```text
/advise [dual] [balanced|architect|reviewer|performance|devil] [질문]
```

예시:

- `/advise`
- `/advise 놓친 부분이 있을까?`
- `/advise architect 모듈 경계를 확인해 줘`
- `/advise dual devil 이 마이그레이션 계획의 위험 요소를 짚어 줘`

`/advise`는 파일 변경이나 셸 실행 없이 맥락을 읽고 조언 결과를 정리하는 읽기 전용 턴을 실행합니다. 관점 옵션은 `balanced`(기본값), `architect`, `reviewer`, `performance`, `devil`입니다.

**후속 검토, Dual 모드, 예산 및 이력**

채팅창의 검토 상태는 이번 턴의 편집 도구 실행 결과를 표시합니다. 셸이나 위임 작업은 변경 여부를 확정할 수 없습니다. 검토 완료는 전달한 요약과 발췌에 대한 응답을 받았다는 뜻입니다. 파일 전체를 자동으로 보내지 않습니다. 추가 검토가 필요하면 `/advise` 뒤에 민감한 정보를 제외한 요약을 적으세요.

- **선택 후속 검토**(기본 꺼짐, 1개 활성화 시 **턴당 시도 횟수** `2`, 둘 다 활성화 시 `3` 필요):
  - **구현 후 코드 검토** — 파일 편집 도구(`write`, `edit`, `apply_patch`, 변경용 `str_replace_editor` 등) 성공 후 종료 전에 검토합니다. 셸·하위 에이전트만의 수정은 감지하지 않습니다.
  - **같은 오류가 두 번 연속 발생하면 자문** — 동일한 도구·셸 실패가 연속 발생하면 1회 진단을 요청합니다.
- **Dual Advisor 모드** — 보조 조언자를 추가하고 `always`, `conditional`(복잡한 요청·진단·`/advise dual`), `manual`(`/advise dual` 전용) 중 하나를 지정합니다. 두 조언자를 병렬 실행하며 단어 한도는 설정값의 70%(최소 100단어), 검토 ID는 개별 발급합니다.
- **한도와 실패 정책** — 턴당 1~3회, 일일 요청·토큰 한도(0은 무제한, UTC 자정 초기화, 동일 등록 프로필 공유)를 지정합니다. 기본값은 **작업 중단**입니다. **메인 모델 단독 진행**을 선택하면 실패 또는 한도 초과 시 다음 단계부터 검토 없이 진행합니다.
- **검토 미리보기** — 저장 전에 남은 일일 한도를 확인할 수 있습니다. 계획 글자 수를 입력하면 예상 토큰을 로컬에서 계산합니다. 턴당 시도 1회에 단일 검토는 1건, 듀얼 검토는 최대 2건을 사용합니다. 1건만 남으면 주 조언자만 호출합니다. 일반 사용량 경고와 별도로 각 자문 요청을 예약할 때 한도를 다시 확인합니다.
  - 조건부·수동 듀얼 모드에서는 단일과 듀얼의 예상 토큰을 따로 표시합니다. 듀얼에서 1건만 허용돼도 축소된 응답 단어 한도를 적용합니다. 예상치는 요금이나 계정 잔액을 뜻하지 않습니다.
- **검토 이력** — 최근 30일(UTC) 중 최신 30건의 메타데이터를 표시합니다. 공급자가 다른 동명 메인 모델은 화면과 내보내기에서 구분하며, 기존 기록은 공급자 미상으로 표시합니다. 계획·답변·코드는 복사하지 않습니다. 메인 모델은 `record_advice`로 반영 결과를 남길 수 있으며 **내 평가**로 덮어쓸 수 있습니다.
- **조합 비교** — 주 공급자·모델·단계가 같은 7일 또는 30일 전체 기록을 표와 CSV·JSON으로 확인합니다. 반영률은 전체·부분 반영 건수를 전체·부분 반영 및 거절 건수의 합으로 나눕니다. 미보고와 변경 불필요는 분모에서 제외합니다. 토큰 집계는 보고된 요청만 포함합니다. 공급자가 확인되고 평가가 10건 이상이면 사용 가능한 다른 조언자를 선택해 동의 후 변경할 수 있습니다. 10건은 화면 표시 기준이며 통계적 유의성이나 코드 품질을 보장하지 않습니다.

### 로컬 사용량 및 백업

- **사용량 집계** — **설정 → ChatGPT → 로컬 사용량**에서 1일·7일·30일(UTC) 토큰, 캐시 입력 비율, 결과 분포, P50/P95 지연시간, 처리량을 확인합니다. 프롬프트, 응답, 이미지, 인증 정보는 저장하지 않습니다. 사용량 삭제 시 한도와 프리셋은 유지됩니다.
- **예산 경고** — 일일 및 7일 토큰·요청 수 기준을 설정하면 50%, 80%, 100%에서 경고합니다. 요청 차단이나 모델 전환은 하지 않습니다.
- **백업 및 복원** — 설정과 선택적 사용량을 최대 8 MiB 평문 JSON으로 내보냅니다. 항목은 `alias`, `favorites`, `models`, `presets`, `budget`, `advisor`, `usage`입니다. 웹 복원 기본값은 **병합**이며(사용량은 교체 전용) 미리보기 해시 검증과 최근 5건·7일간 되돌리기를 제공합니다. 백업에는 저장된 Advisor 정책이 포함되지만 활성 Advisor 선택, 검토 원장/이력, 인증 정보, 중복 방지 영수증은 제외됩니다.

## CLI 참고

설치된 프로필에서는 `node_modules/.bin/dsh-chatgpt-connect`(Windows는 `.cmd`)를 실행합니다. `dsh`가 `PATH` 밖에 있거나 래퍼를 쓰면 `DSH_ROOT`에 `@deepseek-ai/dsh` 패키지 경로를 지정하세요.

공통 옵션:

- `--account <id>` — 저장된 선택을 바꾸지 않고 해당 명령에서만 특정 등록 지정
- `--lang en|ko|zh-Hans|hi|es|fr` — 출력 언어 지정(미지정 시 `LC_ALL`, `LC_MESSAGES`, `LANG`, `en` 순)
- `--version` / `--help`

```sh
# 계정 및 세션
dsh-chatgpt-connect accounts
dsh-chatgpt-connect account add <id> [--browser|--firefox]
dsh-chatgpt-connect account alias <id> <name>
dsh-chatgpt-connect account use <id>        # CLI 전용 선택
dsh-chatgpt-connect account reset           # 프로필/기본값으로 복귀
dsh-chatgpt-connect account remove <id>
dsh-chatgpt-connect login [--browser|--firefox]
dsh-chatgpt-connect status
dsh-chatgpt-connect logout
dsh-chatgpt-connect forget

# 호환성, 진단 및 모델 탐색
dsh-chatgpt-connect compatibility [version]
dsh-chatgpt-connect doctor [--json]
dsh-chatgpt-connect models
dsh-chatgpt-connect test --model <id> [--tool]

# 사용량, 백업 및 업데이트 확인
dsh-chatgpt-connect usage [--days 1|7|30] [--format json|csv]
dsh-chatgpt-connect backup <file> [--include-usage]
dsh-chatgpt-connect restore <file> [--only alias,favorites,models,presets,budget,advisor,usage] [--merge] [--apply] [--include-usage]
dsh-chatgpt-connect check-update
```

참고:

- `login`에서 `--browser`/`--firefox`를 빼면 같은 기기에서 직접 열 수 있도록 인증 URL을 출력합니다.
- `test --model`은 플랜 요청 한도를 사용합니다(텍스트 1회, `--tool` 최대 2회).
- `restore`는 `--apply`가 없으면 미리보기만 출력합니다. `usage`는 `--include-usage`와 함께 사용해야 하며 `--merge`와 함께 쓸 수 없습니다.
- `check-update`는 직접 실행할 때만 GitHub Releases와 마켓 인덱스를 조회하며 계정 식별자를 보내거나 자동 설치하지 않습니다.

## 저장소, 네트워크 및 문제 해결

- **인증 정보** — OS 키링에 저장하며 ID 토큰은 검증 후 폐기합니다. Windows에서 1,000 UTF-8 바이트를 넘는 등록은 암호화해 자격 증명 관리자에 분할 저장합니다. Codex 인증 정보나 API 키 환경 변수는 읽지 않습니다.
- **로컬 상태** — `~/.config/dsh-chatgpt-connect`에 호스트 ID, 계정별 잠금 파일, SQLite 설정·사용량 데이터베이스를 보관합니다. 같은 홈 디렉터리 아래에서 동일한 `accountId`를 쓰는 프로필은 등록과 기록을 공유합니다.
- **타임아웃 및 재시도** — 추론 요청은 무상태 POST이며 헤더 90초, 첫 SSE 이벤트 180초, 이벤트 간 180초, 전체 20분 제한을 적용합니다. 추론 오류는 자동 재전송하지 않으며 HTTP 401은 다음 턴을 위해 토큰 갱신을 최대 1회 시도합니다. HTTP 429/503의 유효한 `Retry-After`는 최대 7일 범위에서 표시합니다.
- **백그라운드 갱신** — 시작 1분 후 점검하며 정상 상태에서는 최대 3분 간격(만료 2분 전 갱신), 실패 시 15초~5분 백오프를 적용합니다. 카탈로그 캐시 TTL은 6시간입니다(오래된 캐시 사용 시 1분 간격 재시도).
- **웹 설정 보안** — 로컬 소유자 세션과 동일 출처 `POST`(데스크톱 앱에서 `Origin` 생략 시 검증된 브리지 표식)를 요구합니다.
- **로그인 지연 및 데이터 보관 제한** — 브라우저 승인은 10분 후 만료됩니다. 데이터 보관 위치 정책으로 플랜 공유가 차단되면 취소하고 허용된 워크스페이스를 선택하세요. 콜백으로 명시적 오류가 돌아온 경우에만 `PLAN_RESIDENCY_RESTRICTED`를 표시합니다. [OpenAI 플랜 공유 안내](https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites)
- **진단 코드** — **설정 → ChatGPT → 진단 실행** 또는 `dsh-chatgpt-connect doctor`를 실행하세요. 주요 코드(`UNAVAILABLE`, `ROUTE_OCCUPIED`, `SESSION_CHANGED`, `KEYRING`, `LOGIN_REQUIRED`, `ACCOUNT_REMOVED`, `KEYRING_SIZE`, `BROWSER_FAILED`)는 [compatibility.md](compatibility.md)에 정리되어 있습니다.

## 개발

```sh
npm ci --ignore-scripts
npm run check         # 타입 검사 및 호스트 매트릭스 검증
npm test              # 단위 및 루프백 HTTP 테스트
npm run inspect:dsh   # 설치된 DSH PTC 전송 검사 (필요 시 DSH_ROOT 지정)
npm run bundle        # dist/ 빌드 및 tarball 패키징
npm run verify        # check + test + inspect:dsh + 임시 프로필 스모크 테스트
```

추가 스크립트:

- `npm run test:web` — Chrome 및 잠금 해제된 Secret Service를 사용한 헤드리스 브라우저 테스트(`CHROME_BIN`, `UI_PREVIEW=/path/to.png`)
- `TEST_KEYRING=1 npm run verify:release` — 키링 수명 주기·브라우저 검증 포함 전체 릴리스 검사(`PREVIOUS_BUNDLE=/abs/path.tgz`로 업그레이드/롤백 검증 가능)
- `npm run benchmark` / `npm run benchmark:usage` — 오프라인 성능 및 15,000건 SQLite 조회 벤치마크
- 소스 CLI 래퍼: `npm run auth -- <cmd>`, `npm run doctor`, `npm run models`, `npm run test:model -- --model <id> [--tool]`

격리된 오프라인 mock 프로필 테스트:

```sh
export DSH_HOME="$(mktemp -d)"
dsh plugin --profile demo add "$PWD/0disoft-dsh-chatgpt-connect-0.51.1.tgz"
```

`$DSH_HOME/profiles/demo/cordis.patch.yml`에 아래 항목을 추가하면 `chatgpt-connect-mock` 모델이 활성화됩니다.

```yaml
- id: chatgpt-connect
  config:
    mode: mock
```

기여 규칙은 [CONTRIBUTING.md](../CONTRIBUTING.md), 릴리스 검증 및 배포 절차는 [release.md](release.md)를 참고하세요.

## 라이선스

[MIT](../LICENSE)
