# ChatGPT Connect 한국어 가이드

DeepSeek Harness에서 ChatGPT 계정을 브라우저로 연결해 모델을 선택하는 독립 플러그인입니다. 워크스페이스 정책과 플랜에 따라 사용 가능한 모델이 달라집니다.

## 처음 연결하기

1. `dsh --version`으로 설치 버전을 확인합니다. 0.2.2-rc.5는 검증된 버전이고 0.3.0-alpha.1은 실험 지원 버전입니다.
2. 같은 릴리스의 설치 파일과 SHA256SUMS를 한 폴더에 보관합니다. Linux에서는 해당 폴더에서 다음 명령을 실행합니다. 예시는 web 프로필을 사용합니다.

```sh
sha256sum -c SHA256SUMS
dsh plugin --profile web add "$PWD/0disoft-dsh-chatgpt-connect-0.15.0.tgz"
dsh web --host 127.0.0.1 --port 3081
```

3. 설정에서 ChatGPT를 열고 한국어를 선택합니다. ‘ChatGPT로 계속하기’를 눌러 브라우저에서 사용할 계정과 워크스페이스를 확인합니다.
4. 모델을 동기화하고 채팅에서 `chatgpt-connect` 모델을 선택합니다. 응답 테스트는 요청 한도를 사용하며 기본 모델은 유지됩니다.

## 자주 묻는 질문

- **Astra가 보이지 않아요.** 플러그인 공급자와 프로필 계정을 확인하고 동기화하세요. 계정 목록에 없는 모델은 직접 추가할 수 없습니다.
- **키링을 열 수 없어요.** 운영체제의 자격 증명 저장소를 잠금 해제하세요. Linux에서는 Secret Service를 실행하는 데스크톱 세션이 필요합니다.
- **이미지 입력이 안 돼요.** ‘이미지 지원’이 표시된 모델을 선택하고 PNG, JPEG, WebP를 사용하세요.
- **사용량이 달라요.** 로컬 사용량은 이 기기의 해당 등록에서 발생한 플러그인 요청을 UTC 기준으로 집계합니다. 구독 잔여량은 표시하지 않습니다.
- **업데이트 후 문제가 생겼어요.** 진행 중인 작업을 마친 뒤 같은 프로필에 이전 설치 파일을 다시 추가하고 하네스를 재시작하세요. 계정 초기화는 저장한 연결과 사용 기록을 삭제합니다.

설치한 프로필의 CLI에서 `dsh-chatgpt-connect compatibility`와 `dsh-chatgpt-connect doctor --json`을 실행할 수 있습니다. 오류를 제보할 때 토큰, 인증 URL, 계정 정보와 채팅 내용은 제외하세요. [영문 설치 가이드](../README.md)와 [호환성 표](compatibility.md)를 참고하세요.

## Windows 미리보기

PowerShell에서 설치 파일의 SHA256을 확인한 뒤 설치합니다. 설치한 프로필의 CLI에서 `login --browser`를 실행하면 기본 브라우저를 엽니다. Windows 실기기 검증은 아직 진행 전입니다.

```powershell
Get-FileHash .\0disoft-dsh-chatgpt-connect-0.15.0.tgz -Algorithm SHA256
dsh.cmd plugin --profile demo add "$PWD\0disoft-dsh-chatgpt-connect-0.15.0.tgz"
```

긴 인증 정보는 암호화한 뒤 자격 증명 관리자에 나눠 저장합니다. 이전 버전은 이 형식을 읽지 못하므로 다운그레이드하기 전에 현재 버전에서 로그아웃하세요. 삭제된 계정을 가리키던 CLI는 자동으로 다른 계정을 사용하지 않습니다. `account use <id>`로 계정을 선택하거나 `account reset`으로 프로필 기본값을 사용하세요.
