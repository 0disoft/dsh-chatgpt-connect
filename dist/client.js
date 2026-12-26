window.__ModuleLoader__.load({id:"@0disoft/dsh-chatgpt-connect",factory:require=>{var module={exports:{}};var exports=module.exports;
"use strict";var St=Object.defineProperty;var ko=Object.getOwnPropertyDescriptor;var Eo=Object.getOwnPropertyNames;var wo=Object.prototype.hasOwnProperty;var No=(e,t)=>{for(var s in t)St(e,s,{get:t[s],enumerable:!0})},Co=(e,t,s,o)=>{if(t&&typeof t=="object"||typeof t=="function")for(let r of Eo(t))!wo.call(e,r)&&r!==s&&St(e,r,{get:()=>t[r],enumerable:!(o=ko(t,r))||o.enumerable});return e};var So=e=>Co(St({},"__esModule",{value:!0}),e);var nr={};No(nr,{apply:()=>ar,inject:()=>rr});module.exports=So(nr);function Bt(e){return(e.status==="complete"||e.status==="partial")&&!e.feedback.some(t=>t.stage===e.stage&&t.text.trim())?"missed":e.status}var we=require("react");var Tt=[1,7,30],To=Tt.map(String);function Kt(e=Date.now(),t=0){return new Date(e-t*864e5).toISOString().slice(0,10)}function At(){let e=Reflect.get(globalThis,"dshDesktopBoot");return typeof e?.ready=="function"&&typeof e?.failed=="function"}function Ie(e){let t=new Headers(e.headers);return At()&&t.set("x-chatgpt-desktop","1"),fetch("./chatgpt-connect/settings",{...e,headers:t})}async function st(e,t,s){t.throwIfAborted();let o=new AbortController,r=AbortSignal.any([t,o.signal]),a=setTimeout(()=>o.abort(Error("TIMEOUT")),e==="revision"?3e4:e==="test-tool"||e==="test"?18e4:9e4);try{return await s(r)}catch(n){throw r.throwIfAborted(),n}finally{clearTimeout(a)}}function Wt(){let e;return{get busy(){return!!e},start(t){if(!(e&&(t||!e.quiet)))return e?.controller.abort(),e={controller:new AbortController,quiet:t},e.controller.signal},finish(t){return t!==e?.controller.signal?!1:(e=void 0,!0)},dispose(){e?.controller.abort(),e=void 0}}}async function Yt(e,t,s,o=12e3){let r=AbortSignal.any([t,AbortSignal.timeout(o)]);for(;!r.aborted;){try{let i=await s(r);if(!r.aborted&&i.accountId===e)return i}catch(i){if(!r.aborted&&(!(i instanceof Error)||!["UNAVAILABLE","SESSION_CHANGED"].includes(i.message))&&!(i instanceof TypeError))throw i}if(r.aborted)break;await new Promise(i=>{function a(){clearTimeout(n),r.removeEventListener("abort",a),i()}let n=setTimeout(a,250);r.addEventListener("abort",a,{once:!0})})}throw t.throwIfAborted(),Error("SESSION_CHANGED")}function Ao(e){return e===401||e===403?"AUTH":e===404||e===503?"UNAVAILABLE":e===429?"RATE_LIMIT":e===504?"TIMEOUT":"SERVER"}async function ot(e){if(e.status===404||!e.headers.get("content-type")?.includes("application/json"))throw Error("UNAVAILABLE");let t;try{t=await e.json()}catch{throw Error(e.ok?"MALFORMED_RESPONSE":"UNAVAILABLE")}if(!e.ok){let s=t&&typeof t=="object"&&typeof t.error=="string"&&t.error?t.error:Ao(e.status),o=t&&typeof t=="object"?t.retrySeconds:void 0;throw Object.assign(Error(s),{retrySeconds:o})}return t}function Oe(e,t,s){let o=document.createElement("a"),r=URL.createObjectURL(new Blob([t],{type:s}));o.href=r,o.download=e,o.click(),setTimeout(()=>URL.revokeObjectURL(r),1e3)}function rt(e,t,s){return`${e}:${t}:${Kt(Date.now())}:${s?.revision??""}:${s?.checkedAt??""}`}var Jt={"live.hide":"다음부터 보이지 않기","live.show":"채팅에 검토 상태 표시","live.close":"검토 상태 닫기","live.pending":"자문 대기","live.reviewing":"검토 중","live.complete":"검토 완료","live.partial":"일부 검토 완료","live.failed":"검토 실패","live.missed":"필수 검토 누락","live.collapse":"피드백 접기","live.scope.edited":"편집 도구가 성공했습니다.","live.scope.unknown":"변경 여부를 확인할 수 없습니다.","live.scope.mixed":"편집을 감지했지만 다른 변경은 확인되지 않았습니다.","live.scope.submitted":"직접 제출한 요약만 검토 대상입니다.","live.scope.help":"전달된 내용만 검토합니다. 추가 검토는 /advise 뒤에 요약을 적어 요청하세요.","history.group":"주 공급자 / 모델 · 단계","history.samples":"반영 / 평가","history.few":"표본 부족","history.select":"조언자로 선택","history.threshold":"공급자가 확인되고 평가가 {n}건 이상일 때 선택할 수 있습니다. 통계적 유의성을 보장하지 않습니다.","history.reports":"토큰 보고","live.feedback":"피드백 보기","history.title":"검토 이력","history.rate":"반영률","history.unknownProvider":"공급자 미상","history.mainModel":"메인 모델","history.plan":"설계","history.consultation":"수동 자문","history.implementation":"구현 후 검토","history.diagnosis":"오류 진단","history.applied":"전체 반영","history.partial":"일부 반영","history.declined":"미반영","history.unchanged":"변경 불필요","history.unknown":"미보고","history.override":"내 평가","history.original":"메인 모델 보고 사용","history.unfinished":"미완료","history.latest":"최근 30일 중 최신 30건","history.roi":"모델 조합별 효율 (ROI)","history.avgTokens":"평균 토큰","history.note":"전체 반영·일부 반영·미반영 중 전부 또는 일부 반영한 비율입니다. 내 평가가 우선하며 코드 품질을 측정한 수치는 아닙니다.","advisor.postReview":"구현 후 코드 검토","advisor.onRepeat":"같은 오류가 두 번 연속 발생하면 검토","advisor.extraHelp":"자동 검토 시 코드 일부나 오류 요약이 선택한 조언자 공급자에게 전송될 수 있습니다.","advisor.smartHint":"오타 수정처럼 간단한 작업은 검토를 건너뜁니다.","advisor.manualHint":"채팅에서 /advise로 요청할 때만 검토합니다.","advisor.minimum":"선택한 옵션에는 턴당 최소 {n}회가 필요합니다.","advisor.dailyCalls":"일일 요청 한도","advisor.dailyTokens":"일일 토큰 한도","preview.remaining":"오늘 남은 자문 한도","preview.unlimited":"무제한","preview.single":"단일 검토 1건","preview.dual":"듀얼 검토 · 최대 2건","preview.estimate":"예상 토큰 약 {n}개","preview.length":"계획 글자 수 (선택, 1~8000)","preview.primaryOnly":"현재 한도로는 주 조언자만 호출할 수 있습니다.","preview.reserved":"진행 중인 요청에 {n}토큰이 예약되어 있습니다.","preview.blocked":"현재 한도로 자문 불가","advisor.daily":"0은 무제한입니다. 일일 한도는 UTC 자정에 초기화됩니다.","advisor.help":"사용 예시와 한도 계산","advisor.stats":"오늘과 최근 7일 사용량","advisor.success":"성공","advisor.trigger":"검토 시점","advisor.always":"설계·구현 검토","advisor.smart":"스마트","advisor.manual":"수동 전용","advisor.preset":"검토 관점","advisor.balanced":"균형","advisor.architect":"아키텍처","advisor.reviewer":"코드 리뷰","advisor.performance":"성능","advisor.devil":"가정에 반론 제기","advisor.routing":"설계만 검토하려면 채팅에서 /advise architect 뒤에 질문을 입력하세요.","advisor.limits":"검토 설정","advisor.turn":"턴당 최대 시도 횟수","advisor.failure":"검토 실패·한도 도달 시","advisor.block":"작업 중단","advisor.solo":"메인 모델 단독 진행","advisor.rules":"입력·출력 토큰을 합산합니다. 마지막 요청으로 한도를 넘으면 다음 요청부터 차단됩니다.","advisor.retryHint":"검토 실패 후 시도 횟수가 남았다면 수정한 계획을 다시 보낼 수 있습니다.","advisor.setupMenu":"설정 → ChatGPT에서 연결 후 조언자 모델에 별표를 눌러 주세요.","advisor.selectMain":"외부 메인 모델이 차단되어 있습니다. 검토 설정에서 허용하세요.","advisor.same":"메인 모델과 같습니다. 다른 조언자를 선택하세요.","advisor.unknown":"모델 정보 부족 · 실행 시 확인","advisor.reconnect":"로그인 정보가 변경되었습니다. 다시 연결하세요.","advisor.reselect":"조언자를 찾을 수 없습니다. 다시 선택하세요.","trace.tempOk":"임시 파일 쓰기 및 삭제 성공","trace.tempFail":"임시 파일 검사 실패 · 여유 공간과 권한을 확인하세요.","trace.title":"최근 자문 단계 (30분 이내)","trace.exposed":"도구 노출 확인","trace.unknown":"호출 진입 미확인 · 하네스 실행 기록을 확인하세요.","trace.entered":"도구 진입 확인 · 응답 미확인","trace.failed":"검토 실패 · 실행 기록을 확인하세요.","trace.received":"응답 수신 · 전달 미확인","trace.delivered":"메인 모델의 다음 단계에 피드백 전달","advisor.sharedMenu":"같은 계정의 모든 프로필","advisor.chooseMenu":"메인 모델이 작업을 주도합니다. 조언자를 선택하세요.","advisor.title":"어드바이저 모드","advisor.off":"꺼짐","advisor.hint":"모델 탭에서 ☆를 눌러 조언자 후보를 추가하세요.","advisor.effort":"검토 추론 수준","advisor.maxWords":"최대 응답 단어 수","advisor.allMain":"DeepSeek 외 메인 모델에서도 사용","advisor.dual":"보조 어드바이저 (듀얼)","advisor.dualMode":"듀얼 실행 시점","advisor.dualAlways":"항상 두 모델 모두 호출","advisor.dualConditional":"복잡 작업·연속 오류·/advise dual","advisor.dualManual":"/advise dual 전용","advisor.dualPreset":"보조 검토 관점","advisor.dualEffort":"보조 검토 강도","advisor.dualPrivacy":"듀얼 모드가 실행되면 정제된 요약이 두 프로바이더에 전송되며 일일 요청 한도가 2건 차감됩니다.","advisor.dualBadge":"듀얼","advisor.dualPairs":"추천 조합","advisor.pairArchDevil":"설계 + 반론","advisor.pairReviewPerf":"리뷰 + 성능","advisor.pairBalDevil":"균형 + 반론","advisor.confirmExternal":"같은 계정을 쓰는 모든 프로필에서 메인 모델이 작성한 계획을 {n}로 전송할까요? 작업 내용이나 코드가 포함될 수 있으며 해당 공급자의 할당량을 사용합니다.","advisor.confirm":"같은 계정 등록을 쓰는 모든 프로필에서 메인 모델이 작성한 계획을 OpenAI로 전송합니다. 작업 내용이나 코드가 포함될 수 있고 플랜 사용량이 차감됩니다. 켤까요?","transfer.reloadList":"계정 목록과 복원 이력 다시 불러오기","transfer.title":"설정 백업 및 복원","transfer.download":"백업 다운로드","transfer.file":"백업 불러오기","transfer.copy":"다른 계정에서 복사","transfer.target":"대상 계정 · {n}","transfer.favorites":"즐겨찾기","transfer.models":"모델 설정","transfer.merge":"병합 · 기존 값 유지","transfer.replace":"선택 항목 교체","transfer.preview":"변경 미리보기","transfer.legend":"추가 / 변경 / 삭제 / 충돌로 유지","transfer.order":"순서 변경","transfer.missing":"카탈로그에 없음","transfer.invalid":"호환되지 않는 설정","transfer.history":"복원 이력 · 7일, 최대 5건","transfer.undo":"최근 복원 취소 미리보기","transfer.done":"설정을 적용했습니다.","transfer.stale":"설정이나 이력이 변경되었습니다. 다시 미리 보세요.","transfer.usage":"사용량 기록 포함 · 복원 시 교체만 가능","transfer.note":"인증 정보는 제외됩니다. JSON 파일을 안전하게 보관하세요.","account.confirmForget":"이 등록을 사용하는 모든 프로필에서 로그아웃하고 로그인 정보, 별칭, 즐겨찾기, 최근 모델, 모델 설정, 프리셋, 예산 및 로컬 사용 기록을 삭제합니다. 다른 계정은 초기화 없이 추가할 수 있어요. 삭제할까요?","account.awaiting":"승인 대기 중","account.connected":"연결됨","account.disconnected":"연결 안 됨","account.unavailable":"확인 불가","account.checking":"확인 중","account.refresh":"상태 확인","account.id":"계정 ID","account.title":"ChatGPT 계정","account.planGranted":"플랜 사용 승인됨","account.autoRefresh":"자동 갱신","account.expires":"토큰 만료","account.completeSignIn":"새 탭에서 로그인하고 사용할 워크스페이스를 선택해 주세요.","account.planDescription":"ChatGPT 플랜으로 하네스에서 GPT를 사용하세요. 요청은 플랜 한도나 크레딧을 사용하며 ChatGPT 설정에서 관리할 수 있어요.","account.waiting":"승인 대기 중인 계정","account.consentHelp":"이전에 연결한 계정으로 다시 로그인하세요. 다른 계정은 아래에서 새 ID로 추가하세요.","account.troubleshoot":"로그인과 플랜 공유 문제 해결","account.residency":"브라우저에 데이터 보관 위치 제한이 표시되면 진행 중인 로그인을 취소하고, 사용 가능한 개인 계정이나 다른 워크스페이스를 선택하세요.","account.planRequired":"플랜 사용 승인이 필요해요. 조직에서는 관리자에게 외부 앱 권한과 공유 한도를 확인하세요. 사용 한도에 도달하면 나중에 재시도하세요.","account.sharingHelp":"OpenAI 플랜 공유 안내","account.adminHelp":"관리자 외부 액세스 설정","account.cancelSignIn":"로그인 취소","account.confirmLogout":"이 계정을 공유하는 모든 프로필에서 로그아웃할까요?","account.logout":"로그아웃","account.reconnect":"다시 로그인","account.signIn":"ChatGPT로 계속하기","account.forget":"계정 연결 초기화","profiles.title":"프로필 계정","profiles.hide":"목록 닫기","profiles.manage":"계정 추가 및 전환","profiles.switchHelp":"전환하면 이 프로필의 기본 계정이 바뀌어요. 다른 워크스페이스에서는 새 채팅을 시작하세요.","profiles.active":"사용 중","profiles.loginRequired":"로그인 필요","profiles.alias":"별칭","profiles.save":"저장","profiles.cancel":"취소","profiles.confirmSwitch":"이 계정을 프로필 기본값으로 설정할까요? 기존 대화에는 다른 계정의 내용이 포함될 수 있어요.","profiles.switch":"전환","profiles.editAlias":"별칭 편집","profiles.remove":"삭제","profiles.newId":"새 계정 ID","profiles.example":"새 계정 ID (예: personal)","profiles.add":"계정 추가","profiles.idRules":"소문자로 시작하고 영문 소문자·숫자·하이픈만 사용하세요. 로그인해도 자동 전환되지 않아요.","diagnostics.retry":" 권장 대기 시간 {n}초","diagnostics.toolPassed":"도구 호출 검사 통과","diagnostics.responsePassed":"응답 테스트 통과","diagnostics.synced":"모델 목록을 동기화했어요.","diagnostics.working":"처리 중…","diagnostics.signIn":"ChatGPT 로그인","diagnostics.images":"이미지","diagnostics.switching":"프로필 계정 전환","diagnostics.title":"연결 진단","diagnostics.run":"진단 실행","diagnostics.description":"추론 요청 없이 연결 상태와 모델 목록을 확인해요.","diagnostics.features":"하네스 기능","diagnostics.available":"사용 가능","diagnostics.unavailable":"사용 불가","diagnostics.copy":"진단 결과 복사","diagnostics.copied":"복사했어요.","diagnostics.clipboard":"클립보드 권한을 확인하세요.","catalog.text":"텍스트","catalog.changes":"최근 모델 변경","catalog.added":"추가","catalog.removed":"제외","catalog.fields":"컨텍스트 · 추론 수준 · 기본값 · 입력","catalog.defaultContext":"기본 컨텍스트","catalog.defaultEffort":"기본 추론","catalog.title":"카탈로그","catalog.multimodal":"텍스트 + 이미지","catalog.defaults":"서버 기본값","catalog.effective":"적용값","catalog.checks":"최근 완료된 검사 · 계정, 모델 사양, 적용값 또는 Harness 버전이 바뀌면 초기화됩니다.","catalog.response":"응답","catalog.tool":"도구","catalog.untested":"미검사","catalog.passed":"통과","catalog.mismatch":"불일치","catalog.missing":"모델이 목록에 없습니다.","catalog.changedContext":"컨텍스트 한도 변경","catalog.unsupportedEffort":"지원하지 않는 추론 수준","catalog.review":"검토할 모델 설정","catalog.remove":"설정 삭제","catalog.removeInvalid":"호환되지 않는 저장값을 삭제할까요?","catalog.keepCompatible":"호환되는 값만 유지","models.title":"사용 가능한 모델","models.sync":"동기화","models.updated":"최근 동기화","models.search":"모델 검색","models.order":"채팅에는 ★ 즐겨찾기한 모델만 표시돼요. 모델 이름을 누르면 테스트 대상으로 선택돼요.","models.filters":"모델 필터","models.imagesOnly":"이미지 지원만","models.minContext":"최소 컨텍스트","models.observed":"관측 통계","models.all":"전체","models.errors":"실패 또는 요청 제한","models.clean":"오류 없는 모델","models.fastest":"첫 텍스트 빠른 순","models.throughput":"생성 속도 높은 순","models.clear":"필터 해제","models.period":"사용량 탭에서 선택한 기간을 기준으로 합니다.","models.recent":"최근","models.favorite":"즐겨찾기","models.images":"이미지 지원","models.text":"텍스트 전용","models.tokens":"{n} 토큰","models.settings":"모델 설정","models.custom":"사용자 지정","models.replacePreset":"같은 이름의 프리셋을 덮어쓸까요?","models.context":"컨텍스트 한도","models.effort":"기본 추론 수준","models.default":"모델 기본값","models.apply":"적용","models.reset":"초기화","models.presetName":"프리셋 이름","models.description":"설명 · 작업 목적","models.savePreset":"프리셋 저장","models.noMatch":"검색 결과가 없어요.","models.empty":"사용할 수 있는 모델이 없어요. 플랜 권한을 확인해 주세요.","models.testTitle":"모델 응답 테스트","models.testCost":"플랜 한도나 크레딧에서 응답 검사는 1회, 도구 검사는 최대 2회 차감됩니다. 모델이 제안한 코드는 실행하지 않습니다.","models.testModel":"테스트 모델","models.confirmResponse":"선택한 모델에 테스트 요청을 한 번 보낼까요?","models.testResponse":"응답 테스트","models.confirmTool":"도구 호출과 결과 전달을 검사할까요? 플랜 요청을 최대 2회 사용합니다.","models.testTool":"도구 호출 검사","presets.preview":"현재 → 적용 후","presets.apply":"프리셋 적용","presets.edit":"편집","presets.duplicate":"복제","presets.confirmDelete":"프리셋을 삭제할까요?","presets.delete":"삭제","presets.confirmDefaults":"지원하지 않는 옵션은 기본값으로 바뀝니다. 저장할까요?","presets.saveAs":"저장할 이름","presets.description":"작업 설명","presets.target":"대상 모델","presets.limit":"저장할 한도","presets.effort":"저장할 추론 수준","presets.default":"기본값","presets.saveCopy":"사본 저장","presets.saveChanges":"변경 저장","presets.close":"닫기","presets.title":"작업 프리셋","presets.review":"검토 필요 ","presets.warning":"적용하면 모델 기본 설정과 테스트 대상이 바뀝니다. 채팅에서는 모델을 직접 선택하세요.","setup.review":"진단으로 이동","setup.signIn":"로그인으로 이동","setup.sync":"모델 동기화로 이동","setup.test":"응답 테스트로 이동","setup.failed":"실패","setup.choose":"모델을 즐겨찾기에 추가한 뒤 채팅에서 선택하세요","setup.response":"응답 확인","setup.title":"ChatGPT 연결 가이드","setup.route":"채팅에서는 chatgpt-connect를 선택하세요. 기본 openai-codex와 로그인 설정이 다릅니다.","setup.providers":"하네스 · 공급자 · 키링","setup.failures":"진단 결과 확인 필요","setup.passed":"진단 통과","setup.run":"진단에서 확인 가능","setup.waiting":"브라우저 확인 중","setup.approved":"완료","setup.loginRequired":"로그인 필요","setup.sharing":"플랜 공유","setup.denied":"승인되지 않음","setup.unknown":"미확인","setup.discovery":"모델 탐색","setup.cached":" (이전 목록)","setup.cost":"검사는 선택 사항입니다. 응답 검사는 플랜 요청 1회, 도구 검사는 최대 2회를 사용합니다.","statistics.dayTokens":"오늘 토큰","statistics.dayRequests":"오늘 요청","statistics.weekTokens":"최근 7일 토큰","statistics.weekRequests":"최근 7일 요청","statistics.contributor":"가장 많이 사용한 모델","statistics.prediction":"예상 도달","statistics.nextDay":"다음 UTC 날짜 시작","statistics.estimate":"직전 7일 중 3일 이상 사용한 경우 7일 평균 속도로 예산 도달 시점을 추정해요.","statistics.limits":"로컬 예산 설정","statistics.warnings":"오늘과 최근 7일(오늘 포함)의 예산을 UTC 기준으로 계산합니다. 50%·80%·100%에서 알리며 요청은 차단하지 않습니다. 비워 두면 알림이 꺼집니다.","statistics.save":"예산 저장","statistics.model":"모델 {n}","statistics.export":"{n} 내보내기","statistics.firstText":"첫 텍스트","statistics.completion":"완료","statistics.smallSample":" · 표본 적음","statistics.requestChange":"이전 대비 요청 ","statistics.tokenChange":" · 토큰 ","statistics.noPrevious":"이전 기간 기록 없음","statistics.compare":"모델별 비교","statistics.sort":"비교 정렬","statistics.mostTokens":"토큰 많은 순","statistics.mostRequests":"요청 많은 순","statistics.highLatency":"완료 P95 높은 순","statistics.partial":"오늘은 진행 중 · 비교 기간","statistics.retention":"{limit}일 보관으로 이전 {n}일 비교 불가","statistics.percentiles":"전체 모델 · P50과 P95는 v0.23부터 완료된 요청의 구간 상한이에요. 표본 20건 미만은 변동이 커요. 성공률은 취소를 제외해요.","statistics.avgFirstText":"평균 첫 텍스트와 속도는 표본이 각각 3건 이상일 때 표시해요. 속도는 첫 텍스트 이후 시간과 추론 포함 출력 토큰으로 계산한 추정치예요.","statistics.requests":"건","statistics.tokens":"토큰","statistics.share":"토큰 비중","statistics.success":"성공률","statistics.completed":"완료","statistics.cancelled":"취소","statistics.average":"평균","statistics.cache":"캐시","statistics.limited":"제한","usage.incomplete":"이 실행에서 요청 {n}건을 저장하지 못해 사용량과 예산 집계가 불완전할 수 있어요.","usage.reached":"로컬 예산 도달","usage.warning":"로컬 예산 경고","usage.mainChat":"메인 대화","usage.title":"로컬 사용량","usage.today":"오늘","usage.days":"{n}일","usage.refresh":"사용량 새로고침","usage.description":"이 기기에서 현재 계정으로 보낸 플러그인 요청만 집계합니다. 구독 잔여량은 표시되지 않습니다.","usage.unavailable":"사용량을 읽지 못했어요. 다시 시도하세요.","usage.loading":"불러오는 중…","usage.empty":"이 기간의 요청이 없어요.","usage.failures":"실패 단계","usage.headers":"응답 헤더","usage.first":"첫 이벤트","usage.stream":"스트리밍","usage.timeout":"전체 시간 초과","usage.tokens":"총 토큰","usage.requests":"요청","usage.cached":"입력 캐시 비율","usage.duration":"평균 소요 시간","usage.firstEvent":"평균 첫 이벤트","usage.firstText":"평균 첫 텍스트","usage.generation":"첫 텍스트 이후 평균","usage.unreported":"{n}건은 토큰 정보가 없어 합계에서 제외했어요.","usage.uncached":"일반 입력","usage.cachedTokens":"캐시 입력","usage.output":"출력","usage.reasoning":"추론 포함","usage.limited":"요청 제한","usage.daily":"일별 토큰","usage.history":"최대 {n}일 보관","usage.confirmClear":"이 계정의 모든 기간 로컬 사용량을 삭제할까요?","usage.clear":"사용량 기록 삭제","ui.collapse":"접기","ui.manage":"계정 관리","ui.auto":"자동","ui.confirm":"확인","ui.tabAccount":"계정","ui.tabModels":"모델","ui.tabUsage":"사용량 · 진단","errors.INVALID_BACKUP":"백업 버전과 파일 내용을 확인하세요.","errors.BACKUP_IO":"백업 경로와 권한을 확인하세요. 기존 파일은 덮어쓰지 않아요.","errors.UPDATE_INVALID":"릴리스와 마켓 정보를 확인할 수 없어요.","errors.UPDATE_UNAVAILABLE":"업데이트 정보를 가져오지 못했어요.","errors.DATABASE_VERSION":"새 버전에서 만든 설정이에요. 플러그인을 업데이트하세요.","errors.ACCOUNT_REMOVED":"삭제된 계정이에요. account use <id>로 다시 선택하거나 account reset으로 프로필 기본값을 확인하세요.","errors.KEYRING_SIZE":"인증 정보가 키링 저장 한도를 초과했어요.","errors.BROWSER_FAILED":"브라우저를 열지 못했어요. 실행 옵션 없이 다시 로그인하세요.","errors.PRESET_LIMIT":"프리셋 병합 결과가 32개를 초과해요.","errors.PRESET_EXISTS":"같은 이름의 프리셋이 있어요. 다른 이름을 입력하세요.","errors.INVALID_MODEL_OPTIONS":"모델의 컨텍스트 한도와 지원 추론 수준을 확인하세요.","errors.TASK_ACTIVE":"진행 중인 작업이 끝난 뒤 다시 시도하세요.","errors.SWITCH_UNAVAILABLE":"프로필 설정 편집기를 사용할 수 없어요.","errors.INVALID_ALIAS":"별칭은 48자까지 사용할 수 있어요.","errors.ACCOUNT_EXISTS":"이미 등록된 ID예요. 목록에서 다시 로그인하세요.","errors.INVALID_ACCOUNT":"계정 ID와 프로필 설정을 확인하세요. 소문자로 시작하는 영문 소문자, 숫자, 하이픈을 48자까지 사용할 수 있어요.","errors.INVALID_MODE":"하네스의 플러그인 모드를 확인하세요.","errors.LOGIN_TIMEOUT":"승인 시간이 지나서 로그인을 다시 시작해야 해요.","errors.LOGIN_CANCELLED":"로그인이 취소됐어요. 필요할 때 다시 시도하세요.","errors.ALREADY_CONNECTED":"이미 연결됐어요. 상태를 새로고침하세요.","errors.CONSENT_INCOMPLETE":"승인이 완료되지 않았어요. 워크스페이스 선택과 권한을 확인하세요.","errors.SESSION_CHANGED":"계정 상태가 변경됐어요. 새로고침하세요.","errors.SESSION_BUSY":"다른 작업이 세션을 사용 중이에요. 잠시 후 다시 시도하세요.","errors.LOGIN_REQUIRED":"ChatGPT에 로그인하세요.","errors.ACCOUNT_MISMATCH":"등록된 계정으로 다시 로그인하세요.","errors.INVALID_CLIENT":"등록이 유효하지 않아요. 계정 연결을 초기화한 뒤 다시 로그인하세요.","errors.EXCHANGE_FAILED":"인증 코드 교환 실패. 로그인을 다시 시작하세요.","errors.REFRESH_FAILED":"세션 갱신 실패. 네트워크 확인 후 다시 시도하세요.","errors.REVOCATION_UNCONFIRMED":"ChatGPT 설정에서 앱 연결 해제를 확인하세요.","errors.TOKEN_INVALID":"인증 응답이 올바르지 않아요. 다시 로그인하세요.","errors.PLAN_RESIDENCY_RESTRICTED":"이 워크스페이스의 데이터 보관 위치 요건으로 플랜 공유가 차단됐어요. 허용되는 다른 워크스페이스를 선택하세요.","errors.PLAN_NOT_GRANTED":"계정의 플랜 사용 권한과 워크스페이스 정책을 확인하세요.","errors.IDENTITY":"계정 검증 실패. 시스템 시각과 로그인 계정을 확인하세요.","errors.VAULT_INVALID":"저장된 등록 정보를 읽을 수 없어요. 키링과 파일 권한을 확인하세요.","errors.HOST_ID":"호스트 ID 파일을 확인하세요.","errors.KEYRING":"운영체제 키링을 잠금 해제하고 다시 시도하세요.","errors.TRANSPORT":"네트워크 연결을 확인하세요.","errors.TIMEOUT":"요청 시간이 초과됐어요. 연결을 확인하세요.","errors.AUTH":"인증 상태와 계정 권한을 확인하세요.","errors.RATE_LIMIT":"사용 한도를 확인하고 잠시 후 다시 시도하세요.","errors.SERVER":"모델 서비스가 일시적으로 응답하지 않아요. 잠시 후 다시 시도하세요.","errors.INVALID_CATALOG":"모델 목록 형식이 달라졌어요. 플러그인 업데이트를 확인하세요.","errors.NO_MODELS":"표시 가능한 모델이 없어요. 플랜을 확인하세요.","errors.UNKNOWN_MODEL":"모델 목록을 동기화한 뒤 사용 가능한 모델을 선택하세요.","errors.SIGN_IN":"계정과 승인 상태를 확인하고 다시 로그인하세요.","errors.STALE":"이전 모델 목록을 표시하고 있어요. 다시 동기화하세요.","errors.MISMATCH":"테스트 응답이 일치하지 않아요. 선택한 모델을 확인하세요.","errors.STREAM_CLOSED":"응답이 중단됐어요. 재시도 전에 실행 결과를 확인하세요.","errors.MALFORMED_RESPONSE":"응답 형식을 확인할 수 없어요. 플러그인 버전을 확인하세요.","errors.UNAVAILABLE":"하네스의 계정 모드와 설치 상태를 확인하세요.","errors.POPUP":"팝업을 허용한 뒤 다시 시도하세요.","errors.INVALID_REQUEST":"요청 옵션과 진행 중인 작업을 확인하세요.","errors.CONTENT_REFUSED":"모델이 응답을 거절했어요. 요청을 확인하세요.","errors.EMPTY_RESPONSE":"표시할 응답이 없어요. 모델 지원 범위를 확인하세요.","errors.INVALID_RESPONSE":"모델 응답 실패. 작업 결과를 확인하세요.","errors.UNSUPPORTED_CONTENT":"지원하는 입력 형식을 확인하세요.","errors.UNKNOWN":"연결 진단을 실행하고 하네스 상태를 확인하세요.","checks.installation":"플러그인 설치","checks.compatibility":"하네스 연동","checks.provider":"모델 공급자 등록","checks.keyring":"운영체제 키링","checks.models":"모델 목록","checks.passed":"정상","checks.failed":"확인 필요","checks.skipped":"건너뜀","checks.configured":"설정됨","checks.verified":"검증 완료","checks.experimental":"실험 지원","checks.unverified":"미검증","checks.unsupported":"미지원","usage.days.one":"{n}일","models.tokens.one":"{n} 토큰","usage.unreported.one":"요청 {n}건의 토큰 수를 알 수 없어요.","batch.title":"모델 능력 비교 및 일괄 검사","batch.description":"이미지는 카탈로그 기준입니다. 실제 사용은 이번 실행의 검사 외 요청입니다. 기본적으로 완료된 검사는 건너뜁니다.","batch.model":"모델 선택","batch.image":"이미지 입력","batch.context":"적용 컨텍스트","batch.text":"응답 검사","batch.tool":"도구 검사","batch.observed":"최근 실제 사용","batch.declared":"지원 명시","batch.noReader":"지원 명시 · 첨부 불가","batch.unspecified":"명시 안 됨","batch.type":"검사 종류","batch.again":"완료된 검사도 다시 실행","batch.maximum":"최대 요청 횟수 {n}회","batch.confirm":"플랜 한도나 크레딧을 사용합니다. 선택한 검사를 실행할까요?","batch.start":"선택 모델 검사","batch.stopped":"검사 중단","pick.title":"작업별 모델 추천","pick.goal":"작업 목적","pick.speed":"빠른 응답","pick.coding":"장시간 코딩","pick.image":"이미지 분석","pick.success":"안정성 우선","pick.context":"대규모 컨텍스트","pick.info":"선택한 기간의 로컬 기록에서 검사와 취소를 제외합니다. 코드 품질 평가는 하지 않으며 채팅 모델도 바뀌지 않습니다.","pick.speedInfo":"속도 표본 3건 이상 · 평균 첫 텍스트 시간에 100토큰 생성 예상 시간을 더해 비교합니다.","pick.none":"조건에 맞는 후보가 없습니다.","pick.noData":"비교 가능한 일반 요청 기록 없음","pick.caution":"참고용 · 표본 부족, 조건 차이 또는 불완전한 기록","pick.comparable":"같은 요청 유형·입력 구간에서 표본 20건 이상","pick.last":"최근 완료일","pick.mode":"요청 유형","pick.text":"텍스트만","pick.tools":"도구 활성화","pick.images":"이미지 포함","pick.mixed":"이미지 및 도구","pick.probes":"연결 검사","pick.input":"입력 토큰","pick.breakdown":"요청 유형·입력 크기별 통계","pick.toolsInfo":"캐시 포함 · 도구 활성화는 실제 호출 여부와 관계없이 도구가 제공된 요청입니다.","pick.legacy":"분류 전 기록 {n}건 · 추천에서 제외","pick.requirements":"프리셋 작업 조건 (선택)","pick.priority":"우선순위","pick.preferred":"선호 추론 수준","pick.needsImage":"이미지 입력 필수","pick.needsTool":"도구 검사 통과 필수","pick.incompatible":"현재 모델이 조건을 충족하지 않습니다.","pick.alternatives":"대체 후보 · 선택하면 편집 화면이 열립니다.","pick.call":"도구 호출·결과"};var Xt={"live.hide":"Don’t show again","live.show":"Show review status in chat","live.close":"Dismiss review status","live.pending":"Awaiting advice","live.reviewing":"Reviewing","live.complete":"Review complete","live.partial":"Partial review","live.failed":"Review failed","live.missed":"Required review missed","live.collapse":"Hide feedback","live.scope.edited":"Edit tool succeeded.","live.scope.unknown":"Changes unconfirmed.","live.scope.mixed":"Edit observed. Other changes unconfirmed.","live.scope.submitted":"Consultation covers the submitted summary only.","live.scope.help":"Only submitted content is reviewed. Use /advise with a summary for more feedback.","history.group":"Main provider / model · stage","history.samples":"Adopted / rated","history.few":"Insufficient data","history.select":"Choose advisor","history.threshold":"Requires a known provider and {n} ratings. This is a display threshold, not statistical significance.","history.reports":"Token reports","live.feedback":"Show feedback","history.title":"Review history","history.rate":"Adoption","history.unknownProvider":"Unknown provider","history.mainModel":"Main model","history.plan":"Plan","history.consultation":"Consultation","history.implementation":"Code review","history.diagnosis":"Diagnosis","history.applied":"Applied","history.partial":"Partly applied","history.declined":"Declined","history.unchanged":"No change needed","history.unknown":"Unreported","history.override":"Your assessment","history.original":"Use main model report","history.unfinished":"Unfinished","history.latest":"Latest 30 in 30 days","history.roi":"Model pair comparison","history.avgTokens":"Avg tokens","history.note":"Includes full and partial adoption among applied, partly applied or declined reviews. Your assessment takes priority. These reports do not measure code quality.","advisor.postReview":"Review changes before finishing","advisor.onRepeat":"Ask after two matching failures","advisor.extraHelp":"Automatic reviews may send code excerpts or error summaries to the selected advisor providers.","advisor.smartHint":"Skip simple edits such as typo fixes.","advisor.manualHint":"Reviews run only when you use /advise in chat.","advisor.minimum":"These options require at least {n} attempts per turn.","advisor.dailyCalls":"Daily requests","advisor.dailyTokens":"Daily tokens budget","preview.remaining":"Remaining today for reviews","preview.unlimited":"Unlimited","preview.single":"Single review · 1 request","preview.dual":"Dual review · up to 2 requests","preview.estimate":"Estimated tokens · {n}","preview.length":"Plan length (optional, 1–8000 characters)","preview.primaryOnly":"Only the primary reviewer fits the current limits.","preview.reserved":"Pending requests reserve {n} tokens.","preview.blocked":"Review currently blocked","advisor.daily":"Daily limits reset at 00:00 UTC. Set either limit to 0 for unlimited use.","advisor.help":"Example and budget rules","advisor.stats":"Today and last 7 days","advisor.success":"Succeeded","advisor.trigger":"Review trigger","advisor.always":"Design and implementation","advisor.smart":"Smart","advisor.manual":"Manual only","advisor.preset":"Review focus","advisor.balanced":"Balanced","advisor.architect":"Architecture","advisor.reviewer":"Code review","advisor.performance":"Performance","advisor.devil":"Challenge assumptions","advisor.routing":"Try /advise architect Review the login flow for feedback without code changes.","advisor.limits":"Advisor budget and usage","advisor.turn":"Attempts per turn","advisor.failure":"On failure or limit","advisor.block":"Stop the task","advisor.solo":"Continue with the main model only","advisor.rules":"The budget counts input and output tokens. A final request can exceed the limit and block subsequent requests.","advisor.retryHint":"After a failed review you can resubmit a revised plan if attempts remain.","advisor.setupMenu":"Connect and star a reviewer in Settings → ChatGPT.","advisor.selectMain":"External main models are disabled. Enable them in review settings.","advisor.same":"Same model. Choose a different advisor.","advisor.unknown":"Missing model details. Checked at runtime.","advisor.reconnect":"Sign-in changed. Reconnect your account.","advisor.reselect":"Advisor unavailable. Select another.","trace.tempOk":"Temporary file written and removed","trace.tempFail":"Temporary file check failed. Check space and permissions.","trace.title":"Latest review stage (last 30 min)","trace.exposed":"Tool exposed","trace.unknown":"No confirmed invocation. Check the Harness trace.","trace.entered":"Tool entered. No confirmed response.","trace.failed":"Review failed. Check the execution trace.","trace.received":"Response received. Delivery unconfirmed.","trace.delivered":"Feedback passed to the next main model step","advisor.sharedMenu":"All profiles sharing this account","advisor.chooseMenu":"Choose an advisor. The main model leads the task.","advisor.title":"Advisor Mode","advisor.off":"Off","advisor.hint":"Star a model in Models to make it available here.","advisor.effort":"Review effort","advisor.maxWords":"Max reply words","advisor.allMain":"Allow non-DeepSeek main models","advisor.dual":"Secondary advisor (Dual)","advisor.dualMode":"Dual trigger","advisor.dualAlways":"Always both advisors","advisor.dualConditional":"Complex, repeated errors & /advise dual","advisor.dualManual":"Only /advise dual","advisor.dualPreset":"Secondary focus","advisor.dualEffort":"Secondary effort","advisor.dualPrivacy":"When dual mode triggers, sanitized summaries may be sent to both providers and consume 2 daily requests.","advisor.dualBadge":"Dual","advisor.dualPairs":"Quick pairs","advisor.pairArchDevil":"Architecture + Devil","advisor.pairReviewPerf":"Review + Perf","advisor.pairBalDevil":"Balanced + Devil","advisor.confirmExternal":"Send the main model’s plan to {n} across all profiles sharing this account? Plans may contain task details or code and use that provider’s quota.","advisor.confirm":"Send the main model’s plan to OpenAI across all profiles sharing this registration? Plans may contain task details or code and use your plan allowance.","transfer.reloadList":"Reload accounts and restore history","transfer.title":"Settings backup and restore","transfer.download":"Download backup","transfer.file":"Load backup","transfer.copy":"Copy from another account","transfer.target":"Destination · {n}","transfer.favorites":"Favorites","transfer.models":"Model settings","transfer.merge":"Merge · keep existing values","transfer.replace":"Replace selected sections","transfer.preview":"Preview changes","transfer.legend":"Added / changed / removed / kept on conflict","transfer.order":"Order changed","transfer.missing":"Missing from catalog","transfer.invalid":"Incompatible settings","transfer.history":"Restore history · 7 days, up to 5 entries","transfer.undo":"Preview undo of last restore","transfer.done":"Settings applied.","transfer.stale":"Settings or history changed. Preview again.","transfer.usage":"Include usage · replace only on restore","transfer.note":"Credentials are excluded. Keep the JSON file private.","account.confirmForget":"Sign out all profiles using this registration and delete its credentials, alias, favorites, recent models, model settings, presets, budgets and local usage history? You can add another account without deleting this one.","account.awaiting":"Awaiting approval","account.connected":"Connected","account.disconnected":"Disconnected","account.unavailable":"Unavailable","account.checking":"Checking","account.refresh":"Refresh status","account.id":"Account ID","account.title":"ChatGPT account","account.planGranted":"Plan access granted","account.autoRefresh":"Auto-refresh","account.expires":"Token expires","account.completeSignIn":"Complete sign-in and select your workspace in the new tab.","account.planDescription":"Use your ChatGPT plan in Harness. Requests use your allowance or credits. Manage access in ChatGPT settings.","account.waiting":"Waiting for consent for","account.consentHelp":"Sign in with the original account. To use a different account, add a new ID below.","account.troubleshoot":"Troubleshoot sign-in and plan sharing","account.residency":"If the browser reports a data residency restriction, cancel any pending sign-in and choose an eligible personal or other workspace.","account.planRequired":"Plan access is required. Ask your admin about app permissions and sharing limits. If you reached a usage limit, retry later.","account.sharingHelp":"OpenAI plan sharing guide","account.adminHelp":"Admin external access settings","account.cancelSignIn":"Cancel sign-in","account.confirmLogout":"Sign out of this account in all profiles that use it?","account.logout":"Sign out","account.reconnect":"Sign in again","account.signIn":"Continue with ChatGPT","account.forget":"Forget account","profiles.title":"Profile accounts","profiles.hide":"Hide accounts","profiles.manage":"Add or switch accounts","profiles.switchHelp":"Switching saves this profile’s default. Start a new chat when changing workspaces.","profiles.active":"Active","profiles.loginRequired":"Sign-in required","profiles.alias":"Alias","profiles.save":"Save","profiles.cancel":"Cancel","profiles.confirmSwitch":"Switch this profile to this account? Existing chats may contain another account’s data.","profiles.switch":"Switch","profiles.editAlias":"Edit alias","profiles.remove":"Remove","profiles.newId":"New account ID","profiles.example":"New ID (e.g. personal)","profiles.add":"Add account","profiles.idRules":"Use lowercase letters, numbers and hyphens, starting with a letter. Adding an account keeps the current one active.","diagnostics.retry":" Suggested wait {n} s","diagnostics.toolPassed":"Tool round trip verified","diagnostics.responsePassed":"Response verified","diagnostics.synced":"Models synced.","diagnostics.working":"Working…","diagnostics.signIn":"ChatGPT sign-in","diagnostics.images":"Images","diagnostics.switching":"Profile account switching","diagnostics.title":"Diagnostics","diagnostics.run":"Run diagnostics","diagnostics.description":"Checks connectivity and model discovery without inference.","diagnostics.features":"Host features","diagnostics.available":"Available","diagnostics.unavailable":"Unavailable","diagnostics.copy":"Copy diagnostics","diagnostics.copied":"Copied.","diagnostics.clipboard":"Check clipboard permission.","catalog.text":"Text","catalog.changes":"Latest catalog changes","catalog.added":"Added","catalog.removed":"Removed","catalog.fields":"Context · Efforts · Default · Input","catalog.defaultContext":"Default context","catalog.defaultEffort":"Default effort","catalog.title":"Catalog","catalog.multimodal":"Text + images","catalog.defaults":"Server defaults","catalog.effective":"Effective settings","catalog.checks":"Latest completed checks. Changes to account, capabilities, effective settings or Harness version invalidate results.","catalog.response":"Response","catalog.tool":"Tool","catalog.untested":"Not tested","catalog.passed":"Passed","catalog.mismatch":"Mismatch","catalog.missing":"Model unavailable.","catalog.changedContext":"Context limit changed","catalog.unsupportedEffort":"Unsupported effort","catalog.review":"Review saved settings","catalog.remove":"Remove settings","catalog.removeInvalid":"Remove incompatible saved values?","catalog.keepCompatible":"Keep compatible settings","models.title":"Available models","models.sync":"Sync models","models.updated":"Last synced","models.search":"Search models","models.order":"Only starred models appear in chat. Select a name here to test it.","models.filters":"Model filters","models.imagesOnly":"Images only","models.minContext":"Minimum context","models.observed":"Observed results","models.all":"All","models.errors":"Errors or limits","models.clean":"No observed errors","models.fastest":"First text, fastest","models.throughput":"Highest tok/s","models.clear":"Clear filters","models.period":"Uses the period selected in Local usage.","models.recent":"Recent","models.favorite":"Favorite","models.images":"Images","models.text":"Text only","models.tokens":"{n} tokens","models.settings":"Model settings","models.custom":"Custom","models.replacePreset":"Replace this preset?","models.context":"Context limit","models.effort":"Reasoning effort","models.default":"Model default","models.apply":"Apply","models.reset":"Reset","models.presetName":"Preset name","models.description":"Description or purpose","models.savePreset":"Save preset","models.noMatch":"No matching models.","models.empty":"No models available. Check your plan access.","models.testTitle":"Connection test","models.testCost":"Response checks use one plan request. Tool checks use up to two. No model-provided code runs.","models.testModel":"Test model","models.confirmResponse":"Send one test request to the selected model?","models.testResponse":"Test response","models.confirmTool":"Check tool calling and result delivery? Uses up to two plan requests.","models.testTool":"Test tool call","presets.preview":"Current → after apply","presets.apply":"Apply preset","presets.edit":"Edit preset","presets.duplicate":"Duplicate preset","presets.confirmDelete":"Delete preset?","presets.delete":"Delete preset","presets.confirmDefaults":"Unsupported options will use defaults. Save?","presets.saveAs":"Save as","presets.description":"Task description","presets.target":"Target model","presets.limit":"Preset limit","presets.effort":"Preset effort","presets.default":"Default","presets.saveCopy":"Save copy","presets.saveChanges":"Save changes","presets.close":"Close","presets.title":"Task presets","presets.review":"Review ","presets.warning":"Applying changes model defaults and the test selection. Select the model in chat yourself.","setup.review":"Review diagnostics","setup.signIn":"Go to sign-in","setup.sync":"Go to model sync","setup.test":"Go to response test","setup.failed":"Failed","setup.choose":"Star a model, then select it under chatgpt-connect in chat","setup.response":"Response check","setup.title":"ChatGPT setup","setup.route":"Use chatgpt-connect in chat. The built-in openai-codex route has separate credentials.","setup.providers":"Harness · provider · keyring","setup.failures":"Review failed checks","setup.passed":"Checks passed","setup.run":"Run diagnostics to verify","setup.waiting":"Waiting for browser","setup.approved":"Approved","setup.loginRequired":"Sign in required","setup.sharing":"Plan sharing","setup.denied":"Not granted","setup.unknown":"Unknown","setup.discovery":"Model discovery","setup.cached":" (cached)","setup.cost":"Optional checks use one plan request for text or up to two for tools.","statistics.dayTokens":"Daily tokens budget","statistics.dayRequests":"Daily requests","statistics.weekTokens":"7-day tokens","statistics.weekRequests":"7-day requests","statistics.contributor":"Top contributor","statistics.prediction":"Estimated crossing","statistics.nextDay":"Next UTC day","statistics.estimate":"Estimates use the preceding 7 full days at a steady rate with at least 3 active days.","statistics.limits":"Local budgets","statistics.warnings":"Warnings at 50%, 80% and 100% for today and the last 7 UTC days including today. Leave blank to disable. Requests remain available.","statistics.save":"Save budgets","statistics.model":"Model {n}","statistics.export":"Export {n}","statistics.firstText":"First text","statistics.completion":"Completion","statistics.smallSample":" · small sample","statistics.requestChange":"Request change ","statistics.tokenChange":" · Token change ","statistics.noPrevious":"No previous activity recorded","statistics.compare":"Compare models","statistics.sort":"Sort comparison","statistics.mostTokens":"Most tokens","statistics.mostRequests":"Most requests","statistics.highLatency":"Highest completion P95","statistics.partial":"Today is partial · Compared with","statistics.retention":"Previous {n} days outside retention ({limit} days)","statistics.percentiles":"All models · P50 and P95 show bucket upper bounds for completions since v0.23. Fewer than 20 samples can be noisy. Success excludes cancellations.","statistics.avgFirstText":"Average first text and speed require 3 samples each. Speed estimates use time after first text and output tokens including reasoning.","statistics.requests":"req","statistics.tokens":"tokens","statistics.share":"Token share","statistics.success":"Success","statistics.completed":"Completed","statistics.cancelled":"Cancelled","statistics.average":"Avg","statistics.cache":"Cache","statistics.limited":"Limited","usage.incomplete":"Usage and budget totals may be incomplete. Requests not saved in this session: {n}","usage.reached":"Local budget reached","usage.warning":"Local budget warning","usage.mainChat":"Main chat","usage.title":"Local usage","usage.today":"Today","usage.days":"{n} days","usage.refresh":"Refresh usage","usage.description":"Only plugin requests for this registration on this device. Plan balance is unavailable.","usage.unavailable":"Usage unavailable. Please retry.","usage.loading":"Loading…","usage.empty":"No requests in this period.","usage.failures":"Failed requests by stage","usage.headers":"Headers","usage.first":"First event","usage.stream":"Streaming","usage.timeout":"Total timeout","usage.tokens":"Total tokens","usage.requests":"Requests","usage.cached":"Cached input","usage.duration":"Avg duration","usage.firstEvent":"Avg first event","usage.firstText":"Avg first text","usage.generation":"Avg after first text","usage.unreported":"Token counts unavailable for {n} requests.","usage.uncached":"Uncached input","usage.cachedTokens":"Cached input tokens","usage.output":"Output","usage.reasoning":"includes reasoning","usage.limited":"Rate limited","usage.daily":"Daily tokens","usage.history":"{n}-day history","usage.confirmClear":"Clear all local usage history for this registration?","usage.clear":"Clear history","ui.collapse":"Collapse","ui.manage":"Manage account","ui.auto":"Auto","ui.confirm":"Confirm","ui.tabAccount":"Account","ui.tabModels":"Models","ui.tabUsage":"Usage & Diagnostics","errors.INVALID_BACKUP":"Check the backup format and schema version.","errors.BACKUP_IO":"Check the backup path and permissions. Existing files are never overwritten.","errors.UPDATE_INVALID":"Release and market metadata could not be verified.","errors.UPDATE_UNAVAILABLE":"Release information unavailable. Retry later.","errors.DATABASE_VERSION":"Update the plugin to read this newer settings database.","errors.ACCOUNT_REMOVED":"Account removed. Select with account use <id> or return to the profile with account reset.","errors.KEYRING_SIZE":"The registration exceeds keyring storage limits.","errors.BROWSER_FAILED":"Cannot launch the browser. Retry login without a browser flag.","errors.PRESET_LIMIT":"Merging would exceed 32 presets.","errors.PRESET_EXISTS":"A preset with that name already exists. Choose a different name.","errors.INVALID_MODEL_OPTIONS":"Check the model context limit and supported reasoning levels.","errors.TASK_ACTIVE":"Wait for active tasks to finish and try again.","errors.SWITCH_UNAVAILABLE":"The profile editor is unavailable.","errors.INVALID_ALIAS":"Use a label of up to 48 characters.","errors.ACCOUNT_EXISTS":"This ID is registered. Sign in again from the list.","errors.INVALID_ACCOUNT":"Check the profile and account ID. Start with a lowercase letter and use up to 48 lowercase letters, digits or hyphens.","errors.INVALID_MODE":"Check the plugin mode in this profile.","errors.LOGIN_TIMEOUT":"Sign-in timed out. Start again.","errors.LOGIN_CANCELLED":"Sign-in cancelled. Start again when ready.","errors.ALREADY_CONNECTED":"Already connected. Refresh status.","errors.CONSENT_INCOMPLETE":"Finish consent for the intended workspace.","errors.SESSION_CHANGED":"Account changed. Refresh status.","errors.SESSION_BUSY":"Session in use. Wait and retry.","errors.LOGIN_REQUIRED":"Sign in to ChatGPT.","errors.ACCOUNT_MISMATCH":"Sign in with the previously registered account.","errors.INVALID_CLIENT":"Invalid registration. Forget the account and sign in again.","errors.EXCHANGE_FAILED":"Code exchange failed. Restart sign-in.","errors.REFRESH_FAILED":"Refresh failed. Check connectivity and retry.","errors.REVOCATION_UNCONFIRMED":"Check revocation in ChatGPT settings.","errors.TOKEN_INVALID":"Invalid token response. Sign in again.","errors.PLAN_RESIDENCY_RESTRICTED":"Data residency rules block plan sharing in this workspace. Choose another eligible workspace.","errors.PLAN_NOT_GRANTED":"Check plan permission and workspace policy.","errors.IDENTITY":"Identity check failed. Check the system clock and account.","errors.VAULT_INVALID":"Check keyring data and directory permissions.","errors.HOST_ID":"Check the host ID file.","errors.KEYRING":"Unlock the OS keyring and retry.","errors.TRANSPORT":"Check network connectivity.","errors.TIMEOUT":"Request timed out. Check connectivity.","errors.AUTH":"Check sign-in and account permissions.","errors.RATE_LIMIT":"Check usage limits and retry later.","errors.SERVER":"Service unavailable. Retry later.","errors.INVALID_CATALOG":"Invalid catalog. Check plugin updates.","errors.NO_MODELS":"No visible models. Check plan access.","errors.UNKNOWN_MODEL":"Sync models and choose an available ID.","errors.SIGN_IN":"Check consent and retry sign-in.","errors.STALE":"Showing cached models. Sync again.","errors.MISMATCH":"Unexpected test response. Check the selected model.","errors.STREAM_CLOSED":"Stream ended early. Review results before retrying.","errors.MALFORMED_RESPONSE":"Malformed response. Check plugin compatibility.","errors.UNAVAILABLE":"Check Harness installation and account mode.","errors.POPUP":"Allow pop-ups and retry.","errors.INVALID_REQUEST":"Check request options and active operations.","errors.CONTENT_REFUSED":"The model declined. Review the request.","errors.EMPTY_RESPONSE":"No output. Check model capabilities.","errors.INVALID_RESPONSE":"Model response failed. Review the result.","errors.UNSUPPORTED_CONTENT":"Check supported input formats.","errors.UNKNOWN":"Run diagnostics and check Harness.","checks.installation":"Plugin installation","checks.compatibility":"Harness integration","checks.provider":"Provider registration","checks.keyring":"OS keyring","checks.models":"Model catalog","checks.passed":"Passed","checks.failed":"Failed","checks.skipped":"Skipped","checks.configured":"Configured","checks.verified":"Verified","checks.experimental":"Experimental","checks.unverified":"Unverified","checks.unsupported":"Unsupported","usage.days.one":"{n} day","models.tokens.one":"{n} token","usage.unreported.one":"Token counts unavailable for {n} request.","batch.title":"Compare capabilities and run checks","batch.description":"Image input comes from the catalog. Recent use excludes checks and covers this session. Completed checks are skipped by default.","batch.model":"Select models","batch.image":"Image input","batch.context":"Effective context","batch.text":"Response check","batch.tool":"Tool check","batch.observed":"Recent use","batch.declared":"Declared","batch.noReader":"Declared · attachments unavailable","batch.unspecified":"Not listed","batch.type":"Check type","batch.again":"Repeat completed checks","batch.maximum":"Maximum requests: {n}","batch.confirm":"These checks use plan allowance or credits. Run the selected checks?","batch.start":"Check selected models","batch.stopped":"Stopped","pick.title":"Model suggestions by task","pick.goal":"Task goal","pick.speed":"Fast response","pick.coding":"Long coding sessions","pick.image":"Image analysis","pick.success":"Reliability first","pick.context":"Large context","pick.info":"Uses the local usage period, excluding checks and cancellations. Does not assess code quality or change the chat model.","pick.speedInfo":"At least 3 speed samples. Compares average time to first text plus estimated time for 100 tokens.","pick.none":"No matching candidates.","pick.noData":"No comparable chat requests","pick.caution":"Limited evidence · sparse, mixed or incomplete data","pick.comparable":"20+ samples in the same request and input group","pick.last":"Last completion","pick.mode":"Request type","pick.text":"Text only","pick.tools":"Tools enabled","pick.images":"With images","pick.mixed":"Images and tools","pick.probes":"Connection checks","pick.input":"Input tokens","pick.breakdown":"Usage by request type and input size","pick.toolsInfo":"Includes cached input. Tools enabled means tools were offered, even if unused.","pick.legacy":"Unclassified requests excluded from suggestions: {n}","pick.requirements":"Preset requirements (optional)","pick.priority":"Priority","pick.preferred":"Preferred effort","pick.needsImage":"Require image input","pick.needsTool":"Require a passed tool check","pick.incompatible":"Current model does not meet the requirements.","pick.alternatives":"Alternatives · select to edit the preset.","pick.call":"Tool call or result"};var $t={"live.hide":"不再显示","live.show":"在聊天中显示审阅状态","live.close":"关闭审阅状态","live.pending":"等待咨询","live.reviewing":"审核中","live.complete":"审核完成","live.partial":"部分审核完成","live.failed":"审核失败","live.missed":"缺少必要审核","live.collapse":"收起反馈","live.scope.edited":"编辑工具执行成功。","live.scope.unknown":"无法确认更改。","live.scope.mixed":"已检测到编辑，其他更改未确认。","live.scope.submitted":"仅咨询提交的摘要。","live.scope.help":"仅审核提交的内容。若需补充审核，请在 /advise 后输入摘要。","history.group":"主供应商 / 模型 · 阶段","history.samples":"采纳 / 已评价","history.few":"样本不足","history.select":"选为顾问","history.threshold":"需已知供应商和至少 {n} 条评价。该门槛不代表统计显著性。","history.reports":"令牌报告","live.feedback":"查看反馈","history.title":"审核历史","history.rate":"采纳率","history.unknownProvider":"未知提供商","history.mainModel":"主模型","history.plan":"方案","history.consultation":"手动咨询","history.implementation":"实施后审核","history.diagnosis":"错误诊断","history.applied":"全部采纳","history.partial":"部分采纳","history.declined":"未采纳","history.unchanged":"无需修改","history.unknown":"未报告","history.override":"我的评价","history.original":"使用主模型报告","history.unfinished":"未完成","history.latest":"近 30 天最新 30 条","history.roi":"模型组合效果对比","history.avgTokens":"平均令牌","history.note":"在全部采纳、部分采纳与未采纳中，全部或部分采纳的比例。以你的评价为准，此比例不衡量代码质量。","advisor.postReview":"完成前审核代码修改","advisor.onRepeat":"连续两次出现相同错误时咨询","advisor.extraHelp":"自动审查可能向所选顾问的供应商发送代码片段或错误摘要。","advisor.smartHint":"跳过修正错别字等简单任务。","advisor.manualHint":"仅在聊天中使用 /advise 时审查。","advisor.minimum":"所选选项每轮至少需要 {n} 次尝试。","advisor.dailyCalls":"每日请求数","advisor.dailyTokens":"每日令牌预算","preview.remaining":"今日剩余审查额度","preview.unlimited":"不限","preview.single":"单次审查 · 1 个请求","preview.dual":"双顾问审核 · 最多 2 个请求","preview.estimate":"预计消耗 {n} 个令牌","preview.length":"计划字数（可选，1–8000）","preview.primaryOnly":"当前额度仅够主顾问使用。","preview.reserved":"进行中的请求已预留 {n} 个令牌。","preview.blocked":"当前已阻止审查","advisor.daily":"每日限额在 UTC 00:00 重置。设为 0 表示不限。","advisor.help":"示例和限额规则","advisor.stats":"今天和最近 7 天的用量","advisor.success":"成功","advisor.trigger":"审核时机","advisor.always":"设计与实施审核","advisor.smart":"智能","advisor.manual":"仅手动","advisor.preset":"审核重点","advisor.balanced":"均衡","advisor.architect":"架构","advisor.reviewer":"代码审查","advisor.performance":"性能","advisor.devil":"质疑假设","advisor.routing":"输入「/advise architect 审查登录流程」即可获取设计建议，不会更改代码。","advisor.limits":"顾问预算与用量","advisor.turn":"每轮最多尝试次数","advisor.failure":"审核失败或达到限额时","advisor.block":"停止任务","advisor.solo":"仅由主模型继续执行","advisor.rules":"输入和输出令牌合并计数。 最后一次请求可能超出限额，之后的请求将被阻止。","advisor.retryHint":"审查失败后，若仍有尝试次数，可再次提交修改后的计划。","advisor.setupMenu":"在设置 → ChatGPT 中连接账户并收藏顾问模型。","advisor.selectMain":"外部主模型已禁用，请在审查设置中启用。","advisor.same":"与主模型相同，请更换顾问。","advisor.unknown":"模型信息不足，运行时检查。","advisor.reconnect":"登录已更改，请重新连接。","advisor.reselect":"顾问不可用，请重新选择。","trace.tempOk":"临时文件写入并删除成功","trace.tempFail":"临时文件检查失败，请检查空间和权限。","trace.title":"最近审查阶段（30 分钟内）","trace.exposed":"工具已提供","trace.unknown":"未确认调用，请查看 Harness 运行记录。","trace.entered":"已进入工具，未确认响应。","trace.failed":"审查失败，请查看运行记录。","trace.received":"已收到响应，未确认传递。","trace.delivered":"反馈已传给主模型的下一步","advisor.sharedMenu":"共享此账户的所有配置","advisor.chooseMenu":"主模型负责执行任务。请选择顾问。","advisor.title":"顾问模式","advisor.off":"关闭","advisor.hint":"在模型选项卡中点击 ☆ 添加顾问。","advisor.effort":"审核推理强度","advisor.maxWords":"回复最大词数","advisor.allMain":"允许非 DeepSeek 主模型使用","advisor.dual":"辅助顾问（双顾问）","advisor.dualMode":"双顾问触发时机","advisor.dualAlways":"始终同时调用两位顾问","advisor.dualConditional":"复杂任务、连续错误及 /advise dual","advisor.dualManual":"仅 /advise dual","advisor.dualPreset":"辅助审查重点","advisor.dualEffort":"辅助审查强度","advisor.dualPrivacy":"触发双顾问时，脱敏摘要可能同时发送给两个提供方，并计入 2 次每日请求。","advisor.dualBadge":"双顾问","advisor.dualPairs":"快捷组合","advisor.pairArchDevil":"架构 + 反例","advisor.pairReviewPerf":"审查 + 性能","advisor.pairBalDevil":"均衡 + 反例","advisor.confirmExternal":"要在共享此账户的所有配置中将主模型的方案发送给 {n} 吗？方案可能包含任务详情或代码，并消耗该提供商的额度。","advisor.confirm":"要为使用此账号配置的所有配置文件启用吗？主模型 编写的方案将发送给 OpenAI，可能包含任务详情或代码，并消耗套餐额度。","transfer.reloadList":"重新加载账户和恢复历史","transfer.title":"设置备份与恢复","transfer.download":"下载备份","transfer.file":"载入备份","transfer.copy":"从其他账户复制","transfer.target":"目标账户 · {n}","transfer.favorites":"收藏","transfer.models":"模型设置","transfer.merge":"合并 · 保留现有值","transfer.replace":"替换选中部分","transfer.preview":"预览更改","transfer.legend":"新增 / 更改 / 删除 / 冲突保留","transfer.order":"顺序更改","transfer.missing":"目录中缺失","transfer.invalid":"不兼容的设置","transfer.history":"恢复历史 · 7 天内最多 5 条","transfer.undo":"预览撤销上次恢复","transfer.done":"已应用设置。","transfer.stale":"设置或历史已更改。请重新预览。","transfer.usage":"包含用量记录 · 恢复时仅可替换","transfer.note":"不含凭据。请妥善保管 JSON 文件。","account.confirmForget":"要退出所有共用此账号的配置并删除其凭据、别名、收藏、最近的模型、模型设置、预设、预算及本地用量记录吗？无需删除即可添加其他账号。","account.awaiting":"等待批准","account.connected":"已连接","account.disconnected":"未连接","account.unavailable":"不可用","account.checking":"检查中","account.refresh":"刷新状态","account.id":"账号 ID","account.title":"ChatGPT 账号","account.planGranted":"已授权使用套餐","account.autoRefresh":"自动刷新","account.expires":"令牌到期时间","account.completeSignIn":"在新标签页中登录并选择工作区。","account.planDescription":"在 Harness 中使用 ChatGPT 套餐。请求会消耗额度或点数。可在 ChatGPT 设置中管理授权。","account.waiting":"等待授权","account.consentHelp":"请使用原账号重新登录。若要使用其他账号，请在下方添加新 ID。","account.troubleshoot":"登录和套餐共享帮助","account.residency":"如果浏览器提示数据驻留限制，请取消正在进行的登录，然后选择符合条件的个人或其他工作区。","account.planRequired":"需要授权使用套餐。请向管理员确认应用权限与共享限额。若已达到用量限制，请稍后重试。","account.sharingHelp":"OpenAI 套餐共享指南","account.adminHelp":"管理员外部访问设置","account.cancelSignIn":"取消登录","account.confirmLogout":"要在使用此账号的所有配置中退出登录吗？","account.logout":"退出登录","account.reconnect":"重新登录","account.signIn":"使用 ChatGPT 继续","account.forget":"忘记账号","profiles.title":"配置中的账号","profiles.hide":"隐藏账号","profiles.manage":"添加或切换账号","profiles.switchHelp":"切换后将保存为此配置的默认账号。更换工作区时请新建对话。","profiles.active":"当前账号","profiles.loginRequired":"需要登录","profiles.alias":"别名","profiles.save":"保存","profiles.cancel":"取消","profiles.confirmSwitch":"此配置要切换到该账号吗？现有对话可能包含其他账号的数据。","profiles.switch":"切换","profiles.editAlias":"编辑别名","profiles.remove":"移除","profiles.newId":"新账号 ID","profiles.example":"新 ID（如 personal）","profiles.add":"添加账号","profiles.idRules":"请以小写字母开头，仅使用小写字母、数字和连字符。添加后当前账号仍保持启用。","diagnostics.retry":" 建议等待 {n} 秒","diagnostics.toolPassed":"工具调用与结果返回验证通过","diagnostics.responsePassed":"响应验证通过","diagnostics.synced":"模型已同步。","diagnostics.working":"处理中…","diagnostics.signIn":"ChatGPT 登录","diagnostics.images":"图片","diagnostics.switching":"切换配置文件账户","diagnostics.title":"诊断","diagnostics.run":"运行诊断","diagnostics.description":"检查连接和模型发现，不执行推理。","diagnostics.features":"宿主功能","diagnostics.available":"可用","diagnostics.unavailable":"不可用","diagnostics.copy":"复制诊断信息","diagnostics.copied":"已复制。","diagnostics.clipboard":"请检查剪贴板权限。","catalog.text":"文本","catalog.changes":"最近的目录更改","catalog.added":"已添加","catalog.removed":"已移除","catalog.fields":"上下文 · 推理级别 · 默认值 · 输入","catalog.defaultContext":"默认上下文","catalog.defaultEffort":"默认推理级别","catalog.title":"目录","catalog.multimodal":"文本 + 图片","catalog.defaults":"服务器默认值","catalog.effective":"生效设置","catalog.checks":"最近完成的检查。账户、能力、生效设置或 Harness 版本变化时结果失效。","catalog.response":"响应","catalog.tool":"工具","catalog.untested":"未测试","catalog.passed":"通过","catalog.mismatch":"不匹配","catalog.missing":"模型不可用。","catalog.changedContext":"上下文上限已更改","catalog.unsupportedEffort":"不支持此推理级别","catalog.review":"检查已保存的设置","catalog.remove":"移除设置","catalog.removeInvalid":"移除不兼容的已保存值？","catalog.keepCompatible":"保留兼容设置","models.title":"可用模型","models.sync":"同步模型","models.updated":"上次同步","models.search":"搜索模型","models.order":"聊天中只显示收藏的模型。点击此处的模型名称即可选择测试对象。","models.filters":"模型筛选","models.imagesOnly":"仅支持图片","models.minContext":"最小上下文","models.observed":"观测结果","models.all":"全部","models.errors":"错误或限流","models.clean":"未发现错误","models.fastest":"首段文本最快","models.throughput":"每秒令牌数最高","models.clear":"清除筛选","models.period":"使用本地用量中选择的时段。","models.recent":"最近使用","models.favorite":"收藏","models.images":"图片","models.text":"仅文本","models.tokens":"{n} 个令牌","models.settings":"模型设置","models.custom":"自定义","models.replacePreset":"替换此预设？","models.context":"上下文上限","models.effort":"推理级别","models.default":"模型默认值","models.apply":"应用","models.reset":"重置","models.presetName":"预设名称","models.description":"描述或用途","models.savePreset":"保存预设","models.noMatch":"没有匹配的模型。","models.empty":"没有可用模型。请检查套餐权限。","models.testTitle":"连接测试","models.testCost":"响应测试消耗一次套餐请求，工具测试最多两次。不会运行模型提供的代码。","models.testModel":"测试模型","models.confirmResponse":"向所选模型发送一次测试请求？","models.testResponse":"测试响应","models.confirmTool":"测试工具调用和结果返回？最多消耗两次套餐请求。","models.testTool":"测试工具调用","presets.preview":"当前 → 应用后","presets.apply":"应用预设","presets.edit":"编辑预设","presets.duplicate":"复制预设","presets.confirmDelete":"删除预设？","presets.delete":"删除预设","presets.confirmDefaults":"不支持的选项将使用默认值。保存吗？","presets.saveAs":"另存为","presets.description":"任务描述","presets.target":"目标模型","presets.limit":"预设上限","presets.effort":"预设推理级别","presets.default":"默认","presets.saveCopy":"保存副本","presets.saveChanges":"保存更改","presets.close":"关闭","presets.title":"任务预设","presets.review":"检查 ","presets.warning":"应用后将更改模型默认值和测试选择。请在对话中手动选择模型。","setup.review":"查看诊断","setup.signIn":"前往登录","setup.sync":"前往模型同步","setup.test":"前往响应测试","setup.failed":"失败","setup.choose":"先收藏模型，再在聊天中从 chatgpt-connect 选择该模型","setup.response":"响应检查","setup.title":"设置 ChatGPT","setup.route":"请在对话中使用 chatgpt-connect。内置 openai-codex 使用独立凭据。","setup.providers":"Harness · 提供商 · 密钥环","setup.failures":"查看失败的检查","setup.passed":"检查通过","setup.run":"运行诊断以验证","setup.waiting":"等待浏览器","setup.approved":"已批准","setup.loginRequired":"需要登录","setup.sharing":"套餐共享","setup.denied":"未授权","setup.unknown":"未知","setup.discovery":"模型发现","setup.cached":" （缓存）","setup.cost":"检查可选。文本检查消耗一次套餐请求，工具检查最多两次。","statistics.dayTokens":"每日令牌预算","statistics.dayRequests":"每日请求数","statistics.weekTokens":"7 天令牌数","statistics.weekRequests":"7 天请求数","statistics.contributor":"用量最高的模型","statistics.prediction":"预计达到时间","statistics.nextDay":"下一个 UTC 日","statistics.estimate":"按此前 7 个完整日的平均速度估算，至少需有 3 天使用记录。","statistics.limits":"本地预算","statistics.warnings":"今日和含今日在内的近 7 个 UTC 日用量达到 50%、80%、100% 时提醒。留空可关闭，不会阻止请求。","statistics.save":"保存预算","statistics.model":"模型 {n}","statistics.export":"导出 {n}","statistics.firstText":"首段文本","statistics.completion":"完成耗时","statistics.smallSample":" · 样本少","statistics.requestChange":"请求数变化 ","statistics.tokenChange":" · 令牌数变化 ","statistics.noPrevious":"无上期记录","statistics.compare":"模型对比","statistics.sort":"对比排序","statistics.mostTokens":"令牌数最多","statistics.mostRequests":"请求数最多","statistics.highLatency":"完成耗时 P95 最高","statistics.partial":"今天尚未结束 · 对比时段","statistics.retention":"前 {n} 天超出 {limit} 天的保留期限","statistics.percentiles":"所有模型 · P50 和 P95 是自 v0.23 起完成耗时的分桶上限。样本少于 20 时波动较大。成功率不计取消。","statistics.avgFirstText":"平均首段文本耗时和速度各需 3 个样本。速度根据首段文本后的时间和含推理的输出令牌数估算。","statistics.requests":"次请求","statistics.tokens":"令牌","statistics.share":"令牌占比","statistics.success":"成功率","statistics.completed":"已完成","statistics.cancelled":"已取消","statistics.average":"平均","statistics.cache":"缓存","statistics.limited":"受限","usage.incomplete":"用量和预算统计可能不完整。本次会话未保存的请求数：{n}","usage.reached":"已达到本地预算","usage.warning":"本地预算提醒","usage.mainChat":"主对话","usage.title":"本地用量","usage.today":"今天","usage.days":"{n} 天","usage.refresh":"刷新用量","usage.description":"仅统计此设备上该账号通过插件发出的请求。无法查看套餐余额。","usage.unavailable":"无法获取用量。请重试。","usage.loading":"加载中…","usage.empty":"此时段无请求。","usage.failures":"各阶段失败请求","usage.headers":"响应头","usage.first":"首个事件","usage.stream":"流式传输","usage.timeout":"总超时","usage.tokens":"令牌总数","usage.requests":"请求数","usage.cached":"缓存输入","usage.duration":"平均耗时","usage.firstEvent":"首个事件平均耗时","usage.firstText":"首段文本平均耗时","usage.generation":"首段文本后平均耗时","usage.unreported":"有 {n} 次请求缺少令牌数。","usage.uncached":"未缓存输入","usage.cachedTokens":"缓存输入令牌","usage.output":"输出","usage.reasoning":"含推理","usage.limited":"触发限流","usage.daily":"每日令牌数","usage.history":"保留 {n} 天","usage.confirmClear":"清除此账号的全部本地用量记录？","usage.clear":"清除记录","ui.collapse":"收起","ui.manage":"管理账号","ui.auto":"自动","ui.confirm":"确认","ui.tabAccount":"账号","ui.tabModels":"模型","ui.tabUsage":"用量与诊断","errors.INVALID_BACKUP":"请检查备份格式和架构版本。","errors.BACKUP_IO":"检查备份路径和权限。不会覆盖现有文件。","errors.UPDATE_INVALID":"无法验证版本和市场元数据。","errors.UPDATE_UNAVAILABLE":"无法获取版本信息。请稍后重试。","errors.DATABASE_VERSION":"请更新插件以读取新版设置数据库。","errors.ACCOUNT_REMOVED":"账号已移除。用 account use <id> 选择账号或用 account reset 恢复配置默认值。","errors.KEYRING_SIZE":"账号信息超出密钥环容量。","errors.BROWSER_FAILED":"无法打开浏览器。请移除浏览器参数后重新登录。","errors.PRESET_LIMIT":"合并后将超过 32 个预设。","errors.PRESET_EXISTS":"此预设名已存在。请选择其他名称。","errors.INVALID_MODEL_OPTIONS":"检查模型上下文上限和支持的推理级别。","errors.TASK_ACTIVE":"等待当前任务完成后重试。","errors.SWITCH_UNAVAILABLE":"配置编辑器不可用。","errors.INVALID_ALIAS":"标签最多 48 个字符。","errors.ACCOUNT_EXISTS":"此 ID 已注册。请从列表重新登录。","errors.INVALID_ACCOUNT":"检查配置和账号 ID。以小写字母开头，限 48 个小写字母、数字或连字符。","errors.INVALID_MODE":"检查此配置的插件模式。","errors.LOGIN_TIMEOUT":"登录超时。请重新开始。","errors.LOGIN_CANCELLED":"登录已取消。准备好后请重试。","errors.ALREADY_CONNECTED":"已连接。请刷新状态。","errors.CONSENT_INCOMPLETE":"完成目标工作区的授权。","errors.SESSION_CHANGED":"账号已更改。请刷新状态。","errors.SESSION_BUSY":"会话正在使用。请稍后重试。","errors.LOGIN_REQUIRED":"请登录 ChatGPT。","errors.ACCOUNT_MISMATCH":"请使用上次注册的账号登录。","errors.INVALID_CLIENT":"账号记录无效。请忘记此账号并重新登录。","errors.EXCHANGE_FAILED":"授权码交换失败。请重新登录。","errors.REFRESH_FAILED":"刷新失败。检查网络后重试。","errors.REVOCATION_UNCONFIRMED":"请在 ChatGPT 设置中确认撤销授权。","errors.TOKEN_INVALID":"令牌响应无效。请重新登录。","errors.PLAN_RESIDENCY_RESTRICTED":"此工作区的数据驻留要求阻止了套餐共享。请选择其他符合条件的工作区。","errors.PLAN_NOT_GRANTED":"检查套餐权限和工作区策略。","errors.IDENTITY":"身份验证失败。检查系统时间和账号。","errors.VAULT_INVALID":"检查密钥环数据和目录权限。","errors.HOST_ID":"检查主机 ID 文件。","errors.KEYRING":"解锁系统密钥环后重试。","errors.TRANSPORT":"请检查网络连接。","errors.TIMEOUT":"请求超时。请检查网络。","errors.AUTH":"检查登录状态和账号权限。","errors.RATE_LIMIT":"检查用量限制，稍后重试。","errors.SERVER":"服务不可用。请稍后重试。","errors.INVALID_CATALOG":"目录无效。请检查插件更新。","errors.NO_MODELS":"没有可见模型。请检查套餐权限。","errors.UNKNOWN_MODEL":"同步模型并选择可用 ID。","errors.SIGN_IN":"检查授权并重新登录。","errors.STALE":"正在显示缓存模型。请重新同步。","errors.MISMATCH":"测试响应异常。检查所选模型。","errors.STREAM_CLOSED":"流提前结束。重试前请检查结果。","errors.MALFORMED_RESPONSE":"响应格式错误。检查插件兼容性。","errors.UNAVAILABLE":"检查 Harness 安装和账号模式。","errors.POPUP":"允许弹窗后重试。","errors.INVALID_REQUEST":"检查请求选项和正在执行的操作。","errors.CONTENT_REFUSED":"模型拒绝了请求。请检查请求内容。","errors.EMPTY_RESPONSE":"没有输出。检查模型能力。","errors.INVALID_RESPONSE":"模型响应失败。请查看结果。","errors.UNSUPPORTED_CONTENT":"检查支持的输入格式。","errors.UNKNOWN":"运行诊断并检查 Harness。","checks.installation":"插件安装","checks.compatibility":"Harness 集成","checks.provider":"提供商注册","checks.keyring":"系统密钥环","checks.models":"模型目录","checks.passed":"通过","checks.failed":"失败","checks.skipped":"已跳过","checks.configured":"已配置","checks.verified":"已验证","checks.experimental":"实验性","checks.unverified":"未验证","checks.unsupported":"不支持","usage.days.one":"{n} 天","models.tokens.one":"{n} 个令牌","usage.unreported.one":"{n} 个请求没有令牌计数。","batch.title":"能力比较与批量检查","batch.description":"图片输入来自目录。最近使用仅包含本次运行中的非检查请求。默认跳过已完成的检查。","batch.model":"选择模型","batch.image":"图片输入","batch.context":"生效上下文","batch.text":"响应检查","batch.tool":"工具检查","batch.observed":"最近使用","batch.declared":"声明支持","batch.noReader":"已声明 · 附件不可用","batch.unspecified":"未列出","batch.type":"检查类型","batch.again":"重新运行已完成的检查","batch.maximum":"最多请求次数：{n}","batch.confirm":"检查会消耗套餐额度或点数。运行所选检查吗？","batch.start":"检查所选模型","batch.stopped":"已停止","pick.title":"按任务推荐模型","pick.goal":"任务目标","pick.speed":"快速响应","pick.coding":"长时间编程","pick.image":"图像分析","pick.success":"稳定性优先","pick.context":"大上下文","pick.info":"使用所选期间的本地记录，排除检查和取消的请求。不评估代码质量，也不更改聊天模型。","pick.speedInfo":"至少 3 个速度样本。比较平均首文本时间加预计生成 100 个令牌的时间。","pick.none":"没有符合条件的候选模型。","pick.noData":"无可比较的聊天请求","pick.caution":"仅供参考 · 样本少、条件不同或数据不完整","pick.comparable":"相同请求类型与输入区间内至少 20 个样本","pick.last":"最近完成日期","pick.mode":"请求类型","pick.text":"仅文本","pick.tools":"启用工具","pick.images":"包含图片","pick.mixed":"图片与工具","pick.probes":"连接检查","pick.input":"输入令牌","pick.breakdown":"按请求类型和输入大小统计","pick.toolsInfo":"含缓存输入。启用工具表示提供了工具，即使没有调用。","pick.legacy":"未分类且不参与推荐的请求：{n}","pick.requirements":"预设要求（可选）","pick.priority":"优先级","pick.preferred":"偏好推理强度","pick.needsImage":"需要图片输入","pick.needsTool":"需要通过工具检查","pick.incompatible":"当前模型不满足条件。","pick.alternatives":"替代模型 · 选择后编辑预设。","pick.call":"工具调用或结果"};var Qt={"live.hide":"फिर न दिखाएँ","live.show":"चैट में समीक्षा की स्थिति दिखाएँ","live.close":"समीक्षा की स्थिति बंद करें","live.pending":"सलाह की प्रतीक्षा","live.reviewing":"समीक्षा जारी","live.complete":"समीक्षा पूरी","live.partial":"आंशिक समीक्षा","live.failed":"समीक्षा विफल","live.missed":"आवश्यक समीक्षा छूट गई","live.collapse":"फ़ीडबैक छिपाएँ","live.scope.edited":"संपादन टूल सफल रहा।","live.scope.unknown":"बदलाव की पुष्टि नहीं हुई।","live.scope.mixed":"संपादन हुआ। अन्य बदलावों की पुष्टि नहीं हुई।","live.scope.submitted":"केवल भेजे गए सारांश पर सलाह दी जाती है।","live.scope.help":"केवल भेजी गई सामग्री की समीक्षा होती है। और सलाह के लिए /advise के बाद सारांश लिखें।","history.group":"मुख्य प्रदाता / मॉडल · चरण","history.samples":"अपनाए / मूल्यांकित","history.few":"अपर्याप्त नमूने","history.select":"सलाहकार चुनें","history.threshold":"ज्ञात प्रदाता और {n} मूल्यांकन आवश्यक हैं। यह सीमा सांख्यिकीय महत्व नहीं दर्शाती।","history.reports":"टोकन रिपोर्ट","live.feedback":"फ़ीडबैक देखें","history.title":"समीक्षा इतिहास","history.rate":"स्वीकृति दर","history.unknownProvider":"अज्ञात प्रदाता","history.mainModel":"मुख्य मॉडल","history.plan":"योजना","history.consultation":"परामर्श","history.implementation":"कोड समीक्षा","history.diagnosis":"निदान","history.applied":"पूरी तरह लागू","history.partial":"आंशिक रूप से लागू","history.declined":"अस्वीकृत","history.unchanged":"बदलाव ज़रूरी नहीं","history.unknown":"रिपोर्ट नहीं मिली","history.override":"आपका मूल्यांकन","history.original":"मुख्य मॉडल की रिपोर्ट लें","history.unfinished":"अधूरा","history.latest":"30 दिनों की नवीनतम 30 समीक्षाएँ","history.roi":"मॉडल जोड़ी तुलना","history.avgTokens":"औसत टोकन","history.note":"लागू या अस्वीकृत समीक्षाओं में से पूरी या आंशिक रूप से लागू समीक्षाओं का अनुपात। आपके मूल्यांकन को प्राथमिकता मिलती है। यह कोड की गुणवत्ता का माप नहीं है।","advisor.postReview":"पूरा होने से पहले कोड की समीक्षा करें","advisor.onRepeat":"लगातार दो बार एक ही त्रुटि पर सलाह लें","advisor.extraHelp":"स्वचालित समीक्षा में कोड के अंश या त्रुटियों का सारांश चुने गए सलाहकारों के प्रदाताओं को भेजा जा सकता है।","advisor.smartHint":"वर्तनी सुधार जैसे छोटे बदलाव छोड़ें।","advisor.manualHint":"चैट में /advise देने पर ही समीक्षा होगी।","advisor.minimum":"इन विकल्पों के लिए प्रति टर्न कम से कम {n} प्रयास चाहिए।","advisor.dailyCalls":"दैनिक अनुरोध","advisor.dailyTokens":"दैनिक टोकन बजट","preview.remaining":"समीक्षा के लिए आज शेष","preview.unlimited":"असीमित","preview.single":"एकल समीक्षा · 1 अनुरोध","preview.dual":"दोहरी समीक्षा · अधिकतम 2 अनुरोध","preview.estimate":"अनुमानित टोकन · {n}","preview.length":"योजना की लंबाई (वैकल्पिक, 1–8000 अक्षर)","preview.primaryOnly":"मौजूदा सीमा में केवल मुख्य सलाहकार उपलब्ध है।","preview.reserved":"लंबित अनुरोधों के लिए {n} टोकन आरक्षित हैं।","preview.blocked":"फ़िलहाल समीक्षा अवरुद्ध है","advisor.daily":"दैनिक सीमाएँ 00:00 UTC पर रीसेट होती हैं। 0 का अर्थ है कोई सीमा नहीं।","advisor.help":"उदाहरण और सीमा की गणना","advisor.stats":"आज और पिछले 7 दिनों का उपयोग","advisor.success":"सफल","advisor.trigger":"समीक्षा का समय","advisor.always":"डिज़ाइन और कार्यान्वयन","advisor.smart":"स्मार्ट","advisor.manual":"केवल मैन्युअल","advisor.preset":"समीक्षा का विषय","advisor.balanced":"संतुलित","advisor.architect":"आर्किटेक्चर","advisor.reviewer":"कोड समीक्षा","advisor.performance":"प्रदर्शन","advisor.devil":"मान्यताओं पर सवाल","advisor.routing":"बिना कोड बदले सलाह लेने के लिए चैट में “/advise architect लॉगिन प्रक्रिया की समीक्षा करें” लिखें।","advisor.limits":"सलाहकार का बजट और उपयोग","advisor.turn":"हर टर्न में प्रयास","advisor.failure":"विफलता या सीमा पर","advisor.block":"काम रोकें","advisor.solo":"केवल मुख्य मॉडल के साथ जारी रखें","advisor.rules":"इनपुट और आउटपुट टोकन जोड़े जाते हैं। अंतिम अनुरोध सीमा पार कर सकता है और अगले अनुरोध रोक दिए जाते हैं।","advisor.retryHint":"समीक्षा विफल होने पर प्रयास बचे हों तो संशोधित योजना फिर भेज सकते हैं।","advisor.setupMenu":"सेटिंग्स → ChatGPT में कनेक्ट करें और सलाहकार को स्टार दें।","advisor.selectMain":"बाहरी मुख्य मॉडल बंद हैं। समीक्षा सेटिंग में अनुमति दें।","advisor.same":"एक ही मॉडल है। दूसरा सलाहकार चुनें।","advisor.unknown":"मॉडल की जानकारी अधूरी है। चलाते समय जाँच होगी।","advisor.reconnect":"लॉगिन बदला है। फिर से जुड़ें।","advisor.reselect":"सलाहकार उपलब्ध नहीं है। दूसरा चुनें।","trace.tempOk":"अस्थायी फ़ाइल लिखी और हटाई गई","trace.tempFail":"अस्थायी फ़ाइल जाँच विफल। जगह और अनुमति जाँचें।","trace.title":"हाल की समीक्षा (30 मिनट)","trace.exposed":"टूल उपलब्ध","trace.unknown":"कॉल की पुष्टि नहीं हुई। Harness लॉग देखें।","trace.entered":"टूल शुरू हुआ। जवाब की पुष्टि नहीं हुई।","trace.failed":"समीक्षा विफल। लॉग देखें।","trace.received":"जवाब मिला। वितरण की पुष्टि नहीं हुई।","trace.delivered":"मुख्य मॉडल के अगले चरण में प्रतिक्रिया भेजी गई","advisor.sharedMenu":"इस खाते की सभी प्रोफ़ाइलें","advisor.chooseMenu":"मुख्य मॉडल काम का नेतृत्व करेगा। सलाहकार चुनें।","advisor.title":"सलाहकार मोड","advisor.off":"बंद","advisor.hint":"मॉडल टैब में ☆ दबाकर सलाहकार जोड़ें।","advisor.effort":"समीक्षा तर्क स्तर","advisor.maxWords":"अधिकतम उत्तर शब्द","advisor.allMain":"गैर-DeepSeek मुख्य मॉडल की अनुमति दें","advisor.dual":"द्वितीयक सलाहकार (ड्युअल)","advisor.dualMode":"ड्युअल ट्रिगर","advisor.dualAlways":"हमेशा दोनों सलाहकार","advisor.dualConditional":"जटिल कार्य, लगातार त्रुटियाँ और /advise dual","advisor.dualManual":"केवल /advise dual","advisor.dualPreset":"द्वितीयक दृष्टिकोण","advisor.dualEffort":"द्वितीयक प्रयास","advisor.dualPrivacy":"ड्युअल मोड चलने पर साफ़ किए गए सारांश दोनों प्रदाताओं को भेजे जा सकते हैं और दैनिक सीमा से 2 अनुरोध घटेंगे।","advisor.dualBadge":"ड्युअल","advisor.dualPairs":"त्वरित जोड़ियाँ","advisor.pairArchDevil":"आर्किटेक्चर + प्रतिवाद","advisor.pairReviewPerf":"समीक्षा + प्रदर्शन","advisor.pairBalDevil":"संतुलित + प्रतिवाद","advisor.confirmExternal":"इस खाते को साझा करने वाली सभी प्रोफ़ाइलों में मुख्य मॉडल की योजना {n} को भेजें? योजना में कार्य विवरण या कोड हो सकता है और उस प्रदाता का कोटा खर्च होगा।","advisor.confirm":"इस पंजीकरण का उपयोग करने वाली सभी प्रोफ़ाइलों में मुख्य मॉडल की योजना OpenAI को भेजें? इसमें कार्य का विवरण या कोड हो सकता है और आपके प्लान का कोटा खर्च होगा।","transfer.reloadList":"खाते और बहाली इतिहास फिर से लोड करें","transfer.title":"सेटिंग बैकअप और बहाली","transfer.download":"बैकअप डाउनलोड करें","transfer.file":"बैकअप खोलें","transfer.copy":"दूसरे खाते से कॉपी करें","transfer.target":"लक्ष्य खाता · {n}","transfer.favorites":"पसंदीदा","transfer.models":"मॉडल सेटिंग","transfer.merge":"मिलाएँ · मौजूदा मान रखें","transfer.replace":"चुने हुए भाग बदलें","transfer.preview":"बदलाव देखें","transfer.legend":"जोड़े / बदले / हटाए / टकराव पर रखे","transfer.order":"क्रम बदला","transfer.missing":"सूची में नहीं","transfer.invalid":"असंगत सेटिंग","transfer.history":"बहाली इतिहास · 7 दिन, अधिकतम 5","transfer.undo":"पिछली बहाली वापस लेने का पूर्वावलोकन","transfer.done":"सेटिंग लागू हुईं।","transfer.stale":"सेटिंग या इतिहास बदल गया। फिर से देखें।","transfer.usage":"उपयोग शामिल करें · बहाली पर केवल बदलें","transfer.note":"लॉगिन विवरण शामिल नहीं हैं। JSON फ़ाइल निजी रखें।","account.confirmForget":"इस पंजीकरण का उपयोग करने वाली सभी प्रोफ़ाइल से लॉग आउट करके लॉगिन विवरण, उपनाम, पसंदीदा, हालिया मॉडल, मॉडल सेटिंग, प्रीसेट, बजट और स्थानीय उपयोग इतिहास मिटाएँ? इसे हटाए बिना भी दूसरा खाता जोड़ सकते हैं।","account.awaiting":"अनुमति की प्रतीक्षा","account.connected":"कनेक्ट है","account.disconnected":"डिस्कनेक्ट है","account.unavailable":"उपलब्ध नहीं","account.checking":"जाँच जारी","account.refresh":"स्थिति अपडेट करें","account.id":"खाता आईडी","account.title":"ChatGPT खाता","account.planGranted":"प्लान की अनुमति मिली","account.autoRefresh":"अपने आप अपडेट","account.expires":"टोकन की समाप्ति","account.completeSignIn":"नए टैब में लॉग इन करके कार्यक्षेत्र चुनें।","account.planDescription":"Harness में अपना ChatGPT प्लान इस्तेमाल करें। अनुरोधों पर कोटा या क्रेडिट खर्च होते हैं। अनुमति ChatGPT सेटिंग में बदलें।","account.waiting":"अनुमति की प्रतीक्षा","account.consentHelp":"मूल खाते से फिर लॉग इन करें। दूसरे खाते के लिए नीचे नई आईडी जोड़ें।","account.troubleshoot":"लॉगिन और प्लान साझा करने में सहायता","account.residency":"यदि ब्राउज़र डेटा भंडारण क्षेत्र की रोक दिखाए, तो लंबित लॉगिन रद्द करें और पात्र निजी या अन्य कार्यक्षेत्र चुनें।","account.planRequired":"प्लान की अनुमति ज़रूरी है। ऐप की अनुमति और साझाकरण सीमा के बारे में व्यवस्थापक से पूछें। उपयोग सीमा पूरी हो गई हो तो बाद में प्रयास करें।","account.sharingHelp":"OpenAI प्लान साझा करने की गाइड","account.adminHelp":"व्यवस्थापक की बाहरी पहुँच सेटिंग","account.cancelSignIn":"लॉगिन रद्द करें","account.confirmLogout":"इस खाते का उपयोग करने वाली सभी प्रोफ़ाइल से लॉग आउट करें?","account.logout":"लॉग आउट","account.reconnect":"फिर लॉग इन करें","account.signIn":"ChatGPT से आगे बढ़ें","account.forget":"खाता भूलें","profiles.title":"प्रोफ़ाइल के खाते","profiles.hide":"खाते छिपाएँ","profiles.manage":"खाता जोड़ें या बदलें","profiles.switchHelp":"चयन इस प्रोफ़ाइल का डिफ़ॉल्ट बनेगा। कार्यक्षेत्र बदलने पर नई चैट शुरू करें।","profiles.active":"सक्रिय","profiles.loginRequired":"लॉगिन ज़रूरी","profiles.alias":"उपनाम","profiles.save":"सहेजें","profiles.cancel":"रद्द करें","profiles.confirmSwitch":"इस प्रोफ़ाइल का खाता बदलें? पुरानी चैट में दूसरे खाते का डेटा हो सकता है।","profiles.switch":"बदलें","profiles.editAlias":"उपनाम बदलें","profiles.remove":"हटाएँ","profiles.newId":"नई खाता आईडी","profiles.example":"नई आईडी (जैसे personal)","profiles.add":"खाता जोड़ें","profiles.idRules":"छोटे अंग्रेज़ी अक्षर से शुरू करें। छोटे अक्षर, अंक और हाइफ़न मान्य हैं। मौजूदा खाता सक्रिय रहेगा।","diagnostics.retry":" सुझाया गया इंतज़ार {n} सेकंड","diagnostics.toolPassed":"टूल कॉल और परिणाम सत्यापित","diagnostics.responsePassed":"उत्तर सत्यापित","diagnostics.synced":"मॉडल सिंक हो गए।","diagnostics.working":"काम जारी है…","diagnostics.signIn":"ChatGPT लॉगिन","diagnostics.images":"चित्र","diagnostics.switching":"प्रोफ़ाइल खाता बदलना","diagnostics.title":"निदान","diagnostics.run":"निदान चलाएँ","diagnostics.description":"बिना अनुमान चलाए कनेक्शन और मॉडल खोज जाँचें।","diagnostics.features":"होस्ट सुविधाएँ","diagnostics.available":"उपलब्ध","diagnostics.unavailable":"उपलब्ध नहीं","diagnostics.copy":"निदान कॉपी करें","diagnostics.copied":"कॉपी किया गया।","diagnostics.clipboard":"क्लिपबोर्ड अनुमति जाँचें।","catalog.text":"टेक्स्ट","catalog.changes":"सूची के हालिया बदलाव","catalog.added":"जोड़े गए","catalog.removed":"हटाए गए","catalog.fields":"संदर्भ · प्रयास · डिफ़ॉल्ट · इनपुट","catalog.defaultContext":"डिफ़ॉल्ट संदर्भ","catalog.defaultEffort":"डिफ़ॉल्ट प्रयास","catalog.title":"सूची","catalog.multimodal":"टेक्स्ट + चित्र","catalog.defaults":"सर्वर के डिफ़ॉल्ट","catalog.effective":"लागू सेटिंग","catalog.checks":"हाल की पूरी जाँच। खाता, क्षमता, लागू सेटिंग या Harness संस्करण बदलने पर परिणाम अमान्य होते हैं।","catalog.response":"उत्तर","catalog.tool":"टूल","catalog.untested":"नहीं जाँचा","catalog.passed":"सफल","catalog.mismatch":"मेल नहीं खाता","catalog.missing":"मॉडल उपलब्ध नहीं है।","catalog.changedContext":"संदर्भ सीमा बदली","catalog.unsupportedEffort":"यह प्रयास स्तर असमर्थित है","catalog.review":"सहेजी सेटिंग जाँचें","catalog.remove":"सेटिंग हटाएँ","catalog.removeInvalid":"असंगत मान हटाएँ?","catalog.keepCompatible":"संगत सेटिंग रखें","models.title":"उपलब्ध मॉडल","models.sync":"मॉडल सिंक करें","models.updated":"पिछला सिंक","models.search":"मॉडल खोजें","models.order":"चैट में सिर्फ़ स्टार वाले मॉडल दिखते हैं। जाँच के लिए यहाँ नाम चुनें।","models.filters":"मॉडल फ़िल्टर","models.imagesOnly":"केवल चित्र","models.minContext":"न्यूनतम संदर्भ","models.observed":"देखे गए परिणाम","models.all":"सभी","models.errors":"त्रुटि या सीमा","models.clean":"कोई त्रुटि नहीं दिखी","models.fastest":"सबसे तेज़ पहला टेक्स्ट","models.throughput":"सर्वाधिक टोकन/सेकंड","models.clear":"फ़िल्टर हटाएँ","models.period":"स्थानीय उपयोग में चुनी अवधि लागू है।","models.recent":"हालिया","models.favorite":"पसंदीदा","models.images":"चित्र","models.text":"केवल टेक्स्ट","models.tokens":"{n} टोकन","models.settings":"मॉडल सेटिंग","models.custom":"कस्टम","models.replacePreset":"यह प्रीसेट बदलें?","models.context":"संदर्भ सीमा","models.effort":"तर्क का प्रयास","models.default":"मॉडल का डिफ़ॉल्ट","models.apply":"लागू करें","models.reset":"रीसेट करें","models.presetName":"प्रीसेट का नाम","models.description":"विवरण या उद्देश्य","models.savePreset":"प्रीसेट सहेजें","models.noMatch":"कोई मॉडल मेल नहीं खाता।","models.empty":"मॉडल उपलब्ध नहीं हैं। प्लान की अनुमति जाँचें।","models.testTitle":"कनेक्शन परीक्षण","models.testCost":"उत्तर जाँच में एक और टूल जाँच में अधिकतम दो अनुरोध लगते हैं। मॉडल का कोड नहीं चलेगा।","models.testModel":"परीक्षण मॉडल","models.confirmResponse":"चुने मॉडल को एक परीक्षण अनुरोध भेजें?","models.testResponse":"उत्तर जाँचें","models.confirmTool":"टूल कॉल और परिणाम जाँचें? प्लान के दो अनुरोध तक लगेंगे।","models.testTool":"टूल कॉल जाँचें","presets.preview":"अभी → लागू करने पर","presets.apply":"प्रीसेट लागू करें","presets.edit":"प्रीसेट बदलें","presets.duplicate":"प्रीसेट की प्रति बनाएँ","presets.confirmDelete":"प्रीसेट मिटाएँ?","presets.delete":"प्रीसेट मिटाएँ","presets.confirmDefaults":"असमर्थित विकल्प डिफ़ॉल्ट पर लौटेंगे। सहेजें?","presets.saveAs":"इस नाम से सहेजें","presets.description":"कार्य विवरण","presets.target":"लक्षित मॉडल","presets.limit":"प्रीसेट सीमा","presets.effort":"प्रीसेट प्रयास","presets.default":"डिफ़ॉल्ट","presets.saveCopy":"प्रति सहेजें","presets.saveChanges":"बदलाव सहेजें","presets.close":"बंद करें","presets.title":"कार्य प्रीसेट","presets.review":"समीक्षा करें ","presets.warning":"लागू करने से मॉडल डिफ़ॉल्ट और परीक्षण चयन बदलेंगे। चैट में मॉडल खुद चुनें।","setup.review":"निदान देखें","setup.signIn":"लॉगिन पर जाएँ","setup.sync":"मॉडल सिंक पर जाएँ","setup.test":"उत्तर परीक्षण पर जाएँ","setup.failed":"विफल","setup.choose":"मॉडल को स्टार करें, फिर चैट में chatgpt-connect से उसे चुनें","setup.response":"उत्तर जाँच","setup.title":"ChatGPT सेटअप","setup.route":"चैट में chatgpt-connect चुनें। अंतर्निहित openai-codex का लॉगिन अलग है।","setup.providers":"Harness · प्रदाता · कीरिंग","setup.failures":"विफल जाँच देखें","setup.passed":"जाँच सफल","setup.run":"पुष्टि के लिए निदान चलाएँ","setup.waiting":"ब्राउज़र की प्रतीक्षा","setup.approved":"अनुमोदित","setup.loginRequired":"लॉगिन ज़रूरी","setup.sharing":"प्लान साझा करना","setup.denied":"अनुमति नहीं मिली","setup.unknown":"अज्ञात","setup.discovery":"मॉडल खोज","setup.cached":" (कैश)","setup.cost":"जाँच वैकल्पिक है। टेक्स्ट जाँच में प्लान का एक और टूल जाँच में अधिकतम दो अनुरोध लगते हैं।","statistics.dayTokens":"दैनिक टोकन बजट","statistics.dayRequests":"दैनिक अनुरोध","statistics.weekTokens":"7 दिन के टोकन","statistics.weekRequests":"7 दिन के अनुरोध","statistics.contributor":"सबसे अधिक उपयोग वाला मॉडल","statistics.prediction":"अनुमानित समय","statistics.nextDay":"अगला UTC दिन","statistics.estimate":"पिछले 7 पूरे दिनों की औसत दर से अनुमान लगता है। कम से कम 3 सक्रिय दिन चाहिए।","statistics.limits":"स्थानीय बजट","statistics.warnings":"आज और आज सहित पिछले 7 UTC दिनों के लिए 50%, 80% और 100% पर चेतावनी मिलेगी। बंद करने के लिए खाली छोड़ें। अनुरोध जारी रहेंगे।","statistics.save":"बजट सहेजें","statistics.model":"मॉडल {n}","statistics.export":"{n} निर्यात करें","statistics.firstText":"पहला टेक्स्ट","statistics.completion":"पूरा होने का समय","statistics.smallSample":" · कम नमूने","statistics.requestChange":"अनुरोध में बदलाव ","statistics.tokenChange":" · टोकन में बदलाव ","statistics.noPrevious":"पिछली गतिविधि नहीं मिली","statistics.compare":"मॉडल तुलना","statistics.sort":"तुलना क्रम","statistics.mostTokens":"सबसे अधिक टोकन","statistics.mostRequests":"सबसे अधिक अनुरोध","statistics.highLatency":"सर्वाधिक पूर्णता P95","statistics.partial":"आज का दिन अधूरा है · तुलना","statistics.retention":"पिछले {n} दिन {limit} दिन की संग्रह अवधि से बाहर हैं","statistics.percentiles":"सभी मॉडल · v0.23 से P50 और P95 पूर्णता समूहों की ऊपरी सीमाएँ हैं। 20 से कम नमूनों में उतार-चढ़ाव हो सकता है। सफलता में रद्द अनुरोध शामिल नहीं हैं।","statistics.avgFirstText":"पहले टेक्स्ट के औसत और गति के लिए 3-3 नमूने चाहिए। गति में पहले टेक्स्ट के बाद का समय और तर्क सहित आउटपुट टोकन गिने जाते हैं।","statistics.requests":"अनुरोध","statistics.tokens":"टोकन","statistics.share":"टोकन का हिस्सा","statistics.success":"सफलता","statistics.completed":"पूरे हुए","statistics.cancelled":"रद्द","statistics.average":"औसत","statistics.cache":"कैश","statistics.limited":"सीमित","usage.incomplete":"उपयोग और बजट के आँकड़े अधूरे हो सकते हैं। इस सत्र में सहेजे नहीं गए अनुरोध: {n}","usage.reached":"स्थानीय बजट पूरा हुआ","usage.warning":"स्थानीय बजट चेतावनी","usage.mainChat":"मुख्य चैट","usage.title":"स्थानीय उपयोग","usage.today":"आज","usage.days":"{n} दिन","usage.refresh":"उपयोग अपडेट करें","usage.description":"केवल इस डिवाइस पर इस खाते के प्लगइन अनुरोध। प्लान का शेष कोटा उपलब्ध नहीं है।","usage.unavailable":"उपयोग उपलब्ध नहीं। फिर कोशिश करें।","usage.loading":"लोड हो रहा है…","usage.empty":"इस अवधि में कोई अनुरोध नहीं।","usage.failures":"चरण के अनुसार विफल अनुरोध","usage.headers":"हेडर","usage.first":"पहली घटना","usage.stream":"स्ट्रीमिंग","usage.timeout":"कुल समय सीमा","usage.tokens":"कुल टोकन","usage.requests":"अनुरोध","usage.cached":"कैश किया इनपुट","usage.duration":"औसत अवधि","usage.firstEvent":"पहली घटना का औसत","usage.firstText":"पहले टेक्स्ट का औसत","usage.generation":"पहले टेक्स्ट के बाद का औसत","usage.unreported":"{n} अनुरोधों में टोकन संख्या उपलब्ध नहीं है।","usage.uncached":"बिना कैश का इनपुट","usage.cachedTokens":"कैश किए इनपुट टोकन","usage.output":"आउटपुट","usage.reasoning":"तर्क सहित","usage.limited":"दर सीमा लगी","usage.daily":"दैनिक टोकन","usage.history":"{n} दिन का इतिहास","usage.confirmClear":"इस खाते का स्थानीय उपयोग इतिहास मिटाएँ?","usage.clear":"इतिहास मिटाएँ","ui.collapse":"समेटें","ui.manage":"खाता प्रबंधन","ui.auto":"स्वचालित","ui.confirm":"पुष्टि करें","ui.tabAccount":"खाता","ui.tabModels":"मॉडल","ui.tabUsage":"उपयोग और जांच","errors.INVALID_BACKUP":"बैकअप प्रारूप और स्कीमा संस्करण जाँचें।","errors.BACKUP_IO":"बैकअप पथ और अनुमतियाँ जाँचें। पुरानी फ़ाइलें नहीं बदली जाएँगी।","errors.UPDATE_INVALID":"रिलीज़ और बाज़ार के मेटाडेटा की पुष्टि नहीं हुई।","errors.UPDATE_UNAVAILABLE":"रिलीज़ जानकारी उपलब्ध नहीं। बाद में प्रयास करें।","errors.DATABASE_VERSION":"नया सेटिंग डेटाबेस पढ़ने के लिए प्लगइन अपडेट करें।","errors.ACCOUNT_REMOVED":"खाता हटा दिया गया। account use <id> से चुनें या account reset से प्रोफ़ाइल पर लौटें।","errors.KEYRING_SIZE":"खाता कीरिंग की क्षमता से बड़ा है।","errors.BROWSER_FAILED":"ब्राउज़र नहीं खुला। ब्राउज़र फ़्लैग के बिना फिर लॉग इन करें।","errors.PRESET_LIMIT":"मिलाने पर 32 से अधिक प्रीसेट होंगे।","errors.PRESET_EXISTS":"प्रीसेट का नाम पहले से है। दूसरा चुनें।","errors.INVALID_MODEL_OPTIONS":"संदर्भ सीमा और समर्थित तर्क स्तर जाँचें।","errors.TASK_ACTIVE":"चल रहे कार्य पूरे होने पर फिर प्रयास करें।","errors.SWITCH_UNAVAILABLE":"प्रोफ़ाइल संपादक उपलब्ध नहीं।","errors.INVALID_ALIAS":"लेबल में अधिकतम 48 अक्षर रखें।","errors.ACCOUNT_EXISTS":"यह आईडी पंजीकृत है। सूची से फिर लॉग इन करें।","errors.INVALID_ACCOUNT":"प्रोफ़ाइल और खाता आईडी जाँचें। छोटे अंग्रेज़ी अक्षर से शुरू करें। अधिकतम 48 छोटे अक्षर, अंक या हाइफ़न रखें।","errors.INVALID_MODE":"प्रोफ़ाइल का प्लगइन मोड जाँचें।","errors.LOGIN_TIMEOUT":"लॉगिन का समय समाप्त। फिर शुरू करें।","errors.LOGIN_CANCELLED":"लॉगिन रद्द हुआ। तैयार होने पर दोहराएँ।","errors.ALREADY_CONNECTED":"पहले से कनेक्ट है। स्थिति अपडेट करें।","errors.CONSENT_INCOMPLETE":"चुने कार्यक्षेत्र की अनुमति पूरी करें।","errors.SESSION_CHANGED":"खाता बदल गया। स्थिति अपडेट करें।","errors.SESSION_BUSY":"सत्र उपयोग में है। बाद में प्रयास करें।","errors.LOGIN_REQUIRED":"ChatGPT में लॉग इन करें।","errors.ACCOUNT_MISMATCH":"पहले पंजीकृत खाते से लॉग इन करें।","errors.INVALID_CLIENT":"पंजीकरण अमान्य। खाता भूलकर फिर लॉग इन करें।","errors.EXCHANGE_FAILED":"कोड का आदान-प्रदान विफल। फिर लॉग इन करें।","errors.REFRESH_FAILED":"अपडेट विफल। नेटवर्क जाँचकर फिर प्रयास करें।","errors.REVOCATION_UNCONFIRMED":"ChatGPT सेटिंग में अनुमति रद्द होने की जाँच करें।","errors.TOKEN_INVALID":"टोकन उत्तर अमान्य। फिर लॉग इन करें।","errors.PLAN_RESIDENCY_RESTRICTED":"डेटा भंडारण क्षेत्र के नियम इस कार्यक्षेत्र में प्लान साझा करने से रोकते हैं। दूसरा पात्र कार्यक्षेत्र चुनें।","errors.PLAN_NOT_GRANTED":"प्लान की अनुमति और कार्यक्षेत्र नीति जाँचें।","errors.IDENTITY":"पहचान की जाँच विफल। सिस्टम घड़ी और खाता जाँचें।","errors.VAULT_INVALID":"कीरिंग डेटा और फ़ोल्डर अनुमतियाँ जाँचें।","errors.HOST_ID":"होस्ट आईडी फ़ाइल जाँचें।","errors.KEYRING":"सिस्टम कीरिंग अनलॉक करके फिर प्रयास करें।","errors.TRANSPORT":"नेटवर्क कनेक्शन जाँचें।","errors.TIMEOUT":"अनुरोध का समय समाप्त। कनेक्शन जाँचें।","errors.AUTH":"लॉगिन और खाते की अनुमतियाँ जाँचें।","errors.RATE_LIMIT":"उपयोग सीमा जाँचें और बाद में प्रयास करें।","errors.SERVER":"सेवा उपलब्ध नहीं। बाद में प्रयास करें।","errors.INVALID_CATALOG":"सूची अमान्य। प्लगइन अपडेट जाँचें।","errors.NO_MODELS":"कोई मॉडल नहीं दिखा। प्लान की अनुमति जाँचें।","errors.UNKNOWN_MODEL":"मॉडल सिंक करके उपलब्ध आईडी चुनें।","errors.SIGN_IN":"अनुमति जाँचकर फिर लॉग इन करें।","errors.STALE":"कैश के मॉडल दिख रहे हैं। फिर सिंक करें।","errors.MISMATCH":"अप्रत्याशित उत्तर। चुना मॉडल जाँचें।","errors.STREAM_CLOSED":"स्ट्रीम जल्दी समाप्त हुई। फिर प्रयास करने से पहले परिणाम देखें।","errors.MALFORMED_RESPONSE":"उत्तर प्रारूप गलत है। प्लगइन संगतता जाँचें।","errors.UNAVAILABLE":"Harness इंस्टॉलेशन और खाता मोड जाँचें।","errors.POPUP":"पॉप-अप की अनुमति देकर फिर प्रयास करें।","errors.INVALID_REQUEST":"अनुरोध विकल्प और चल रहे काम जाँचें।","errors.CONTENT_REFUSED":"मॉडल ने मना किया। अनुरोध जाँचें।","errors.EMPTY_RESPONSE":"आउटपुट नहीं मिला। मॉडल की क्षमताएँ जाँचें।","errors.INVALID_RESPONSE":"मॉडल उत्तर विफल। परिणाम देखें।","errors.UNSUPPORTED_CONTENT":"समर्थित इनपुट प्रारूप जाँचें।","errors.UNKNOWN":"निदान चलाकर Harness जाँचें।","checks.installation":"प्लगइन इंस्टॉलेशन","checks.compatibility":"Harness एकीकरण","checks.provider":"प्रदाता पंजीकरण","checks.keyring":"सिस्टम कीरिंग","checks.models":"मॉडल सूची","checks.passed":"सफल","checks.failed":"विफल","checks.skipped":"छोड़ा गया","checks.configured":"कॉन्फ़िगर किया गया","checks.verified":"सत्यापित","checks.experimental":"प्रयोगात्मक","checks.unverified":"असत्यापित","checks.unsupported":"असमर्थित","usage.days.one":"{n} दिन","models.tokens.one":"{n} टोकन","usage.unreported.one":"{n} अनुरोध की टोकन संख्या उपलब्ध नहीं है।","batch.title":"क्षमता तुलना और सामूहिक जाँच","batch.description":"छवि इनपुट कैटलॉग के अनुसार है। हाल का उपयोग इस सत्र का है और जाँच शामिल नहीं है। पूरी जाँच डिफ़ॉल्ट रूप से छोड़ी जाती है।","batch.model":"मॉडल चुनें","batch.image":"छवि इनपुट","batch.context":"लागू संदर्भ","batch.text":"उत्तर जाँच","batch.tool":"टूल जाँच","batch.observed":"हाल का उपयोग","batch.declared":"घोषित","batch.noReader":"घोषित · अटैचमेंट अनुपलब्ध","batch.unspecified":"सूची में नहीं","batch.type":"जाँच का प्रकार","batch.again":"पूरी जाँच दोहराएँ","batch.maximum":"अधिकतम अनुरोध: {n}","batch.confirm":"जाँच में प्लान कोटा या क्रेडिट लगते हैं। चयनित जाँच चलाएँ?","batch.start":"चुने हुए मॉडल जाँचें","batch.stopped":"रोका गया","pick.title":"कार्य के अनुसार मॉडल सुझाव","pick.goal":"कार्य का लक्ष्य","pick.speed":"तेज़ जवाब","pick.coding":"लंबे कोडिंग सत्र","pick.image":"छवि विश्लेषण","pick.success":"विश्वसनीयता पहले","pick.context":"बड़ा संदर्भ","pick.info":"चुनी गई अवधि का स्थानीय उपयोग। जाँच और रद्द अनुरोध शामिल नहीं हैं। कोड की गुणवत्ता का आकलन या चैट मॉडल में बदलाव नहीं होता।","pick.speedInfo":"कम से कम 3 गति नमूने। पहले पाठ तक औसत समय और 100 टोकन का अनुमानित समय जोड़कर तुलना करते हैं।","pick.none":"कोई उपयुक्त मॉडल नहीं।","pick.noData":"तुलना के लिए चैट अनुरोध नहीं हैं","pick.caution":"सीमित आधार · कम, मिश्रित या अधूरे आँकड़े","pick.comparable":"समान अनुरोध और इनपुट वर्ग में 20 या अधिक नमूने","pick.last":"अंतिम पूर्णता","pick.mode":"अनुरोध प्रकार","pick.text":"केवल पाठ","pick.tools":"टूल सक्षम","pick.images":"छवियों सहित","pick.mixed":"छवियाँ और टूल","pick.probes":"कनेक्शन जाँच","pick.input":"इनपुट टोकन","pick.breakdown":"अनुरोध प्रकार और इनपुट आकार के अनुसार उपयोग","pick.toolsInfo":"कैश शामिल है। टूल सक्षम होने पर टूल उपलब्ध थे, भले ही उपयोग न हुआ हो।","pick.legacy":"सुझाव से बाहर अवर्गीकृत अनुरोध: {n}","pick.requirements":"प्रीसेट आवश्यकताएँ (वैकल्पिक)","pick.priority":"प्राथमिकता","pick.preferred":"पसंदीदा तर्क स्तर","pick.needsImage":"छवि इनपुट आवश्यक","pick.needsTool":"सफल टूल जाँच आवश्यक","pick.incompatible":"वर्तमान मॉडल आवश्यकताएँ पूरी नहीं करता।","pick.alternatives":"विकल्प · प्रीसेट संपादित करने के लिए चुनें।","pick.call":"टूल कॉल या परिणाम"};var Zt={"live.hide":"No volver a mostrar","live.show":"Mostrar el estado de revisión en el chat","live.close":"Cerrar el estado de revisión","live.pending":"En espera","live.reviewing":"En revisión","live.complete":"Revisión completa","live.partial":"Revisión parcial","live.failed":"Revisión fallida","live.missed":"Falta la revisión obligatoria","live.collapse":"Ocultar comentarios","live.scope.edited":"Edición detectada.","live.scope.unknown":"Cambios sin confirmar.","live.scope.mixed":"Edición detectada. Otros cambios sin confirmar.","live.scope.submitted":"La consulta solo cubre el resumen enviado.","live.scope.help":"Solo se revisa lo enviado. Para otra revisión, usa /advise con un resumen.","history.group":"Proveedor / modelo · fase","history.samples":"Adoptadas / evaluadas","history.few":"Muestra insuficiente","history.select":"Elegir asesor","history.threshold":"Requiere proveedor conocido y {n} evaluaciones. El umbral no implica significación estadística.","history.reports":"Informes de tokens","live.feedback":"Ver comentarios","history.title":"Historial de revisiones","history.rate":"Adopción","history.unknownProvider":"Proveedor desconocido","history.mainModel":"Modelo principal","history.plan":"Plan","history.consultation":"Consulta","history.implementation":"Revisión de código","history.diagnosis":"Diagnóstico","history.applied":"Aplicada","history.partial":"Aplicada en parte","history.declined":"Rechazada","history.unchanged":"Sin cambios necesarios","history.unknown":"Sin informe","history.override":"Tu evaluación","history.original":"Usar informe del modelo principal","history.unfinished":"Sin finalizar","history.latest":"Últimas 30 en 30 días","history.roi":"Comparación por par de modelos","history.avgTokens":"Tokens prom.","history.note":"Proporción de revisiones aplicadas total o parcialmente entre las aplicadas o rechazadas. Tu evaluación tiene prioridad. No mide la calidad del código.","advisor.postReview":"Revisar el código al finalizar","advisor.onRepeat":"Consultar tras dos fallos idénticos consecutivos","advisor.extraHelp":"Las revisiones automáticas pueden enviar código o resúmenes de errores a los proveedores de los asesores elegidos.","advisor.smartHint":"Omite cambios simples como corregir erratas.","advisor.manualHint":"Solo revisa cuando usas /advise en el chat.","advisor.minimum":"Estas opciones requieren al menos {n} intentos por turno.","advisor.dailyCalls":"Solicitudes diarias","advisor.dailyTokens":"Presupuesto diario de tokens","preview.remaining":"Saldo diario de revisiones","preview.unlimited":"Sin límite","preview.single":"Individual · 1 solicitud","preview.dual":"Revisión doble · hasta 2 solicitudes","preview.estimate":"Tokens estimados · {n}","preview.length":"Longitud del plan (opcional, 1–8000 caracteres)","preview.primaryOnly":"Solo hay margen para el asesor principal.","preview.reserved":"Solicitudes pendientes reservan {n} tokens.","preview.blocked":"Revisión bloqueada","advisor.daily":"Los límites se reinician a las 00:00 UTC. Usa 0 para quitar el límite.","advisor.help":"Ejemplo y cálculo del límite","advisor.stats":"Uso de hoy y de los últimos 7 días","advisor.success":"Con éxito","advisor.trigger":"Cuándo revisar","advisor.always":"Diseño e implementación","advisor.smart":"Inteligente","advisor.manual":"Solo manual","advisor.preset":"Enfoque","advisor.balanced":"Equilibrado","advisor.architect":"Arquitectura","advisor.reviewer":"Revisión de código","advisor.performance":"Rendimiento","advisor.devil":"Cuestionar supuestos","advisor.routing":"Escribe «/advise architect Revisa el inicio de sesión» para recibir sugerencias sin cambiar el código.","advisor.limits":"Presupuesto y uso del asesor","advisor.turn":"Intentos por turno","advisor.failure":"Ante fallos o límites","advisor.block":"Detener la tarea","advisor.solo":"Continuar solo con el modelo principal","advisor.rules":"Se suman los tokens de entrada y salida. La última solicitud puede superar el límite y bloquear las siguientes.","advisor.retryHint":"Si falla la revisión y quedan intentos, puedes enviar un plan corregido.","advisor.setupMenu":"Conecta tu cuenta y marca un asesor en Ajustes → ChatGPT.","advisor.selectMain":"Modelo externo bloqueado. Habilítalo en los ajustes de revisión.","advisor.same":"Mismo modelo. Elige otro asesor.","advisor.unknown":"Faltan datos. Se comprobará al ejecutar.","advisor.reconnect":"La sesión cambió. Vuelve a conectar.","advisor.reselect":"Asesor no disponible. Elige otro.","trace.tempOk":"Archivo temporal escrito y eliminado","trace.tempFail":"Error temporal. Revisa espacio y permisos.","trace.title":"Última revisión (30 min)","trace.exposed":"Herramienta disponible","trace.unknown":"Sin llamada confirmada. Revisa el registro de Harness.","trace.entered":"Llamada iniciada. Sin respuesta confirmada.","trace.failed":"Revisión fallida. Consulta el registro.","trace.received":"Respuesta recibida. Entrega sin confirmar.","trace.delivered":"Comentarios enviados al siguiente paso del modelo principal","advisor.sharedMenu":"Todos los perfiles de esta cuenta","advisor.chooseMenu":"El modelo principal dirige la tarea. Elige un asesor.","advisor.title":"Modo asesor","advisor.off":"Desactivado","advisor.hint":"Marca un modelo con ☆ en Modelos para añadirlo como asesor.","advisor.effort":"Nivel de razonamiento","advisor.maxWords":"Máximo de palabras","advisor.allMain":"Permitir otros modelos principales además de DeepSeek","advisor.dual":"Asesor secundario (Dual)","advisor.dualMode":"Activación dual","advisor.dualAlways":"Siempre ambos asesores","advisor.dualConditional":"Tareas complejas, errores repetidos y /advise dual","advisor.dualManual":"Solo /advise dual","advisor.dualPreset":"Enfoque secundario","advisor.dualEffort":"Esfuerzo secundario","advisor.dualPrivacy":"Cuando se activa el modo dual, los resúmenes depurados se envían a ambos proveedores y consumen 2 solicitudes diarias.","advisor.dualBadge":"Dual","advisor.dualPairs":"Pares rápidos","advisor.pairArchDevil":"Arquitectura + Crítica","advisor.pairReviewPerf":"Revisión + Rendimiento","advisor.pairBalDevil":"Equilibrado + Crítica","advisor.confirmExternal":"¿Enviar el plan del modelo principal a {n} en todos los perfiles de esta cuenta? Puede incluir detalles o código y consumir la cuota de ese proveedor.","advisor.confirm":"¿Enviar el plan del modelo principal a OpenAI en todos los perfiles que usan este registro? Puede incluir código o detalles de la tarea y consume cuota.","transfer.reloadList":"Volver a cargar cuentas e historial de restauración","transfer.title":"Copia y restauración de ajustes","transfer.download":"Descargar copia","transfer.file":"Abrir copia","transfer.copy":"Copiar de otra cuenta","transfer.target":"Destino · {n}","transfer.favorites":"Favoritos","transfer.models":"Ajustes de modelos","transfer.merge":"Combinar · conservar valores actuales","transfer.replace":"Reemplazar secciones seleccionadas","transfer.preview":"Ver cambios","transfer.legend":"Añadidos / modificados / eliminados / conservados por conflicto","transfer.order":"Orden cambiado","transfer.missing":"Fuera del catálogo","transfer.invalid":"Ajustes incompatibles","transfer.history":"Historial · 7 días, hasta 5 entradas","transfer.undo":"Vista previa de deshacer la última restauración","transfer.done":"Ajustes aplicados.","transfer.stale":"Los ajustes o el historial cambiaron. Revise de nuevo.","transfer.usage":"Incluir uso · solo reemplazo al restaurar","transfer.note":"Sin credenciales. Proteja el archivo JSON.","account.confirmForget":"¿Cerrar sesión en todos los perfiles que usan esta cuenta y borrar sus credenciales, alias, favoritos, modelos recientes, ajustes de modelos, preajustes, presupuestos e historial de uso local? Puedes añadir otra cuenta sin borrar esta.","account.awaiting":"Esperando aprobación","account.connected":"Conectado","account.disconnected":"Desconectado","account.unavailable":"No disponible","account.checking":"Comprobando","account.refresh":"Actualizar estado","account.id":"ID de cuenta","account.title":"Cuenta de ChatGPT","account.planGranted":"Acceso al plan concedido","account.autoRefresh":"Actualización automática","account.expires":"Caducidad del token","account.completeSignIn":"Inicia sesión y elige tu espacio de trabajo en la nueva pestaña.","account.planDescription":"Usa tu plan de ChatGPT en Harness. Las solicitudes consumen cuota o créditos. Gestiona el acceso en los ajustes de ChatGPT.","account.waiting":"Esperando permiso para","account.consentHelp":"Inicia sesión con la cuenta original. Para usar otra, añade un nuevo ID abajo.","account.troubleshoot":"Ayuda con el inicio de sesión y el uso compartido del plan","account.residency":"Si el navegador indica una restricción de residencia de datos, cancela el inicio de sesión pendiente y elige un espacio personal u otro que cumpla los requisitos.","account.planRequired":"Se necesita acceso al plan. Consulta los permisos de la aplicación y los límites de uso compartido con tu administrador. Si agotaste el límite, inténtalo más tarde.","account.sharingHelp":"Guía de OpenAI para compartir el plan","account.adminHelp":"Ajustes de acceso externo del administrador","account.cancelSignIn":"Cancelar inicio de sesión","account.confirmLogout":"¿Cerrar sesión en todos los perfiles que usan esta cuenta?","account.logout":"Cerrar sesión","account.reconnect":"Volver a iniciar sesión","account.signIn":"Continuar con ChatGPT","account.forget":"Olvidar cuenta","profiles.title":"Cuentas del perfil","profiles.hide":"Ocultar cuentas","profiles.manage":"Añadir o cambiar de cuenta","profiles.switchHelp":"El cambio guarda la cuenta predeterminada del perfil. Al cambiar de espacio, abre un chat nuevo.","profiles.active":"Activa","profiles.loginRequired":"Inicio de sesión necesario","profiles.alias":"Alias","profiles.save":"Guardar","profiles.cancel":"Cancelar","profiles.confirmSwitch":"¿Usar esta cuenta en el perfil? Los chats existentes pueden contener datos de otra cuenta.","profiles.switch":"Cambiar","profiles.editAlias":"Editar alias","profiles.remove":"Eliminar","profiles.newId":"ID de la nueva cuenta","profiles.example":"Nuevo ID (p. ej. personal)","profiles.add":"Añadir cuenta","profiles.idRules":"Empieza con una minúscula y usa minúsculas, números y guiones. La cuenta actual seguirá activa.","diagnostics.retry":" Espera recomendada de {n} s","diagnostics.toolPassed":"Llamada y resultado verificados","diagnostics.responsePassed":"Respuesta verificada","diagnostics.synced":"Modelos sincronizados.","diagnostics.working":"Procesando…","diagnostics.signIn":"Inicio de sesión en ChatGPT","diagnostics.images":"Imágenes","diagnostics.switching":"Cambio de cuenta del perfil","diagnostics.title":"Diagnóstico","diagnostics.run":"Ejecutar diagnóstico","diagnostics.description":"Comprueba la conexión y la detección de modelos sin ejecutar inferencias.","diagnostics.features":"Funciones del host","diagnostics.available":"Disponible","diagnostics.unavailable":"No disponible","diagnostics.copy":"Copiar diagnóstico","diagnostics.copied":"Copiado.","diagnostics.clipboard":"Revisa los permisos del portapapeles.","catalog.text":"Texto","catalog.changes":"Cambios recientes del catálogo","catalog.added":"Añadidos","catalog.removed":"Eliminados","catalog.fields":"Contexto · Esfuerzo · Predeterminado · Entrada","catalog.defaultContext":"Contexto predeterminado","catalog.defaultEffort":"Esfuerzo predeterminado","catalog.title":"Catálogo","catalog.multimodal":"Texto + imágenes","catalog.defaults":"Valores del servidor","catalog.effective":"Ajustes efectivos","catalog.checks":"Últimas pruebas completadas. Cambiar de cuenta, capacidades, ajustes efectivos o versión de Harness invalida los resultados.","catalog.response":"Respuesta","catalog.tool":"Herramienta","catalog.untested":"Sin probar","catalog.passed":"Correcto","catalog.mismatch":"No coincide","catalog.missing":"Modelo no disponible.","catalog.changedContext":"Límite de contexto modificado","catalog.unsupportedEffort":"Esfuerzo no compatible","catalog.review":"Revisar ajustes guardados","catalog.remove":"Eliminar ajustes","catalog.removeInvalid":"¿Eliminar los valores incompatibles guardados?","catalog.keepCompatible":"Conservar ajustes compatibles","models.title":"Modelos disponibles","models.sync":"Sincronizar modelos","models.updated":"Última sincronización","models.search":"Buscar modelos","models.order":"Solo los favoritos aparecen en el chat. Selecciona un nombre aquí para probarlo.","models.filters":"Filtros de modelos","models.imagesOnly":"Solo imágenes","models.minContext":"Contexto mínimo","models.observed":"Resultados observados","models.all":"Todos","models.errors":"Errores o límites","models.clean":"Sin errores observados","models.fastest":"Primer texto más rápido","models.throughput":"Mayor tok/s","models.clear":"Borrar filtros","models.period":"Usa el periodo elegido en Uso local.","models.recent":"Reciente","models.favorite":"Favorito","models.images":"Imágenes","models.text":"Solo texto","models.tokens":"{n} tokens","models.settings":"Ajustes del modelo","models.custom":"Personalizado","models.replacePreset":"¿Sustituir este ajuste predefinido?","models.context":"Límite de contexto","models.effort":"Esfuerzo de razonamiento","models.default":"Predeterminado del modelo","models.apply":"Aplicar","models.reset":"Restablecer","models.presetName":"Nombre del ajuste","models.description":"Descripción o finalidad","models.savePreset":"Guardar ajuste","models.noMatch":"Ningún modelo coincide.","models.empty":"No hay modelos disponibles. Revisa el acceso al plan.","models.testTitle":"Prueba de conexión","models.testCost":"La prueba de respuesta usa una solicitud del plan y la de herramientas hasta dos. No se ejecuta código del modelo.","models.testModel":"Modelo de prueba","models.confirmResponse":"¿Enviar una solicitud de prueba al modelo seleccionado?","models.testResponse":"Probar respuesta","models.confirmTool":"¿Probar la llamada y el resultado? Usa hasta dos solicitudes del plan.","models.testTool":"Probar llamada a herramienta","presets.preview":"Actual → tras aplicar","presets.apply":"Aplicar ajuste","presets.edit":"Editar ajuste","presets.duplicate":"Duplicar ajuste","presets.confirmDelete":"¿Eliminar el ajuste?","presets.delete":"Eliminar ajuste","presets.confirmDefaults":"Se usarán valores predeterminados para las opciones incompatibles. ¿Guardar?","presets.saveAs":"Guardar como","presets.description":"Descripción de tarea","presets.target":"Modelo de destino","presets.limit":"Límite del ajuste","presets.effort":"Esfuerzo del ajuste","presets.default":"Predeterminado","presets.saveCopy":"Guardar copia","presets.saveChanges":"Guardar cambios","presets.close":"Cerrar","presets.title":"Ajustes de tarea","presets.review":"Revisar ","presets.warning":"Al aplicar se cambian los valores del modelo y la selección de prueba. Elige el modelo en el chat.","setup.review":"Revisar diagnóstico","setup.signIn":"Ir al inicio de sesión","setup.sync":"Ir a sincronización","setup.test":"Ir a la prueba de respuesta","setup.failed":"Fallido","setup.choose":"Marca un modelo con una estrella y elígelo en chatgpt-connect en el chat","setup.response":"Prueba de respuesta","setup.title":"Configuración de ChatGPT","setup.route":"Usa chatgpt-connect en el chat. La ruta integrada openai-codex tiene credenciales propias.","setup.providers":"Harness · proveedor · llavero","setup.failures":"Revisar fallos","setup.passed":"Pruebas superadas","setup.run":"Ejecutar diagnóstico para verificar","setup.waiting":"Esperando al navegador","setup.approved":"Aprobado","setup.loginRequired":"Se requiere iniciar sesión","setup.sharing":"Uso compartido del plan","setup.denied":"Sin autorización","setup.unknown":"Desconocido","setup.discovery":"Detección de modelos","setup.cached":" (en caché)","setup.cost":"Las pruebas son opcionales. La de texto usa una solicitud del plan y la de herramientas hasta dos.","statistics.dayTokens":"Presupuesto diario de tokens","statistics.dayRequests":"Solicitudes diarias","statistics.weekTokens":"Tokens en 7 días","statistics.weekRequests":"Solicitudes en 7 días","statistics.contributor":"Modelo con mayor uso","statistics.prediction":"Umbral previsto","statistics.nextDay":"Próximo día UTC","statistics.estimate":"Se estima a ritmo constante con los 7 días completos anteriores y al menos 3 días activos.","statistics.limits":"Presupuestos locales","statistics.warnings":"Avisos al 50 %, 80 % y 100 % para hoy y los últimos 7 días UTC, incluido hoy. Deja en blanco para desactivarlos. No se bloquean solicitudes.","statistics.save":"Guardar presupuestos","statistics.model":"Modelo {n}","statistics.export":"Exportar {n}","statistics.firstText":"Primer texto","statistics.completion":"Finalización","statistics.smallSample":" · muestra pequeña","statistics.requestChange":"Cambio en solicitudes ","statistics.tokenChange":" · Cambio en tokens ","statistics.noPrevious":"Sin actividad previa registrada","statistics.compare":"Comparar modelos","statistics.sort":"Ordenar comparación","statistics.mostTokens":"Más tokens","statistics.mostRequests":"Más solicitudes","statistics.highLatency":"Mayor P95 de finalización","statistics.partial":"Hoy aún no termina · Comparado con","statistics.retention":"Los {n} días anteriores superan el historial de {limit} días","statistics.percentiles":"Todos los modelos · P50 y P95 indican límites superiores de intervalos de finalización desde v0.23. Menos de 20 muestras pueden dar cifras inestables. El éxito excluye cancelaciones.","statistics.avgFirstText":"El promedio del primer texto y la velocidad requieren 3 muestras cada uno. La velocidad usa el tiempo posterior al primer texto y los tokens de salida, incluido el razonamiento.","statistics.requests":"solic.","statistics.tokens":"tokens","statistics.share":"Proporción de tokens","statistics.success":"Éxito","statistics.completed":"Completadas","statistics.cancelled":"Canceladas","statistics.average":"Media","statistics.cache":"Caché","statistics.limited":"Limitadas","usage.incomplete":"Los totales de uso y presupuesto pueden estar incompletos. Solicitudes sin guardar en esta sesión: {n}","usage.reached":"Presupuesto local alcanzado","usage.warning":"Aviso de presupuesto local","usage.mainChat":"Chat principal","usage.title":"Uso local","usage.today":"Hoy","usage.days":"{n} días","usage.refresh":"Actualizar uso","usage.description":"Solo solicitudes del complemento para esta cuenta en este dispositivo. El saldo del plan no está disponible.","usage.unavailable":"Uso no disponible. Inténtalo de nuevo.","usage.loading":"Cargando…","usage.empty":"Sin solicitudes en este periodo.","usage.failures":"Solicitudes fallidas por etapa","usage.headers":"Cabeceras","usage.first":"Primer evento","usage.stream":"Transmisión","usage.timeout":"Tiempo de espera total","usage.tokens":"Tokens totales","usage.requests":"Solicitudes","usage.cached":"Entrada en caché","usage.duration":"Duración media","usage.firstEvent":"Media al primer evento","usage.firstText":"Media al primer texto","usage.generation":"Media tras el primer texto","usage.unreported":"Falta el recuento de tokens de {n} solicitudes.","usage.uncached":"Entrada sin caché","usage.cachedTokens":"Tokens de entrada en caché","usage.output":"Salida","usage.reasoning":"incluye razonamiento","usage.limited":"Límite de frecuencia","usage.daily":"Tokens diarios","usage.history":"Historial de {n} días","usage.confirmClear":"¿Borrar todo el historial de uso local de esta cuenta?","usage.clear":"Borrar historial","ui.collapse":"Contraer","ui.manage":"Gestionar cuenta","ui.auto":"Automático","ui.confirm":"Confirmar","ui.tabAccount":"Cuenta","ui.tabModels":"Modelos","ui.tabUsage":"Uso y diagnóstico","errors.INVALID_BACKUP":"Revisa el formato y la versión del esquema de la copia.","errors.BACKUP_IO":"Revisa la ruta y los permisos. No se sobrescriben archivos.","errors.UPDATE_INVALID":"No se pudieron verificar los metadatos de la versión y el mercado.","errors.UPDATE_UNAVAILABLE":"Versión no disponible. Inténtalo más tarde.","errors.DATABASE_VERSION":"Actualiza el complemento para leer la nueva base de ajustes.","errors.ACCOUNT_REMOVED":"Cuenta eliminada. Usa account use <id> o vuelve al perfil con account reset.","errors.KEYRING_SIZE":"La cuenta supera la capacidad del llavero.","errors.BROWSER_FAILED":"No se pudo abrir el navegador. Inicia sesión sin la opción de navegador.","errors.PRESET_LIMIT":"La combinación superaría los 32 ajustes.","errors.PRESET_EXISTS":"Ya existe un ajuste con ese nombre. Elige otro.","errors.INVALID_MODEL_OPTIONS":"Revisa el límite de contexto y los niveles de razonamiento admitidos.","errors.TASK_ACTIVE":"Espera a que terminen las tareas y vuelve a intentarlo.","errors.SWITCH_UNAVAILABLE":"Editor de perfiles no disponible.","errors.INVALID_ALIAS":"Usa una etiqueta de hasta 48 caracteres.","errors.ACCOUNT_EXISTS":"ID registrado. Vuelve a iniciar sesión desde la lista.","errors.INVALID_ACCOUNT":"Revisa el perfil y el ID. Empieza con minúscula y usa hasta 48 minúsculas, dígitos o guiones.","errors.INVALID_MODE":"Comprueba el modo del complemento en el perfil.","errors.LOGIN_TIMEOUT":"Tiempo de inicio de sesión agotado. Vuelve a empezar.","errors.LOGIN_CANCELLED":"Inicio de sesión cancelado. Vuelve cuando quieras.","errors.ALREADY_CONNECTED":"Ya hay conexión. Actualiza el estado.","errors.CONSENT_INCOMPLETE":"Completa la autorización del espacio elegido.","errors.SESSION_CHANGED":"La cuenta cambió. Actualiza el estado.","errors.SESSION_BUSY":"Sesión en uso. Espera y reintenta.","errors.LOGIN_REQUIRED":"Inicia sesión en ChatGPT.","errors.ACCOUNT_MISMATCH":"Inicia sesión con la cuenta registrada anteriormente.","errors.INVALID_CLIENT":"Registro no válido. Olvida la cuenta e inicia sesión de nuevo.","errors.EXCHANGE_FAILED":"Falló el intercambio de código. Reinicia la sesión.","errors.REFRESH_FAILED":"No se pudo actualizar. Revisa la conexión y reintenta.","errors.REVOCATION_UNCONFIRMED":"Comprueba la revocación en los ajustes de ChatGPT.","errors.TOKEN_INVALID":"Respuesta de token no válida. Inicia sesión de nuevo.","errors.PLAN_RESIDENCY_RESTRICTED":"Los requisitos de residencia de datos impiden compartir el plan en este espacio. Elige otro espacio compatible.","errors.PLAN_NOT_GRANTED":"Revisa los permisos del plan y la política del espacio.","errors.IDENTITY":"Falló la identificación. Revisa el reloj y la cuenta.","errors.VAULT_INVALID":"Revisa el llavero y los permisos de la carpeta.","errors.HOST_ID":"Revisa el archivo de ID del host.","errors.KEYRING":"Desbloquea el llavero del sistema y reintenta.","errors.TRANSPORT":"Comprueba la conexión de red.","errors.TIMEOUT":"La solicitud agotó el tiempo. Revisa la conexión.","errors.AUTH":"Revisa la sesión y los permisos de cuenta.","errors.RATE_LIMIT":"Revisa los límites de uso e inténtalo más tarde.","errors.SERVER":"Servicio no disponible. Inténtalo más tarde.","errors.INVALID_CATALOG":"Catálogo no válido. Busca actualizaciones.","errors.NO_MODELS":"No hay modelos visibles. Revisa el acceso al plan.","errors.UNKNOWN_MODEL":"Sincroniza los modelos y elige un ID disponible.","errors.SIGN_IN":"Revisa la autorización y vuelve a iniciar sesión.","errors.STALE":"Se muestran modelos en caché. Sincroniza de nuevo.","errors.MISMATCH":"Respuesta inesperada. Revisa el modelo elegido.","errors.STREAM_CLOSED":"La transmisión terminó antes de tiempo. Revisa los resultados antes de reintentar.","errors.MALFORMED_RESPONSE":"Respuesta incorrecta. Revisa la compatibilidad del complemento.","errors.UNAVAILABLE":"Revisa la instalación de Harness y el modo de cuenta.","errors.POPUP":"Permite las ventanas emergentes y reintenta.","errors.INVALID_REQUEST":"Revisa las opciones y las operaciones activas.","errors.CONTENT_REFUSED":"El modelo rechazó la solicitud. Revísala.","errors.EMPTY_RESPONSE":"Sin salida. Revisa las capacidades del modelo.","errors.INVALID_RESPONSE":"Falló la respuesta del modelo. Revisa el resultado.","errors.UNSUPPORTED_CONTENT":"Revisa los formatos de entrada admitidos.","errors.UNKNOWN":"Ejecuta el diagnóstico y revisa Harness.","checks.installation":"Instalación del complemento","checks.compatibility":"Integración con Harness","checks.provider":"Registro del proveedor","checks.keyring":"Llavero del sistema","checks.models":"Catálogo de modelos","checks.passed":"Correcto","checks.failed":"Fallido","checks.skipped":"Omitido","checks.configured":"Configurado","checks.verified":"Verificado","checks.experimental":"Experimental","checks.unverified":"Sin verificar","checks.unsupported":"No compatible","usage.days.one":"{n} día","models.tokens.one":"{n} token","usage.unreported.one":"Falta el recuento de tokens de {n} solicitud.","batch.title":"Comparar capacidades y ejecutar pruebas","batch.description":"La imagen se basa en el catálogo. El uso reciente excluye las pruebas y cubre esta sesión. Se omiten las pruebas completadas por defecto.","batch.model":"Seleccionar modelos","batch.image":"Entrada de imagen","batch.context":"Contexto efectivo","batch.text":"Prueba de respuesta","batch.tool":"Prueba de herramienta","batch.observed":"Uso reciente","batch.declared":"Declarada","batch.noReader":"Declarada · adjuntos no disponibles","batch.unspecified":"Sin indicar","batch.type":"Tipo de prueba","batch.again":"Repetir pruebas completadas","batch.maximum":"Máximo de solicitudes: {n}","batch.confirm":"Se usará cuota o créditos del plan. ¿Ejecutar las pruebas seleccionadas?","batch.start":"Probar modelos seleccionados","batch.stopped":"Interrumpida","pick.title":"Modelos por tarea","pick.goal":"Objetivo","pick.speed":"Respuesta rápida","pick.coding":"Programación prolongada","pick.image":"Análisis de imágenes","pick.success":"Priorizar fiabilidad","pick.context":"Contexto amplio","pick.info":"Se usa el período local sin pruebas ni cancelaciones. No se evalúa la calidad del código ni se cambia el modelo del chat.","pick.speedInfo":"Mínimo 3 muestras de velocidad. Se suma el tiempo medio al primer texto y el estimado para 100 tokens.","pick.none":"No hay candidatos compatibles.","pick.noData":"Sin solicitudes de chat comparables","pick.caution":"Evidencia limitada · datos escasos, mixtos o incompletos","pick.comparable":"20 o más muestras del mismo tipo y tamaño de entrada","pick.last":"Última finalización","pick.mode":"Tipo de solicitud","pick.text":"Solo texto","pick.tools":"Herramientas activadas","pick.images":"Con imágenes","pick.mixed":"Imágenes y herramientas","pick.probes":"Pruebas de conexión","pick.input":"Tokens de entrada","pick.breakdown":"Uso por tipo y tamaño de entrada","pick.toolsInfo":"Incluye la caché. Las herramientas se ofrecieron aunque no se usaran.","pick.legacy":"Solicitudes sin clasificar excluidas: {n}","pick.requirements":"Requisitos opcionales","pick.priority":"Prioridad","pick.preferred":"Esfuerzo preferido","pick.needsImage":"Exigir imágenes","pick.needsTool":"Exigir prueba de herramienta superada","pick.incompatible":"El modelo actual no cumple los requisitos.","pick.alternatives":"Alternativas · selecciona para editar.","pick.call":"Llamada o resultado de herramienta"};var es={"live.hide":"Ne plus afficher","live.show":"Afficher le statut de la revue dans le chat","live.close":"Masquer le statut de la revue","live.pending":"En attente","live.reviewing":"Examen en cours","live.complete":"Examen terminé","live.partial":"Examen partiel","live.failed":"Échec de l’examen","live.missed":"Examen obligatoire manquant","live.collapse":"Masquer les avis","live.scope.edited":"Modification détectée.","live.scope.unknown":"Modifications non confirmées.","live.scope.mixed":"Modification détectée. Autres changements non confirmés.","live.scope.submitted":"La consultation porte sur le résumé fourni.","live.scope.help":"Seul le contenu soumis est examiné. Pour un autre avis, utilisez /advise suivi du résumé.","history.group":"Fournisseur / modèle · étape","history.samples":"Adoptés / évalués","history.few":"Échantillon insuffisant","history.select":"Choisir ce conseiller","history.threshold":"Fournisseur connu et {n} évaluations requis. Ce seuil ne garantit pas la significativité statistique.","history.reports":"Rapports de jetons","live.feedback":"Voir les avis","history.title":"Historique des avis","history.rate":"Adoption","history.unknownProvider":"Fournisseur inconnu","history.mainModel":"Modèle principal","history.plan":"Plan","history.consultation":"Consultation","history.implementation":"Revue de code","history.diagnosis":"Diagnostic","history.applied":"Appliqué","history.partial":"Partiellement appliqué","history.declined":"Refusé","history.unchanged":"Aucun changement requis","history.unknown":"Non renseigné","history.override":"Votre avis","history.original":"Utiliser le rapport du modèle principal","history.unfinished":"Inachevé","history.latest":"30 derniers avis sur 30 jours","history.roi":"Comparaison par paire de modèles","history.avgTokens":"Jetons moy.","history.note":"Part des avis appliqués totalement ou en partie parmi les avis appliqués ou refusés. Votre avis est prioritaire. Ce taux ne mesure pas la qualité du code.","advisor.postReview":"Vérifier le code avant de terminer","advisor.onRepeat":"Consulter après deux échecs identiques consécutifs","advisor.extraHelp":"Les examens automatiques peuvent envoyer des extraits de code ou des résumés d’erreurs aux fournisseurs des conseillers choisis.","advisor.smartHint":"Ignore les modifications simples comme les corrections de fautes.","advisor.manualHint":"Utilisez /advise dans le chat pour demander une revue.","advisor.minimum":"Ces options nécessitent au moins {n} tentatives par tour.","advisor.dailyCalls":"Requêtes par jour","advisor.dailyTokens":"Budget quotidien de jetons","preview.remaining":"Solde quotidien des avis","preview.unlimited":"Illimité","preview.single":"Simple · 1 requête","preview.dual":"Double examen · jusqu’à 2 requêtes","preview.estimate":"Jetons estimés · {n}","preview.length":"Longueur du plan (facultatif, 1–8000 caractères)","preview.primaryOnly":"Seul le premier avis est possible avec ces limites.","preview.reserved":"Les requêtes en cours réservent {n} jetons.","preview.blocked":"Avis actuellement bloqué","advisor.daily":"Les limites sont réinitialisées à 00:00 UTC. Indiquez 0 pour une utilisation illimitée.","advisor.help":"Exemple et calcul du plafond","advisor.stats":"Utilisation du jour et des 7 derniers jours","advisor.success":"Réussites","advisor.trigger":"Déclenchement","advisor.always":"Conception et mise en œuvre","advisor.smart":"Intelligent","advisor.manual":"Manuel uniquement","advisor.preset":"Axe de révision","advisor.balanced":"Équilibré","advisor.architect":"Architecture","advisor.reviewer":"Revue de code","advisor.performance":"Performances","advisor.devil":"Contester les hypothèses","advisor.routing":"Saisissez « /advise architect Examine la connexion » pour obtenir un avis sans modifier le code.","advisor.limits":"Budget et utilisation du conseiller","advisor.turn":"Essais par tour","advisor.failure":"En cas d’échec ou de limite","advisor.block":"Arrêter la tâche","advisor.solo":"Continuer avec le modèle principal seul","advisor.rules":"Les jetons en entrée et en sortie sont additionnés. La dernière demande peut dépasser le plafond et bloquer les suivantes.","advisor.retryHint":"Après un échec, vous pouvez soumettre un plan corrigé s’il reste des tentatives.","advisor.setupMenu":"Connectez-vous et ajoutez un conseiller aux favoris dans Paramètres → ChatGPT.","advisor.selectMain":"Modèle externe bloqué. Autorisez-le dans les réglages de revue.","advisor.same":"Même modèle. Choisissez un autre conseiller.","advisor.unknown":"Informations manquantes. Vérification à l’exécution.","advisor.reconnect":"Connexion modifiée. Reconnectez-vous.","advisor.reselect":"Conseiller indisponible. Changez de conseiller.","trace.tempOk":"Fichier temporaire écrit et supprimé","trace.tempFail":"Échec du test temporaire. Vérifiez l’espace et les droits.","trace.title":"Dernière revue (30 min)","trace.exposed":"Outil proposé","trace.unknown":"Appel non confirmé. Consultez le journal de Harness.","trace.entered":"Appel commencé. Réponse non confirmée.","trace.failed":"Échec de la revue. Consultez le journal.","trace.received":"Réponse reçue. Transmission non confirmée.","trace.delivered":"Avis transmis à la prochaine étape du modèle principal","advisor.sharedMenu":"Tous les profils de ce compte","advisor.chooseMenu":"Le modèle principal mène la tâche. Choisissez un conseiller.","advisor.title":"Mode conseiller","advisor.off":"Désactivé","advisor.hint":"Dans Modèles, cliquez sur ☆ pour ajouter un conseiller.","advisor.effort":"Niveau de raisonnement","advisor.maxWords":"Nombre max. de mots","advisor.allMain":"Autoriser d’autres modèles principaux que DeepSeek","advisor.dual":"Conseiller secondaire (Double)","advisor.dualMode":"Déclenchement double","advisor.dualAlways":"Toujours les deux conseillers","advisor.dualConditional":"Tâches complexes, erreurs répétées et /advise dual","advisor.dualManual":"/advise dual uniquement","advisor.dualPreset":"Angle secondaire","advisor.dualEffort":"Effort secondaire","advisor.dualPrivacy":"En mode double, les résumés expurgés peuvent être envoyés aux deux fournisseurs et consomment 2 requêtes quotidiennes.","advisor.dualBadge":"Double","advisor.dualPairs":"Paires rapides","advisor.pairArchDevil":"Architecture + Contre-exemples","advisor.pairReviewPerf":"Revue + Performance","advisor.pairBalDevil":"Équilibré + Contre-exemples","advisor.confirmExternal":"Envoyer le plan du modèle principal à {n} dans tous les profils de ce compte ? Il peut contenir du code ou des détails de la tâche et consommer le quota de ce fournisseur.","advisor.confirm":"Envoyer le plan du modèle principal à OpenAI dans tous les profils utilisant ce compte enregistré ? Il peut contenir du code ou des détails de la tâche et consomme votre quota.","transfer.reloadList":"Recharger les comptes et l’historique des restaurations","transfer.title":"Sauvegarde et restauration des réglages","transfer.download":"Télécharger la sauvegarde","transfer.file":"Charger une sauvegarde","transfer.copy":"Copier depuis un autre compte","transfer.target":"Destination du transfert · {n}","transfer.favorites":"Favoris","transfer.models":"Réglages des modèles","transfer.merge":"Fusionner · garder les valeurs existantes","transfer.replace":"Remplacer les sections choisies","transfer.preview":"Aperçu des changements","transfer.legend":"Ajouts / modifications / suppressions / conflits conservés","transfer.order":"Ordre modifié","transfer.missing":"Absents du catalogue","transfer.invalid":"Réglages incompatibles","transfer.history":"Historique · 7 jours, 5 entrées maximum","transfer.undo":"Aperçu de l’annulation de la dernière restauration","transfer.done":"Réglages appliqués.","transfer.stale":"Les réglages ou l’historique ont changé. Relancez l’aperçu.","transfer.usage":"Inclure l’utilisation · remplacement uniquement à la restauration","transfer.note":"Les identifiants sont exclus. Gardez le fichier JSON privé.","account.confirmForget":"Déconnecter tous les profils utilisant ce compte et supprimer ses identifiants, alias, favoris, modèles récents, paramètres des modèles, préréglages, budgets et historique local ? Vous pouvez ajouter un autre compte sans supprimer celui-ci.","account.awaiting":"En attente d’accord","account.connected":"Connecté","account.disconnected":"Déconnecté","account.unavailable":"Indisponible","account.checking":"Vérification","account.refresh":"Actualiser l’état","account.id":"ID du compte","account.title":"Compte ChatGPT","account.planGranted":"Accès au forfait accordé","account.autoRefresh":"Actualisation automatique","account.expires":"Expiration du jeton","account.completeSignIn":"Connectez-vous et choisissez votre espace de travail dans le nouvel onglet.","account.planDescription":"Utilisez votre forfait ChatGPT dans Harness. Les requêtes consomment votre quota ou vos crédits. Gérez les accès dans les paramètres ChatGPT.","account.waiting":"En attente d’accord pour","account.consentHelp":"Reconnectez-vous avec le compte initial. Pour en utiliser un autre, ajoutez un nouvel ID ci-dessous.","account.troubleshoot":"Aide à la connexion et au partage du forfait","account.residency":"Si le navigateur signale une restriction de résidence des données, annulez la connexion en cours et choisissez un espace personnel ou un autre espace éligible.","account.planRequired":"L’accès au forfait est requis. Vérifiez les autorisations de l’application et les limites de partage avec votre administrateur. Si la limite est atteinte, réessayez plus tard.","account.sharingHelp":"Guide OpenAI du partage de forfait","account.adminHelp":"Paramètres d’accès externe de l’administrateur","account.cancelSignIn":"Annuler la connexion","account.confirmLogout":"Déconnecter ce compte de tous les profils qui l’utilisent ?","account.logout":"Se déconnecter","account.reconnect":"Se reconnecter","account.signIn":"Continuer avec ChatGPT","account.forget":"Oublier le compte","profiles.title":"Comptes du profil","profiles.hide":"Masquer les comptes","profiles.manage":"Ajouter ou changer de compte","profiles.switchHelp":"Le compte choisi devient celui du profil par défaut. Ouvrez une nouvelle discussion si vous changez d’espace.","profiles.active":"Actif","profiles.loginRequired":"Connexion requise","profiles.alias":"Alias","profiles.save":"Enregistrer","profiles.cancel":"Annuler","profiles.confirmSwitch":"Utiliser ce compte pour le profil ? Les discussions existantes peuvent contenir des données d’un autre compte.","profiles.switch":"Changer","profiles.editAlias":"Modifier l’alias","profiles.remove":"Retirer","profiles.newId":"ID du nouveau compte","profiles.example":"Nouvel ID (ex. personal)","profiles.add":"Ajouter un compte","profiles.idRules":"Commencez par une minuscule et utilisez des minuscules, chiffres et tirets. Le compte actuel restera actif.","diagnostics.retry":" Attente conseillée de {n} s","diagnostics.toolPassed":"Appel d’outil et retour vérifiés","diagnostics.responsePassed":"Réponse vérifiée","diagnostics.synced":"Modèles synchronisés.","diagnostics.working":"En cours…","diagnostics.signIn":"Connexion à ChatGPT","diagnostics.images":"Images","diagnostics.switching":"Changement de compte du profil","diagnostics.title":"Diagnostic","diagnostics.run":"Lancer le diagnostic","diagnostics.description":"Vérifie la connexion et la détection des modèles sans lancer d’inférence.","diagnostics.features":"Fonctionnalités de l’hôte","diagnostics.available":"Disponible","diagnostics.unavailable":"Indisponible","diagnostics.copy":"Copier le diagnostic","diagnostics.copied":"Copié.","diagnostics.clipboard":"Vérifiez les autorisations du presse-papiers.","catalog.text":"Texte","catalog.changes":"Dernières modifications du catalogue","catalog.added":"Ajouts","catalog.removed":"Retraits","catalog.fields":"Contexte · Efforts · Défaut · Entrée","catalog.defaultContext":"Contexte par défaut","catalog.defaultEffort":"Effort par défaut","catalog.title":"Catalogue","catalog.multimodal":"Texte + images","catalog.defaults":"Valeurs par défaut du serveur","catalog.effective":"Paramètres effectifs","catalog.checks":"Derniers tests terminés. Un changement de compte, de capacités, de paramètres effectifs ou de version de Harness invalide les résultats.","catalog.response":"Réponse","catalog.tool":"Outil","catalog.untested":"Non testé","catalog.passed":"Réussi","catalog.mismatch":"Incompatibilité","catalog.missing":"Modèle indisponible.","catalog.changedContext":"Limite de contexte modifiée","catalog.unsupportedEffort":"Effort non pris en charge","catalog.review":"Vérifier les paramètres enregistrés","catalog.remove":"Supprimer les paramètres","catalog.removeInvalid":"Supprimer les valeurs incompatibles enregistrées ?","catalog.keepCompatible":"Garder les paramètres compatibles","models.title":"Modèles disponibles","models.sync":"Synchroniser les modèles","models.updated":"Dernière synchronisation","models.search":"Rechercher un modèle","models.order":"Seuls les favoris apparaissent dans la discussion. Sélectionnez un nom ici pour tester le modèle.","models.filters":"Filtres de modèles","models.imagesOnly":"Images uniquement","models.minContext":"Contexte minimal","models.observed":"Résultats observés","models.all":"Tous","models.errors":"Erreurs ou limites","models.clean":"Aucune erreur observée","models.fastest":"Premier texte le plus rapide","models.throughput":"Débit maximal en tok/s","models.clear":"Effacer les filtres","models.period":"Utilise la période choisie dans Utilisation locale.","models.recent":"Récent","models.favorite":"Favori","models.images":"Images","models.text":"Texte uniquement","models.tokens":"{n} jetons","models.settings":"Paramètres du modèle","models.custom":"Personnalisé","models.replacePreset":"Remplacer ce préréglage ?","models.context":"Limite de contexte","models.effort":"Effort de raisonnement","models.default":"Valeur par défaut du modèle","models.apply":"Appliquer","models.reset":"Réinitialiser","models.presetName":"Nom du préréglage","models.description":"Description ou objectif","models.savePreset":"Enregistrer le préréglage","models.noMatch":"Aucun modèle correspondant.","models.empty":"Aucun modèle disponible. Vérifiez l’accès au forfait.","models.testTitle":"Test de connexion","models.testCost":"Le test de réponse consomme une requête du forfait, celui des outils jusqu’à deux. Aucun code du modèle n’est exécuté.","models.testModel":"Modèle à tester","models.confirmResponse":"Envoyer une requête de test au modèle choisi ?","models.testResponse":"Tester la réponse","models.confirmTool":"Tester l’appel d’outil et le retour du résultat ? Jusqu’à deux requêtes du forfait.","models.testTool":"Tester l’appel d’outil","presets.preview":"Actuel → après application","presets.apply":"Appliquer le préréglage","presets.edit":"Modifier le préréglage","presets.duplicate":"Dupliquer le préréglage","presets.confirmDelete":"Supprimer le préréglage ?","presets.delete":"Supprimer le préréglage","presets.confirmDefaults":"Les options incompatibles reprendront leurs valeurs par défaut. Enregistrer ?","presets.saveAs":"Enregistrer sous","presets.description":"Description de la tâche","presets.target":"Modèle cible","presets.limit":"Limite du préréglage","presets.effort":"Effort du préréglage","presets.default":"Par défaut","presets.saveCopy":"Enregistrer une copie","presets.saveChanges":"Enregistrer les modifications","presets.close":"Fermer","presets.title":"Préréglages de tâche","presets.review":"Vérifier ","presets.warning":"L’application modifie les valeurs par défaut du modèle et la sélection du test. Choisissez le modèle dans la discussion.","setup.review":"Voir le diagnostic","setup.signIn":"Accéder à la connexion","setup.sync":"Accéder à la synchronisation","setup.test":"Accéder au test de réponse","setup.failed":"Échec","setup.choose":"Ajoutez un modèle aux favoris, puis choisissez-le sous chatgpt-connect dans la discussion","setup.response":"Test de réponse","setup.title":"Configuration de ChatGPT","setup.route":"Utilisez chatgpt-connect dans la discussion. Le fournisseur intégré openai-codex a ses propres identifiants.","setup.providers":"Harness · fournisseur · trousseau","setup.failures":"Voir les échecs","setup.passed":"Tests réussis","setup.run":"Lancer le diagnostic pour vérifier","setup.waiting":"En attente du navigateur","setup.approved":"Approuvé","setup.loginRequired":"Connexion requise","setup.sharing":"Partage du forfait","setup.denied":"Non autorisé","setup.unknown":"Inconnu","setup.discovery":"Détection des modèles","setup.cached":" (en cache)","setup.cost":"Les tests sont facultatifs. Le texte consomme une requête du forfait, les outils jusqu’à deux.","statistics.dayTokens":"Budget quotidien de jetons","statistics.dayRequests":"Requêtes par jour","statistics.weekTokens":"Jetons sur 7 jours","statistics.weekRequests":"Requêtes sur 7 jours","statistics.contributor":"Modèle le plus utilisé","statistics.prediction":"Seuil prévu","statistics.nextDay":"Jour UTC suivant","statistics.estimate":"Estimation à rythme constant sur les 7 derniers jours complets, avec au moins 3 jours actifs.","statistics.limits":"Budgets locaux","statistics.warnings":"Alertes à 50 %, 80 % et 100 % pour aujourd’hui et les 7 derniers jours UTC, aujourd’hui inclus. Laissez vide pour les désactiver. Les requêtes restent possibles.","statistics.save":"Enregistrer les budgets","statistics.model":"Modèle {n}","statistics.export":"Exporter {n}","statistics.firstText":"Premier texte","statistics.completion":"Durée totale","statistics.smallSample":" · petit échantillon","statistics.requestChange":"Variation des requêtes ","statistics.tokenChange":" · Variation des jetons ","statistics.noPrevious":"Aucune activité précédente","statistics.compare":"Comparer les modèles","statistics.sort":"Trier la comparaison","statistics.mostTokens":"Plus de jetons","statistics.mostRequests":"Plus de requêtes","statistics.highLatency":"P95 de durée le plus élevé","statistics.partial":"Journée en cours · Comparaison avec","statistics.retention":"Les {n} jours précédents dépassent la conservation de {limit} jours","statistics.percentiles":"Tous les modèles · P50 et P95 indiquent les bornes supérieures des plages de durée depuis v0.23. Moins de 20 mesures peuvent être peu fiables. Le taux de réussite exclut les annulations.","statistics.avgFirstText":"Le délai moyen du premier texte et le débit exigent chacun 3 mesures. Le débit utilise le temps écoulé après le premier texte et les jetons de sortie, raisonnement inclus.","statistics.requests":"req.","statistics.tokens":"jetons","statistics.share":"Part des jetons","statistics.success":"Réussite","statistics.completed":"Terminées","statistics.cancelled":"Annulées","statistics.average":"Moy.","statistics.cache":"Cache","statistics.limited":"Limitées","usage.incomplete":"Les totaux d’utilisation et de budget peuvent être incomplets. Requêtes non enregistrées pendant cette session : {n}","usage.reached":"Budget local atteint","usage.warning":"Alerte de budget local","usage.mainChat":"Chat principal","usage.title":"Utilisation locale","usage.today":"Aujourd’hui","usage.days":"{n} jours","usage.refresh":"Actualiser l’utilisation","usage.description":"Uniquement les requêtes de cette extension pour ce compte sur cet appareil. Le solde du forfait est indisponible.","usage.unavailable":"Utilisation indisponible. Réessayez.","usage.loading":"Chargement…","usage.empty":"Aucune requête sur cette période.","usage.failures":"Échecs par étape","usage.headers":"En-têtes","usage.first":"Premier événement","usage.stream":"Diffusion en continu","usage.timeout":"Délai total dépassé","usage.tokens":"Total des jetons","usage.requests":"Requêtes","usage.cached":"Entrée en cache","usage.duration":"Durée moyenne","usage.firstEvent":"Délai moyen du premier événement","usage.firstText":"Délai moyen du premier texte","usage.generation":"Durée moyenne après le premier texte","usage.unreported":"Nombre de jetons indisponible pour {n} requêtes.","usage.uncached":"Entrée hors cache","usage.cachedTokens":"Jetons d’entrée en cache","usage.output":"Sortie","usage.reasoning":"raisonnement inclus","usage.limited":"Débit limité","usage.daily":"Jetons quotidiens","usage.history":"Historique de {n} jours","usage.confirmClear":"Effacer tout l’historique local d’utilisation de ce compte ?","usage.clear":"Effacer l’historique","ui.collapse":"Réduire","ui.manage":"Gérer le compte","ui.auto":"Automatique","ui.confirm":"Confirmer","ui.tabAccount":"Compte","ui.tabModels":"Modèles","ui.tabUsage":"Utilisation et diagnostic","errors.INVALID_BACKUP":"Vérifiez le format et la version du schéma de sauvegarde.","errors.BACKUP_IO":"Vérifiez le chemin et les autorisations. Les fichiers existants sont préservés.","errors.UPDATE_INVALID":"Impossible de vérifier les métadonnées de la version et du marché.","errors.UPDATE_UNAVAILABLE":"Informations de version indisponibles. Réessayez plus tard.","errors.DATABASE_VERSION":"Mettez à jour l’extension pour lire la nouvelle base de paramètres.","errors.ACCOUNT_REMOVED":"Compte retiré. Utilisez account use <id> ou revenez au profil avec account reset.","errors.KEYRING_SIZE":"Le compte dépasse la capacité du trousseau.","errors.BROWSER_FAILED":"Impossible d’ouvrir le navigateur. Reconnectez-vous sans option de navigateur.","errors.PRESET_LIMIT":"La fusion dépasserait 32 préréglages.","errors.PRESET_EXISTS":"Ce nom de préréglage existe déjà. Choisissez-en un autre.","errors.INVALID_MODEL_OPTIONS":"Vérifiez la limite de contexte et les niveaux de raisonnement acceptés.","errors.TASK_ACTIVE":"Attendez la fin des tâches puis réessayez.","errors.SWITCH_UNAVAILABLE":"Éditeur de profil indisponible.","errors.INVALID_ALIAS":"Limitez le libellé à 48 caractères.","errors.ACCOUNT_EXISTS":"ID déjà enregistré. Reconnectez-vous depuis la liste.","errors.INVALID_ACCOUNT":"Vérifiez le profil et l’ID. Commencez par une minuscule et utilisez au plus 48 minuscules, chiffres ou tirets.","errors.INVALID_MODE":"Vérifiez le mode de l’extension dans ce profil.","errors.LOGIN_TIMEOUT":"Délai de connexion dépassé. Recommencez.","errors.LOGIN_CANCELLED":"Connexion annulée. Réessayez quand vous le souhaitez.","errors.ALREADY_CONNECTED":"Déjà connecté. Actualisez l’état.","errors.CONSENT_INCOMPLETE":"Terminez l’autorisation de l’espace choisi.","errors.SESSION_CHANGED":"Le compte a changé. Actualisez l’état.","errors.SESSION_BUSY":"Session utilisée. Patientez et réessayez.","errors.LOGIN_REQUIRED":"Connectez-vous à ChatGPT.","errors.ACCOUNT_MISMATCH":"Connectez-vous avec le compte enregistré auparavant.","errors.INVALID_CLIENT":"Enregistrement invalide. Oubliez le compte puis reconnectez-vous.","errors.EXCHANGE_FAILED":"Échec de l’échange de code. Relancez la connexion.","errors.REFRESH_FAILED":"Échec de l’actualisation. Vérifiez la connexion et réessayez.","errors.REVOCATION_UNCONFIRMED":"Vérifiez la révocation dans les paramètres ChatGPT.","errors.TOKEN_INVALID":"Réponse de jeton invalide. Reconnectez-vous.","errors.PLAN_RESIDENCY_RESTRICTED":"Les règles de résidence des données empêchent le partage du forfait dans cet espace. Choisissez un autre espace éligible.","errors.PLAN_NOT_GRANTED":"Vérifiez les droits du forfait et les règles de l’espace.","errors.IDENTITY":"Échec de l’identification. Vérifiez l’horloge et le compte.","errors.VAULT_INVALID":"Vérifiez le trousseau et les droits du dossier.","errors.HOST_ID":"Vérifiez le fichier d’ID de l’hôte.","errors.KEYRING":"Déverrouillez le trousseau système puis réessayez.","errors.TRANSPORT":"Vérifiez la connexion réseau.","errors.TIMEOUT":"Délai dépassé. Vérifiez la connexion.","errors.AUTH":"Vérifiez la connexion et les droits du compte.","errors.RATE_LIMIT":"Vérifiez les limites d’utilisation et réessayez plus tard.","errors.SERVER":"Service indisponible. Réessayez plus tard.","errors.INVALID_CATALOG":"Catalogue invalide. Vérifiez les mises à jour.","errors.NO_MODELS":"Aucun modèle visible. Vérifiez l’accès au forfait.","errors.UNKNOWN_MODEL":"Synchronisez les modèles et choisissez un ID disponible.","errors.SIGN_IN":"Vérifiez l’autorisation et reconnectez-vous.","errors.STALE":"Modèles en cache affichés. Relancez la synchronisation.","errors.MISMATCH":"Réponse inattendue. Vérifiez le modèle choisi.","errors.STREAM_CLOSED":"Flux interrompu. Vérifiez les résultats avant de réessayer.","errors.MALFORMED_RESPONSE":"Réponse mal formée. Vérifiez la compatibilité de l’extension.","errors.UNAVAILABLE":"Vérifiez l’installation de Harness et le mode du compte.","errors.POPUP":"Autorisez les fenêtres contextuelles puis réessayez.","errors.INVALID_REQUEST":"Vérifiez les options et les opérations en cours.","errors.CONTENT_REFUSED":"Le modèle a refusé. Vérifiez la requête.","errors.EMPTY_RESPONSE":"Aucune sortie. Vérifiez les capacités du modèle.","errors.INVALID_RESPONSE":"Échec de la réponse du modèle. Vérifiez le résultat.","errors.UNSUPPORTED_CONTENT":"Vérifiez les formats d’entrée acceptés.","errors.UNKNOWN":"Lancez le diagnostic et vérifiez Harness.","checks.installation":"Installation de l’extension","checks.compatibility":"Intégration à Harness","checks.provider":"Enregistrement du fournisseur","checks.keyring":"Trousseau système","checks.models":"Catalogue des modèles","checks.passed":"Réussi","checks.failed":"Échec","checks.skipped":"Ignoré","checks.configured":"Configuré","checks.verified":"Vérifié","checks.experimental":"Expérimental","checks.unverified":"Non vérifié","checks.unsupported":"Non pris en charge","usage.days.one":"{n} jour","models.tokens.one":"{n} jeton","usage.unreported.one":"Le nombre de jetons manque pour {n} requête.","batch.title":"Comparer les capacités et lancer des tests","batch.description":"Les images sont indiquées par le catalogue. L’usage récent exclut les tests et couvre cette session. Les tests terminés sont ignorés par défaut.","batch.model":"Sélection des modèles","batch.image":"Entrée image","batch.context":"Contexte effectif","batch.text":"Test de réponse","batch.tool":"Test d’outil","batch.observed":"Usage récent","batch.declared":"Déclarée","batch.noReader":"Déclarée · pièces jointes indisponibles","batch.unspecified":"Non indiquée","batch.type":"Type de test","batch.again":"Répéter les tests terminés","batch.maximum":"Nombre maximal de requêtes : {n}","batch.confirm":"Ces tests consomment du quota ou des crédits. Lancer les tests sélectionnés ?","batch.start":"Tester les modèles sélectionnés","batch.stopped":"Arrêté","pick.title":"Modèles par tâche","pick.goal":"Objectif","pick.speed":"Réponse rapide","pick.coding":"Programmation longue","pick.image":"Analyse d’image","pick.success":"Priorité à la fiabilité","pick.context":"Grand contexte","pick.info":"Utilisation locale sur la période choisie, hors tests et annulations. Aucun jugement sur la qualité du code ni changement de modèle.","pick.speedInfo":"Au moins 3 mesures. Durée moyenne avant le premier texte plus durée estimée pour 100 jetons.","pick.none":"Aucun modèle compatible.","pick.noData":"Aucune requête de chat comparable","pick.caution":"Indication limitée · données rares, mixtes ou incomplètes","pick.comparable":"20 mesures ou plus du même type et de la même tranche","pick.last":"Dernière réussite","pick.mode":"Type de requête","pick.text":"Texte seul","pick.tools":"Outils activés","pick.images":"Avec images","pick.mixed":"Images et outils","pick.probes":"Tests de connexion","pick.input":"Jetons en entrée","pick.breakdown":"Usage par type et taille d’entrée","pick.toolsInfo":"Cache inclus. Les outils étaient disponibles, même sans appel.","pick.legacy":"Requêtes non classées exclues des suggestions : {n}","pick.requirements":"Critères facultatifs","pick.priority":"Priorité","pick.preferred":"Effort préféré","pick.needsImage":"Images requises","pick.needsTool":"Test d’outil réussi requis","pick.incompatible":"Le modèle actuel ne remplit pas les critères.","pick.alternatives":"Alternatives · sélectionner pour modifier.","pick.call":"Appel ou résultat d’outil"};var ts={ko:"한국어",en:"EN","zh-Hans":"简体中文",hi:"हिन्दी",es:"Español",fr:"Français"};function Me(e=""){let t=e.trim().toLowerCase().split(/[-_.@]/)[0];return t==="zh"?"zh-Hans":t==="ko"||t==="hi"||t==="es"||t==="fr"?t:"en"}var Io={ko:Jt,en:Xt,"zh-Hans":$t,hi:Qt,es:Zt,fr:es},Ro={"usage.days":"usage.days.one","models.tokens":"models.tokens.one","usage.unreported":"usage.unreported.one"};function ss(e){let t=new Intl.PluralRules(e),s=new Intl.NumberFormat(e);return Object.assign((o,...[r,i])=>{let a=Ro[o],n=a&&typeof r=="number"&&t.select(r)==="one"?a:o,l=Io[e][n];return r===void 0?l:l.replaceAll("{n}",()=>typeof r=="number"?s.format(r):r).replaceAll("{limit}",()=>i===void 0?"":s.format(i))},{locale:e})}function os(e){let t={installation:e("checks.installation"),compatibility:e("checks.compatibility"),provider:e("checks.provider"),keyring:e("checks.keyring"),login:e("diagnostics.signIn"),models:e("checks.models")},s={ok:e("checks.passed"),failed:e("checks.failed"),skipped:e("checks.skipped"),unknown:e("setup.unknown"),configured:e("checks.configured")},o={verified:e("checks.verified"),experimental:e("checks.experimental"),unverified:e("checks.unverified"),unsupported:e("checks.unsupported")};return{labels:t,statuses:s,support:o}}var _e=require("react"),It="dsh-chatgpt-connect.language";function Lo(){try{let e=localStorage.getItem(It);if(e)return Me(e)}catch{}}function rs(e){let t=Me(navigator.language),s=e?.getLocale();if(!s)return t;let o=Me(s.active);return o==="en"&&!s.locales.some(({id:r})=>Me(r)===t)?t:o}function Ge(e){let[t,s]=(0,_e.useState)(Lo),[o,r]=(0,_e.useState)(()=>rs(e));(0,_e.useEffect)(()=>e?.subscribe(()=>r(rs(e))),[e]);function i(l){s(l);try{l?localStorage.setItem(It,l):localStorage.removeItem(It)}catch{}}let a=t??o;return{t:(0,_e.useMemo)(()=>ss(a),[a]),preference:t,language:i}}var as=require("react"),at=new Map;function je(e,t){(0,as.useEffect)(()=>{if(typeof document>"u"||!document.head)return;let s=at.get(e);if(!s){let o=document.createElement("style");o.dataset.cgpc=e,o.textContent=t,document.head.appendChild(o),s={count:0,node:o},at.set(e,s)}return s.count++,()=>{let o=at.get(e);o&&(o.count--,o.count<=0&&(o.node.remove(),at.delete(e)))}},[e,t])}var is=`.cg-dock-seat {
  box-sizing: border-box;
  width: 100%;
  padding-inline: var(--dsh-composer-side-clearance, 16px);
}
.cg-review-dock {
  box-sizing: border-box;
  max-width: var(--dsh-composer-card-max-width, 912px);
  margin-inline: auto;
  font-size: 13px;
  line-height: 1.6;
  padding: 6px 10px 6px 14px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 4.5%, transparent);
  overflow-wrap: anywhere;
}
.cg-review-dock [role="status"] {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 10px;
}
.cg-review-dock [role="status"] span {
  color: color-mix(in srgb, currentColor 66%, transparent);
}
.cg-review-dock [role="status"] strong::before {
  content: "";
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  margin-inline-end: 7px;
  transform: translateY(-1px);
  background: #6694e8;
}
.cg-review-dock[data-state="complete"] strong::before {
  background: #10b981;
}
.cg-review-dock:is(
    [data-state="failed"],
    [data-state="partial"],
    [data-state="missed"]
  )
  strong::before {
  background: #d97706;
}
.cg-review-dock .cg-feedback {
  max-height: min(32vh, 320px);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  margin-top: 6px;
}
.cg-review-dock article {
  padding: 10px 12px 10px 0;
}
.cg-review-dock article + article {
  margin-top: 4px;
  padding-top: 14px;
}
.cg-review-dock article header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
  font-size: 12px;
  font-weight: 600;
}
.cg-review-dock article header span {
  flex: none;
  color: color-mix(in srgb, currentColor 64%, transparent);
}
.cg-review-dock p {
  max-inline-size: 66ch;
  white-space: pre-wrap;
  line-height: 1.65;
  margin: 0;
}
.cg-review-dock:lang(ko) p,
.cg-review-dock:lang(zh) p {
  max-inline-size: 46em;
  word-break: keep-all;
}
.cg-review-dock p + p {
  margin-top: 0.65em;
}
.cg-review-dock .cg-feedback-toggle[aria-expanded="true"] {
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.cg-review-dock .cg-dock-header,
.cg-review-dock .cg-dock-actions,
.cg-review-dock label {
  display: flex;
  align-items: center;
  gap: 6px;
}
.cg-review-dock .cg-dock-header {
  flex-wrap: wrap;
  gap: 4px 12px;
}
.cg-review-dock .cg-dock-actions {
  margin-inline-start: auto;
  font-size: 12px;
  color: color-mix(in srgb, currentColor 68%, transparent);
}
.cg-review-dock label,
.cg-review-dock button {
  cursor: pointer;
}
.cg-review-dock button {
  color: inherit;
  background: transparent;
  border: 0;
  border-radius: 6px;
  font: inherit;
  min-height: 26px;
}
.cg-review-dock .cg-feedback-toggle {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 0 7px;
  color: color-mix(in srgb, currentColor 82%, transparent);
}
.cg-review-dock .cg-dock-actions button {
  flex: none;
  width: 26px;
  height: 26px;
  padding: 0;
  font-size: 18px;
  line-height: 1;
}
.cg-review-dock button:hover {
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.cg-review-dock button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 1px;
}
`;var Z=require("react/jsx-runtime"),Po={pending:"live.pending",reviewing:"live.reviewing",complete:"live.complete",partial:"live.partial",failed:"live.failed",missed:"live.missed"},Ue="dsh-chatgpt-connect.hide-review-dock",it;function ns(){if(it!==void 0)return it;try{return localStorage.getItem(Ue)!=="1"}catch{return!0}}function cs(e){try{e?localStorage.removeItem(Ue):localStorage.setItem(Ue,"1"),it=void 0}catch{it=e}window.dispatchEvent(new Event(Ue))}function ls(e){return window.addEventListener(Ue,e),window.addEventListener("storage",e),()=>{window.removeEventListener(Ue,e),window.removeEventListener("storage",e)}}function Rt({label:e}){let t=(0,we.useSyncExternalStore)(ls,ns);return(0,Z.jsxs)("label",{className:"cg-dock-preference",children:[(0,Z.jsx)("input",{type:"checkbox",checked:t,onChange:s=>cs(s.currentTarget.checked)}),e]})}function ds(e){return(0,we.useSyncExternalStore)(ls,ns)?(0,Z.jsx)(Oo,{...e},e.sessionId):null}function Oo({sessionId:e,host:t,useSession:s}){let o=Ue+"."+e,[r,i]=(0,we.useState)(()=>{try{return sessionStorage.getItem(o)}catch{return null}}),[a,n]=(0,we.useState)(),[l,g]=(0,we.useState)();je("advisor-dock",is);let{t:p}=Ge(t),d=s(f=>f.running),[c,b]=(0,we.useState)(null);if((0,we.useEffect)(()=>{if(!e)return;let f=new AbortController,{signal:v}=f,I,y;async function E(){try{let k=await Ie({method:"POST",cache:"no-store",redirect:"error",signal:AbortSignal.any([v,AbortSignal.timeout(25e3)]),headers:{"x-chatgpt-connect":"1","x-connect-action":"advisor-live","x-connect-session":e,...y===void 0?{}:{"x-connect-since":String(y)}}});if(!k.ok)throw Error("Unavailable");let L=await k.json();if(v.aborted||!Number.isSafeInteger(L.revision))return;y!==L.revision&&b(L.review),y=L.revision,d?I=setTimeout(E,50):L.review&&(I=setTimeout(()=>b(null),L.expiresIn??18e5))}catch{if(v.aborted)return;b(null),y=void 0,d&&(I=setTimeout(E,3e3))}}return E(),()=>{f.abort(),clearTimeout(I)}},[e,d]),!c||r===String(c.turn))return null;let m=!d&&(c.status==="pending"||c.status==="reviewing")?"missed":Bt(c),h=a===c.turn;return(0,Z.jsx)("div",{className:"cg-dock-seat",children:(0,Z.jsxs)("section",{className:"cg-review-dock",lang:p.locale,"data-state":m,children:[(0,Z.jsxs)("div",{className:"cg-dock-header",children:[(0,Z.jsxs)("div",{role:"status",children:[(0,Z.jsx)("strong",{children:p(Po[m])}),(0,Z.jsxs)("span",{children:[p(`history.${c.stage}`)," · ",c.model]})]}),!!c.feedback.length&&(0,Z.jsxs)("button",{type:"button",className:"cg-feedback-toggle","aria-expanded":h,onClick:()=>n(h?void 0:c.turn),children:[(0,Z.jsx)("span",{"aria-hidden":"true",children:h?"▾":"▸"}),p(h?"live.collapse":"live.feedback")," (",c.feedback.length,")"]}),(0,Z.jsxs)("div",{className:"cg-dock-actions",children:[(0,Z.jsxs)("label",{children:[(0,Z.jsx)("input",{type:"checkbox",checked:l===c.turn,onChange:f=>g(f.currentTarget.checked?c.turn:void 0)}),p("live.hide")]}),(0,Z.jsx)("button",{type:"button",title:p("live.close"),"aria-label":p("live.close"),onClick:()=>{if(l===c.turn)return cs(!1);let f=String(c.turn);i(f);try{sessionStorage.setItem(o,f)}catch{}},children:"×"})]})]}),c.scope&&(0,Z.jsxs)("small",{className:"cg-review-scope",children:[p({edited:"live.scope.edited",unknown:"live.scope.unknown",mixed:"live.scope.mixed",submitted:"live.scope.submitted"}[c.scope])," ",c.scope!=="submitted"&&p("live.scope.help")]}),h&&!!c.feedback.length&&(0,Z.jsx)("div",{className:"cg-feedback",children:c.feedback.map(({model:f,text:v,stage:I},y)=>(0,Z.jsxs)("article",{children:[(c.feedback.length>1||I!==c.stage||f!==c.model)&&(0,Z.jsxs)("header",{children:[(0,Z.jsx)("span",{children:p(`history.${I}`)}),f]}),v.split(/\r?\n(?:[ \t]*\r?\n)+/).map((E,k)=>(0,Z.jsx)("p",{children:E},k))]},y))},c.turn)]})})}var ct=require("react");function us(e,t,s,o){let r=e.filter(i=>t.has(i.id)&&(o||!i.checks?.[s])).map(i=>i.id);return{ids:r,kind:s,maximum:r.length*(s==="tool"?2:1)}}async function ps(e,t,s,o){let r=0;for(let i of e.ids){t.throwIfAborted();let a=await s(e.kind==="tool"?"test-tool":"test",i);if(t.throwIfAborted(),a.error)throw Object.assign(Error(a.error),{retrySeconds:a.retrySeconds});if(!a.connected||a.pending)throw Error("SESSION_CHANGED");if(typeof a.verified!="boolean")throw Error("INVALID_RESPONSE");o(a,++r)}}var gs=8*1024*1024,Lt=["alias","favorites","models","presets","budget","advisor"],ms=[...Lt,"usage"];function fs(e){return e==="alias"||e==="usage"}function Mo(e,t=!1){return t?!!e:e==="deepseek-account"||e==="deepseek-official"}function _o(e){let t=e.indexOf("::");return t>0&&t+2<e.length?{provider:e.slice(0,t),model:e.slice(t+2)}:{provider:"chatgpt-connect",model:e}}function vs(e,t,s,o){if(t)return"child";if(!e.provider)return"unknown";if(!Mo(e.provider,s))return"restricted";if(!e.model)return"unknown";if(o){let r=_o(o);if(r.provider===e.provider&&r.model===e.model)return"same"}return"eligible"}var de={maxPerTurn:3,planLength:8e3,calls:{min:0,max:1e4},tokens:{min:0,max:1e9},words:{min:100,max:1200,default:400}};function hs(e=!1,t=!1){return 1+Number(e)+Number(t)}var Ne={nameLength:48,descriptionLength:160,count:32},Dt={status:{target:"none"},doctor:{target:"none"},accounts:{target:"none"},login:{target:"none"},cancel:{target:"none"},logout:{target:"none"},forget:{target:"none"},sync:{target:"none"},local:{target:"none"},revision:{target:"none"},add:{target:"account"},reconnect:{target:"account"},remove:{target:"account"},switch:{target:"account"},rename:{target:"account",value:"label"},test:{target:"model",selected:!0},"test-tool":{target:"model",selected:!0},"edit-preset":{target:"model",value:"label"},configure:{target:"model",value:"options"},repair:{target:"model"},preset:{target:"model",value:"label"},"delete-preset":{target:"model",value:"label"},budget:{target:"period",value:"label"},"advisor-decision":{target:"model",value:"options"},"advisor-policy":{target:"model",value:"options"},advise:{target:"model"},"advisor-off":{target:"model"},favorite:{target:"model"},unfavorite:{target:"model"},recent:{target:"model"},usage:{target:"period"},"usage-summary":{target:"period"},"clear-usage":{target:"period"}};function Uo(e){let t=Dt[e];return"value"in t?t.value:void 0}function bs(e){return"selected"in Dt[e]}var qo=1,zr=64*1024;function ys(e,t,s="",o="",r=!1,i,a){let n=Dt[e].target==="model",l=Uo(e);return{v:qo,action:e,accountId:t,...n&&s?{model:s}:{},...!n&&s?{target:s}:{},...o&&l==="options"?{options:o}:{},...o&&l!=="options"?{label:o}:{},...r?{list:!0}:{},...i!==void 0?{since:i}:{},...a?{checkContext:a}:{}}}function xs(e,t=!1,s,o="full"){return{...o==="full"?{}:{"x-connect-view":o},"content-type":"application/json; charset=utf-8","x-chatgpt-connect":"1","x-connect-action":e,...t?{"x-connect-list":"1"}:{},...s!==void 0?{"x-connect-since":String(s)}:{}}}function ks(e,t){let s=new Map([...new Set(t)].map((o,r)=>[o,r]));return e.sort((o,r)=>(s.get(o.id)??1/0)-(s.get(r.id)??1/0))}function Es(e,t,s,o,r,i=new Map(t?.models.map(a=>[a.model,a]))){let a=e.filter(n=>{if(s&&!n.image||o>0&&(n.context??0)<o)return!1;let l=i.get(n.id);return r==="errors"?l&&l.failed+l.limited>0:r==="clean"?l&&l.requests>l.cancelled&&!l.failed&&!l.limited:r==="fast"?l&&l.textSamples>=3:r==="speed"?l&&l.speedSamples>=3:!0});return r==="fast"&&a.sort((n,l)=>i.get(n.id).textMs-i.get(l.id).textMs),r==="speed"&&a.sort((n,l)=>i.get(l.id).tps-i.get(n.id).tps),a}function Fe(e,t){let s=!e,o=t.context!==void 0&&(!e?.limit||t.context>e.limit),r=t.effort!==void 0&&!e?.efforts.includes(t.effort);return{missing:s,contextConflict:o,effortConflict:r,valid:!s&&!o&&!r,options:{context:o?void 0:t.context,effort:r?void 0:t.effort}}}function $e(e,t){let s=t.requirements;return Fe(e,t).valid&&(!s?.image||e.image)&&(!s?.verifiedTool||!!e.checks?.tool?.passed)&&(!s?.minContext||(t.context??e.limit??0)>=s.minContext)}var Ce=require("react");var fe={RESTORE_CHANGED:"transfer.stale",INVALID_BACKUP:"errors.INVALID_BACKUP",BACKUP_IO:"errors.BACKUP_IO",UPDATE_INVALID:"errors.UPDATE_INVALID",UPDATE_UNAVAILABLE:"errors.UPDATE_UNAVAILABLE",DATABASE_VERSION:"errors.DATABASE_VERSION",ACCOUNT_REMOVED:"errors.ACCOUNT_REMOVED",KEYRING_SIZE:"errors.KEYRING_SIZE",BROWSER_FAILED:"errors.BROWSER_FAILED",PRESET_LIMIT:"errors.PRESET_LIMIT",PRESET_EXISTS:"errors.PRESET_EXISTS",INVALID_MODEL_OPTIONS:"errors.INVALID_MODEL_OPTIONS",TASK_ACTIVE:"errors.TASK_ACTIVE",SWITCH_UNAVAILABLE:"errors.SWITCH_UNAVAILABLE",INVALID_ALIAS:"errors.INVALID_ALIAS",ACCOUNT_EXISTS:"errors.ACCOUNT_EXISTS",INVALID_ACCOUNT:"errors.INVALID_ACCOUNT",INVALID_MODE:"errors.INVALID_MODE",LOGIN_TIMEOUT:"errors.LOGIN_TIMEOUT",LOGIN_CANCELLED:"errors.LOGIN_CANCELLED",ALREADY_CONNECTED:"errors.ALREADY_CONNECTED",CONSENT_INCOMPLETE:"errors.CONSENT_INCOMPLETE",SESSION_CHANGED:"errors.SESSION_CHANGED",SESSION_BUSY:"errors.SESSION_BUSY",LOGIN_REQUIRED:"errors.LOGIN_REQUIRED",ACCOUNT_MISMATCH:"errors.ACCOUNT_MISMATCH",INVALID_CLIENT:"errors.INVALID_CLIENT",EXCHANGE_FAILED:"errors.EXCHANGE_FAILED",REFRESH_FAILED:"errors.REFRESH_FAILED",REVOCATION_UNCONFIRMED:"errors.REVOCATION_UNCONFIRMED",TOKEN_INVALID:"errors.TOKEN_INVALID",PLAN_RESIDENCY_RESTRICTED:"errors.PLAN_RESIDENCY_RESTRICTED",PLAN_NOT_GRANTED:"errors.PLAN_NOT_GRANTED",IDENTITY:"errors.IDENTITY",VAULT_INVALID:"errors.VAULT_INVALID",HOST_ID:"errors.HOST_ID",KEYRING:"errors.KEYRING",TRANSPORT:"errors.TRANSPORT",TIMEOUT:"errors.TIMEOUT",AUTH:"errors.AUTH",RATE_LIMIT:"errors.RATE_LIMIT",SERVER:"errors.SERVER",INVALID_CATALOG:"errors.INVALID_CATALOG",NO_MODELS:"errors.NO_MODELS",UNKNOWN_MODEL:"errors.UNKNOWN_MODEL",SIGN_IN:"errors.SIGN_IN",STALE:"errors.STALE",MISMATCH:"errors.MISMATCH",STREAM_CLOSED:"errors.STREAM_CLOSED",MALFORMED_RESPONSE:"errors.MALFORMED_RESPONSE",UNAVAILABLE:"errors.UNAVAILABLE",POPUP:"errors.POPUP",INVALID_REQUEST:"errors.INVALID_REQUEST",CONTENT_REFUSED:"errors.CONTENT_REFUSED",EMPTY_RESPONSE:"errors.EMPTY_RESPONSE",INVALID_RESPONSE:"errors.INVALID_RESPONSE",UNSUPPORTED_CONTENT:"errors.UNSUPPORTED_CONTENT",UNKNOWN:"errors.UNKNOWN"};function ue(e,t="UNKNOWN"){if(e instanceof Error){if(e.name==="TimeoutError")return"TIMEOUT";for(let s of["code"in e?e.code:void 0,e.message])if(typeof s=="string"&&Object.hasOwn(fe,s))return s}return t}function ws(e){if(!(e instanceof Error)||!("retrySeconds"in e))return;let t=e.retrySeconds;return typeof t=="number"&&Number.isSafeInteger(t)&&t>0?t:void 0}async function pe(e,t,s="",o="",r="",i=!1,a,n,l="summary"){return st(e,t,async g=>{let p=await Ie({method:"POST",signal:g,headers:xs(e,i,a,l),body:JSON.stringify(ys(e,s,o,r,i,a,n)),cache:"no-store",redirect:"error"});return ot(p)})}function Ns(e,t,s,o,r){let[i]=(0,Ce.useState)(Wt),a=(0,Ce.useRef)(0),n=(0,Ce.useRef)(null),l=(0,Ce.useRef)({accountId:t,modelId:s,managing:o});l.current={accountId:t,modelId:s,managing:o};let g=(0,Ce.useCallback)(async function(...c){let[b,m=!1,h="",f=""]=c,{accountId:v,modelId:I,managing:y}=l.current,E=i.start(m);if(!E)return;m||e({type:"begin",op:b});let k=null;try{b==="cancel"&&(n.current?.close(),n.current=null);let L=["login","add","reconnect"].includes(b);if(L&&!At()){if(k=window.open("about:blank","_blank"),!k)throw Error("POPUP");k.opener=null,n.current=k}let w=await pe(b,E,v,bs(b)?I:h,f,y||b==="accounts");if(w.switched&&(w=await Yt(w.switched,E,M=>pe("status",M,"","","",!0))),E.aborted){k?.close();return}if(a.current=0,L&&w.url){let M=new URL(w.url);if(M.origin!=="https://auth.openai.com"||M.pathname!=="/api/accounts/authorize"||M.username||M.password)throw Error("INVALID_REQUEST");k?k.location.replace(M.href):window.open(M.href,"_blank","noopener,noreferrer")}else k?.close();return delete w.url,e({type:"result",op:b,data:w,quiet:m}),b==="configure"&&!w.error&&r(h),!0}catch(L){k?.close(),E.aborted||(a.current++,e({type:"failed",error:ue(L),retrySeconds:ws(L)}))}finally{i.finish(E)&&!m&&e({type:"end"})}},[i,e,r]),p=(0,Ce.useCallback)(async function(c,b,m,h){let{accountId:f,managing:v}=l.current,I=i.start(!1);if(!I)return!1;let y=AbortSignal.any([I,m]),E=c.kind==="tool"?"test-tool":"test";e({type:"begin",op:E});try{return await ps(c,y,(k,L)=>pe(k,y,f,L,"",v,void 0,b),(k,L)=>{e({type:"result",op:"local",data:{...k,verified:void 0},quiet:!1}),h(L)}),!0}catch(k){return y.aborted||e({type:"failed",error:ue(k),retrySeconds:ws(k)}),!1}finally{i.finish(I)&&e({type:"end"})}},[i,e]);return{requests:i,failures:a,run:g,batch:p}}function lt(e,t){let[s,o]=(0,ct.useState)();return(0,ct.useEffect)(()=>{if(o(void 0),!t||!e?.accountId||e.pending)return;let r=new AbortController;return pe("local",r.signal,e.accountId,"","",!1,void 0,void 0,"advisors").then(i=>{!r.signal.aborted&&i.accountId===e.accountId&&o({view:e,rows:i.externalAdvisors??[]})}).catch(()=>{r.signal.aborted||o({view:e,rows:[]})}),()=>r.abort()},[t,e]),t&&s&&s.view===e?s.rows:void 0}var ee=require("react");function Cs(e,t,s,o,r){let i=vs(e,!1,t,s);return{route:i,hint:r?"advisor.reconnect":s?i==="restricted"?"advisor.selectMain":i==="same"?"advisor.same":s&&!o?"advisor.reselect":s&&i==="unknown"?"advisor.unknown":void 0:void 0}}var Pt=64*1024,Vo=6e4;async function zo(e,t,s,o=Vo){let r=await Ie({method:"POST",signal:t,cache:"no-store",redirect:"error",headers:{accept:"text/event-stream","x-chatgpt-connect":"1","x-connect-action":"events",...e?{"x-connect-account":e}:{}}});if(!r.ok||!r.headers.get("content-type")?.includes("text/event-stream")||!r.body)throw r.body?.cancel().catch(()=>{}),Error("SSE_UNAVAILABLE");let i=r.body.getReader(),a=new TextDecoder,n="",l=!1,g,p=()=>{clearTimeout(g),g=setTimeout(()=>{l=!0,i.cancel(Error("SSE_UNAVAILABLE")).catch(()=>{})},o)},d=()=>{i.cancel(t.reason).catch(()=>{})};t.addEventListener("abort",d,{once:!0}),p();try{for(;;){let{done:c,value:b}=await i.read();if(l)throw Error("SSE_UNAVAILABLE");if(c)break;if(p(),b.byteLength>Pt||n.length+b.byteLength>Pt)throw i.cancel().catch(()=>{}),Error("SSE_UNAVAILABLE");if(n+=a.decode(b,{stream:!0}),n.length>Pt)throw i.cancel().catch(()=>{}),Error("SSE_UNAVAILABLE");let m=n.split(/\r?\n\r?\n/);n=m.pop()??"";for(let h of m)for(let f of h.split(/\r?\n/))if(f.startsWith("data:"))try{let v=JSON.parse(f.slice(5).trim());v&&typeof v.revision=="number"&&Number.isSafeInteger(v.revision)&&s(v.revision)}catch{}}}finally{clearTimeout(g),t.removeEventListener("abort",d),i.releaseLock()}}function dt(e){let t=!1,s=!e.useSse,o=0,r,i;function a(g){clearTimeout(i),!t&&!document.hidden&&(i=setTimeout(n,g))}async function n(){if(t||document.hidden||r)return;if(e.isBusy?.())return a(2e3);let g=r=new AbortController,p=performance.now(),d=e.getRevision(),c=2e3;try{if(!s)e.onSseState?.(!0),await zo(e.accountId,g.signal,b=>{g.signal.aborted||e.onSseRevision(b,g.signal)}),e.onSseState?.(!1),o=0;else{let b=await e.pollRevision(g.signal,d),m=performance.now()-p;b!==e.getRevision()||m>=1e3?o=0:o=Math.min(4,o+1),c=2e3*2**o,!g.signal.aborted&&!e.isBusy?.()&&b!==e.getRevision()&&await e.onPollRevision(b,g.signal)}}catch{e.onSseState?.(!1),g.signal.aborted||(s?o=Math.min(4,o+1):s=!0,c=2e3*2**o)}finally{r===g&&(r=void 0,a(Math.max(0,c-(performance.now()-p))))}}function l(){clearTimeout(i),o=0,e.onReset?.(),r?.abort(),r=void 0,document.hidden||(e.onVisible?.(),n())}return n(),document.addEventListener("visibilitychange",l),()=>{t=!0,e.onSseState?.(!1),document.removeEventListener("visibilitychange",l),clearTimeout(i),o=0,e.onReset?.(),r?.abort()}}var Ss=`.cg-advisor-menu {
  min-width: 0;
  padding: 4px 0 6px;
  font-size: 13px;
  line-height: 1.5;
  overflow-y: auto;
}
.cg-advisor-menu button {
  display: flex;
  align-items: center;
  width: 100%;
  justify-content: space-between;
  gap: 6px;
  padding: 6px 9px;
  border: 0;
  border-radius: var(--dsw-radius-md, 7px);
  color: inherit;
  background: transparent;
  font: inherit;
  cursor: pointer;
  transition: background-color 0.14s ease;
}
.cg-advisor-menu button:disabled {
  cursor: default;
  opacity: 0.5;
}
.cg-advisor-menu button:enabled:is(:hover, :focus-visible) {
  background: var(
    --dsw-alias-interactive-bg-hover,
    color-mix(in srgb, currentColor 8%, transparent)
  );
}
.cg-advisor-menu button span:first-child,
.cg-advisor-menu .cg-advisor-value {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.cg-advisor-value {
  margin-inline-start: auto;
  max-width: 155px;
  color: color-mix(in srgb, currentColor 66%, transparent);
}
.cg-advisor-menu .cg-advisor-value[data-on="true"]::before {
  content: "";
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
  margin-inline-end: 6px;
  vertical-align: middle;
}
.cg-advisor-hint {
  padding: 3px 9px 0;
  max-width: 300px;
  word-break: keep-all;
  overflow-wrap: anywhere;
  font-size: 12px;
  line-height: 1.5;
  color: color-mix(in srgb, currentColor 62%, transparent);
}
.cg-advisor-choices {
  margin-top: 6px;
  padding-top: 5px;
  border-top: 1px solid color-mix(in srgb, currentColor 10%, transparent);
  max-height: 180px;
  overflow-y: auto;
}
.cg-advisor-choices [aria-checked="true"] {
  font-weight: 600;
  background: var(
    --dsw-alias-interactive-bg-hover,
    color-mix(in srgb, currentColor 7%, transparent)
  );
}
.cg-advisor-confirm {
  margin-top: 6px;
  padding: 10px 12px;
  border-radius: var(--dsw-radius-md, 8px);
  background: var(
    --dsw-alias-bg-secondary,
    color-mix(in srgb, currentColor 6%, transparent)
  );
  display: grid;
  gap: 8px;
  font-size: 12.5px;
  line-height: 1.55;
}
.cg-advisor-confirm p {
  margin: 0;
}
.cg-advisor-confirm-actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}
.cg-advisor-confirm-actions button {
  width: auto;
  padding: 5px 11px;
  background: color-mix(in srgb, currentColor 6%, transparent);
}
.cg-advisor-menu button.cg-advisor-confirm-accept {
  background: var(--dsw-alias-button-primary-fill, #1d4ed8);
  color: var(--dsw-alias-label-primary-inverted, #fff);
  font-weight: 600;
}
.cg-advisor-menu button.cg-advisor-confirm-accept:enabled:is(:hover, :focus-visible) {
  background: var(--dsw-alias-button-primary-hover, #1e40af);
}
`;var oe=require("react/jsx-runtime");function Ts(e){let t=e.useSession(o=>o.subagent!=null),s=e.useProjection("modelSelection");return t?null:(0,oe.jsx)(Go,{...e,provider:s?.next?.provider,model:s?.next?.model})}function Go({host:e,locked:t,reportFailure:s,provider:o,model:r}){je("advisor-menu",Ss);let{t:i}=Ge(e),[a,n]=(0,ee.useState)(),[l,g]=(0,ee.useState)(),[p,d]=(0,ee.useState)(!1),[c,b]=(0,ee.useState)(!1),[m,h]=(0,ee.useState)(),f=(0,ee.useRef)(!0),v=(0,ee.useRef)(0),I=(0,ee.useRef)(void 0),y=(0,ee.useRef)(void 0),E=(0,ee.useRef)(2e3),k=(0,ee.useRef)(void 0),L=(0,ee.useRef)(void 0),w=(0,ee.useRef)(!1),M=(0,ee.useRef)(void 0);M.current=a?.revision,I.current=l;let P=(0,ee.useCallback)(()=>{clearTimeout(y.current),y.current=void 0,k.current?.abort(),k.current=void 0},[]),G=(0,ee.useCallback)(async q=>{let Q=++v.current;clearTimeout(y.current),y.current=void 0,L.current?.abort();let Ee=L.current=new AbortController,Je=AbortSignal.any([q,Ee.signal]);try{let R=await pe("status",Je);if(Je.aborted||!f.current||Q!==v.current)return;E.current=2e3,n(R),g(void 0)}catch(R){if(Je.aborted||!f.current||Q!==v.current)return;if(g(i(fe[ue(R)])),!document.hidden){let W=E.current;E.current=Math.min(W*2,3e4),y.current=setTimeout(()=>{if(!f.current||document.hidden)return;let Pe=new AbortController;k.current?.abort(),k.current=Pe,G(Pe.signal)},W)}}finally{L.current===Ee&&(L.current=void 0)}},[i]);(0,ee.useEffect)(()=>{f.current=!0;let q=new AbortController;return G(q.signal),()=>{f.current=!1,P(),L.current?.abort(),q.abort()}},[G,P]),(0,ee.useEffect)(()=>{if(!p){h(void 0);return}if(a?.events&&w.current&&!I.current)return;let q=new AbortController;return G(q.signal),()=>q.abort()},[p,G]),(0,ee.useEffect)(()=>{let q=a?.accountId;if(!(!a?.events||!q))return dt({accountId:q,useSse:!0,getRevision:()=>M.current,pollRevision:(Q,Ee)=>pe("revision",Q,q,"","",!1,Ee),onSseRevision:(Q,Ee)=>{Q!==M.current&&G(Ee)},onPollRevision:(Q,Ee)=>G(Ee),onSseState:Q=>{w.current=Q},onVisible:()=>{if(I.current){P();let Q=new AbortController;k.current=Q,G(Q.signal)}}})},[a?.events,a?.accountId,G]);let x=new Set(a?.prefs?.favorites),J=(a?.models.filter(q=>x.has(q.id))??[]).map(q=>({id:q.id,name:q.name,providerName:void 0})),re=lt(a,p),ce=(re??[]).map(q=>({id:q.key,name:`${q.name} · ${q.providerName}`,providerName:q.providerName})),K=[...J,...ce],X=a?.advisor,le=K.find(q=>q.id===X),ve=X?.includes("::")&&re===void 0,N=a?.advisorReport?.policy.secondary?.model,z=N?K.find(q=>q.id===N):void 0,$=a?.advisorReport?.policy.trigger??"always",ae=!!a?.advisorReport?.policy.allMainProviders,{route:te,hint:me}=Cs({provider:o,model:r},ae,X,!!le||!!ve,!!a?.advisorReconnect),Te=l||a?.error&&i(fe[ue(Error(a.error))]),Ae=!!(a?.connected||K.length||X||!p)&&!!a?.accountId&&!a.pending&&!Te,ke=t||c||!Ae,ze=Te||(!a||c?i("usage.loading"):me?i(me):p&&!re?i("usage.loading"):p&&!K.length&&!X?i("advisor.setupMenu"):X&&o?o+" / "+r+" · "+i("advisor.sharedMenu")+" · "+i(`advisor.${$}`)+(N?" · "+i("advisor.dualBadge"):""):i("advisor.chooseMenu")),tt=K.find(q=>q.id===m);async function De(q){if(!(ke||!a?.accountId)){h(void 0),b(!0);try{let Q=await pe(q?"advise":"advisor-off",new AbortController().signal,a.accountId,q||X);f.current&&(v.current++,P(),E.current=2e3,n(Q),Q.error||g(void 0),d(!1)),Q.error&&s(i(fe[ue(Error(Q.error))]))}catch(Q){s(i(fe[ue(Q)]))}finally{f.current&&b(!1)}}}function He(q){if(!(ke||!a?.accountId)){if(q===(X??"")){h(void 0),d(!1);return}if(q){h(q);return}De("")}}return(0,oe.jsxs)("div",{className:"cg-advisor-menu",lang:i.locale,children:[(0,oe.jsxs)("button",{type:"button",role:"menuitem",disabled:t||c||!a?.accountId||a.pending||!!Te,"aria-expanded":p,onClick:()=>d(!p),children:[(0,oe.jsx)("span",{children:i("advisor.title")}),(0,oe.jsx)("span",{className:"cg-advisor-value","data-on":te==="eligible"&&!me&&!!le&&!Te&&!c,children:a&&!Te&&(X?(le?.name??(ve?X:i("account.unavailable")))+(N?" + "+(z?.name??N):""):i("advisor.off"))}),(0,oe.jsx)("span",{"aria-hidden":"true",children:p?"▴":"▾"})]}),(0,oe.jsx)("div",{className:"cg-advisor-hint",role:"status",children:ze}),p&&m&&(0,oe.jsxs)("div",{className:"cg-advisor-confirm",role:"alertdialog",children:[(0,oe.jsx)("p",{children:tt?.providerName?i("advisor.confirmExternal",tt.providerName):i("advisor.confirm")}),(0,oe.jsxs)("div",{className:"cg-advisor-confirm-actions",children:[(0,oe.jsx)("button",{type:"button",disabled:ke,onClick:()=>h(void 0),children:i("profiles.cancel")}),(0,oe.jsx)("button",{type:"button",className:"cg-advisor-confirm-accept",disabled:ke,onClick:()=>{De(m)},children:i("ui.confirm")})]})]}),p&&!m&&(0,oe.jsx)("div",{className:"cg-advisor-choices",children:[{id:"",name:i("advisor.off")},...K].map(({id:q,name:Q})=>(0,oe.jsxs)("button",{type:"button",role:"menuitemradio",disabled:ke,"aria-checked":q===(X??""),onClick:()=>He(q),children:[(0,oe.jsx)("span",{children:Q}),(0,oe.jsx)("span",{"aria-hidden":"true",children:q===(X??"")?"✓":""})]},q))})]})}var ge=require("react");var mt=require("react");var Ot=["speed","coding","image","success","context"];function As(){return{n:0,completed:0,failed:0,limited:0,textN:0,textMs:0,speedN:0,output:0,ms:0,lastSuccess:"",groups:new Set}}function ut(e,t={}){let s=new Map;for(let o of e){if(o.mode==="probe"||o.mode==="advisor"||t.mode&&o.mode!==t.mode||t.size&&o.size!==t.size||o.n===o.cancelled)continue;let r=s.get(o.model)??As();r.n+=o.n-o.cancelled;for(let i of["completed","failed","limited","textN","textMs","speedN","output","ms"])r[i]+=o[i];o.lastSuccess&&o.lastSuccess>r.lastSuccess&&(r.lastSuccess=o.lastSuccess),r.groups.add(o.mode+"/"+o.size),s.set(o.model,r)}return s}function pt(e,t,s,o){let r=e.flatMap(a=>{if(o&&!$e(a,o)||s==="image"&&!a.image)return[];let n=t.get(a.id)??As(),l=n.textN?n.textMs/n.textN:null,g=n.ms?1e3*n.output/n.ms:null,p=l!==null&&g!==null&&g>0&&n.speedN>=3;if(!o&&(s==="speed"&&!p||s==="success"&&!n.n))return[];let d=n.n?(n.completed+1)/(n.n+2):0,c=o?o.context??a.limit:a.context,b=a.checks?.tool?.passed,m=a.checks?.text?.passed,h=o?.requirements?.preferredEffort,f=!!h&&(o?.effort?o.effort===h:a.efforts.includes(h)),v={speed:[Number(p),p?-(l+1e5/g):0,d],coding:[b===!0?2:b===!1?0:1,d,c??0],image:[m===!0?2:m===!1?0:1,d,c??0],success:[d,n.n?-n.limited/n.n:0,Date.parse(n.lastSuccess)||0],context:[c??0,d]};return[{m:a,a:n,context:c,first:l,speed:g,effortMatch:f,rank:[Number(f),...v[s],n.n]}]});r.sort((a,n)=>{for(let l=0;l<a.rank.length;l++)if(a.rank[l]!==n.rank[l])return n.rank[l]-a.rank[l];return a.m.id.localeCompare(n.m.id)});let i=new Set(r.flatMap(a=>[...a.a.groups]));return r.map(a=>({...a,limitedEvidence:(s==="speed"?a.a.speedN:a.a.n)<20||i.size>1||[...i].some(n=>n.endsWith("/unknown"))}))}var gt=10;function Is(e){let t=e.applied+e.partial,s=t+e.declined;return{adopted:t,rated:s,comparable:!!e.mainProvider&&s>=gt}}function Rs(e,t){let s=["requests","completed","failed","limited","cancelled","reported","input","cached","output","reasoning","total","elapsed"],o=["avgMs","textMs","textSamples","tps","speedSamples","cachePct","failurePct","successPct","limitedPct","tokenSharePct"],r=["textP50Ms","textP95Ms","textN","completionP50Ms","completionP95Ms","completionN","previousRequests","previousTokens"];return[["group","from_utc","through_utc","model",...s,...o,...r],...(t===void 0?e.daily:[]).map(a=>["day",a.day,a.day,"",...s.map(n=>a[n]),...o.map(()=>""),...r.map(()=>"")]),...e.models.filter(a=>t===void 0||t===a.model).map(a=>["model",e.from,e.through,a.model,...s.map(n=>a[n]),...o.map(n=>a[n]),...[a.latency?.text,a.latency?.completion].flatMap(n=>[n?.p50??null,n?.p95??null,n?.n??null]),a.previous?.requests??null,a.previous?.total??null])].map(a=>a.map(n=>Mt(n,!0)).join(",")).join(`\r
`)+`\r
`}function Mt(e,t=!0){let s=String(e??""),o=/^\s*[=+@-]|^[\t\r\n]/.test(s)?"'"+s:s;return!t&&!/[",\r\n']/.test(o)?o:'"'+o.replaceAll('"','""')+'"'}var S=require("react/jsx-runtime");function jo(e){return[["main","advisor","calls","success","applied","partial","declined","unchanged","unknown","adoption_pct","avg_elapsed_ms","total_tokens","avg_tokens","stage","token_samples","main_provider"].join(","),...e.map(s=>[s.main,s.advisor,s.calls,s.success,s.applied,s.partial,s.declined,s.unchanged,s.unknown,s.adoptionPct,s.avgElapsedMs,s.totalTokens,s.avgTokens,s.stage,s.tokenSamples,s.mainProvider??""].map(o=>Mt(o,!1)).join(","))].join(`
`)+`
`}function Ls({t:e,disabled:t,run:s,history:o,available:r,chooseAdvisor:i}){let[a,n]=(0,mt.useState)(""),[l,g]=(0,mt.useState)(()=>o.byPair.length>0?7:30),{recent:p}=o,d=x=>(x.mainProvider??e("history.unknownProvider"))+" / "+x.main,c=o.byStage[a]??o.counts,b=o.byPair.length>0||o.byPair30d.length>0,[m,h]=(0,mt.useState)(""),f=l===30?o.stagePairs30d:o.stagePairs,v=x=>JSON.stringify([x.mainProvider,x.main,x.stage]),I=new Map(f.map(x=>[v(x),x])),y=I.has(m)?m:I.keys().next().value,E=f.filter(x=>v(x)===y);if(!p.length)return null;let k={plan:e("history.plan"),consultation:e("history.consultation"),implementation:e("history.implementation"),diagnosis:e("history.diagnosis")},L={balanced:e("advisor.balanced"),architect:e("advisor.architect"),reviewer:e("advisor.reviewer"),performance:e("advisor.performance"),devil:e("advisor.devil")},w={applied:e("history.applied"),partial:e("history.partial"),declined:e("history.declined"),unchanged:e("history.unchanged")},M=c.applied+c.partial,P=M+c.declined,G=p.filter(x=>!a||x.stage===a);return(0,S.jsxs)("section",{className:"cg-history",children:[(0,S.jsxs)("h3",{children:[e("history.title")," · ",e("usage.days",7)," ·"," ",k[a]??e("models.all")," · ",e("history.rate")," ",P?(M/P).toLocaleString(e.locale,{style:"percent"}):"—"," ","(",M,"/",P,")"]}),(0,S.jsx)("p",{className:"cg-secondary",children:e("history.note")}),(0,S.jsxs)("div",{className:"cg-history-counts",children:[["applied","partial","declined","unchanged"].map(x=>(0,S.jsxs)("span",{children:[w[x]," ",(0,S.jsx)("b",{children:c[x]})]},x)),(0,S.jsxs)("span",{children:[e("history.unknown")," ",(0,S.jsx)("b",{children:c.unknown})]})]}),b&&(0,S.jsxs)("section",{className:"cg-tune",children:[(0,S.jsx)("h3",{children:e("history.roi")}),(0,S.jsxs)("div",{className:"cg-row",children:[(0,S.jsxs)("div",{className:"cg-lang",children:[(0,S.jsx)("button",{type:"button","aria-pressed":l===7,onClick:()=>g(7),children:e("usage.days",7)}),(0,S.jsx)("button",{type:"button","aria-pressed":l===30,onClick:()=>g(30),children:e("usage.days",30)})]}),(0,S.jsxs)("div",{className:"cg-actions",children:[(0,S.jsx)("button",{type:"button",className:"cg-link",disabled:!E.length,onClick:()=>Oe(`advisor-roi-${l}d.csv`,jo(E),"text/csv;charset=utf-8"),children:e("statistics.export","CSV")}),(0,S.jsx)("button",{type:"button",className:"cg-link",disabled:!E.length,onClick:()=>Oe(`advisor-roi-${l}d.json`,JSON.stringify(E,null,2),"application/json"),children:e("statistics.export","JSON")})]})]}),!E.length&&(0,S.jsx)("p",{children:e("usage.empty")}),E.length>0&&(0,S.jsxs)(S.Fragment,{children:[(0,S.jsxs)("label",{className:"cg-history-filter",children:[e("history.group"),(0,S.jsx)("select",{value:y,onChange:x=>h(x.currentTarget.value),children:Array.from(I,([x,J])=>(0,S.jsxs)("option",{value:x,children:[d(J)," · ",k[J.stage]]},x))})]}),(0,S.jsx)("p",{className:"cg-secondary",children:e("history.threshold",gt)}),(0,S.jsx)("div",{className:"cg-pair-scroll",children:(0,S.jsxs)("table",{children:[(0,S.jsx)("thead",{children:(0,S.jsxs)("tr",{children:[(0,S.jsx)("th",{children:e("advisor.title")}),(0,S.jsx)("th",{children:e("history.samples")}),(0,S.jsx)("th",{children:e("history.unknown")}),(0,S.jsx)("th",{children:e("history.reports")}),(0,S.jsx)("th",{children:e("history.avgTokens")}),(0,S.jsx)("th",{children:e("usage.duration")})]})}),(0,S.jsx)("tbody",{children:E.map(x=>{let{adopted:J,rated:re,comparable:ce}=Is(x);return(0,S.jsxs)("tr",{children:[(0,S.jsxs)("th",{scope:"row",children:[x.advisor,ce&&r.has(x.advisor)&&(0,S.jsx)("button",{type:"button",className:"cg-link",disabled:t,onClick:()=>i(x.advisor),children:e("history.select")})]}),(0,S.jsxs)("td",{children:[J,"/",re,(0,S.jsx)("small",{children:re<gt?e("history.few"):ce?x.adoptionPct+"%":e("history.unknownProvider")})]}),(0,S.jsx)("td",{children:x.unknown}),(0,S.jsxs)("td",{children:[x.tokenSamples,"/",x.calls]}),(0,S.jsxs)("td",{children:[x.avgTokens?.toLocaleString(e.locale)??"—",(0,S.jsx)("small",{children:x.tokenSamples?x.totalTokens.toLocaleString(e.locale)+" "+e("statistics.tokens"):"—"})]}),(0,S.jsx)("td",{children:x.avgElapsedMs===null?"—":x.avgElapsedMs.toLocaleString(e.locale)+" ms"})]},x.advisor)})})]})})]})]}),(0,S.jsxs)("label",{className:"cg-history-filter",children:[e("history.latest"),(0,S.jsxs)("select",{disabled:t,value:a,onChange:x=>n(x.currentTarget.value),children:[(0,S.jsx)("option",{value:"",children:e("models.all")}),Object.entries(k).map(([x,J])=>(0,S.jsx)("option",{value:x,children:J},x))]})]}),!G.length&&(0,S.jsx)("p",{className:"cg-muted",children:e("usage.empty")}),G.map(x=>(0,S.jsxs)("div",{className:"cg-history-item",children:[(0,S.jsxs)("div",{className:"cg-row",children:[(0,S.jsxs)("strong",{children:[k[x.stage]," · ",L[x.preset]]}),(0,S.jsx)("time",{children:new Date(x.started).toLocaleString(e.locale)})]}),(0,S.jsxs)("div",{className:"cg-row",children:[(0,S.jsxs)("span",{className:"cg-secondary",children:[d(x)," → ",x.model]}),(0,S.jsxs)("span",{className:"cg-muted",children:[x.tokens===null?"—":e("models.tokens",x.tokens)," ·"," ",x.elapsed===null?"—":x.elapsed.toLocaleString(e.locale)+" ms"]})]}),x.success?(0,S.jsxs)("div",{className:"cg-row",children:[(0,S.jsxs)("span",{className:"cg-muted",children:[e("history.mainModel")," ·"," ",x.reported?w[x.reported]:e("history.unknown")]}),(0,S.jsxs)("label",{className:"cg-history-override",children:[e("history.override"),(0,S.jsxs)("select",{disabled:t,value:x.correction??"",onChange:J=>{s("advisor-decision",!1,x.model,JSON.stringify({day:x.day,request:x.request,decision:J.currentTarget.value||null}))},children:[(0,S.jsx)("option",{value:"",children:e("history.original")}),Object.entries(w).map(([J,re])=>(0,S.jsx)("option",{value:J,children:re},J))]})]})]}):(0,S.jsx)("span",{className:"cg-muted",children:x.success===!1?e("setup.failed"):e("history.unfinished")})]},x.request))]})}function Fo(e=de.words.default,t=!1){return t?Math.max(de.words.min,Math.round(e*.7)):e}function Bo(e,t=de.words.default){return e===void 0?1500:Math.ceil(e/3)+250+Math.ceil(t*1.5)}function Ds(e,t,s,o){if(s!==void 0&&s>=e.turn)return"turn";if(e.calls&&t.calls>=e.calls)return"calls";let r=t.input+t.output;if(e.tokens&&r>=e.tokens)return"tokens";if(e.tokens&&t.pending&&r+t.reserved+o>e.tokens)return"pending"}function Ps(e,t,s,o){let r=Bo(o??1,Fo(e.maxWords,s)),i=Ds(e,t,0,r),a=s&&!i?Ds(e,{...t,calls:t.calls+1,pending:t.pending+1,reserved:t.reserved+r},void 0,r):void 0,n=i?0:s&&!a?2:1;return{blocked:i,second:a,maxCalls:n,remainingCalls:e.calls?Math.max(0,e.calls-t.calls):null,remainingTokens:e.tokens?Math.max(0,e.tokens-t.input-t.output):null,estimate:o!==void 0&&n?r*n:void 0}}var u=require("react/jsx-runtime");function Ms(e){let t=new Map;for(let s of e){let o=t.get(s.provider);o||(o={provider:s.provider,providerName:s.providerName,items:[]},t.set(s.provider,o)),o.items.push(s)}return[...t.values()]}function _s({chatgptChoices:e,externalGroups:t}){return(0,u.jsxs)(u.Fragment,{children:[e.length>0&&(t.length>0?(0,u.jsx)("optgroup",{label:"ChatGPT Connect",children:e.map(s=>(0,u.jsx)("option",{value:s.id,children:s.name},s.id))}):e.map(s=>(0,u.jsx)("option",{value:s.id,children:s.name},s.id))),t.map(s=>(0,u.jsx)("optgroup",{label:s.providerName,children:s.items.map(o=>(0,u.jsx)("option",{value:o.key,children:o.name},o.key))},s.provider))]})}var Ko=[{key:"advisor.pairArchDevil",primary:"architect",secondary:"devil"},{key:"advisor.pairReviewPerf",primary:"reviewer",secondary:"performance"},{key:"advisor.pairBalDevil",primary:"balanced",secondary:"devil"}];function Os(e,t,s){return t.find(o=>o.id===e)?.name??s.find(o=>o.key===e)?.name??e}function Us({t:e,ask:t,state:s,active:o,disabled:r,run:i,onOpenModels:a}){let n=lt(s,!0);if(!s)return null;let l=s.prefs?.favorites??[],g=o?s.models.filter(f=>l.includes(f.id)):[],p=n??[],d=Ms(p);if(!o&&!p.length&&!s.advisor&&!s.advisorReport?.history.recent.length)return(0,u.jsxs)(u.Fragment,{children:[(0,u.jsx)("p",{className:"cg-muted",children:e(n===void 0&&s.accountId&&!s.pending?"usage.loading":"account.disconnected")}),(0,u.jsx)(Rt,{label:e("live.show")})]});let c=g.length>0||p.length>0,b=!!s.advisor&&(g.some(f=>f.id===s.advisor)||p.some(f=>f.key===s.advisor)),m=s.models.find(f=>f.id===s.advisor)?.efforts??p.find(f=>f.key===s.advisor)?.efforts??[],h=async f=>{if(!f&&s.advisor)return i("advisor-off",!1,s.advisor);let v=p.find(y=>y.key===f);if(!v&&!g.some(y=>y.id===f))return;let I=v?e("advisor.confirmExternal",v.providerName):e("advisor.confirm");await t(I)&&await i("advise",!1,f)};return(0,u.jsxs)("section",{className:"cg-section",children:[(0,u.jsxs)("label",{className:"cg-row",children:[(0,u.jsx)("h3",{children:e("advisor.title")}),(0,u.jsxs)("select",{"aria-label":e("advisor.title"),disabled:r||!s.advisor&&!c,value:s.advisor??"",onChange:f=>{h(f.currentTarget.value)},children:[(0,u.jsx)("option",{value:"",children:e("advisor.off")}),s.advisor&&!b&&(0,u.jsxs)("option",{value:s.advisor,children:[s.advisor," · ",e("account.unavailable")]}),(0,u.jsx)(_s,{chatgptChoices:g,externalGroups:d})]})]}),s.advisor&&s.advisorReport?.policy.secondary&&(0,u.jsxs)("p",{className:"cg-muted cg-dual-summary",children:[(0,u.jsx)("b",{children:e("advisor.dualBadge")}),":"," ",Os(s.advisor,g,p)," ·"," ",e(`advisor.${s.advisorReport.policy.preset??"balanced"}`)," +"," ",Os(s.advisorReport.policy.secondary.model,g,p)," ","·"," ",e(`advisor.${s.advisorReport.policy.secondary.preset??s.advisorReport.policy.preset??"balanced"}`)]}),!s.advisor&&(0,u.jsxs)("div",{className:"cg-row",children:[(0,u.jsx)("p",{className:"cg-muted",children:e(c?"advisor.chooseMenu":"advisor.hint")}),o&&!l.length&&a&&(0,u.jsx)("button",{type:"button",className:"cg-link",onClick:a,children:e("ui.tabModels")})]}),(0,u.jsx)(Rt,{label:e("live.show")}),(0,u.jsx)(Wo,{chooseAdvisor:h,t:e,ask:t,state:s,run:i,disabled:r,efforts:m,chatgptChoices:g,externalChoices:p})]})}function Wo({chooseAdvisor:e,t,ask:s,state:o,run:r,disabled:i,efforts:a=[],chatgptChoices:n=[],externalChoices:l=[]}){let g=o?.advisorReport;if(!g)return null;let{policy:p,today:d,week:c}=g,b=o.advisor,m=f=>f.toLocaleString(t.locale),h=p.calls>0&&d.calls>=p.calls||p.tokens>0&&d.input+d.output>=p.tokens;return!b&&!c.calls&&!g.history?.recent.length?null:(0,u.jsxs)("section",{className:"cg-tune cg-advisor",children:[(0,u.jsxs)("h3",{children:[(0,u.jsx)("b",{children:t("advisor.limits")})," ",(0,u.jsxs)("span",{className:"cg-review-today",children:[t("usage.today")," ",t("usage.requests")," ",m(d.calls),p.calls>0&&" / "+m(p.calls)," ·"," ",m(d.input+d.output),p.tokens>0&&" / "+m(p.tokens)," ",t("statistics.tokens")]}),h&&" · "+t("usage.reached")]}),b&&(0,u.jsx)(Yo,{accountId:o.accountId,model:b,policy:p,report:g,efforts:a,chatgptChoices:n,externalChoices:l,t,ask:s,run:r,disabled:i},JSON.stringify([o.accountId,b])),(0,u.jsxs)("section",{className:"cg-review-stats",children:[(0,u.jsxs)("h3",{children:[t("advisor.stats")," · UTC"]}),(0,u.jsxs)("table",{children:[(0,u.jsx)("thead",{children:(0,u.jsxs)("tr",{children:[(0,u.jsx)("td",{}),(0,u.jsx)("th",{scope:"col",children:t("usage.today")}),(0,u.jsx)("th",{scope:"col",children:t("usage.days",7)})]})}),(0,u.jsx)("tbody",{children:[[t("usage.requests"),m(d.calls),m(c.calls)],[t("advisor.success"),m(d.success),m(c.success)],[t("usage.duration"),m(d.duration)+" ms",m(c.duration)+" ms"],[t("usage.uncached")+" + "+t("usage.cachedTokens"),m(d.input),m(c.input)],[t("usage.output"),m(d.output),m(c.output)]].map(([f,v,I])=>(0,u.jsxs)("tr",{children:[(0,u.jsx)("th",{scope:"row",children:f}),(0,u.jsx)("td",{children:v}),(0,u.jsx)("td",{children:I})]},f))})]}),[d,c].map((f,v)=>f.missing>0&&(0,u.jsxs)("small",{children:[v?t("usage.days",7):t("usage.today")," ·"," ",t("usage.unreported",f.missing)]},v))]}),g.history&&(0,u.jsx)(Ls,{history:g.history,chooseAdvisor:e,available:new Set([...n.map(f=>f.id),...l.map(f=>f.key)].filter(f=>f!==b&&f!==p.secondary?.model)),run:r,t,disabled:i},o.accountId)]})}function Yo({accountId:e,report:t,policy:s,model:o,efforts:r,chatgptChoices:i,externalChoices:a,t:n,ask:l,run:g,disabled:p}){let[d,c]=(0,ge.useState)(!1),[b,m]=(0,ge.useState)(),[h,f]=(0,ge.useState)(""),v=t.budgetWindow?.day,I=t.budgetWindow?.expires;(0,ge.useEffect)(()=>{if(!v)return;let R=Date.parse(v)+864e5,W=Math.min(I??R,R)-Date.now(),Pe=setTimeout(()=>{g("status",!0)},Math.max(0,W)+100);return()=>clearTimeout(Pe)},[v,I,g]);let y=R=>R===null?n("preview.unlimited"):R.toLocaleString(n.locale),E=JSON.stringify([e,o,s]),[k,L]=(0,ge.useState)(E),[w,M]=(0,ge.useState)(s.trigger??"always"),[P,G]=(0,ge.useState)(s.preset??"balanced"),[x,J]=(0,ge.useState)(s.postReview??!1),[re,ce]=(0,ge.useState)(s.onRepeat??!1),[K,X]=(0,ge.useState)(s.secondary?.model??""),[le,ve]=(0,ge.useState)(s.secondary?.preset??((s.preset??"balanced")==="devil"?"architect":"devil")),[N,z]=(0,ge.useState)(s.secondary?.mode??"always"),[$,ae]=(0,ge.useState)(s.secondary?.effort??"");!d&&k!==E&&(L(E),M(s.trigger??"always"),G(s.preset??"balanced"),J(s.postReview??!1),ce(s.onRepeat??!1),X(s.secondary?.model??""),ve(s.secondary?.preset??((s.preset??"balanced")==="devil"?"architect":"devil")),z(s.secondary?.mode??"always"),ae(s.secondary?.effort??""));let te=d&&b?b:s,me=/^\d+$/.test(h)&&Number(h)>0&&Number(h)<=de.planLength?Number(h):void 0,Te=R=>Ps({...te,turn:s.turn},{...t.today,reserved:t.budgetWindow?.reserved??0},R,me),Ae=Te(!!K),ke=K&&N!=="always"?Te(!1):void 0,ze=hs(x,re),tt=[...new Set([...r,...s.effort&&s.effort!=="default"?[s.effort]:[]])],De=i.filter(R=>R.id!==o),He=a.filter(R=>R.key!==o),q=Ms(He),Q=!!K&&(De.some(R=>R.id===K)||He.some(R=>R.key===K)),Ee=[...new Set([...De.find(R=>R.id===K)?.efforts??He.find(R=>R.key===K)?.efforts??[],...$&&$!=="default"?[$]:[]])],Je=De.length>0||He.length>0||!!K;return(0,u.jsxs)("form",{className:"cg-review-form",onChange:R=>{let W=new FormData(R.currentTarget);m({calls:Number(W.get("calls")),tokens:Number(W.get("tokens")),maxWords:Number(W.get("maxWords")),continueOnFailure:W.get("failure")==="solo"}),c(!0)},onSubmit:async R=>{R.preventDefault();let W=new FormData(R.currentTarget),Pe=String(W.get("effort")??""),Nt=Number(W.get("maxWords")),yo=W.has("allMainProviders"),Ct=String(W.get("secondaryModel")??""),Ht=String(W.get("secondaryPreset")??""),Gt=String(W.get("secondaryMode")??"always"),jt=String(W.get("secondaryEffort")??""),Xe=Ct&&Ct!==o?{model:Ct,...Ht?{preset:Ht}:{},...Gt?{mode:Gt}:{},...jt?{effort:jt}:{}}:void 0;if(l&&Xe&&Xe.model!==s.secondary?.model){let Ft=a.find(xo=>xo.key===Xe.model);if(!await l(Ft?n("advisor.confirmExternal",Ft.providerName):n("advisor.confirm")))return}await g("advisor-policy",!1,o,JSON.stringify({postReview:W.has("postReview"),onRepeat:W.has("onRepeat"),trigger:W.get("trigger"),preset:W.get("preset"),turn:Number(W.get("turn")),calls:Number(W.get("calls")),tokens:Number(W.get("tokens")),continueOnFailure:W.get("failure")==="solo",...Pe?{effort:Pe}:{},...Nt&&Nt!==de.words.default?{maxWords:Nt}:{},...yo?{allMainProviders:!0}:{},...s.toolPatterns?{toolPatterns:s.toolPatterns}:{},...Xe?{secondary:Xe}:{}}))&&(c(!1),L(E))},children:[(0,u.jsxs)("div",{className:"cg-review-fields",children:[(0,u.jsxs)("label",{children:[n("advisor.trigger"),(0,u.jsxs)("select",{name:"trigger",disabled:p,value:w,onChange:R=>M(R.currentTarget.value),children:[(0,u.jsx)("option",{value:"always",children:n("advisor.always")}),(0,u.jsx)("option",{value:"smart",children:n("advisor.smart")}),(0,u.jsx)("option",{value:"manual",children:n("advisor.manual")})]})]}),(0,u.jsxs)("label",{children:[n("advisor.preset"),(0,u.jsxs)("select",{name:"preset",disabled:p,value:P,onChange:R=>G(R.currentTarget.value),children:[(0,u.jsx)("option",{value:"balanced",children:n("advisor.balanced")}),(0,u.jsx)("option",{value:"architect",children:n("advisor.architect")}),(0,u.jsx)("option",{value:"reviewer",children:n("advisor.reviewer")}),(0,u.jsx)("option",{value:"performance",children:n("advisor.performance")}),(0,u.jsx)("option",{value:"devil",children:n("advisor.devil")})]})]}),(0,u.jsxs)("label",{children:[n("advisor.effort"),(0,u.jsxs)("select",{name:"effort",disabled:p,defaultValue:s.effort??"",children:[(0,u.jsx)("option",{value:"",children:n("ui.auto")}),(0,u.jsx)("option",{value:"default",children:n("models.default")}),tt.map(R=>(0,u.jsx)("option",{value:R,children:R},R))]})]}),(0,u.jsxs)("label",{children:[n("advisor.maxWords"),(0,u.jsx)("input",{type:"number",min:de.words.min,max:de.words.max,step:50,required:!0,name:"maxWords",defaultValue:s.maxWords??de.words.default,disabled:p})]})]}),w==="smart"&&(0,u.jsx)("p",{className:"cg-muted",children:n("advisor.smartHint")}),w==="manual"&&(0,u.jsx)("p",{className:"cg-muted",children:n("advisor.manualHint")}),(0,u.jsxs)("div",{className:"cg-review-extras",children:[(0,u.jsxs)("label",{className:"cg-extra",children:[(0,u.jsx)("input",{type:"checkbox",disabled:p,checked:x,onChange:R=>J(R.currentTarget.checked),name:"postReview"}),n("advisor.postReview")]}),(0,u.jsxs)("label",{className:"cg-extra",children:[(0,u.jsx)("input",{type:"checkbox",disabled:p,checked:re,onChange:R=>ce(R.currentTarget.checked),name:"onRepeat"}),n("advisor.onRepeat")]}),(0,u.jsxs)("label",{className:"cg-extra",children:[(0,u.jsx)("input",{type:"checkbox",disabled:p,defaultChecked:s.allMainProviders??!1,name:"allMainProviders"}),n("advisor.allMain")]}),ze>1&&(0,u.jsx)("p",{className:"cg-muted",children:n("advisor.extraHelp")})]}),Je&&(0,u.jsxs)("div",{className:"cg-review-dual",children:[(0,u.jsxs)("div",{className:"cg-review-fields",children:[(0,u.jsxs)("label",{children:[n("advisor.dual"),(0,u.jsxs)("select",{name:"secondaryModel",disabled:p,value:K,onChange:R=>{let W=R.currentTarget.value;X(W),W&&!K&&ve(P==="devil"?"architect":"devil")},children:[(0,u.jsx)("option",{value:"",children:n("advisor.off")}),K&&!Q&&(0,u.jsxs)("option",{value:K,children:[K," · ",n("account.unavailable")]}),(0,u.jsx)(_s,{chatgptChoices:De,externalGroups:q})]})]}),K&&(0,u.jsxs)(u.Fragment,{children:[(0,u.jsxs)("label",{children:[n("advisor.dualMode"),(0,u.jsxs)("select",{name:"secondaryMode",disabled:p,value:N,onChange:R=>z(R.currentTarget.value),children:[(0,u.jsx)("option",{value:"always",children:n("advisor.dualAlways")}),(0,u.jsx)("option",{value:"conditional",children:n("advisor.dualConditional")}),(0,u.jsx)("option",{value:"manual",children:n("advisor.dualManual")})]})]}),(0,u.jsxs)("label",{children:[n("advisor.dualPreset"),(0,u.jsxs)("select",{name:"secondaryPreset",disabled:p,value:le,onChange:R=>ve(R.currentTarget.value),children:[(0,u.jsx)("option",{value:"balanced",children:n("advisor.balanced")}),(0,u.jsx)("option",{value:"architect",children:n("advisor.architect")}),(0,u.jsx)("option",{value:"reviewer",children:n("advisor.reviewer")}),(0,u.jsx)("option",{value:"performance",children:n("advisor.performance")}),(0,u.jsx)("option",{value:"devil",children:n("advisor.devil")})]})]}),(0,u.jsxs)("label",{children:[n("advisor.dualEffort"),(0,u.jsxs)("select",{name:"secondaryEffort",disabled:p,value:$,onChange:R=>ae(R.currentTarget.value),children:[(0,u.jsx)("option",{value:"",children:n("ui.auto")}),(0,u.jsx)("option",{value:"default",children:n("models.default")}),Ee.map(R=>(0,u.jsx)("option",{value:R,children:R},R))]})]})]})]}),K&&(0,u.jsxs)(u.Fragment,{children:[(0,u.jsxs)("div",{className:"cg-dual-pairs",children:[(0,u.jsxs)("span",{className:"cg-muted",children:[n("advisor.dualPairs"),":"]}),Ko.map(R=>(0,u.jsx)("button",{type:"button",disabled:p,onClick:()=>{G(R.primary),ve(R.secondary),c(!0)},children:n(R.key)},R.key))]}),(0,u.jsx)("p",{className:"cg-muted",children:n("advisor.dualPrivacy")})]})]}),(0,u.jsxs)("div",{className:"cg-review-budget",children:[(0,u.jsxs)("div",{className:"cg-review-fields",children:[(0,u.jsxs)("label",{children:[n("advisor.turn"),(0,u.jsx)("input",{type:"number",min:ze,max:de.maxPerTurn,required:!0,name:"turn",defaultValue:s.turn,disabled:p})]}),(0,u.jsxs)("label",{children:[n("advisor.dailyCalls"),(0,u.jsx)("input",{type:"number",min:de.calls.min,max:de.calls.max,required:!0,name:"calls",defaultValue:s.calls,disabled:p})]}),(0,u.jsxs)("label",{children:[n("advisor.dailyTokens"),(0,u.jsx)("input",{type:"number",min:de.tokens.min,max:de.tokens.max,required:!0,name:"tokens",defaultValue:s.tokens,disabled:p})]})]}),ze>1&&(0,u.jsx)("p",{className:"cg-muted",role:"status",children:n("advisor.minimum",ze)}),(0,u.jsx)("p",{className:"cg-muted",children:n("advisor.daily")}),(0,u.jsxs)("div",{className:"cg-review-preview",role:"status",children:[(0,u.jsx)("strong",{children:n("preview.remaining")})," · ",n("usage.requests")," ",y(Ae.remainingCalls)," · ",n("statistics.tokens")," ",y(Ae.remainingTokens),ke&&(0,u.jsxs)("p",{children:[n("preview.single"),ke.estimate!==void 0&&(0,u.jsxs)(u.Fragment,{children:[" · ",n("preview.estimate",ke.estimate)]}),ke.blocked&&(0,u.jsxs)(u.Fragment,{children:[" · ",n("preview.blocked")]})]}),(0,u.jsxs)("p",{children:[n(K?"preview.dual":"preview.single"),Ae.estimate!==void 0&&(0,u.jsxs)(u.Fragment,{children:[" · ",n("preview.estimate",Ae.estimate)]}),Ae.blocked&&(0,u.jsxs)("span",{className:"cg-alert",children:[" · ",n("preview.blocked")]})]}),t.today.pending>0&&(0,u.jsx)("p",{children:n("preview.reserved",t.budgetWindow?.reserved??0)}),Ae.second&&(0,u.jsx)("p",{children:n("preview.primaryOnly")}),(0,u.jsxs)("p",{className:"cg-secondary",children:[n("advisor.failure")," · ",n(te.continueOnFailure?"advisor.solo":"advisor.block")]})]}),(0,u.jsxs)("label",{className:"cg-row",children:[n("preview.length"),(0,u.jsx)("input",{type:"text",size:5,inputMode:"numeric",maxLength:4,disabled:p,value:h,"aria-invalid":!!h&&!me,onChange:R=>{R.stopPropagation(),f(R.currentTarget.value)}})]})]}),(0,u.jsxs)("div",{className:"cg-review-save",children:[(0,u.jsxs)("label",{children:[n("advisor.failure"),(0,u.jsxs)("select",{name:"failure",disabled:p,defaultValue:s.continueOnFailure?"solo":"block",children:[(0,u.jsx)("option",{value:"block",children:n("advisor.block")}),(0,u.jsx)("option",{value:"solo",children:n("advisor.solo")})]})]}),(0,u.jsx)("button",{className:"cg-main",disabled:p,children:n("profiles.save")})]}),(0,u.jsxs)("section",{className:"cg-review-help",children:[(0,u.jsx)("h3",{children:n("advisor.help")}),(0,u.jsxs)("ul",{children:[(0,u.jsx)("li",{children:n("advisor.rules")}),(0,u.jsx)("li",{children:n("advisor.retryHint")}),(0,u.jsx)("li",{children:n("advisor.routing")})]})]})]},k)}var ie=require("react");var D=require("react/jsx-runtime"),qs={alias:"profiles.alias",favorites:"transfer.favorites",models:"transfer.models",presets:"presets.title",budget:"statistics.limits",advisor:"advisor.title",usage:"usage.title"};function Vs(e){let[t,s]=(0,ie.useState)(!1);return(0,D.jsxs)("div",{className:"cg-section cg-transfer",children:[(0,D.jsxs)("button",{type:"button",className:"cg-disclosure","aria-expanded":t,onClick:()=>s(!t),children:[(0,D.jsx)("span",{"aria-hidden":"true",children:t?"▾":"▸"}),e.t("transfer.title")]}),t&&(0,D.jsx)(Jo,{...e})]})}function Jo({account:e,t,run:s,disabled:o,pending:r}){let[i,a]=(0,ie.useState)({sources:[],history:[]}),[n,l]=(0,ie.useState)(""),[g,p]=(0,ie.useState)(),[d,c]=(0,ie.useState)(!1),[b,m]=(0,ie.useState)([...Lt]),[h,f]=(0,ie.useState)(!0),[v,I]=(0,ie.useState)(!1),[y,E]=(0,ie.useState)(""),[k,L]=(0,ie.useState)(),[w,M]=(0,ie.useState)(),P=(0,ie.useRef)(null),G=ms.filter(N=>!n||!fs(N)),x=b.filter(N=>G.includes(N)),J=x.join(",");async function re(N,z=P.current?.signal){if(!z||z.aborted)throw new DOMException("Aborted","AbortError");return st("transfer",z,async $=>{let ae=await Ie({method:"POST",signal:$,cache:"no-store",redirect:"error",headers:{"content-type":"application/json","x-chatgpt-connect":"1","x-connect-action":"transfer","x-connect-account":e},body:JSON.stringify(N)});return ot(ae)})}async function ce(N){try{a(await re({op:"list"},N)),L(void 0)}catch(z){if(N?.aborted||P.current?.signal.aborted)return;a({sources:[],history:[]}),l(""),L(ue(z))}}function K(){M(void 0),E("")}async function X(N,z){I(!0),N!=="list"&&K();try{if(N==="list"){await ce(z);return}if(N==="export"){let me=await re({op:"export",usage:d},z);Oe("chatgpt-connect.json",JSON.stringify(me),"application/json");return}let $=N==="apply"?w?.token:void 0,ae;if(N==="undo"||N==="apply"&&w?.undo)ae={op:"undo",confirm:$};else if(n)ae={op:"copy",source:n,only:J,merge:h,confirm:$};else{if(!g||g.size>gs)throw Error("INVALID_BACKUP");let me;try{me=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(await g.arrayBuffer()))}catch{throw Error("INVALID_BACKUP")}ae={op:"import",file:me,only:J,merge:h,confirm:$}}let te=await re(ae,z);if(!te.applied){M(te);return}E(t("transfer.done")),s("local"),await ce(z)}catch($){if(z?.aborted||P.current?.signal.aborted)return;let ae=ue($);E(t(fe[ae])),ae==="RESTORE_CHANGED"&&await ce(z)}finally{!z?.aborted&&!P.current?.signal.aborted&&I(!1)}}(0,ie.useEffect)(()=>{let N=new AbortController;return P.current=N,X("list",N.signal),()=>{N.abort(),P.current===N&&(P.current=null)}},[]);let le=N=>Object.entries(qs).find(([z])=>z===N)?.[1];function ve(N){return N.split(",").map(z=>{let $=le(z);return $?t($):z}).join(", ")}return(0,D.jsxs)(D.Fragment,{children:[(0,D.jsx)("b",{children:t("transfer.target",e)}),(0,D.jsxs)("fieldset",{disabled:v||o||r,onChange:K,children:[(0,D.jsx)("p",{children:t("transfer.note")}),(0,D.jsxs)("div",{className:"cg-actions",children:[(0,D.jsx)("button",{onClick:()=>X("export"),children:t("transfer.download")}),(0,D.jsxs)("label",{children:[(0,D.jsx)("input",{type:"checkbox",checked:d,onChange:N=>c(N.target.checked)}),t("usage.title")]})]}),(0,D.jsx)("hr",{}),i.sources.length>0&&(0,D.jsxs)("label",{children:[t("transfer.copy")," ",(0,D.jsxs)("select",{value:n,onChange:N=>{l(N.target.value),p(void 0),m(z=>z.filter($=>$!=="usage")),f(!0)},children:[(0,D.jsx)("option",{value:"",children:t("transfer.file")}),i.sources.map(N=>(0,D.jsx)("option",{children:N},N))]})]}),!n&&(0,D.jsxs)("label",{children:[t("transfer.file")," ",(0,D.jsx)("input",{type:"file",accept:".json,application/json",onChange:N=>p(N.target.files?.[0])})]}),(0,D.jsx)("div",{className:"cg-actions",children:G.map(N=>(0,D.jsxs)("label",{children:[(0,D.jsx)("input",{type:"checkbox",checked:b.includes(N),onChange:z=>{N==="usage"&&z.target.checked&&f(!1),m(z.target.checked?[...b,N]:b.filter($=>$!==N))}}),t(N==="usage"?"transfer.usage":qs[N])]},N))}),(0,D.jsxs)("div",{className:"cg-actions",children:[(0,D.jsxs)("select",{value:h?"merge":"replace",onChange:N=>f(N.target.value==="merge"),children:[(0,D.jsx)("option",{value:"merge",disabled:x.includes("usage"),children:t("transfer.merge")}),(0,D.jsx)("option",{value:"replace",children:t("transfer.replace")})]}),(0,D.jsx)("button",{disabled:!J||!n&&!g,onClick:()=>X("preview"),children:t("transfer.preview")})]}),i.history.length>0&&(0,D.jsxs)(D.Fragment,{children:[(0,D.jsx)("hr",{}),(0,D.jsx)("b",{children:t("transfer.history")}),i.history.map(N=>(0,D.jsxs)("small",{children:[new Date(N.at).toLocaleString(t.locale)," ·"," ",t(N.mode==="merge"?"transfer.merge":"transfer.replace")," ","· ",ve(N.sections)]},N.seq)),(0,D.jsx)("button",{onClick:()=>X("undo"),children:t("transfer.undo")})]}),w&&(0,D.jsxs)("div",{className:"cg-section","aria-live":"polite",children:[(0,D.jsx)("strong",{children:w.undo?t("transfer.undo"):t(w.mode==="merge"?"transfer.merge":"transfer.replace")}),(0,D.jsx)("small",{children:t("transfer.legend")}),Object.entries(w.changes).map(([N,z])=>(0,D.jsxs)("div",{className:"cg-row",children:[(0,D.jsxs)("span",{children:[ve(N)," ","reordered"in z&&t("transfer.order")]}),(0,D.jsx)("b",{children:[z.added,z.changed,z.removed,z.keptConflicts].join(" / ")})]},N)),w.usage&&(0,D.jsxs)("p",{children:[t("usage.title")," · ",w.usage.before," →"," ",w.usage.after]}),!!w.missing.length&&(0,D.jsxs)("p",{children:[t("transfer.missing")," · ",w.missing.join(", ")]}),!!w.invalid.length&&(0,D.jsxs)("p",{children:[t("transfer.invalid")," · ",w.invalid.join(", ")]}),(0,D.jsx)("button",{onClick:()=>X("apply"),children:t("models.apply")})]})]}),y&&(0,D.jsx)("p",{role:"status",children:y}),k&&(0,D.jsxs)("div",{role:"alert",children:[(0,D.jsx)("p",{children:t(fe[k])}),(0,D.jsx)("button",{disabled:v||o||r,onClick:()=>X("list"),children:t("transfer.reloadList")})]})]})}var ne=require("react/jsx-runtime");function zs({t:e,state:t,report:s,pending:o,disabled:r,selected:i,errorCode:a,onJump:n}){let l=s?.checks,g=!!t?.connected&&!!t.models.length&&t.error!=="STALE",p=l&&[l.installation,l.compatibility,l.provider,l.keyring],d=p?.includes("failed"),c=d||!t||a==="KEYRING"||a==="UNAVAILABLE",[b,m]=c?["doctor",e("setup.review")]:t.connected?g?["test",e("setup.test")]:["sync",e("setup.sync")]:["login",e("setup.signIn")],h=!!t?.connected,f=o&&!t?.adding,v=M=>{let P=i?.checks?.[M];return P?P.passed?e("catalog.passed"):e("setup.failed"):e("catalog.untested")},I=g&&!c&&!o&&!s?.error,y=d?"warn":p?.every(M=>M==="ok")?"ok":void 0,E=h?"ok":void 0,k=h?"ok":a==="PLAN_RESIDENCY_RESTRICTED"||a==="PLAN_NOT_GRANTED"?"warn":void 0,L=t?.models.length&&t.error!=="STALE"?"ok":void 0,w=M=>{let P=i?.checks?.[M];if(P)return P.passed?"ok":"warn"};return(0,ne.jsxs)("section",{className:"cg-steps",children:[(0,ne.jsx)("h3",{children:e(I?"setup.choose":"setup.title")}),(0,ne.jsx)("p",{className:"cg-secondary",children:e("setup.route")}),i&&(0,ne.jsxs)("p",{className:"cg-muted",children:[e("models.testModel")," · ",(0,ne.jsx)("b",{children:i.id})]}),(0,ne.jsxs)("ul",{children:[(0,ne.jsxs)("li",{"data-tone":y,children:[e("setup.providers")," —"," ",d?e("setup.failures"):p?.every(M=>M==="ok")?e("setup.passed"):e("setup.run")]}),(0,ne.jsxs)("li",{"data-tone":E,children:[e("diagnostics.signIn")," —"," ",e(f?"setup.waiting":h?"setup.approved":"setup.loginRequired")]}),(0,ne.jsxs)("li",{"data-tone":k,children:[e("setup.sharing")," —"," ",e(h?"setup.approved":a==="PLAN_RESIDENCY_RESTRICTED"||a==="PLAN_NOT_GRANTED"?"setup.denied":"setup.unknown")]}),(0,ne.jsxs)("li",{"data-tone":L,children:[e("setup.discovery")," — ",t?.models.length??0,t?.error==="STALE"&&e("setup.cached")]}),(0,ne.jsxs)("li",{"data-tone":w("text"),children:[e("setup.response")," — ",v("text")]}),(0,ne.jsxs)("li",{"data-tone":w("tool"),children:[e("models.testTool")," — ",v("tool")]})]}),(0,ne.jsx)("p",{className:"cg-note",children:e("setup.cost")}),!o&&(0,ne.jsx)("button",{type:"button",disabled:r,onClick:M=>{let P=M.currentTarget.closest(".cgpc");if(n){n(b,P);return}let G=P?.querySelector(`button[data-step="${b}"]`);G?.focus(),G?.scrollIntoView({block:"center"})},children:m})]})}var Ze=require("react");var A=require("react/jsx-runtime"),Hs=["text","tools","call","image","mixed"],Gs=["small","medium","large","unknown"];function js(e){return{text:e("pick.text"),tools:e("pick.tools"),call:e("pick.call"),image:e("pick.images"),mixed:e("pick.mixed"),probe:e("pick.probes"),advisor:e("advisor.title"),small:"< 4,096",medium:"4,096 – 32,767",large:"≥ 32,768",unknown:e("setup.unknown")}}function Fs({t:e,data:t}){let s=js(e),o=new Map,r=t.totals.requests;for(let i of t.workloads){let a=s[i.mode]+" · "+s[i.size],n=o.get(a)??{n:0,textN:0,ms:0};n.n+=i.n,n.textN+=i.textN,n.ms+=i.textMs,r-=i.n,o.set(a,n)}return(0,A.jsxs)("section",{className:"cg-tune cg-breakdown",children:[(0,A.jsx)("h3",{children:e("pick.breakdown")}),(0,A.jsxs)("small",{className:"cg-muted",children:[e("pick.input")," · ",e("pick.toolsInfo")]}),o.size>0&&(0,A.jsx)("div",{className:"cg-table",children:(0,A.jsxs)("table",{children:[(0,A.jsx)("thead",{children:(0,A.jsxs)("tr",{children:[(0,A.jsx)("th",{scope:"col",children:e("pick.mode")}),(0,A.jsx)("th",{scope:"col",className:"cg-num",children:e("usage.requests")}),(0,A.jsx)("th",{scope:"col",className:"cg-num",children:e("statistics.firstText")}),(0,A.jsx)("th",{scope:"col",className:"cg-num",children:"n"})]})}),(0,A.jsx)("tbody",{children:Array.from(o,([i,a])=>(0,A.jsxs)("tr",{children:[(0,A.jsx)("th",{scope:"row",children:i}),(0,A.jsxs)("td",{className:"cg-num",children:[a.n.toLocaleString(e.locale)," ",e("statistics.requests")]}),(0,A.jsx)("td",{className:"cg-num",children:a.textN?Math.round(a.ms/a.textN).toLocaleString(e.locale)+" ms":"—"}),(0,A.jsxs)("td",{className:"cg-num",children:[a.textN,a.textN<20&&(0,A.jsx)("small",{children:e("statistics.smallSample").replace(/^\s*·\s*/,"")})]})]},i))})]})}),r>0&&(0,A.jsx)("small",{className:"cg-muted",children:e("pick.legacy",r)})]})}function Bs({t:e,state:t,usage:s}){let[o,r]=(0,Ze.useState)("success"),[i,a]=(0,Ze.useState)({}),n=js(e),l={speed:e("pick.speed"),coding:e("pick.coding"),image:e("pick.image"),success:e("pick.success"),context:e("pick.context")},g=(0,Ze.useMemo)(()=>pt(t.models,ut(s?.workloads??[],i),o).slice(0,3),[t.models,s,i,o]),p=(d,c)=>(d/c).toLocaleString(e.locale,{style:"percent",maximumFractionDigits:1});return(0,A.jsxs)("section",{className:"cg-tune cg-pick",children:[(0,A.jsx)("h3",{children:e("pick.title")}),(0,A.jsx)("p",{className:"cg-secondary",children:e("pick.info")}),s&&(0,A.jsxs)("small",{className:"cg-muted",children:[s.from," – ",s.through," UTC"]}),(0,A.jsxs)("div",{className:"cg-pick-controls",children:[(0,A.jsxs)("label",{children:[e("pick.goal"),(0,A.jsx)("select",{value:o,onChange:d=>r(Ot.find(c=>c===d.target.value)??"success"),children:Ot.map(d=>(0,A.jsx)("option",{value:d,children:l[d]},d))})]}),(0,A.jsxs)("label",{children:[e("pick.mode"),(0,A.jsxs)("select",{value:i.mode??"",onChange:d=>a({...i,mode:Hs.find(c=>c===d.target.value)}),children:[(0,A.jsx)("option",{value:"",children:e("models.all")}),Hs.map(d=>(0,A.jsx)("option",{value:d,children:n[d]},d))]})]}),(0,A.jsxs)("label",{children:[e("pick.input"),(0,A.jsxs)("select",{value:i.size??"",onChange:d=>a({...i,size:Gs.find(c=>c===d.target.value)}),children:[(0,A.jsx)("option",{value:"",children:e("models.all")}),Gs.map(d=>(0,A.jsx)("option",{value:d,children:n[d]},d))]})]})]}),o==="speed"&&(0,A.jsx)("small",{className:"cg-muted",children:e("pick.speedInfo")}),!g.length&&(0,A.jsx)("p",{className:"cg-muted",children:e("pick.none")}),g.map(({m:d,a:c,first:b,speed:m,limitedEvidence:h})=>(0,A.jsxs)("div",{className:"cg-candidate",children:[(0,A.jsxs)("div",{className:"cg-row cg-row-start",children:[(0,A.jsx)("b",{children:d.name}),(0,A.jsx)("small",{className:"cg-muted",children:d.id})]}),(0,A.jsxs)("div",{className:"cg-stat-row",children:[(0,A.jsxs)("span",{children:[e("batch.context")," ",(0,A.jsx)("b",{children:d.context?.toLocaleString(e.locale)??"—"})]}),(0,A.jsxs)("span",{children:[e("batch.image")," ",(0,A.jsx)("b",{children:d.image?e("batch.declared"):e("diagnostics.unavailable")})]}),(0,A.jsx)("span",{children:["text","tool"].map(f=>e(f==="text"?"batch.text":"batch.tool")+" · "+(d.checks?.[f]?d.checks[f].passed?e("catalog.passed"):e("catalog.mismatch"):e("catalog.untested"))).join(" / ")})]}),c.n>0?(0,A.jsxs)("div",{className:"cg-stat-row",children:[(0,A.jsxs)("span",{children:[e("statistics.completed")," ",(0,A.jsx)("b",{children:p(c.completed,c.n)})]}),(0,A.jsxs)("span",{children:[e("setup.failed")," ",(0,A.jsx)("b",{children:p(c.failed,c.n)})]}),(0,A.jsxs)("span",{children:[e("statistics.limited")," ",(0,A.jsx)("b",{children:p(c.limited,c.n)})]}),(0,A.jsxs)("span",{children:[e("statistics.firstText")," ",(0,A.jsx)("b",{children:b===null?"—":Math.round(b).toLocaleString(e.locale)+" ms"})," ","(n=",c.textN,")"]}),(0,A.jsxs)("span",{children:[(0,A.jsx)("b",{children:m===null?"—":m.toLocaleString(e.locale,{maximumFractionDigits:1})+" tok/s"})," ","(n=",c.speedN,")"]}),(0,A.jsxs)("span",{className:"cg-muted",children:["n=",c.n]})]}):(0,A.jsx)("small",{className:"cg-muted",children:e("pick.noData")}),(0,A.jsx)("small",{className:"cg-muted",children:[c.lastSuccess?`${e("pick.last")} ${c.lastSuccess} UTC`:null,h||s?.recordingIssue?e("pick.caution"):e("pick.comparable")].filter(Boolean).join(" · ")})]},d.id))]})}var ye=require("react");var ft=require("react");var _t=["dayTokens","dayRequests","weekTokens","weekRequests"];var C=require("react/jsx-runtime");function Ke(e){return{dayTokens:e("statistics.dayTokens"),dayRequests:e("statistics.dayRequests"),weekTokens:e("statistics.weekTokens"),weekRequests:e("statistics.weekRequests")}}function Xs({data:e,t,disabled:s,save:o}){let r=Ke(t);return(0,C.jsxs)(C.Fragment,{children:[e.progress.map(({key:i,limit:a,value:n,percent:l,etaUtc:g})=>{let p=e.contributors.reduce((d,c)=>!d||c[i]>d[i]?c:d,void 0);return(0,C.jsxs)("div",{className:"cg-compare",children:[(0,C.jsxs)("div",{className:"cg-progress-row",children:[(0,C.jsxs)("span",{className:"cg-secondary",children:[r[i]," · ",l,"%"]}),(0,C.jsx)("progress",{"aria-label":r[i],max:a,value:n}),(0,C.jsxs)("b",{children:[n.toLocaleString(t.locale)," /"," ",a.toLocaleString(t.locale)]})]}),p&&n>0&&(0,C.jsxs)("small",{className:"cg-muted",children:[t("statistics.contributor")," · ",p.model," (",Math.round(100*p[i]/n),"%)"]}),g&&(0,C.jsxs)("small",{className:"cg-muted",children:[t("statistics.prediction")," · ",Ks(t,g)," (",$o(g),")"]})]},i)}),e.progress.length>0&&(0,C.jsxs)("small",{children:[t("statistics.nextDay")," ·"," ",Ks(t,new Date(Date.parse(e.through)+864e5).toISOString()),". ",t("statistics.estimate")]}),(0,C.jsxs)("section",{className:"cg-tune",children:[(0,C.jsx)("h3",{children:t("statistics.limits")}),(0,C.jsx)("p",{className:"cg-muted",children:t("statistics.warnings")}),(0,C.jsx)(Xo,{t,limits:e.limits,names:r,disabled:s,save:o})]}),(0,C.jsx)($s,{data:e,t})]})}function Xo({t:e,limits:t,names:s,disabled:o,save:r}){let[i,a]=(0,ft.useState)(!1),n=JSON.stringify(t),[l,g]=(0,ft.useState)(n);return!i&&l!==n&&g(n),(0,C.jsxs)("form",{onChange:()=>a(!0),onSubmit:async p=>{p.preventDefault();let d=new FormData(p.currentTarget),c={};for(let b of _t)d.get(b)&&(c[b]=Number(d.get(b)));await r(c)&&(a(!1),g(JSON.stringify(c)))},children:[_t.map(p=>(0,C.jsxs)("label",{children:[s[p],(0,C.jsx)("input",{type:"number",min:1,max:Number.MAX_SAFE_INTEGER,name:p,defaultValue:t[p],disabled:o})]},p)),(0,C.jsx)("button",{disabled:o,children:e("statistics.save")})]},l)}function Ks(e,t){return new Date(t).toLocaleString(e.locale,{timeZoneName:"short"})}function $o(e){return e.slice(0,16).replace("T"," ")+" UTC"}function $s({data:e,t,model:s}){return(0,C.jsx)("div",{className:"cg-export-row",children:["CSV","JSON"].map(o=>(0,C.jsx)("button",{className:"cg-link",onClick:()=>{Oe((s?"usage-model-":"usage-")+e.from+"-"+e.through+"."+o.toLowerCase(),o==="CSV"?Rs(e,s?.model):JSON.stringify(s?{from:e.from,through:e.through,timezone:e.timezone,model:s}:e,null,2),o==="CSV"?"text/csv;charset=utf-8":"application/json")},children:t(s?"statistics.model":"statistics.export",o)},o))})}function Ws({value:e,t}){return e?(0,C.jsx)("div",{className:"cg-latency",children:["text","completion"].map(s=>{let{n:o,p50:r,p95:i}=e[s];return(0,C.jsxs)("div",{children:[(0,C.jsxs)("small",{children:[t(s==="text"?"statistics.firstText":"statistics.completion")," ","· n=",o,o>0&&o<20?t("statistics.smallSample"):""]}),(0,C.jsx)("b",{children:o?"P50 ≤ "+r+" ms · P95 ≤ "+i+" ms":"—"})]},s)})}):null}function Ys(e,t,s){let o=t-s;return(o>0?"+":"")+o.toLocaleString(e.locale)+(s?" ("+(o>0?"+":"")+(o*100/s).toFixed(1)+"%)":"")}function Js({current:e,previous:t,t:s}){return(0,C.jsx)("small",{children:t?.requests?s("statistics.requestChange")+Ys(s,e.requests,t.requests)+s("statistics.tokenChange")+Ys(s,e.total,t.total):s("statistics.noPrevious")})}function Qs({data:e,t}){let[s,o]=(0,ft.useState)("tokens"),r=[...e.models];s==="requests"&&r.sort((a,n)=>n.requests-a.requests),s==="p95"&&r.sort((a,n)=>(n.latency?.completion.p95??-1)-(a.latency?.completion.p95??-1));let i=a=>a===null?"—":a+"%";return(0,C.jsxs)(C.Fragment,{children:[(0,C.jsxs)("div",{className:"cg-row",children:[(0,C.jsx)("h3",{children:t("statistics.compare")}),(0,C.jsxs)("select",{"aria-label":t("statistics.sort"),value:s,onChange:a=>o(a.target.value),children:[(0,C.jsx)("option",{value:"tokens",children:t("statistics.mostTokens")}),(0,C.jsx)("option",{value:"requests",children:t("statistics.mostRequests")}),(0,C.jsx)("option",{value:"p95",children:t("statistics.highLatency")})]})]}),e.previous?(0,C.jsxs)("div",{className:"cg-compare",children:[(0,C.jsxs)("small",{children:[t("statistics.partial")," ",e.previous.from," –"," ",e.previous.through," UTC"]}),(0,C.jsx)(Js,{current:e.totals,previous:e.previous.totals,t})]}):(0,C.jsx)("small",{children:t("statistics.retention",e.days,30)}),(0,C.jsx)("p",{className:"cg-muted",children:t("statistics.percentiles")}),(0,C.jsx)(Ws,{value:e.latency,t}),(0,C.jsx)("p",{className:"cg-muted",children:t("statistics.avgFirstText")}),r.map(a=>(0,C.jsxs)("div",{className:"cg-compare",children:[(0,C.jsxs)("div",{className:"cg-row",children:[(0,C.jsx)("strong",{children:a.model}),(0,C.jsxs)("b",{children:[a.requests," ",t("statistics.requests")," ·"," ",a.total.toLocaleString(t.locale)," ",t("statistics.tokens")]})]}),(0,C.jsxs)("div",{className:"cg-stat-row",children:[(0,C.jsxs)("span",{children:[t("statistics.share")," ",(0,C.jsx)("b",{children:i(a.tokenSharePct)})]}),(0,C.jsxs)("span",{children:[t("statistics.success")," ",(0,C.jsx)("b",{children:i(a.successPct)})]}),(0,C.jsxs)("span",{children:[t("statistics.cache")," ",(0,C.jsx)("b",{children:i(a.cachePct)})]}),(0,C.jsxs)("span",{children:[t("setup.failed")," ",(0,C.jsx)("b",{children:i(a.failurePct)})]}),(0,C.jsxs)("span",{children:[t("statistics.limited")," ",(0,C.jsx)("b",{children:a.limited})," (",i(a.limitedPct),")"]})]}),(0,C.jsxs)("div",{className:"cg-stat-row cg-muted",children:[(0,C.jsxs)("span",{children:[t("statistics.completed")," ",a.completed]}),(0,C.jsxs)("span",{children:[t("setup.failed")," ",a.failed]}),(0,C.jsxs)("span",{children:[t("statistics.cancelled")," ",a.cancelled]}),(0,C.jsxs)("span",{children:[t("statistics.average")," ",a.avgMs," ms"]}),(0,C.jsxs)("span",{children:[t("statistics.firstText")," ",a.textSamples>=3?a.textMs+" ms":"—"," (n=",a.textSamples,")"]}),(0,C.jsxs)("span",{children:[a.speedSamples>=3?a.tps:"—"," tok/s (n=",a.speedSamples,")"]})]}),e.previous&&(0,C.jsx)(Js,{current:a,previous:a.previous,t}),(0,C.jsx)(Ws,{value:a.latency,t}),(0,C.jsx)($s,{data:e,t,model:a})]},a.model))]})}var T=require("react/jsx-runtime");function Zs({account:e,usage:t,usageKey:s,setStats:o,t:r,ask:i,disabled:a,state:n}){let[l,g]=(0,ye.useState)(7),[p,d]=(0,ye.useState)(!1),[c,b]=(0,ye.useState)(void 0),m=(0,ye.useRef)(null),h=(0,ye.useRef)(null),f=(0,ye.useRef)(!1),v=w=>w.toLocaleString(r.locale),I=rt(e,l,n),y=(w,M)=>o({account:e,data:w,key:M});async function E(w=!1,M){let P=w||M!==void 0;if(!P&&f.current)return!1;let G=w?"clear-usage":M?"budget":"usage";m.current?.abort(),m.current=null,P&&h.current?.abort();let x=new AbortController;P?(h.current=x,f.current=!0):m.current=x,d(!0),b(void 0);try{let J=await pe(G,x.signal,e,String(l),M?JSON.stringify(M):"");return x.signal.aborted?!1:(y(J,J.recordingIssue?void 0:I),!0)}catch(J){return x.signal.aborted||(P||y(void 0),b(ue(J))),!1}finally{P&&h.current===x?(h.current=null,f.current=!1):!P&&m.current===x&&(m.current=null),x.signal.aborted||d(!1)}}(0,ye.useEffect)(()=>()=>{m.current?.abort(),h.current?.abort(),f.current=!1},[]),(0,ye.useEffect)(()=>{!f.current&&!(s===I&&t?.detail)&&E();let w=setInterval(()=>{!document.hidden&&!m.current&&!f.current&&E()},6e4);return()=>{clearInterval(w),m.current?.abort(),m.current=null}},[I]);let k=t?.totals,L=Math.max(1,...t?.daily.map(w=>w.total)??[]);return(0,T.jsxs)(T.Fragment,{children:[t?.recordingIssue&&(0,T.jsx)("p",{className:"cg-alert",role:"status",children:r("usage.incomplete",v(t.recordingIssue.missing))}),!!t?.alerts.length&&(0,T.jsxs)("p",{className:"cg-alert",role:"status",children:[r("usage.reached")," ·"," ",t.alerts.map(w=>Ke(r)[w]).join(", ")]}),t?.progress.filter(w=>w.stage>=50&&w.stage<100).map(w=>(0,T.jsxs)("p",{className:"cg-alert",role:"status",children:[r("usage.warning")," · ",Ke(r)[w.key]," ",w.percent,"%"]},w.key)),(0,T.jsxs)("section",{className:"cg-usage",children:[(0,T.jsx)("h3",{children:r("usage.title")}),(0,T.jsxs)("div",{className:"cg-row",children:[(0,T.jsx)("div",{className:"cg-lang",children:Tt.map(w=>(0,T.jsx)("button",{disabled:p,"aria-pressed":w===l,onClick:()=>{w!==l&&(y(void 0),g(w))},children:w===1?r("usage.today"):r("usage.days",w)},w))}),(0,T.jsx)("button",{className:"cg-link",disabled:p||a,onClick:()=>{E()},children:r("usage.refresh")})]}),(0,T.jsx)("p",{className:"cg-muted",children:r("usage.description")}),c&&(0,T.jsxs)("p",{role:"alert",children:[r("usage.unavailable")," · ",c," (",r(fe[c]),")"]}),p&&!t?.detail&&(0,T.jsx)("p",{role:"status",children:r("usage.loading")}),t?.detail&&k&&(0,T.jsxs)(T.Fragment,{children:[(0,T.jsxs)("small",{children:[t.from," – ",t.through," UTC"]}),(()=>{let M=t.advisorUsage.requests>0||t.advisorUsage.calls>0?(()=>{let P=t.advisorUsage.mainTokens+t.advisorUsage.tokens,G=t.advisorUsage.mainRequests+t.advisorUsage.calls,x=P?Math.round(100*t.advisorUsage.mainTokens/P):G?Math.round(100*t.advisorUsage.mainRequests/G):0;return(0,T.jsxs)("div",{className:"cg-split",children:[(0,T.jsxs)("div",{className:"cg-row",children:[(0,T.jsxs)("span",{children:[(0,T.jsx)("b",{children:r("usage.mainChat")})," ",v(t.advisorUsage.mainRequests)," ",r("statistics.requests")," ·"," ",v(t.advisorUsage.mainTokens)," ",r("statistics.tokens")]}),(0,T.jsxs)("span",{children:[(0,T.jsx)("b",{children:r("advisor.title")})," ",v(t.advisorUsage.calls)," ",r("statistics.requests")," ·"," ",v(t.advisorUsage.tokens)," ",r("statistics.tokens")]})]}),(0,T.jsxs)("div",{className:"cg-split-bar","aria-hidden":"true",children:[(0,T.jsx)("span",{className:"cg-split-main",style:{width:`${x}%`}}),(0,T.jsx)("span",{className:"cg-split-advisor",style:{width:`${100-x}%`}})]})]})})():null;return k.requests===0?M??(0,T.jsx)("p",{children:r("usage.empty")}):(0,T.jsxs)(T.Fragment,{children:[t.interruptions.length>0&&(0,T.jsxs)("p",{className:"cg-muted",children:[r("usage.failures")," ·"," ",t.interruptions.map(({stage:P,count:G})=>({headers:r("usage.headers"),first:r("usage.first"),idle:r("usage.stream"),total:r("usage.timeout")})[P]+" "+v(G)).join(" · ")]}),(0,T.jsx)("div",{className:"cg-metrics",children:[[r("usage.tokens"),v(k.total)],[r("usage.requests"),v(k.requests)],[r("usage.cached"),k.input+k.cached?Math.round(100*k.cached/(k.input+k.cached))+"%":"—"],[r("usage.duration"),(k.elapsed/k.requests/1e3).toFixed(2)+" s"],...[["firstMs",r("usage.firstEvent")],["textMs",r("usage.firstText")],["generationMs",r("usage.generation")]].flatMap(([P,G])=>t.timing[P]===null?[]:[[G,v(t.timing[P])+" ms"]])].map(([P,G])=>(0,T.jsxs)("div",{children:[(0,T.jsx)("small",{children:P}),(0,T.jsx)("b",{children:G})]},P))}),k.reported<k.requests&&(0,T.jsx)("p",{role:"status",children:r("usage.unreported",k.requests-k.reported)}),(0,T.jsxs)("div",{className:"cg-stat-row",children:[(0,T.jsxs)("span",{children:[r("usage.uncached")," ",(0,T.jsx)("b",{children:v(k.input)})]}),(0,T.jsxs)("span",{children:[r("usage.cachedTokens")," ",(0,T.jsx)("b",{children:v(k.cached)})]}),(0,T.jsxs)("span",{children:[r("usage.output")," ",(0,T.jsx)("b",{children:v(k.output)})," (",r("usage.reasoning")," ",v(k.reasoning),")"]})]}),(0,T.jsxs)("div",{className:"cg-stat-row cg-muted",children:[(0,T.jsxs)("span",{children:[r("statistics.completed")," ",k.completed]}),(0,T.jsxs)("span",{children:[r("setup.failed")," ",k.failed]}),(0,T.jsxs)("span",{children:[r("statistics.cancelled")," ",k.cancelled]}),(0,T.jsxs)("span",{children:[r("usage.limited")," ",k.limited]})]}),M]})})(),(0,T.jsx)(Xs,{t:r,data:t,disabled:p||a,save:w=>E(!1,w)}),k.requests>0&&(0,T.jsxs)(T.Fragment,{children:[l>1&&(0,T.jsxs)("section",{children:[(0,T.jsx)("h3",{children:r("usage.daily")}),(0,T.jsx)("div",{className:"cg-days",children:t.daily.map(w=>(0,T.jsxs)("div",{children:[(0,T.jsx)("span",{children:w.day.slice(5)}),(0,T.jsx)("progress",{max:L,value:w.total,"aria-label":w.day}),(0,T.jsx)("span",{children:v(w.total)})]},w.day))})]}),(0,T.jsx)(Fs,{t:r,data:t}),(0,T.jsx)("section",{className:"cg-usage-comparison",children:(0,T.jsx)(Qs,{data:t,t:r})})]}),(0,T.jsxs)("div",{className:"cg-row",children:[(0,T.jsx)("small",{className:"cg-muted",children:r("usage.history",30)}),(0,T.jsx)("button",{className:"cg-link",disabled:p||a,onClick:async()=>{await i(r("usage.confirmClear"))&&await E(!0)},children:r("usage.clear")})]})]})]})]})}var B=require("react/jsx-runtime");function Ut(e,t){return t+`

`+e("account.confirmForget")}function qt({t:e,ask:t,state:s,pending:o,active:r,errorCode:i,disabled:a,run:n}){let l=e(o?"account.awaiting":r?"account.connected":s?"account.disconnected":i?"account.unavailable":"account.checking");return(0,B.jsxs)("div",{className:"cg-section",children:[(0,B.jsxs)("div",{className:"cg-row",children:[(0,B.jsxs)("span",{className:"cg-status","data-tone":o?"waiting":r?"on":"off",children:[(0,B.jsx)("i",{}),l]}),(0,B.jsx)("button",{className:"cg-link",disabled:a,onClick:()=>n("status"),children:e("account.refresh")})]}),s?.accountId&&(0,B.jsxs)("div",{className:"cg-muted",children:[e("account.id")," · ",(0,B.jsx)("b",{children:s.accountId})]}),r&&s?(0,B.jsxs)("div",{className:"cg-account-block",children:[(0,B.jsxs)("div",{className:"cg-account",children:[s.prefs?.alias||s.account||e("account.title"),s.prefs?.alias&&s.account&&(0,B.jsxs)("small",{className:"cg-muted",children:[" · ",s.account]})]}),(0,B.jsxs)("div",{className:"cg-secondary",children:[s.business?"ChatGPT Business":e("account.planGranted")," ·"," ",e("account.autoRefresh")]}),s.expires&&(0,B.jsxs)("div",{className:"cg-muted",children:[e("account.expires")," ",new Date(s.expires).toLocaleString(e.locale)]})]}):(0,B.jsx)("p",{className:"cg-secondary",children:e(o?"account.completeSignIn":"account.planDescription")}),s?.adding&&(0,B.jsxs)("p",{children:[e("account.waiting")," · ",s.adding]}),s?.registered&&!r&&!o&&(0,B.jsx)("p",{className:"cg-muted",children:e("account.consentHelp")}),(o||["PLAN_RESIDENCY_RESTRICTED","PLAN_NOT_GRANTED","CONSENT_INCOMPLETE","LOGIN_TIMEOUT","ACCOUNT_MISMATCH","SIGN_IN","RATE_LIMIT"].includes(i??""))&&(0,B.jsxs)("section",{className:"cg-consent",children:[(0,B.jsx)("h3",{children:e("account.troubleshoot")}),(0,B.jsx)("p",{children:e("account.residency")}),(0,B.jsx)("p",{children:e("account.planRequired")}),(0,B.jsxs)("div",{className:"cg-row cg-row-start",children:[(0,B.jsxs)("a",{href:"https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites",target:"_blank",rel:"noopener noreferrer",children:[e("account.sharingHelp")," ↗"]}),(0,B.jsxs)("a",{href:"https://admin.openai.com/external-access?app=dynamic_agent&view=scopes",target:"_blank",rel:"noopener noreferrer",children:[e("account.adminHelp")," ↗"]})]})]},o?"pending":i),(0,B.jsxs)("div",{className:"cg-actions",children:[o?(0,B.jsx)("button",{onClick:()=>n("cancel"),disabled:a,children:e("account.cancelSignIn")}):r?(0,B.jsx)("button",{disabled:a,onClick:async()=>{await t(e("account.confirmLogout"))&&n("logout")},children:e("account.logout")}):(0,B.jsx)("button",{"data-step":"login",disabled:a||!s,className:"cg-main",onClick:()=>n("login"),children:s?.registered?e("account.reconnect"):e("account.signIn")}),(r||s?.registered)&&!o&&(0,B.jsx)("button",{disabled:a,className:"cg-link",onClick:async()=>{await t(Ut(e,s?.accountId??""))&&n("forget")},children:e("account.forget")})]})]})}var ht=require("react"),Y=require("react/jsx-runtime");function Vt({t:e,ask:t,state:s,managing:o,manage:r,run:i,disabled:a,pending:n}){let[l,g]=(0,ht.useState)(""),[p,d]=(0,ht.useState)(""),[c,b]=(0,ht.useState)(""),m=a||n;return s?(0,Y.jsxs)("div",{className:"cg-section cg-dashboard",children:[(0,Y.jsxs)("div",{className:"cg-row",children:[(0,Y.jsx)("h3",{children:e("profiles.title")}),(0,Y.jsx)("button",{"aria-expanded":o,disabled:m,onClick:()=>o?r(!1):i("accounts"),children:e(o?"profiles.hide":"profiles.manage")})]}),o&&(0,Y.jsxs)(Y.Fragment,{children:[(0,Y.jsx)("p",{className:"cg-muted",children:e("profiles.switchHelp")}),s.accounts?.map(h=>{let f=h.id===s.accountId;return(0,Y.jsxs)("div",{className:"cg-entry","data-current":f,children:[(0,Y.jsxs)("div",{className:"cg-row",children:[(0,Y.jsx)("b",{children:h.alias||h.id}),f&&(0,Y.jsx)("span",{className:"cg-recent",children:e("profiles.active")})]}),(0,Y.jsx)("div",{className:"cg-muted",children:[h.alias&&h.id,h.account,h.business&&"Business",!h.connected&&e("profiles.loginRequired")].filter(Boolean).join(" · ")}),p===h.id?(0,Y.jsxs)("form",{className:"cg-actions",onSubmit:v=>{v.preventDefault(),i("rename",!1,h.id,c),d("")},children:[(0,Y.jsx)("input",{"aria-label":e("profiles.alias"),maxLength:48,value:c,onChange:v=>b(v.target.value)}),(0,Y.jsx)("button",{disabled:m,children:e("profiles.save")}),(0,Y.jsx)("button",{type:"button",onClick:()=>d(""),children:e("profiles.cancel")})]}):(0,Y.jsxs)("div",{className:"cg-actions",children:[!f&&(h.connected?(0,Y.jsx)("button",{className:"cg-main",disabled:m,onClick:async()=>{await t(e("profiles.confirmSwitch")+`
`+h.id)&&i("switch",!1,h.id)},children:e("profiles.switch")}):(0,Y.jsx)("button",{disabled:m,onClick:()=>i("reconnect",!1,h.id),children:e("account.reconnect")})),(0,Y.jsx)("button",{disabled:m,onClick:()=>{b(h.alias),d(h.id)},children:e("profiles.editAlias")}),!f&&(0,Y.jsx)("button",{disabled:m,className:"cg-link",onClick:async()=>{await t(Ut(e,h.id))&&i("remove",!1,h.id)},children:e("profiles.remove")})]})]},h.id)}),(0,Y.jsxs)("form",{className:"cg-actions",onSubmit:h=>{h.preventDefault(),i("add",!1,l)},children:[(0,Y.jsx)("input",{value:l,pattern:"[a-z][a-z0-9\\-]{0,47}",required:!0,maxLength:48,onChange:h=>g(h.target.value),"aria-label":e("profiles.newId"),placeholder:e("profiles.example")}),(0,Y.jsx)("button",{disabled:m||!l||l===s.accountId,children:e("profiles.add")})]}),(0,Y.jsx)("p",{className:"cg-muted",children:e("profiles.idRules")})]})]}):null}var bo=require("react");var he=require("react");function bt(e,t){return e?.models.find(s=>s.id===t)??e?.models.find(s=>s.id===e.prefs?.recent[0])??e?.models[0]}var eo={busy:"",error:"",notice:"",chosen:"",query:"",managing:!1};function to(e,t){switch(t.type){case"begin":return{...e,busy:t.op,report:void 0,notice:""};case"end":return{...e,busy:""};case"failed":return{...e,error:t.error,retrySeconds:t.retrySeconds};case"manage":return{...e,managing:t.value};case"chosen":return{...e,chosen:t.value,error:e.error==="MISMATCH"?"":e.error,notice:e.notice==="verified"||e.notice==="tool-verified"?"":e.notice};case"query":case"notice":return{...e,[t.type]:t.value};case"result":{let{op:s,quiet:o,data:r}=t;if(s==="doctor")return{...e,report:r.report,error:""};if(e.state&&(s==="add"||s==="reconnect"))return{...e,state:{...e.state,pending:!!r.adding,adding:r.adding,error:r.adding?void 0:r.error},error:""};let i=r.accountId!==e.state?.accountId||r.connected!==e.state?.connected||s==="logout"||s==="forget",a=r.verified!==void 0?s==="test-tool"?"tool":"text":e.probeKind,n=bt(r,i?"":e.chosen),l=a&&n?.checks?.[a],g=!i&&l&&n?.id===bt(e.state,e.chosen)?.id&&l.at===(r.checkedAt??e.state?.checkedAt),p=(e.notice==="verified"||e.notice==="tool-verified")&&!(g&&l.passed),d=o&&!i&&!r.error&&(e.error==="REVOCATION_UNCONFIRMED"||e.error==="MISMATCH"&&g&&!l.passed);return{...e,state:i||r.checkedAt!==void 0?r:{...r,checkedAt:e.state?.checkedAt},probeKind:g?a:void 0,retrySeconds:r.retrySeconds,managing:e.managing||s==="accounts",report:o&&!i?e.report:void 0,chosen:i?"":e.chosen,query:i?"":e.query,notice:r.verified&&g&&l.passed?s==="test-tool"?"tool-verified":"verified":s==="sync"&&!r.error?"synced":i||p?"":e.notice,error:r.revoked===!1?"REVOCATION_UNCONFIRMED":r.verified===!1&&g&&!l.passed?"MISMATCH":d?e.error:""}}}}var yt=require("react");function so(e,t,s){let o=e?.models,r=e?.prefs,i=(0,yt.useMemo)(()=>bt(e,t),[e,t]),a=(0,yt.useMemo)(()=>ks([...o??[]],r?[...r.favorites,...r.recent]:[]),[o,r]);return{list:(0,yt.useMemo)(()=>{let l=s.trim().toLowerCase();return l?a.filter(g=>(g.name+" "+g.id).toLowerCase().includes(l)):a},[a,s]),selected:i}}var qe=require("react");function oo({requests:e,failures:t,run:s},o,r,i,a){let n=o?.connected,l=o?.pending,g=o?.revision!==void 0,p=(0,qe.useRef)(void 0),d=(0,qe.useRef)("");p.current=o?.revision,d.current=i,(0,qe.useEffect)(()=>(r&&s("status"),()=>{e.dispose()}),[r]),(0,qe.useEffect)(()=>{if(i||!r)return;let c=!1,b;function m(){if(c||document.hidden)return;let v=t.current?Math.min(12e4,5e3*2**Math.min(5,t.current-1)):l?1500:n?Math.max(5e3,Math.min(6e4,(o?.expires??1/0)-Date.now()-12e4)):3e4;clearTimeout(b),b=setTimeout(h,v)}async function h(){c||document.hidden||(clearTimeout(b),await s("status",!0),m())}function f(){clearTimeout(b),!document.hidden&&(e.busy?m():h())}return m(),document.addEventListener("visibilitychange",f),()=>{c=!0,clearTimeout(b),document.removeEventListener("visibilitychange",f)}},[l,i,r,n,o?.expires,o?.accountId,a]),(0,qe.useEffect)(()=>{let c=o?.accountId,b=o?.events===!0;if(!r||!n||l||!c||!g)return;let m,h,f=!1;function v(){clearTimeout(m),h=void 0}function I(E){if(!(f||E===p.current)){if(d.current||e.busy){h=E,clearTimeout(m),m=setTimeout(()=>{h!==void 0&&I(h)},250);return}v(),s("local",!0)}}let y=dt({accountId:c,useSse:b,getRevision:()=>p.current,pollRevision:(E,k)=>pe("revision",E,c,"","",!1,k),onSseRevision:E=>I(E),onPollRevision:()=>s("local",!0),isBusy:()=>!!(d.current||e.busy),onReset:v});return()=>{f=!0,y()}},[r,n,l,o?.accountId,g,o?.events])}var xe=require("react"),Re=require("react/jsx-runtime");function ro(e){let[t,s]=(0,xe.useState)(null),o=(0,xe.useRef)(null),r=(0,xe.useRef)(null),i=(0,xe.useCallback)(l=>{let g=o.current;g&&(o.current=null,s(null),g.resolve(l))},[]),a=(0,xe.useCallback)(l=>(o.current&&(o.current.resolve(!1),o.current=null),new Promise(g=>{let p={message:l,resolve:g};o.current=p,s(p)})),[]);(0,xe.useEffect)(()=>{if(!t)return;r.current?.focus();let l=g=>{g.key==="Escape"&&(g.preventDefault(),i(!1))};return window.addEventListener("keydown",l),()=>window.removeEventListener("keydown",l)},[t,i]),(0,xe.useEffect)(()=>()=>{o.current&&(o.current.resolve(!1),o.current=null)},[]);let n=t?(0,Re.jsx)("div",{className:"cg-modal-backdrop",onClick:l=>{l.target===l.currentTarget&&i(!1)},children:(0,Re.jsxs)("div",{className:"cg-modal",role:"alertdialog","aria-modal":"true","aria-label":e("ui.confirm"),children:[(0,Re.jsx)("p",{children:t.message}),(0,Re.jsxs)("div",{className:"cg-actions cg-modal-actions",children:[(0,Re.jsx)("button",{type:"button",onClick:()=>i(!1),children:e("profiles.cancel")}),(0,Re.jsx)("button",{ref:r,type:"button",className:"cg-main",onClick:()=>i(!0),children:e("ui.confirm")})]})]})}):null;return{ask:a,dialog:n}}function ao(e,t,s=!1){let{t:o,preference:r,language:i}=Ge(t),{ask:a,dialog:n}=ro(o),l="dsh-chatgpt-connect.accounts."+(e?"footer":"panel"),[g,p]=(0,he.useState)(!e),[{state:d,report:c,busy:b,error:m,retrySeconds:h,notice:f,chosen:v,query:I,managing:y},E]=(0,he.useReducer)(to,eo,te=>{try{return{...te,managing:sessionStorage.getItem(l)==="open"}}catch{return te}});(0,he.useEffect)(()=>{try{y?sessionStorage.setItem(l,"open"):sessionStorage.removeItem(l)}catch{}},[y,l]);let k=(0,he.useCallback)(te=>E({type:"manage",value:te}),[]),L=(0,he.useCallback)(te=>E({type:"query",value:te}),[]),w=(0,he.useCallback)(te=>E({type:"chosen",value:te}),[]),M=(0,he.useCallback)(te=>E({type:"notice",value:te}),[]),{list:P,selected:G}=so(d,v,I),x=d?.connected,J=d?.pending,re=m||d?.error,ce=Ns(E,d?.accountId,G?.id,y,w),{run:K}=ce;oo(ce,d,g,b,m);let X=!!b,[le,ve]=(0,he.useState)(),N=d?.accountId,z=N?rt(N,7,d):void 0;(0,he.useEffect)(()=>{if(e||!g||!x||!N||s||z&&le?.key===z&&le.data&&!le.data.recordingIssue)return;let te=new AbortController;return pe("usage-summary",te.signal,N,String(7)).then(me=>{te.signal.aborted||ve({account:N,data:me,key:me.recordingIssue?void 0:z})}).catch(()=>{}),()=>te.abort()},[e,g,x,N,s,z]);let $=x&&le?.account===N?le?.data:void 0,ae=x&&le?.account===N?le?.key:void 0;return{t:o,ask:a,confirmDialog:n,usage:$,usageKey:ae,setStats:ve,managing:y,manage:k,state:d,language:i,preference:r,disabled:X,active:x,pending:J,busy:b,run:K,batch:ce.batch,expanded:g,expand:p,notice:f,errorCode:re,retrySeconds:h,query:I,filter:L,list:P,selected:G,choose:w,tell:M,report:c}}var Se=require("react");var U=require("react/jsx-runtime");function io({state:e,t,ask:s,disabled:o,batch:r}){let[i,a]=(0,Se.useState)(new Set),[n,l]=(0,Se.useState)("text"),[g,p]=(0,Se.useState)(!1),[d,c]=(0,Se.useState)(),b=(0,Se.useRef)(null);(0,Se.useEffect)(()=>()=>b.current?.abort(),[]);let m=us(e.models,i,n,g),h=d?.status==="running",f=t("batch.maximum",m.maximum);async function v(){if(!e.checkContext||!m.maximum||b.current||!await s(f+" "+t("batch.confirm")))return;let y=b.current=new AbortController,E=0,k=m.ids.length;c({count:E,total:k,status:"running"});let L=await r(m,e.checkContext,y.signal,w=>{E=w,c({count:E,total:k,status:"running"})});b.current=null,c({count:E,total:k,status:L?"done":"stopped"})}let I={completed:t("statistics.completed"),limited:t("usage.limited"),failed:t("setup.failed"),cancelled:t("statistics.cancelled")};return(0,U.jsxs)("section",{className:"cg-section cg-capabilities",children:[(0,U.jsx)("h3",{children:t("batch.title")}),(0,U.jsxs)("small",{className:"cg-secondary",children:[t("batch.description")," ",e.checkHost&&" · DSH "+e.checkHost]}),(0,U.jsx)("div",{className:"cg-table",children:(0,U.jsxs)("table",{children:[(0,U.jsx)("thead",{children:(0,U.jsx)("tr",{children:[t("batch.model"),t("batch.image"),t("batch.context"),t("batch.text"),t("batch.tool"),t("batch.observed")].map(y=>(0,U.jsx)("th",{scope:"col",className:y===t("batch.context")?"cg-num":void 0,children:y},y))})}),(0,U.jsx)("tbody",{children:e.models.map(y=>(0,U.jsxs)("tr",{children:[(0,U.jsx)("th",{scope:"row",children:(0,U.jsxs)("label",{className:"cg-model-check",children:[(0,U.jsx)("input",{type:"checkbox",disabled:o,checked:i.has(y.id),onChange:E=>{let k=new Set(i);E.target.checked?k.add(y.id):k.delete(y.id),a(k),c(void 0)}}),(0,U.jsxs)("span",{children:[(0,U.jsx)("span",{children:y.name}),(0,U.jsx)("small",{children:y.id})]})]})}),(0,U.jsx)("td",{children:y.declaredImage?y.image?t("batch.declared"):t("batch.noReader"):t("batch.unspecified")}),(0,U.jsx)("td",{className:"cg-num",children:y.context?.toLocaleString(t.locale)??"—"}),["text","tool"].map(E=>{let k=y.checks?.[E];return(0,U.jsx)("td",{children:k?(0,U.jsxs)(U.Fragment,{children:[(0,U.jsx)("span",{className:k.passed?"cg-good":"cg-alert",children:k.passed?t("catalog.passed"):t("catalog.mismatch")}),(0,U.jsx)("small",{children:new Date(k.at).toLocaleString(t.locale)})]}):t("catalog.untested")},E)}),(0,U.jsx)("td",{children:y.observed?(0,U.jsxs)(U.Fragment,{children:[I[y.observed.outcome],(0,U.jsx)("small",{children:new Date(y.observed.at).toLocaleString(t.locale)})]}):"—"})]},y.id))})]})}),(0,U.jsxs)("div",{className:"cg-batch-bar",children:[(0,U.jsxs)("div",{className:"cg-actions",children:[(0,U.jsxs)("select",{"aria-label":t("batch.type"),disabled:o,value:n,onChange:y=>{l(y.target.value==="tool"?"tool":"text"),c(void 0)},children:[(0,U.jsx)("option",{value:"text",children:t("batch.text")}),(0,U.jsx)("option",{value:"tool",children:t("batch.tool")})]}),(0,U.jsxs)("label",{className:"cg-inline-label",children:[(0,U.jsx)("input",{type:"checkbox",checked:g,disabled:o,onChange:y=>{p(y.target.checked),c(void 0)}}),t("batch.again")]})]}),(0,U.jsxs)("div",{className:"cg-actions",children:[!h&&(0,U.jsx)("small",{className:"cg-muted",children:f}),d&&(0,U.jsxs)("span",{className:"cg-muted",role:"status",children:[d.status==="running"?t("diagnostics.working"):d.status==="done"?t("statistics.completed"):t("batch.stopped")," ","· ",d.count,"/",d.total]}),h?(0,U.jsx)("button",{onClick:()=>b.current?.abort(),children:t("profiles.cancel")}):(0,U.jsx)("button",{disabled:o||!m.maximum||!e.checkContext,onClick:()=>{v()},children:t("batch.start")})]})]})]})}var j=require("react/jsx-runtime");function no({changes:e,t}){if(!e)return null;let s=o=>[o.context?.toLocaleString(t.locale)??"—",o.efforts.join("/")||"—",o.defaultEffort??"—",o.image?t("diagnostics.images"):t("catalog.text")].join(" · ");return(0,j.jsxs)("section",{className:"cg-tune",children:[(0,j.jsxs)("h3",{children:[t("catalog.changes")," · +",e.added.length," / −",e.removed.length," / Δ",e.changed.length]}),e.added.length>0&&(0,j.jsxs)("p",{children:[t("catalog.added")," · ",e.added.join(", ")]}),e.removed.length>0&&(0,j.jsxs)("p",{children:[t("catalog.removed")," · ",e.removed.join(", ")]}),e.changed.length>0&&(0,j.jsx)("small",{children:t("catalog.fields")}),e.changed.map(({before:o,after:r})=>(0,j.jsxs)("div",{className:"cg-compare",children:[(0,j.jsx)("b",{children:r.id}),(0,j.jsxs)("small",{children:[s(o)," → ",s(r)]})]},r.id))]})}function Le(e,t){return[e.context?.toLocaleString(t.locale)??t("catalog.defaultContext"),e.effort??t("catalog.defaultEffort")].join(" · ")}function xt({model:e,t,detailed:s=!1}){return(0,j.jsxs)("div",{className:s?"cg-section cg-probes cg-probe-panel":"cg-probes",children:[s&&(0,j.jsxs)(j.Fragment,{children:[(0,j.jsx)("strong",{children:e.name}),(0,j.jsxs)("dl",{className:"cg-kv",children:[(0,j.jsx)("dt",{children:t("catalog.title")}),(0,j.jsxs)("dd",{children:[e.image?t("catalog.multimodal"):t("catalog.text")," ·"," ",e.efforts.join(" / ")||"—"]}),(0,j.jsx)("dt",{children:t("catalog.defaults")}),(0,j.jsx)("dd",{children:Le({context:e.limit,effort:e.defaultEffort},t)}),(0,j.jsx)("dt",{children:t("catalog.effective")}),(0,j.jsx)("dd",{children:Le({context:e.context,effort:e.effort??e.defaultEffort},t)})]}),(0,j.jsx)("small",{className:"cg-muted",children:t("catalog.checks")})]}),(0,j.jsx)("div",{className:"cg-probe-line",children:["text","tool"].map(o=>{let r=e.checks?.[o];return(0,j.jsxs)("small",{className:r?r.passed?"cg-good":"cg-alert":"cg-unchecked",children:[t(o==="text"?"catalog.response":"catalog.tool")," ·"," ",r?r.passed?t("catalog.passed"):t("catalog.mismatch"):t("catalog.untested"),r&&s&&" · "+new Date(r.at).toLocaleString(t.locale)]},o)})})]})}function kt({model:e,saved:t,t:s}){let o=Fe(e,t);return o.valid?null:(0,j.jsx)("small",{className:"cg-alert",children:o.missing?s("catalog.missing"):[o.contextConflict&&s("catalog.changedContext")+" ("+t.context+" → "+(e?.limit??"—")+")",o.effortConflict&&s("catalog.unsupportedEffort")+": "+t.effort].filter(Boolean).join(" · ")})}function co({state:e,t,ask:s,run:o,disabled:r}){return e.incompatible?.length?(0,j.jsxs)("section",{className:"cg-tune",children:[(0,j.jsxs)("h3",{className:"cg-alert",children:[t("catalog.review")," · ",e.incompatible.length]}),e.incompatible.map(i=>{let a=e.models.find(l=>l.id===i.model),n=Fe(a,i);return(0,j.jsxs)("div",{className:"cg-compare",children:[(0,j.jsx)("strong",{children:i.model}),(0,j.jsx)(kt,{model:a,saved:i,t}),(0,j.jsxs)("small",{children:[Le(i,t)," →"," ",a?Le(n.options,t):t("catalog.remove")]}),(0,j.jsx)("button",{disabled:r||e.error==="STALE",onClick:async()=>{await s(t("catalog.removeInvalid"))&&o("repair",!1,i.model)},children:t("catalog.keepCompatible")})]},i.model)})]}):null}var be=require("react/jsx-runtime");function lo({t:e,ask:t,selected:s,disabled:o,state:r,choose:i,tell:a,run:n}){return(0,be.jsxs)(be.Fragment,{children:[(0,be.jsx)("h3",{children:e("models.testTitle")}),(0,be.jsx)("p",{className:"cg-secondary",children:e("models.testCost")}),(0,be.jsxs)("div",{className:"cg-actions",children:[(0,be.jsx)("select",{"aria-label":e("models.testModel"),disabled:o,value:s?.id,onChange:l=>{i(l.target.value),a("")},children:r.models.map(l=>(0,be.jsx)("option",{value:l.id,children:l.name},l.id))}),(0,be.jsx)("button",{disabled:o,"data-step":"test",className:"cg-main",onClick:async()=>{await t(e("models.confirmResponse"))&&n("test")},children:e("models.testResponse")}),(0,be.jsx)("button",{disabled:o||!s,onClick:async()=>{await t(e("models.confirmTool"))&&n("test-tool")},children:e("models.testTool")})]}),s&&(0,be.jsx)(xt,{model:s,t:e,detailed:!0})]})}var se=require("react/jsx-runtime");function Et(e){let t={minContext:e.get("minimum")?Number(e.get("minimum")):void 0,image:e.has("needsImage")||void 0,verifiedTool:e.has("needsTool")||void 0,preferredEffort:e.get("preferred")||void 0,priority:e.get("priority")||void 0};return Object.values(t).some(s=>s!==void 0)?t:void 0}function wt({t:e,value:t,efforts:s}){return(0,se.jsxs)("fieldset",{className:"cg-requirements",children:[(0,se.jsx)("legend",{children:e("pick.requirements")}),(0,se.jsxs)("div",{className:"cg-actions",children:[(0,se.jsxs)("label",{children:[e("models.minContext"),(0,se.jsx)("input",{type:"number",min:1,max:Number.MAX_SAFE_INTEGER,name:"minimum",defaultValue:t?.minContext})]}),(0,se.jsxs)("label",{children:[e("pick.priority"),(0,se.jsxs)("select",{"aria-label":e("pick.priority"),name:"priority",defaultValue:t?.priority??"",children:[(0,se.jsx)("option",{value:"",children:e("presets.default")}),(0,se.jsx)("option",{value:"speed",children:e("pick.speed")}),(0,se.jsx)("option",{value:"success",children:e("pick.success")})]})]}),(0,se.jsxs)("label",{children:[e("pick.preferred"),(0,se.jsxs)("select",{"aria-label":e("pick.preferred"),name:"preferred",defaultValue:t?.preferredEffort??"",children:[(0,se.jsx)("option",{value:"",children:e("presets.default")}),[...new Set([...s,...t?.preferredEffort?[t.preferredEffort]:[]])].map(o=>(0,se.jsx)("option",{children:o},o))]})]}),(0,se.jsxs)("label",{children:[(0,se.jsx)("input",{type:"checkbox",name:"needsImage",defaultChecked:t?.image}),e("pick.needsImage")]}),(0,se.jsxs)("label",{children:[(0,se.jsx)("input",{type:"checkbox",name:"needsTool",defaultChecked:t?.verifiedTool}),e("pick.needsTool")]})]})]})}var We=require("react");var F=require("react/jsx-runtime"),uo=(0,We.memo)(function({list:t,t:s,ask:o,state:r,disabled:i,choose:a,tell:n,run:l}){return(0,F.jsxs)("div",{className:"cg-list",children:[t.map(g=>(0,F.jsxs)("div",{children:[(0,F.jsxs)("div",{className:"cg-row",children:[(0,F.jsx)("button",{disabled:i,className:"cg-model",onClick:()=>{a(g.id),n(""),l("recent",!1,g.id)},children:(0,F.jsx)("b",{children:g.name})}),r.prefs?.recent.includes(g.id)&&(0,F.jsx)("small",{className:"cg-recent",children:s("models.recent")}),(0,F.jsx)("button",{className:"cg-star",disabled:i,"aria-pressed":!!r.prefs?.favorites.includes(g.id),"aria-label":s("models.favorite")+" "+g.name,onClick:()=>l(r.prefs?.favorites.includes(g.id)?"unfavorite":"favorite",!1,g.id),children:r.prefs?.favorites.includes(g.id)?"★":"☆"})]}),(0,F.jsx)("div",{className:"cg-muted",children:[g.id,g.image?s("models.images"):s("models.text"),g.context?s("models.tokens",g.context):null,g.efforts.join(" / ")].filter(Boolean).join(" · ")}),(0,F.jsx)(xt,{model:g,t:s}),(0,F.jsx)(Zo,{label:s("models.settings")+(g.cap||g.effort?" · "+s("models.custom"):""),children:()=>(0,F.jsx)(Qo,{m:g,state:r,t:s,ask:o,disabled:i,run:l})})]},g.id)),!t.length&&(0,F.jsx)("p",{children:s("models.noMatch")})]})});function Qo({m:e,state:t,t:s,ask:o,disabled:r,run:i}){let[a,n]=(0,We.useState)(!1),l=JSON.stringify([t.accountId,e.id,e.limit,e.cap,e.effort,e.efforts]),[g,p]=(0,We.useState)(l);return!a&&g!==l&&p(l),(0,F.jsxs)("form",{onChange:()=>n(!0),onSubmit:async d=>{d.preventDefault();let c=d.currentTarget,b=new FormData(c),m=d.nativeEvent.submitter?.getAttribute("name")==="save",h=String(b.get("name")??"").trim();if(m&&!h){c.querySelector('input[name="name"]')?.focus();return}if(m&&t.presets?.some(v=>v.name===h)&&!await o(s("models.replacePreset")))return;await i(m?"preset":"configure",!1,e.id,JSON.stringify({name:m?h:void 0,requirements:m?Et(b):void 0,description:m&&String(b.get("description")??"").trim()||void 0,context:b.get("cap")?Number(b.get("cap")):void 0,effort:b.get("effort")||void 0}))&&(n(!1),p(l))},children:[e.limit&&(0,F.jsxs)("label",{children:[s("models.context"),(0,F.jsx)("input",{name:"cap",type:"number",min:"1",max:e.limit,placeholder:String(e.limit),defaultValue:e.cap,disabled:r})]}),e.efforts.length>0&&(0,F.jsxs)("label",{children:[s("models.effort"),(0,F.jsxs)("select",{name:"effort",defaultValue:e.effort??"",disabled:r,children:[(0,F.jsxs)("option",{value:"",children:[s("models.default")," ",e.defaultEffort]}),e.efforts.map(d=>(0,F.jsx)("option",{value:d,children:d},d))]})]}),(0,F.jsx)("button",{type:"submit",disabled:r,children:s("models.apply")}),(0,F.jsx)("button",{type:"button",disabled:r,onClick:async d=>{let c=d.currentTarget.form;await i("configure",!1,e.id,"{}")&&(n(!1),c?.reset())},children:s("models.reset")}),(0,F.jsxs)("label",{children:[s("models.presetName"),(0,F.jsx)("input",{name:"name",maxLength:Ne.nameLength,disabled:r})]}),(0,F.jsxs)("label",{className:"cg-description",children:[s("models.description"),(0,F.jsx)("input",{name:"description",maxLength:Ne.descriptionLength,disabled:r})]}),(0,F.jsx)(wt,{t:s,efforts:e.efforts}),(0,F.jsx)("button",{disabled:r,name:"save",type:"submit",children:s("models.savePreset")})]},g)}function Zo({label:e,children:t}){let[s,o]=(0,We.useState)(!1);return(0,F.jsxs)("details",{className:"cg-tune",onToggle:s?void 0:r=>{r.currentTarget.open&&o(!0)},children:[(0,F.jsx)("summary",{children:e}),s&&t()]})}var Ve=require("react");var Ye=require("react");var _=require("react/jsx-runtime");function er({preset:e,stats:t,state:s,t:o,ask:r,run:i,disabled:a}){let[n,l]=(0,Ye.useState)(),[g,p]=(0,Ye.useState)(e.model),d=s.models.find(v=>v.id===e.model),c=s.models.find(v=>v.id===g),b=Fe(c,e),m=d&&$e(d,e),h=(0,Ye.useMemo)(()=>m&&!e.requirements?[]:pt(s.models,t,e.requirements?.priority??"success",e).filter(v=>v.m.id!==e.model).slice(0,3),[s.models,t,e,m]),f=v=>{p(e.model),l(v)};return(0,_.jsxs)("div",{className:"cg-compare",children:[(0,_.jsx)("b",{children:e.name}),e.description&&(0,_.jsx)("small",{className:"cg-secondary",children:e.description}),(0,_.jsxs)("small",{className:"cg-muted",children:[e.model," · ",Le(e,o)]}),(0,_.jsx)(kt,{model:d,saved:e,t:o}),(!m||e.requirements)&&(0,_.jsxs)("div",{className:"cg-alternatives",children:[!m&&(0,_.jsx)("small",{className:"cg-alert",children:o("pick.incompatible")}),(0,_.jsx)("small",{className:"cg-muted",children:o("pick.alternatives")}),h.length>0&&(0,_.jsx)("div",{className:"cg-alt-buttons",children:h.map(({m:v,a:I,effortMatch:y,limitedEvidence:E})=>(0,_.jsxs)("button",{disabled:a,onClick:()=>{p(v.id),l("edit")},children:[v.name," · n=",I.n,y?" · "+e.requirements?.preferredEffort:"",E?" *":""]},v.id))}),!h.length&&(0,_.jsx)("small",{className:"cg-muted",children:o("pick.none")}),h.some(v=>v.limitedEvidence)&&(0,_.jsxs)("small",{className:"cg-muted",children:["* ",o("pick.caution")]})]}),d&&m&&(0,_.jsxs)("small",{className:"cg-muted",children:[o("presets.preview")," ·"," ",Le({context:d.cap,effort:d.effort},o)," →"," ",Le(e,o)]}),(0,_.jsxs)("div",{className:"cg-actions",children:[(0,_.jsx)("button",{disabled:a||!m,onClick:()=>{i("configure",!1,e.model,JSON.stringify({context:e.context,effort:e.effort}))},children:o("presets.apply")}),(0,_.jsx)("button",{disabled:a,onClick:()=>f("edit"),children:o("presets.edit")}),(0,_.jsx)("button",{disabled:a||s.presets?.length===Ne.count,onClick:()=>f("copy"),children:o("presets.duplicate")}),(0,_.jsx)("button",{disabled:a,className:"cg-link",onClick:async()=>{await r(o("presets.confirmDelete"))&&i("delete-preset",!1,e.model,e.name)},children:o("presets.delete")})]}),n&&(0,_.jsxs)("form",{onSubmit:async v=>{if(v.preventDefault(),!c)return;let I=new FormData(v.currentTarget),y=String(I.get("name")).trim();if(!y||!b.valid&&!await r(o("presets.confirmDefaults")))return;await i("edit-preset",!1,c.id,JSON.stringify({source:e.name,requirements:Et(I),copy:n==="copy",name:y,description:String(I.get("description")).trim()||void 0,context:I.get("cap")?Number(I.get("cap")):void 0,effort:I.get("effort")||void 0}))&&l(void 0)},children:[(0,_.jsxs)("label",{children:[o("presets.saveAs"),(0,_.jsx)("input",{name:"name",required:!0,pattern:".*\\S.*",maxLength:Ne.nameLength,defaultValue:n==="copy"?"":e.name})]}),(0,_.jsxs)("label",{className:"cg-description",children:[o("presets.description"),(0,_.jsx)("input",{name:"description",maxLength:Ne.descriptionLength,defaultValue:e.description})]}),(0,_.jsxs)("label",{children:[o("presets.target"),(0,_.jsxs)("select",{value:g,onChange:v=>p(v.target.value),children:[!d&&(0,_.jsx)("option",{disabled:!0,value:e.model,children:e.model}),s.models.map(v=>(0,_.jsx)("option",{value:v.id,children:v.name},v.id))]})]}),c?.limit&&(0,_.jsxs)("label",{children:[o("presets.limit"),(0,_.jsx)("input",{type:"number",name:"cap",min:1,max:c.limit,defaultValue:b.options.context,placeholder:String(c.limit)},g)]}),!!c?.efforts.length&&(0,_.jsxs)("label",{children:[o("presets.effort"),(0,_.jsxs)("select",{name:"effort",defaultValue:b.options.effort??"",children:[(0,_.jsx)("option",{value:"",children:o("presets.default")}),c.efforts.map(v=>(0,_.jsx)("option",{children:v},v))]},g)]}),(0,_.jsx)(wt,{t:o,value:e.requirements,efforts:Array.from(new Set(s.models.flatMap(v=>v.efforts)))}),g!==e.model&&(0,_.jsx)(kt,{model:c,saved:e,t:o}),(0,_.jsx)("button",{disabled:a||!c,type:"submit",children:o(n==="copy"?"presets.saveCopy":"presets.saveChanges")}),(0,_.jsx)("button",{type:"button",disabled:a,onClick:()=>l(void 0),children:o("presets.close")})]},n)]})}function po(e){let t=(0,Ye.useMemo)(()=>ut(e.usage?.workloads??[]),[e.usage]),{state:s,t:o}=e;if(!s.presets?.length)return null;let r=s.presets.filter(i=>!s.models.some(a=>a.id===i.model&&$e(a,i))).length;return(0,_.jsxs)("section",{className:"cg-tune cg-presets",children:[(0,_.jsxs)("h3",{children:[o("presets.title")," · ",s.presets.length,"/",Ne.count,r>0&&" · "+o("presets.review")+r]}),(0,_.jsx)("p",{className:"cg-secondary",children:o("presets.warning")}),s.presets.map(i=>(0,_.jsx)(er,{stats:t,preset:i,...e},i.name))]})}var V=require("react/jsx-runtime");function go({t:e,ask:t,state:s,active:o,disabled:r,run:i,batch:a,query:n,filter:l,list:g,usage:p,selected:d,choose:c,tell:b}){let[m,h]=(0,Ve.useState)(!1),[f,v]=(0,Ve.useState)(""),[I,y]=(0,Ve.useState)(""),E=(0,Ve.useMemo)(()=>new Map(p?.models.map(L=>[L.model,L])),[p?.models]),k=(0,Ve.useMemo)(()=>Es(g,p,m,Number(f),I,E),[g,p,m,f,I,E]);return s?o?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsxs)("div",{className:"cg-models-header",children:[(0,V.jsxs)("div",{className:"cg-row",children:[(0,V.jsxs)("h3",{children:[e("models.title")," · ",s.models.length]}),(0,V.jsx)("button",{disabled:r,"data-step":"sync",onClick:()=>i("sync"),children:e("models.sync")})]}),s.updated&&(0,V.jsxs)("div",{className:"cg-muted",children:[e("models.updated")," ",new Date(s.updated).toLocaleString(e.locale)]})]}),(0,V.jsx)(no,{changes:s.changes,t:e}),(0,V.jsx)(co,{state:s,run:i,t:e,ask:t,disabled:r}),s.models.length>0?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsxs)("div",{className:"cg-models-toolbar",children:[(0,V.jsx)("input",{value:n,type:"search","aria-label":e("models.search"),placeholder:e("models.search"),onChange:L=>l(L.target.value)}),(0,V.jsxs)("section",{className:"cg-tune",children:[(0,V.jsxs)("div",{className:"cg-row cg-row-start",children:[(0,V.jsxs)("h3",{children:[e("models.filters")," · ",k.length,"/",s.models.length]}),(0,V.jsx)("small",{className:"cg-muted",children:e("models.period")})]}),(0,V.jsxs)("form",{onSubmit:L=>L.preventDefault(),children:[(0,V.jsx)("button",{type:"button","aria-pressed":m,onClick:()=>h(!m),children:e("models.imagesOnly")}),(0,V.jsxs)("label",{children:[e("models.minContext"),(0,V.jsx)("input",{type:"number",min:0,value:f,onChange:L=>v(L.target.value)})]}),(0,V.jsxs)("label",{children:[e("models.observed")," ",p&&e("usage.days",p.days),(0,V.jsxs)("select",{value:I,onChange:L=>y(L.target.value),children:[(0,V.jsx)("option",{value:"",children:e("models.all")}),(0,V.jsx)("option",{value:"errors",children:e("models.errors")}),(0,V.jsx)("option",{value:"clean",children:e("models.clean")}),(0,V.jsxs)("option",{value:"fast",children:[e("models.fastest")," (n ≥ 3)"]}),(0,V.jsxs)("option",{value:"speed",children:[e("models.throughput")," (n ≥ 3)"]})]})]}),(0,V.jsx)("button",{type:"button",className:"cg-link",onClick:()=>{h(!1),v(""),y("")},children:e("models.clear")})]})]}),(0,V.jsx)("p",{className:"cg-note",children:e("models.order")})]}),(0,V.jsx)(uo,{list:k,t:e,ask:t,state:s,disabled:r,choose:c,tell:b,run:i}),(0,V.jsx)("section",{className:"cg-probe-section",children:(0,V.jsx)(lo,{t:e,ask:t,selected:d,disabled:r,state:s,choose:c,tell:b,run:i})}),(0,V.jsx)(io,{state:s,t:e,ask:t,disabled:r,batch:a})]}):(0,V.jsx)("p",{className:"cg-secondary",children:e("models.empty")}),(0,V.jsx)(Bs,{t:e,state:s,usage:p}),(0,V.jsx)(po,{usage:p,state:s,run:i,t:e,ask:t,disabled:r})]}):(0,V.jsx)("p",{className:"cg-muted",children:e("account.disconnected")}):null}var mo=require("react");var et={name:"@0disoft/dsh-chatgpt-connect",version:"0.51.0",type:"module",engines:{node:">=22.18",dsh:">=0.2.2-rc.5"},scripts:{test:"node --test test/*.test.ts","sync:hosts":"node scripts/matrix.mjs --write",check:"tsc --noEmit && node scripts/matrix.mjs",upgrades:"node scripts/upgrades.mjs","release:check":"node scripts/release.mjs","test:keyring":"node --test test/account.test.ts test/registry.test.ts","inspect:dsh":"node src/inspect.ts",build:"tsc -p tsconfig.build.json && node scripts/client.mjs",bundle:"npm run build && npm pack --ignore-scripts",smoke:"npm run bundle && node scripts/smoke.mjs",verify:"npm run check && npm test && npm run inspect:dsh && npm run smoke",auth:"node src/plugin/cli.ts",models:"node src/plugin/cli.ts models","test:web":"npm run bundle && node scripts/browser.mjs",lifecycle:"node scripts/lifecycle.mjs","verify:release":"npm run verify && npm run lifecycle && npm run verify:browser","verify:browser":"node scripts/browser.mjs","verify:browser:determinism":"node scripts/browser.mjs && node scripts/browser.mjs",doctor:"node src/plugin/cli.ts doctor","test:model":"node src/plugin/cli.ts test","benchmark:usage":"npm run build && node scripts/usage-benchmark.mjs",benchmark:"npm run build && node --expose-gc scripts/benchmark.mjs"},devDependencies:{"@deepseek-ai/dsh-authorization":"0.2.2-rc.5","@deepseek-ai/dsh-credentials":"0.2.2-rc.5","@deepseek-ai/dsh-llm":"0.2.2-rc.5","@types/node":"^24.19.5","@types/react":"^18.3.32","@types/semver":"^7.8.0",esbuild:"^0.28.2","playwright-core":"^1.66.0",prettier:"^3.10.2",typescript:"^7.0.2"},main:"./dist/index.js",icon:"./icon.svg",files:["icon.svg","locale/en.json","docs/es.md","docs/fr.md","docs/hi.md","docs/ko.md","docs/zh-Hans.md","dist/*.js","dist/hosts.json","cordis.patch.yml"],dsh:{bundle:{patch:"./cordis.patch.yml"},client:{platform:"web",inject:["@deepseek-ai/dsh-client-ui-settings","@deepseek-ai/dsh-client-ui-settings-models"]}},peerDependencies:{"@deepseek-ai/dsh-llm":">=0.2.2-rc.5"},peerDependenciesMeta:{"@deepseek-ai/dsh-llm":{optional:!0}},dependencies:{"@napi-rs/keyring":"2.1.2","eventsource-parser":"4.1.3",jose:"6.3.1",semver:"^7.8.6"},bin:{"dsh-chatgpt-connect":"./dist/cli.js"},exports:{".":"./dist/index.js","./client":"./dist/client.js","./locale/en.json":"./locale/en.json","./package.json":"./package.json"},description:"Connect a ChatGPT account to DeepSeek Harness with browser sign-in, model discovery and streamed tool calls.",license:"MIT",author:"0disoft",repository:{type:"git",url:"git+https://github.com/0disoft/dsh-chatgpt-connect.git"},homepage:"https://github.com/0disoft/dsh-chatgpt-connect#readme",bugs:{url:"https://github.com/0disoft/dsh-chatgpt-connect/issues"},publishConfig:{access:"public",tag:"latest"},keywords:["dsh","deepseek-harness","chatgpt"]};var H=require("react/jsx-runtime");function zt({t:e,retrySeconds:t,errorCode:s,notice:o,busy:r}){let i=s&&ue(Error(s));return(0,H.jsx)("div",{"aria-live":"polite",children:i?(0,H.jsxs)("p",{className:"cg-alert",children:[(0,H.jsx)("b",{children:i})," · ",e(fe[i]),t&&(i==="RATE_LIMIT"||i==="SERVER")?e("diagnostics.retry",t):null]}):o?(0,H.jsx)("p",{className:"cg-good",children:e(o==="tool-verified"?"diagnostics.toolPassed":o==="verified"?"diagnostics.responsePassed":"diagnostics.synced")}):r?(0,H.jsx)("p",{children:e("diagnostics.working")}):null})}var sr={unknown:"trace.unknown",entered:"trace.entered",failed:"trace.failed",received:"trace.received",delivered:"trace.delivered"};function fo({t:e,disabled:t,run:s,pending:o,report:r}){let[i,a]=(0,mo.useState)(""),{labels:n,statuses:l,support:g}=os(e),p={login:e("diagnostics.signIn"),images:e("diagnostics.images"),switching:e("diagnostics.switching")};async function d(){try{await navigator.clipboard.writeText(JSON.stringify({version:et.version,...r},null,2)),a("ok")}catch{a("failed")}}return(0,H.jsxs)("div",{className:"cg-section",children:[(0,H.jsxs)("div",{className:"cg-row",children:[(0,H.jsx)("h3",{children:e("diagnostics.title")}),(0,H.jsx)("button",{"data-step":"doctor",disabled:t||o,onClick:()=>{a(""),s("doctor")},children:e("diagnostics.run")})]}),(0,H.jsx)("p",{className:"cg-secondary",children:e("diagnostics.description")}),r&&(0,H.jsxs)("div",{"aria-live":"polite",children:[(r.environment||r.harness)&&(0,H.jsxs)("div",{className:"cg-diag-meta",children:[r.environment&&(0,H.jsxs)("span",{children:["ChatGPT Connect ",et.version," · ",r.environment.os," ",r.environment.arch," · Node ",r.environment.node]}),r.harness&&(0,H.jsxs)("span",{children:["DSH LLM ",r.harness.version," ·"," ",g[r.harness.status]??r.harness.status]})]}),r.temporaryStorage!==void 0&&(0,H.jsx)("p",{className:r.temporaryStorage?"cg-secondary":"cg-alert",children:e(r.temporaryStorage?"trace.tempOk":"trace.tempFail")}),(0,H.jsxs)("div",{className:"cg-review-trace",children:[(0,H.jsx)("strong",{children:e("trace.title")}),(0,H.jsxs)("p",{children:[r.reviewTrace?.mode&&r.reviewTrace.mode+" · ",r.reviewTrace?.exposed&&e("trace.exposed")+" · ",e(sr[r.reviewTrace?.step??"unknown"])]})]}),(0,H.jsx)("div",{className:"cg-diag-list",children:Object.keys(n).map(c=>(0,H.jsxs)("div",{className:"cg-row cg-check",children:[(0,H.jsx)("span",{className:"cg-secondary",children:n[c]}),(0,H.jsxs)("span",{className:r.checks[c]==="ok"?"cg-good":r.checks[c]==="failed"?"cg-alert":"cg-muted",children:[l[r.checks[c]],c==="models"&&r.count!==void 0?" · "+r.count:""]})]},c))}),r.features&&(0,H.jsxs)(H.Fragment,{children:[(0,H.jsx)("h3",{className:"cg-diag-sub",children:e("diagnostics.features")}),(0,H.jsx)("div",{className:"cg-diag-list",children:Object.keys(p).map(c=>(0,H.jsxs)("div",{className:"cg-row cg-feature",children:[(0,H.jsx)("span",{className:"cg-secondary",children:p[c]}),(0,H.jsx)("span",{className:r.features?.[c]?"cg-good":"cg-muted",children:r.features?.[c]?e("diagnostics.available"):e("diagnostics.unavailable")})]},c))})]}),r.error&&(0,H.jsxs)("p",{className:"cg-alert",children:[(0,H.jsx)("b",{children:r.error})," · ",e(fe[r.error])]}),(0,H.jsxs)("div",{className:"cg-actions",style:{marginTop:10},children:[(0,H.jsx)("button",{onClick:d,children:e("diagnostics.copy")}),(0,H.jsx)("span",{className:"cg-muted",role:"status",children:i==="ok"?e("diagnostics.copied"):i==="failed"?e("diagnostics.clipboard"):null})]})]})]})}var vo=`.cgpc {
  --cg-fg-2: color-mix(in srgb, currentColor 76%, transparent);
  --cg-muted: color-mix(in srgb, currentColor 60%, transparent);
  --cg-hairline: color-mix(in srgb, currentColor 11%, transparent);
  --cg-border-control: var(
    --dsw-alias-border-default,
    color-mix(in srgb, currentColor 16%, transparent)
  );
  --cg-tint: color-mix(in srgb, currentColor 3.5%, transparent);
  --cg-tint-strong: color-mix(in srgb, currentColor 6%, transparent);
  --cg-hover: var(
    --dsw-alias-interactive-bg-hover,
    color-mix(in srgb, currentColor 8%, transparent)
  );
  --cg-input-bg: var(
    --dsw-alias-bg-input,
    color-mix(in srgb, currentColor 5%, transparent)
  );
  --cg-surface: var(--dsw-alias-bg-base, Canvas);
  --cg-accent: var(--dsw-alias-brand-primary, #3b82f6);
  --cg-success: #10b981;
  --cg-success-fg: color-mix(in srgb, currentColor 42%, var(--cg-success));
  --cg-warning: #d97706;
  --cg-warning-fg: color-mix(in srgb, currentColor 45%, #f59e0b);
  --cg-warning-bg: color-mix(in srgb, #f59e0b 10%, transparent);
  --cg-radius: var(--dsw-radius-md, 8px);
  --cg-radius-sm: 6px;
  --cg-radius-lg: var(--dsw-radius-lg, 12px);
  display: grid;
  gap: 16px;
  min-width: 0;
  grid-template-columns: minmax(0, 1fr);
  padding: 6px 2px 28px;
  font-size: 14px;
  line-height: 1.6;
  color: inherit;
  overflow-wrap: anywhere;
}
.cgpc[data-compact="true"] {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid var(--cg-hairline);
}
.cgpc strong,
.cgpc b {
  font-weight: 600;
}
.cgpc p {
  margin: 0;
}
.cgpc :is(p, li) {
  max-inline-size: 66ch;
  line-height: 1.6;
}
.cgpc:lang(ko) :is(p, li),
.cgpc:lang(zh) :is(p, li) {
  max-inline-size: 46em;
  word-break: keep-all;
}
.cgpc small {
  font-weight: 400;
  font-size: 13px;
  line-height: 1.55;
}
.cgpc h3 {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  font-weight: 650;
  letter-spacing: -0.01em;
  text-align: start;
}

/* Header & language switcher */
.cgpc .cg-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px 14px;
  flex-wrap: wrap;
}
.cgpc .cg-brand {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}
.cgpc .cg-brand strong {
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.02em;
}
.cgpc .cg-version {
  font-size: 12px;
  color: var(--cg-muted);
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-row,
.cgpc .cg-actions,
.cgpc .cg-lang,
.cgpc .cg-status {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.cgpc .cg-row {
  justify-content: space-between;
}
.cgpc .cg-row-start {
  justify-content: flex-start;
  gap: 10px 18px;
}

/* Controls: quiet tonal fill, minimal border noise, unified height */
.cgpc button,
.cgpc input,
.cgpc select {
  font: inherit;
  font-size: 13.5px;
  line-height: 1.35;
  min-height: 34px;
  box-sizing: border-box;
  border: 1px solid var(--cg-border-control);
  border-radius: var(--cg-radius);
  background: var(--cg-input-bg);
  color: inherit;
  padding: 6px 11px;
  min-width: 0;
  max-width: 100%;
  transition:
    background-color 0.14s ease,
    border-color 0.14s ease,
    color 0.14s ease,
    opacity 0.14s ease;
}
.cgpc input[type="checkbox"] {
  min-height: 0;
  padding: 0;
  width: auto;
  border: 0;
  background: transparent;
  accent-color: var(--cg-accent);
}
.cgpc input:focus,
.cgpc select:focus {
  border-color: var(--cg-accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--cg-accent) 20%, transparent);
  outline: none;
}
.cgpc button {
  cursor: pointer;
  font-weight: 500;
  background: transparent;
  border-color: var(--cg-border-control);
}
.cgpc button:hover:not(:disabled) {
  background: var(--cg-hover);
}
.cgpc button[aria-pressed="true"] {
  background: var(--cg-tint-strong);
  border-color: color-mix(in srgb, currentColor 28%, transparent);
  font-weight: 600;
}
.cgpc button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.cgpc button.cg-main {
  background: var(--dsw-alias-button-primary-fill, #1d4ed8);
  color: var(--dsw-alias-label-primary-inverted, #fff);
  border-color: transparent;
  font-weight: 600;
}
.cgpc button.cg-main:hover:not(:disabled) {
  background: var(--dsw-alias-button-primary-hover, #1e40af);
  border-color: transparent;
}
.cgpc button.cg-link {
  min-height: 0;
  background: none;
  border-color: transparent;
  padding: 3px 0;
  font-size: 13px;
  color: var(--cg-fg-2);
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-color: color-mix(in srgb, currentColor 35%, transparent);
}
.cgpc button.cg-link:hover:not(:disabled) {
  background: none;
  border-color: transparent;
  color: inherit;
  text-decoration-color: currentColor;
}
.cgpc button.cg-disclosure {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  width: fit-content;
  min-height: 0;
  border: 0;
  background: transparent;
  padding: 4px 0;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: inherit;
}
.cgpc button.cg-disclosure:hover:not(:disabled) {
  background: transparent;
  color: var(--cg-fg-2);
}
.cgpc button.cg-disclosure span[aria-hidden="true"] {
  font-size: 11px;
  color: var(--cg-muted);
}

/* Language & segmented range toggles: pure tonal fill, no borders */
.cgpc .cg-lang {
  gap: 2px;
}
.cgpc .cg-lang button,
.cgpc .cg-lang button[aria-pressed="true"],
.cgpc .cg-lang button:hover:not(:disabled) {
  min-height: 28px;
  font-size: 12px;
  border: 0;
  padding: 4px 8px;
  border-radius: var(--cg-radius-sm);
}
.cgpc .cg-lang button {
  color: var(--cg-muted);
  background: transparent;
}
.cgpc .cg-lang button:hover:not(:disabled) {
  color: inherit;
  background: var(--cg-hover);
}
.cgpc .cg-lang button[aria-pressed="true"] {
  background: var(--cg-tint-strong);
  color: inherit;
  font-weight: 600;
}

/* Tabs: clean underline rail, zero box borders */
.cgpc .cg-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  border-bottom: 1px solid var(--cg-hairline);
}
.cgpc .cg-tabs [role="tab"],
.cgpc .cg-tabs [role="tab"]:hover:not(:disabled),
.cgpc .cg-tabs [role="tab"][aria-selected="true"] {
  flex: 0 1 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 36px;
  border: 0;
  border-bottom: 2px solid transparent;
  border-radius: 0;
  margin-bottom: -1px;
  padding: 6px 2px 9px;
  font-size: 13.5px;
  background: transparent;
}
.cgpc .cg-tabs [role="tab"] {
  color: var(--cg-muted);
  font-weight: 500;
}
.cgpc .cg-tabs [role="tab"]:hover:not(:disabled) {
  color: var(--cg-fg-2);
}
.cgpc .cg-tabs [role="tab"][aria-selected="true"] {
  color: inherit;
  font-weight: 650;
  border-bottom-color: currentColor;
}
.cgpc .cg-favorites-count {
  font-size: 12px;
  color: var(--cg-muted);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-tab-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  flex-shrink: 0;
}
.cgpc .cg-tab-dot[data-tone="on"] {
  background: var(--cg-success);
}
.cgpc .cg-tab-dot[data-tone="waiting"],
.cgpc .cg-tab-dot[data-tone="warn"] {
  background: var(--cg-warning);
}

/* Section rhythm: tight inside groups, generous between sections */
.cgpc .cg-tabpanel {
  display: grid;
  gap: 0;
  min-width: 0;
  grid-template-columns: minmax(0, 1fr);
  padding-top: 6px;
}
.cgpc .cg-section {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
}
.cgpc .cg-tabpanel > :is(section, .cg-section):not(:first-child),
.cgpc .cg-usage > section,
.cgpc .cg-advisor > .cg-review-stats,
.cgpc .cg-advisor > .cg-history,
.cgpc .cg-history > section {
  margin-block-start: 30px;
}
.cgpc .cg-probe-section,
.cgpc .cg-capabilities,
.cgpc .cg-pick,
.cgpc .cg-presets {
  margin-block-start: 30px;
}
.cgpc .cg-usage-comparison {
  display: grid;
  gap: 10px;
}
.cgpc .cg-models-header {
  display: grid;
  gap: 4px;
}
.cgpc .cg-models-toolbar {
  display: grid;
  gap: 10px;
  margin-block-start: 14px;
}
.cgpc .cg-models-toolbar input[type="search"] {
  width: 100%;
}

/* Text tones */
.cgpc .cg-secondary {
  color: var(--cg-fg-2);
}
.cgpc .cg-muted {
  font-size: 13px;
  color: var(--cg-muted);
  word-break: keep-all;
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-alert,
.cgpc .cg-good {
  font-size: 13px;
  font-weight: 550;
}
.cgpc .cg-alert {
  color: var(--cg-warning-fg);
}
.cgpc p.cg-alert {
  background: var(--cg-warning-bg);
  padding: 8px 12px;
  border-radius: var(--cg-radius-sm);
  color: inherit;
}
.cgpc .cg-good {
  color: var(--cg-success-fg);
}
.cgpc .cg-unchecked {
  color: var(--cg-muted);
}

/* Status & Account */
.cgpc .cg-status {
  font-size: 13.5px;
  font-weight: 600;
  gap: 7px;
}
.cgpc .cg-status i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--cg-muted);
  flex-shrink: 0;
}
.cgpc .cg-status[data-tone="on"] i {
  background: var(--cg-success);
}
.cgpc .cg-status[data-tone="waiting"] i {
  background: var(--cg-warning);
}
.cgpc .cg-account-block {
  display: grid;
  gap: 3px;
}
.cgpc .cg-account {
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.015em;
  line-height: 1.4;
}
.cgpc .cg-account small {
  font-weight: 400;
  font-size: 13px;
}
.cgpc .cg-section .cg-actions {
  margin-top: 4px;
}
.cgpc .cg-consent {
  display: grid;
  gap: 6px;
  padding: 12px 14px;
  border-radius: var(--cg-radius-sm);
  background: var(--cg-warning-bg);
  font-size: 13px;
  margin-top: 4px;
}
.cgpc .cg-consent a {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* Setup checklist: un-bulleted aligned rows */
.cgpc .cg-steps {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
}
.cgpc .cg-steps ul {
  list-style: none;
  padding: 0;
  margin: 2px 0;
  display: grid;
  gap: 4px;
}
.cgpc .cg-steps li {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 13.5px;
  color: var(--cg-fg-2);
  padding: 2px 0;
}
.cgpc .cg-steps li::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
  transform: translateY(-1px);
  background: var(--cg-muted);
  opacity: 0.6;
}
.cgpc .cg-steps li[data-tone="ok"] {
  color: inherit;
}
.cgpc .cg-steps li[data-tone="ok"]::before {
  background: var(--cg-success);
  opacity: 1;
}
.cgpc .cg-steps li[data-tone="warn"] {
  color: var(--cg-warning-fg);
}
.cgpc .cg-steps li[data-tone="warn"]::before {
  background: var(--cg-warning);
  opacity: 1;
}
.cgpc .cg-steps > button {
  justify-self: start;
  margin-top: 2px;
}
.cgpc .cg-note {
  font-size: 13px;
  color: var(--cg-muted);
}

/* Profile accounts */
.cgpc .cg-dashboard {
  grid-template-columns: minmax(0, 1fr);
}
.cgpc .cg-dashboard input {
  flex: 1 1 160px;
}
.cgpc .cg-dashboard .cg-actions button {
  font-size: 13px;
  padding: 5px 10px;
}
.cgpc .cg-entry {
  display: grid;
  gap: 4px;
  padding: 10px 0;
  min-width: 0;
}
.cgpc .cg-entry + .cg-entry {
  border-top: 1px solid var(--cg-hairline);
}
.cgpc .cg-entry[data-current="true"] {
  background: color-mix(in srgb, var(--cg-success) 7%, transparent);
  padding: 10px 12px;
  border-radius: var(--cg-radius-sm);
  border-top: 0;
}
.cgpc .cg-entry[data-current="true"] + .cg-entry {
  border-top: 0;
}
.cgpc .cg-recent {
  font-size: 12px;
  font-weight: 550;
  color: var(--cg-muted);
}

/* Model list & rows */
.cgpc .cg-list {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  max-height: 28rem;
  overflow: auto;
  gap: 2px;
  padding: 0;
  margin-top: 10px;
}
.cgpc .cg-list > div {
  display: grid;
  gap: 3px;
  padding: 11px 10px;
  border-radius: var(--cg-radius-sm);
  transition: background-color 0.12s ease;
}
.cgpc .cg-list > div:hover {
  background: var(--cg-tint);
}
.cgpc .cg-list > p {
  padding: 10px 0;
  color: var(--cg-muted);
}
.cgpc .cg-list .cg-muted {
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-model,
.cgpc .cg-star {
  min-height: 0;
  padding: 0;
  border: 0;
  background: transparent;
}
.cgpc .cg-model {
  text-align: left;
  margin-right: auto;
  font-size: 14px;
  overflow-wrap: anywhere;
}
.cgpc .cg-model:hover:not(:disabled) {
  background: transparent;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.cgpc .cg-star {
  font-size: 17px;
  line-height: 1;
  color: var(--cg-muted);
  padding: 2px 4px;
  border-radius: var(--cg-radius-sm);
}
.cgpc .cg-star[aria-pressed="true"] {
  color: #f59e0b;
  background: transparent;
  border-color: transparent;
}

/* Subsections & forms */
.cgpc .cg-tune,
.cgpc .cg-probe-section,
.cgpc .cg-history,
.cgpc .cg-split,
.cgpc .cg-pick,
.cgpc .cg-breakdown,
.cgpc .cg-presets,
.cgpc .cg-usage,
.cgpc .cg-review-stats {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
}
.cgpc .cg-tune summary {
  cursor: pointer;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--cg-fg-2);
  margin-top: 2px;
  user-select: none;
  width: fit-content;
}
.cgpc .cg-tune summary:hover {
  color: inherit;
}
.cgpc .cg-tune form {
  display: flex;
  align-items: end;
  flex-wrap: wrap;
  gap: 8px 10px;
  margin: 4px 0 0;
}
.cgpc .cg-tune label:not(.cg-inline-label):not(.cg-model-check):not(.cg-history-override):not(.cg-history-filter):not(.cg-extra) {
  display: grid;
  gap: 4px;
  font-size: 12px;
  color: var(--cg-fg-2);
  min-width: 0;
  max-width: 100%;
}
.cgpc .cg-tune input:not([type="checkbox"]) {
  width: 120px;
}
.cgpc .cg-tune input[type="checkbox"],
.cgpc .cg-advisor .cg-extra input[type="checkbox"] {
  width: auto;
  flex: none;
  margin: 0;
}
.cgpc .cg-tune select {
  max-width: 100%;
}
.cgpc .cg-tune .cg-description {
  flex: 1 1 180px;
}
.cgpc .cg-tune .cg-description input {
  width: 100%;
}
.cgpc .cg-inline-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--cg-fg-2);
  cursor: pointer;
}
.cgpc .cg-list .cg-tune form {
  padding: 10px 12px;
  margin-top: 6px;
  border-radius: var(--cg-radius-sm);
  background: var(--cg-tint);
}

/* Probe summary & KV grid */
.cgpc .cg-probes {
  display: grid;
  gap: 6px;
}
.cgpc .cg-probes .cg-probe-line {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: flex-start;
  gap: 4px 18px;
}
.cgpc .cg-probe-panel {
  margin-top: 4px;
  padding: 10px 0 2px;
  border-top: 1px solid var(--cg-hairline);
}
.cgpc .cg-kv {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 3px 16px;
  margin: 0;
  font-size: 13px;
}
.cgpc .cg-kv dt {
  color: var(--cg-muted);
}
.cgpc .cg-kv dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
}

/* Select / input common */
.cgpc select {
  flex: 1 1 160px;
}
.cgpc optgroup,
.cgpc option {
  background: Canvas;
  color: CanvasText;
}
.cgpc :focus-visible {
  outline: 2px solid var(--cg-accent);
  outline-offset: 2px;
}
.cgpc [aria-live]:empty {
  display: none;
}

/* Tables: clean padding, muted headers, subtle zebra tone */
.cgpc .cg-table {
  max-height: 24rem;
  overflow: auto;
  border-radius: var(--cg-radius-sm);
}
.cgpc .cg-table table {
  width: 100%;
  table-layout: auto;
  border-spacing: 0;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-table :is(th, td) {
  text-align: start;
  vertical-align: top;
  padding: 9px 10px;
}
.cgpc .cg-table .cg-num {
  text-align: end;
  white-space: nowrap;
}
.cgpc .cg-table thead {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--cg-surface);
}
.cgpc .cg-table thead th {
  font-size: 12px;
  font-weight: 550;
  color: var(--cg-muted);
  background: var(--cg-tint-strong);
  padding-block: 8px;
  white-space: nowrap;
}
.cgpc .cg-table tbody tr:nth-child(even) {
  background: var(--cg-tint);
}
.cgpc .cg-table tbody th {
  min-width: 140px;
  max-width: 220px;
  font-weight: 550;
}
.cgpc .cg-table small {
  display: block;
  font-size: 12px;
  color: var(--cg-muted);
  font-weight: 400;
}
.cgpc .cg-model-check {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
}
.cgpc .cg-model-check input[type="checkbox"] {
  margin-top: 3px;
  flex-shrink: 0;
}
.cgpc .cg-model-check > span {
  display: grid;
  min-width: 0;
}
.cgpc .cg-capabilities .cg-batch-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
  padding-top: 4px;
}
.cgpc .cg-capabilities .cg-batch-bar select {
  flex: 0 1 auto;
}

/* Usage metrics & progress */
.cgpc .cg-usage,
.cgpc .cg-review-stats {
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-metrics {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 28px;
  padding: 12px 14px;
  border-radius: var(--cg-radius-sm);
  background: var(--cg-tint);
}
.cgpc .cg-metrics div {
  display: grid;
  gap: 2px;
  align-content: start;
}
.cgpc .cg-metrics small {
  font-size: 12px;
  line-height: 1.3;
  color: var(--cg-muted);
}
.cgpc .cg-metrics b {
  font-size: 16px;
  line-height: 1.3;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-split {
  gap: 6px;
  padding: 10px 14px;
  border-radius: var(--cg-radius-sm);
  background: var(--cg-tint);
}
.cgpc .cg-split-bar {
  display: flex;
  height: 6px;
  border-radius: 999px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 12%, transparent);
}
.cgpc .cg-split-main {
  background: var(--cg-accent);
  height: 100%;
}
.cgpc .cg-split-advisor {
  background: var(--cg-success);
  height: 100%;
}

/* Styled flat progress bars (budget & daily tokens) */
.cgpc progress {
  appearance: none;
  -webkit-appearance: none;
  width: 100%;
  max-width: 100%;
  height: 6px;
  border: 0;
  border-radius: 999px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 12%, transparent);
}
.cgpc progress::-webkit-progress-bar {
  background: color-mix(in srgb, currentColor 12%, transparent);
  border-radius: 999px;
}
.cgpc progress::-webkit-progress-value {
  background: var(--cg-accent);
  border-radius: 999px;
}
.cgpc progress::-moz-progress-bar {
  background: var(--cg-accent);
  border-radius: 999px;
}
.cgpc .cg-progress-row {
  display: grid;
  grid-template-columns: minmax(115px, 160px) minmax(60px, 1fr) auto;
  align-items: center;
  gap: 12px;
  font-size: 13px;
}
.cgpc .cg-progress-row b {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-days {
  max-height: 210px;
  overflow: auto;
  display: grid;
  gap: 6px;
}
.cgpc .cg-days div {
  display: grid;
  align-items: center;
  grid-template-columns: 44px minmax(0, 1fr) minmax(48px, auto);
  gap: 12px;
  font-size: 12.5px;
  color: var(--cg-fg-2);
}
.cgpc .cg-days div span:last-child {
  text-align: end;
  font-variant-numeric: tabular-nums;
}

/* Comparison / list item blocks: open whitespace + left rail, no card boxes */
.cgpc .cg-compare {
  display: grid;
  gap: 6px;
  padding: 12px 0;
  overflow-wrap: anywhere;
}
.cgpc .cg-compare + .cg-compare {
  border-top: 1px solid var(--cg-hairline);
  padding-top: 16px;
}
.cgpc .cg-stat-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 20px;
  font-size: 13px;
  color: var(--cg-fg-2);
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-stat-row b {
  color: inherit;
  font-weight: 600;
}
.cgpc .cg-usage .cg-tune form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 14px;
}
.cgpc .cg-usage .cg-tune input:not([type="checkbox"]) {
  width: 100%;
}
.cgpc .cg-usage .cg-tune form button {
  grid-column: 1 / -1;
  justify-self: start;
}
.cgpc .cg-latency {
  display: grid;
  gap: 2px;
}
.cgpc .cg-latency > div {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2px 12px;
  font-size: 12.5px;
  padding-block: 2px;
}
.cgpc .cg-latency small {
  font-size: 12.5px;
  color: var(--cg-muted);
}
.cgpc .cg-latency b {
  font-weight: 550;
  color: var(--cg-fg-2);
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-export-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

/* Diagnostics */
.cgpc .cg-diag-meta {
  display: grid;
  gap: 2px;
  font-size: 12.5px;
  color: var(--cg-muted);
  margin-bottom: 10px;
}
.cgpc .cg-diag-list {
  display: grid;
  gap: 2px;
}
.cgpc .cg-check,
.cgpc .cg-feature {
  padding: 5px 8px;
  border-radius: 4px;
  font-size: 13.5px;
}
.cgpc .cg-check:nth-child(even),
.cgpc .cg-feature:nth-child(even) {
  background: var(--cg-tint);
}
.cgpc .cg-diag-sub {
  margin-top: 16px;
  margin-bottom: 4px;
  font-size: 13px;
  font-weight: 650;
}

/* Recommendations & Presets */
.cgpc .cg-pick-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  gap: 10px 12px;
}
.cgpc .cg-pick-controls label {
  flex: 1 1 140px;
}
.cgpc .cg-pick-controls select {
  width: 100%;
}
.cgpc .cg-candidate {
  display: grid;
  gap: 5px;
  padding: 12px 0;
  min-width: 0;
}
.cgpc .cg-candidate + .cg-candidate {
  border-top: 1px solid var(--cg-hairline);
  padding-top: 16px;
}
.cgpc .cg-alternatives {
  display: grid;
  gap: 6px;
  min-width: 0;
  margin-top: 2px;
}
.cgpc .cg-alt-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.cgpc .cg-requirements {
  flex-basis: 100%;
  min-width: 0;
  border: 0;
  margin: 4px 0 0;
  padding: 8px 0 0;
}
.cgpc legend {
  padding: 0;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--cg-fg-2);
}
.cgpc .cg-requirements input[type="checkbox"] {
  margin-inline-end: 6px;
}
.cgpc .cg-requirements label:has(input[type="checkbox"]) {
  display: flex;
  align-items: center;
}
.cgpc .cg-pick select,
.cgpc .cg-requirements select {
  max-width: 100%;
}

/* Transfer */
.cgpc .cg-transfer fieldset {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  min-width: 0;
  border: 0;
  padding: 12px 14px;
  border-radius: var(--cg-radius-sm);
  background: var(--cg-tint);
  margin: 0;
}
.cgpc .cg-transfer hr {
  width: 100%;
  border: 0;
  border-top: 1px solid var(--cg-hairline);
  margin: 2px 0;
}
.cgpc .cg-transfer :is(input, select, button) {
  max-width: 100%;
  white-space: normal;
}
.cgpc .cg-transfer {
  grid-template-columns: minmax(0, 1fr);
  overflow-wrap: anywhere;
}

/* Advisor */
.cgpc .cg-advisor {
  margin-block-start: 24px;
}
.cgpc .cg-review-today {
  display: inline-block;
  margin-inline-start: 8px;
  font-size: 12.5px;
  font-weight: 400;
  color: var(--cg-muted);
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-advisor .cg-review-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  margin: 4px 0 0;
}
.cgpc .cg-review-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: end;
  gap: 10px 14px;
}
.cgpc .cg-review-budget .cg-review-fields {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.cgpc .cg-review-form label {
  font-size: 12.5px;
  color: var(--cg-fg-2);
}
.cgpc .cg-review-form select,
.cgpc .cg-review-form input[type="number"] {
  width: 100%;
}
.cgpc .cg-review-budget,
.cgpc .cg-review-dual,
.cgpc .cg-review-extras {
  display: grid;
  gap: 8px;
}
.cgpc .cg-review-dual {
  padding: 12px 14px;
  border-radius: var(--cg-radius-sm);
  background: var(--cg-tint);
}
.cgpc .cg-review-budget {
  padding-top: 6px;
}
.cgpc .cg-dual-pairs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}
.cgpc .cg-dual-pairs button {
  min-height: 28px;
  padding: 3px 9px;
  font-size: 12px;
}
.cgpc .cg-dual-summary {
  margin: 0;
  font-size: 13px;
}
.cgpc .cg-review-save {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 10px 16px;
  padding-top: 4px;
}
.cgpc .cg-review-save label {
  flex: 1 1 200px;
}
.cgpc .cg-review-save button {
  padding-inline: 22px;
}
.cgpc .cg-review-help {
  display: grid;
  gap: 6px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--cg-hairline);
  font-size: 13px;
  color: var(--cg-fg-2);
}
.cgpc .cg-review-help h3 {
  font-size: 13px;
  color: inherit;
}
.cgpc .cg-review-help ul {
  padding-inline-start: 1.25em;
  margin: 0;
  display: grid;
  gap: 4px;
}
.cgpc .cg-advisor .cg-extra {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  color: inherit;
  cursor: pointer;
}
.cgpc .cg-advisor .cg-extra input {
  margin: 0;
}

/* Advisor stats table */
.cgpc .cg-review-stats table {
  width: 100%;
  border-spacing: 0;
  font-size: 13px;
  border-radius: var(--cg-radius-sm);
  overflow: hidden;
}
.cgpc .cg-review-stats thead th {
  font-size: 12px;
  font-weight: 550;
  color: var(--cg-muted);
  padding: 7px 10px;
  text-align: end;
}
.cgpc .cg-review-stats tbody :is(th, td) {
  padding: 7px 10px;
  text-align: end;
}
.cgpc .cg-review-stats tbody th {
  text-align: start;
  color: var(--cg-fg-2);
  font-weight: 400;
}
.cgpc .cg-review-stats tbody tr:nth-child(odd) {
  background: var(--cg-tint);
}
.cgpc .cg-review-stats small {
  display: block;
  color: var(--cg-muted);
  font-size: 12.5px;
  margin-top: 2px;
}

/* Advisor history */
.cgpc .cg-history {
  overflow-wrap: anywhere;
}
.cgpc .cg-history-counts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  font-size: 13px;
  color: var(--cg-fg-2);
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-history-counts b {
  color: inherit;
  font-weight: 600;
}
.cgpc .cg-history-filter,
.cgpc .cg-tune label.cg-history-filter {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
  font-size: 13px;
  color: var(--cg-fg-2);
}
.cgpc .cg-history-filter select {
  flex: 0 1 180px;
}
.cgpc .cg-history-item {
  display: grid;
  gap: 5px;
  padding: 12px 0;
}
.cgpc .cg-history-item + .cg-history-item {
  border-top: 1px solid var(--cg-hairline);
  padding-top: 14px;
}
.cgpc .cg-history-item time {
  font-size: 12px;
  color: var(--cg-muted);
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-history-override,
.cgpc .cg-tune label.cg-history-override {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
  color: var(--cg-fg-2);
}
.cgpc .cg-history-override select {
  flex: 0 1 auto;
  min-height: 30px;
  padding: 4px 8px;
  font-size: 12.5px;
}

/* Modal */
.cgpc .cg-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.52);
}
.cgpc .cg-modal {
  width: min(440px, 100%);
  display: grid;
  gap: 16px;
  padding: 20px 22px;
  border-radius: var(--cg-radius-lg);
  border: 1px solid var(--cg-border-control);
  background: var(--cg-surface);
  color: var(--dsw-alias-label-primary, CanvasText);
  white-space: pre-line;
}
.cgpc .cg-modal-actions {
  justify-content: flex-end;
}
.cgpc .cg-dock-preference {
  font-size: 13px;
  color: var(--cg-fg-2);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  width: fit-content;
}
.cgpc button[data-step]:focus {
  outline: 2px solid var(--cg-accent);
  outline-offset: 3px;
}

@media (max-width: 520px) {
  .cgpc .cg-progress-row {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 4px 10px;
  }
  .cgpc .cg-progress-row progress {
    grid-column: 1 / -1;
    order: 3;
  }
  .cgpc .cg-usage .cg-tune form,
  .cgpc .cg-review-fields,
  .cgpc .cg-review-budget .cg-review-fields {
    grid-template-columns: minmax(0, 1fr);
  }
}

.cgpc .cg-review-preview {
  margin-top: 6px;
  line-height: 1.6;
  max-width: 70ch;
}
.cgpc .cg-review-preview p {
  margin: 2px 0;
}
.cgpc .cg-review-budget input[inputmode="numeric"] {
  width: 7ch;
  box-sizing: content-box;
}

.cgpc .cg-pair-scroll {
  overflow-x: auto;
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-pair-scroll table {
  width: 100%;
  border-collapse: collapse;
  line-height: 1.55;
}
.cgpc .cg-pair-scroll :is(th, td) {
  text-align: start;
  vertical-align: top;
  padding: 6px 8px 6px 0;
  overflow-wrap: anywhere;
  min-width: 6ch;
}
.cgpc .cg-pair-scroll tbody tr:nth-child(odd) {
  background: color-mix(in srgb, currentColor 4%, transparent);
}
.cgpc .cg-pair-scroll :is(small, button) {
  display: block;
}
`;var O=require("react/jsx-runtime"),rr=["slots","locale"];function ar(e){function t(s,o,r={}){e.slots.inject(s,()=>e.slots.register({name:s,id:"chatgpt-connect",...r},o))}t("settings.section",()=>(0,O.jsx)(ho,{host:e.locale}),{label:()=>"ChatGPT",order:15}),t("settings.section.icon",ir),t("conversation.input.model.options",s=>(0,O.jsx)(Ts,{...s,host:e.locale})),t("conversation.input.dock",s=>(0,O.jsx)(ds,{...s,host:e.locale},s.sessionId)),t("settings.models.footer",()=>(0,O.jsx)(ho,{compact:!0,host:e.locale}))}function ir({size:e=18}){return(0,O.jsx)("svg",{"aria-hidden":"true",width:e,height:e,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",children:(0,O.jsx)("path",{d:"M8 13a5 5 0 0 0 7.6.6l4-4a5 5 0 0 0-7-7l-2.2 2.2M16 11a5 5 0 0 0-7.6-.6l-4 4a5 5 0 0 0 7 7l2.2-2.2"})})}function ho({compact:e=!1,host:t}){je("panel",vo);let[s,o]=(0,bo.useState)("account"),r=ao(e,t,s==="usage"),{t:i,expanded:a,expand:n,disabled:l,language:g,preference:p,state:d,active:c,pending:b,usage:m}=r,h=c?d?.prefs?.favorites.length??0:0,f=!!m?.alerts.length||!!m?.recordingIssue||!!m?.progress.some(y=>y.stage>=50&&y.stage<100),v=[["account",i("ui.tabAccount")],["models",i("ui.tabModels")],["advisor",i("advisor.title")],["usage",i("ui.tabUsage")]];function I(y,E){o(y==="doctor"?"usage":y==="sync"||y==="test"?"models":"account"),setTimeout(()=>{let L=E?.querySelector(`button[data-step="${y}"]`);L?.focus(),L?.scrollIntoView({block:"center"})},0)}return(0,O.jsxs)("section",{className:"cgpc",lang:i.locale,"data-compact":e,children:[(0,O.jsxs)("div",{className:"cg-header",children:[(0,O.jsxs)("div",{className:"cg-brand",children:[(0,O.jsx)("strong",{children:"ChatGPT Connect"}),(0,O.jsxs)("small",{className:"cg-version",children:["v",et.version]})]}),e?(0,O.jsxs)("div",{className:"cg-actions cg-compact-summary",children:[d&&(0,O.jsx)("small",{className:"cg-muted",children:c?[d.prefs?.alias||d.accountId,`★ ${d.prefs?.favorites.length??0}`,d.advisor?`${i("advisor.title")}: ${d.advisor}`:null].filter(Boolean).join(" · "):i("account.disconnected")}),(0,O.jsx)("button",{className:"cg-link",disabled:l,"aria-expanded":a,onClick:()=>n(!a),children:i(a?"ui.collapse":"ui.manage")})]}):(0,O.jsxs)("div",{className:"cg-lang",children:[(0,O.jsx)("button",{"aria-pressed":!p,onClick:()=>g(void 0),children:i("ui.auto")}),Object.entries(ts).map(([y,E])=>(0,O.jsx)("button",{lang:y,"aria-pressed":p===y,onClick:()=>g(Me(y)),children:E},E))]})]}),a&&e&&(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)(qt,{...r}),(0,O.jsx)(Vt,{...r},d?.accountId),(0,O.jsx)(zt,{...r})]}),a&&!e&&(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)(zt,{...r}),s!=="usage"&&!!m?.alerts.length&&(0,O.jsxs)("p",{className:"cg-alert",role:"status",children:[i("usage.reached")," ·"," ",m.alerts.map(y=>Ke(i)[y]).join(", ")]}),(0,O.jsx)("div",{className:"cg-tabs",role:"tablist","aria-label":"ChatGPT Connect",children:v.map(([y,E])=>(0,O.jsxs)("button",{type:"button",role:"tab","aria-selected":s===y,onClick:()=>o(y),children:[y==="account"&&(c||b)&&(0,O.jsx)("span",{className:"cg-tab-dot","aria-hidden":"true","data-tone":b?"waiting":"on"}),y==="advisor"&&d?.advisor&&(0,O.jsx)("span",{className:"cg-tab-dot","aria-hidden":"true","data-tone":"on"}),y==="usage"&&f&&(0,O.jsx)("span",{className:"cg-tab-dot","aria-hidden":"true","data-tone":"warn"}),(0,O.jsx)("span",{children:E}),y==="models"&&h>0&&(0,O.jsxs)("span",{className:"cg-favorites-count","aria-hidden":"true",children:["★ ",h]})]},y))}),s==="account"&&(0,O.jsxs)("div",{role:"tabpanel",className:"cg-tabpanel",children:[(0,O.jsx)(qt,{...r}),(0,O.jsx)(zs,{...r,onJump:I}),(0,O.jsx)(Vt,{...r},d?.accountId),c&&d?.accountId&&(0,O.jsx)(Vs,{account:d.accountId,...r},"transfer:"+d.accountId)]}),s==="models"&&(0,O.jsx)("div",{role:"tabpanel",className:"cg-tabpanel",children:(0,O.jsx)(go,{...r},"models:"+d?.accountId)}),s==="advisor"&&(0,O.jsx)("div",{role:"tabpanel",className:"cg-tabpanel",children:(0,O.jsx)(Us,{...r,onOpenModels:()=>o("models")})}),s==="usage"&&(0,O.jsxs)("div",{role:"tabpanel",className:"cg-tabpanel",children:[c&&d?.accountId&&(0,O.jsx)(Zs,{account:d.accountId,...r},"usage:"+d.accountId),(0,O.jsx)(fo,{...r})]})]}),r.confirmDialog]})}
;return module.exports}});
