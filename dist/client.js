window.__ModuleLoader__.load({id:"@0disoft/dsh-chatgpt-connect",factory:require=>{var module={exports:{}};var exports=module.exports;
"use strict";var Tt=Object.defineProperty;var wo=Object.getOwnPropertyDescriptor;var Eo=Object.getOwnPropertyNames;var No=Object.prototype.hasOwnProperty;var Co=(e,t)=>{for(var s in t)Tt(e,s,{get:t[s],enumerable:!0})},So=(e,t,s,o)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of Eo(t))!No.call(e,a)&&a!==s&&Tt(e,a,{get:()=>t[a],enumerable:!(o=wo(t,a))||o.enumerable});return e};var To=e=>So(Tt({},"__esModule",{value:!0}),e);var ca={};Co(ca,{apply:()=>ia,inject:()=>ra});module.exports=To(ca);function Wt(e){return(e.status==="complete"||e.status==="partial")&&!e.feedback.some(t=>t.stage===e.stage&&t.text.trim())?"missed":e.status}var Ee=require("react");var At=[1,7,30],Ao=At.map(String);function Yt(e=Date.now(),t=0){return new Date(e-t*864e5).toISOString().slice(0,10)}function It(){let e=Reflect.get(globalThis,"dshDesktopBoot");return typeof e?.ready=="function"&&typeof e?.failed=="function"}function Ae(e){let t=new Headers(e.headers);return It()&&t.set("x-chatgpt-desktop","1"),fetch("./chatgpt-connect/settings",{...e,headers:t})}async function ot(e,t,s){t.throwIfAborted();let o=new AbortController,a=AbortSignal.any([t,o.signal]),i=setTimeout(()=>o.abort(Error("TIMEOUT")),e==="revision"?3e4:e==="test-tool"||e==="test"?18e4:9e4);try{return await s(a)}catch(c){throw a.throwIfAborted(),c}finally{clearTimeout(i)}}function Jt(){let e;return{get busy(){return!!e},start(t){if(!(e&&(t||!e.quiet)))return e?.controller.abort(),e={controller:new AbortController,quiet:t},e.controller.signal},finish(t){return t!==e?.controller.signal?!1:(e=void 0,!0)},dispose(){e?.controller.abort(),e=void 0}}}async function Xt(e,t,s,o=12e3){let a=AbortSignal.any([t,AbortSignal.timeout(o)]);for(;!a.aborted;){try{let r=await s(a);if(!a.aborted&&r.accountId===e)return r}catch(r){if(!a.aborted&&(!(r instanceof Error)||!["UNAVAILABLE","SESSION_CHANGED"].includes(r.message))&&!(r instanceof TypeError))throw r}if(a.aborted)break;await new Promise(r=>{function i(){clearTimeout(c),a.removeEventListener("abort",i),r()}let c=setTimeout(i,250);a.addEventListener("abort",i,{once:!0})})}throw t.throwIfAborted(),Error("SESSION_CHANGED")}function Io(e){return e===401||e===403?"AUTH":e===404||e===503?"UNAVAILABLE":e===429?"RATE_LIMIT":e===504?"TIMEOUT":"SERVER"}async function at(e){if(e.status===404||!e.headers.get("content-type")?.includes("application/json"))throw Error("UNAVAILABLE");let t;try{t=await e.json()}catch{throw Error(e.ok?"MALFORMED_RESPONSE":"UNAVAILABLE")}if(!e.ok){let s=t&&typeof t=="object"&&typeof t.error=="string"&&t.error?t.error:Io(e.status),o=t&&typeof t=="object"?t.retrySeconds:void 0;throw Object.assign(Error(s),{retrySeconds:o})}return t}function Pe(e,t,s){let o=document.createElement("a"),a=URL.createObjectURL(new Blob([t],{type:s}));o.href=a,o.download=e,o.click(),setTimeout(()=>URL.revokeObjectURL(a),1e3)}function rt(e,t,s){return`${e}:${t}:${Yt(Date.now())}:${s?.revision??""}:${s?.checkedAt??""}`}var $t={"live.hide":"다음부터 보이지 않기","live.show":"채팅에 검토 상태 표시","live.close":"검토 상태 닫기","live.pending":"자문 대기","live.reviewing":"검토 중","live.complete":"검토 완료","live.partial":"일부 검토 완료","live.failed":"검토 실패","live.missed":"필수 검토 누락","live.collapse":"피드백 접기","live.scope.edited":"편집 도구가 성공했습니다.","live.scope.unknown":"변경 여부를 확인할 수 없습니다.","live.scope.mixed":"편집을 감지했지만 다른 변경은 확인되지 않았습니다.","live.scope.submitted":"직접 제출한 요약만 검토 대상입니다.","live.scope.help":"전달된 내용만 검토합니다. 추가 검토는 /advise 뒤에 요약을 적어 요청하세요.","history.group":"주 공급자 / 모델 · 단계","history.samples":"반영 / 평가","history.few":"표본 부족","history.select":"조언자로 선택","history.threshold":"공급자가 확인되고 평가가 {n}건 이상일 때 선택할 수 있습니다. 통계적 유의성을 보장하지 않습니다.","history.reports":"토큰 보고","live.feedback":"피드백 보기","history.title":"검토 이력","history.rate":"반영률","history.unknownProvider":"공급자 미상","history.mainModel":"메인 모델","history.plan":"설계","history.consultation":"수동 자문","history.implementation":"구현 후 검토","history.diagnosis":"오류 진단","history.applied":"전체 반영","history.partial":"일부 반영","history.declined":"미반영","history.unchanged":"변경 불필요","history.unknown":"미보고","history.override":"내 평가","history.original":"메인 모델 보고 사용","history.unfinished":"미완료","history.latest":"최근 30일 중 최신 30건","history.roi":"모델 조합별 효율 (ROI)","history.avgTokens":"평균 토큰","history.note":"전체 반영·일부 반영·미반영 중 전부 또는 일부 반영한 비율입니다. 내 평가가 우선하며 코드 품질을 측정한 수치는 아닙니다.","advisor.postReview":"구현 후 코드 검토","advisor.onRepeat":"같은 오류가 두 번 연속 발생하면 검토","advisor.extraHelp":"자동 검토 시 코드 일부나 오류 요약이 선택한 조언자 공급자에게 전송될 수 있습니다.","advisor.smartHint":"오타 수정처럼 간단한 작업은 검토를 건너뜁니다.","advisor.manualHint":"채팅에서 /advise로 요청할 때만 검토합니다.","advisor.minimum":"선택한 옵션에는 턴당 최소 {n}회가 필요합니다.","advisor.dailyCalls":"일일 요청 한도","advisor.dailyTokens":"일일 토큰 한도","preview.remaining":"오늘 남은 자문 한도","preview.unlimited":"무제한","preview.single":"단일 검토 1건","preview.dual":"듀얼 검토 · 최대 2건","preview.estimate":"예상 토큰 약 {n}개","preview.length":"계획 글자 수 (선택, 1~8,000)","preview.primaryOnly":"현재 한도로는 주 조언자만 호출할 수 있습니다.","preview.reserved":"진행 중인 요청에 {n}토큰이 예약되어 있습니다.","preview.blocked":"현재 한도로 자문 불가","advisor.daily":"일일 한도는 0이면 무제한이며, 매일 UTC 자정에 초기화됩니다.","advisor.help":"사용 예시와 한도 계산","advisor.stats":"오늘과 최근 7일 사용량","advisor.success":"성공","advisor.trigger":"검토 시점","advisor.always":"설계·구현 검토","advisor.smart":"스마트","advisor.manual":"수동 전용","advisor.preset":"검토 관점","advisor.balanced":"균형","advisor.architect":"아키텍처","advisor.reviewer":"코드 리뷰","advisor.performance":"성능","advisor.devil":"가정에 반론 제기","advisor.routing":"설계만 검토하려면 채팅에서 /advise architect 뒤에 질문을 입력하세요.","advisor.limits":"검토 한도와 사용량","advisor.turn":"턴당 최대 시도 횟수","advisor.failure":"검토 실패·한도 도달 시","advisor.block":"작업 중단","advisor.solo":"메인 모델 단독 진행","advisor.rules":"입력·출력 토큰을 합산합니다. 마지막 요청으로 한도를 넘으면 다음 요청부터 차단됩니다.","advisor.retryHint":"검토 실패 후 시도 횟수가 남았다면 수정한 계획을 다시 보낼 수 있습니다.","advisor.setupMenu":"설정 → ChatGPT에서 연결 후 조언자 모델에 별표를 눌러 주세요.","advisor.selectMain":"외부 메인 모델이 차단되어 있습니다. 검토 설정에서 허용하세요.","advisor.same":"메인 모델과 같습니다. 다른 조언자를 선택하세요.","advisor.unknown":"모델 정보 부족 · 실행 시 확인","advisor.reconnect":"로그인 정보가 변경되었습니다. 다시 연결하세요.","advisor.reselect":"조언자를 찾을 수 없습니다. 다시 선택하세요.","trace.tempOk":"임시 파일 쓰기 및 삭제 성공","trace.tempFail":"임시 파일 검사 실패 · 여유 공간과 권한을 확인하세요.","trace.title":"최근 자문 단계 (30분 이내)","trace.exposed":"도구 노출 확인","trace.unknown":"호출 진입 미확인 · 하네스 실행 기록을 확인하세요.","trace.entered":"도구 진입 확인 · 응답 미확인","trace.failed":"검토 실패 · 실행 기록을 확인하세요.","trace.received":"응답 수신 · 전달 미확인","trace.delivered":"메인 모델의 다음 단계에 피드백 전달","advisor.sharedMenu":"같은 계정의 모든 프로필","advisor.chooseMenu":"메인 모델이 작업을 주도합니다. 조언자를 선택하세요.","advisor.title":"어드바이저 모드","advisor.off":"꺼짐","advisor.hint":"모델 탭에서 ☆를 눌러 조언자 후보를 추가하세요.","advisor.effort":"검토 추론 수준","advisor.maxWords":"최대 응답 단어 수","advisor.allMain":"DeepSeek 외 메인 모델에서도 사용","advisor.dual":"보조 어드바이저 (듀얼)","advisor.dualMode":"듀얼 실행 시점","advisor.dualAlways":"항상 두 모델 모두 호출","advisor.dualConditional":"복잡 작업·연속 오류·/advise dual","advisor.dualManual":"/advise dual 전용","advisor.dualPreset":"보조 검토 관점","advisor.dualEffort":"보조 검토 강도","advisor.dualPrivacy":"듀얼 모드가 실행되면 정제된 요약이 두 프로바이더에 전송되며 일일 요청 한도가 2건 차감됩니다.","advisor.dualBadge":"듀얼","advisor.dualPairs":"추천 조합","advisor.pairArchDevil":"설계 + 반론","advisor.pairReviewPerf":"리뷰 + 성능","advisor.pairBalDevil":"균형 + 반론","advisor.confirmExternal":"같은 계정을 쓰는 모든 프로필에서 메인 모델이 작성한 계획을 {n}로 전송할까요? 작업 내용이나 코드가 포함될 수 있으며 해당 공급자의 할당량을 사용합니다.","advisor.confirm":"같은 계정 등록을 쓰는 모든 프로필에서 메인 모델이 작성한 계획을 OpenAI로 전송합니다. 작업 내용이나 코드가 포함될 수 있고 플랜 사용량이 차감됩니다. 켤까요?","transfer.reloadList":"계정 목록과 복원 이력 다시 불러오기","transfer.title":"설정 백업 및 복원","transfer.download":"백업 다운로드","transfer.file":"백업 불러오기","transfer.copy":"다른 계정에서 복사","transfer.target":"대상 계정 · {n}","transfer.favorites":"즐겨찾기","transfer.models":"모델 설정","transfer.merge":"병합 · 기존 값 유지","transfer.replace":"선택 항목 교체","transfer.preview":"변경 미리보기","transfer.legend":"추가 / 변경 / 삭제 / 충돌로 유지","transfer.order":"순서 변경","transfer.missing":"카탈로그에 없음","transfer.invalid":"호환되지 않는 설정","transfer.history":"복원 이력 · 7일, 최대 5건","transfer.undo":"최근 복원 취소 미리보기","transfer.done":"설정을 적용했습니다.","transfer.stale":"설정이나 이력이 변경되었습니다. 다시 미리 보세요.","transfer.usage":"사용량 기록 포함 · 복원 시 교체만 가능","transfer.note":"인증 정보는 제외됩니다. JSON 파일을 안전하게 보관하세요.","account.confirmForget":"이 등록을 사용하는 모든 프로필에서 로그아웃하고 로그인 정보, 별칭, 즐겨찾기, 최근 모델, 모델 설정, 프리셋, 예산 및 로컬 사용 기록을 삭제합니다. 다른 계정은 초기화 없이 추가할 수 있어요. 삭제할까요?","account.awaiting":"승인 대기 중","account.connected":"연결됨","account.disconnected":"연결 안 됨","account.unavailable":"확인 불가","account.checking":"확인 중","account.refresh":"상태 확인","account.id":"계정 ID","account.title":"ChatGPT 계정","account.planGranted":"플랜 사용 승인됨","account.autoRefresh":"자동 갱신","account.expires":"토큰 만료","account.completeSignIn":"새 탭에서 로그인하고 사용할 워크스페이스를 선택해 주세요.","account.planDescription":"ChatGPT 플랜으로 하네스에서 GPT를 사용하세요. 요청은 플랜 한도나 크레딧을 사용하며 ChatGPT 설정에서 관리할 수 있어요.","account.waiting":"승인 대기 중인 계정","account.consentHelp":"이전에 연결한 계정으로 다시 로그인하세요. 다른 계정은 아래에서 새 ID로 추가하세요.","account.troubleshoot":"로그인과 플랜 공유 문제 해결","account.residency":"브라우저에 데이터 보관 위치 제한이 표시되면 진행 중인 로그인을 취소하고, 사용 가능한 개인 계정이나 다른 워크스페이스를 선택하세요.","account.planRequired":"플랜 사용 승인이 필요해요. 조직에서는 관리자에게 외부 앱 권한과 공유 한도를 확인하세요. 사용 한도에 도달하면 나중에 재시도하세요.","account.sharingHelp":"OpenAI 플랜 공유 안내","account.adminHelp":"관리자 외부 액세스 설정","account.cancelSignIn":"로그인 취소","account.confirmLogout":"이 계정을 공유하는 모든 프로필에서 로그아웃할까요?","account.logout":"로그아웃","account.reconnect":"다시 로그인","account.signIn":"ChatGPT로 계속하기","account.forget":"계정 연결 초기화","profiles.title":"프로필 계정","profiles.hide":"목록 닫기","profiles.manage":"계정 추가 및 전환","profiles.switchHelp":"전환하면 이 프로필의 기본 계정이 바뀌어요. 다른 워크스페이스에서는 새 채팅을 시작하세요.","profiles.active":"사용 중","profiles.loginRequired":"로그인 필요","profiles.alias":"별칭","profiles.save":"저장","profiles.cancel":"취소","profiles.confirmSwitch":"이 계정을 프로필 기본값으로 설정할까요? 기존 대화에는 다른 계정의 내용이 포함될 수 있어요.","profiles.switch":"전환","profiles.editAlias":"별칭 편집","profiles.remove":"삭제","profiles.newId":"새 계정 ID","profiles.example":"새 계정 ID (예: personal)","profiles.add":"계정 추가","profiles.idRules":"소문자로 시작하고 영문 소문자·숫자·하이픈만 사용하세요. 로그인해도 자동 전환되지 않아요.","diagnostics.retry":" 권장 대기 시간 {n}초","diagnostics.toolPassed":"도구 호출 검사 통과","diagnostics.responsePassed":"응답 테스트 통과","diagnostics.synced":"모델 목록을 동기화했어요.","diagnostics.working":"처리 중…","diagnostics.signIn":"ChatGPT 로그인","diagnostics.images":"이미지","diagnostics.switching":"프로필 계정 전환","diagnostics.title":"연결 진단","diagnostics.run":"진단 실행","diagnostics.description":"추론 요청 없이 연결 상태와 모델 목록을 확인해요.","diagnostics.features":"하네스 기능","diagnostics.available":"사용 가능","diagnostics.unavailable":"사용 불가","diagnostics.copy":"진단 결과 복사","diagnostics.copied":"복사했어요.","diagnostics.clipboard":"클립보드 권한을 확인하세요.","catalog.text":"텍스트","catalog.changes":"최근 모델 변경","catalog.added":"추가","catalog.removed":"제외","catalog.fields":"컨텍스트 · 추론 수준 · 기본값 · 입력","catalog.defaultContext":"기본 컨텍스트","catalog.defaultEffort":"기본 추론","catalog.title":"카탈로그","catalog.multimodal":"텍스트 + 이미지","catalog.defaults":"서버 기본값","catalog.effective":"적용값","catalog.checks":"최근 완료된 검사 · 계정, 모델 사양, 적용값 또는 Harness 버전이 바뀌면 초기화됩니다.","catalog.response":"응답","catalog.tool":"도구","catalog.untested":"미검사","catalog.passed":"통과","catalog.mismatch":"불일치","catalog.missing":"모델이 목록에 없습니다.","catalog.changedContext":"컨텍스트 한도 변경","catalog.unsupportedEffort":"지원하지 않는 추론 수준","catalog.review":"검토할 모델 설정","catalog.remove":"설정 삭제","catalog.removeInvalid":"호환되지 않는 저장값을 삭제할까요?","catalog.keepCompatible":"호환되는 값만 유지","models.title":"사용 가능한 모델","models.sync":"동기화","models.updated":"최근 동기화","models.search":"모델 검색","models.order":"즐겨찾기한 모델만 채팅에 표시됩니다. 모델 이름을 눌러 테스트 대상을 선택하세요.","models.filters":"모델 필터","models.imagesOnly":"이미지 지원만","models.minContext":"최소 컨텍스트","models.observed":"관측 통계","models.all":"전체","models.errors":"실패 또는 요청 제한","models.clean":"오류 없는 모델","models.fastest":"첫 텍스트 빠른 순","models.throughput":"생성 속도 높은 순","models.clear":"필터 해제","models.period":"사용량 탭에서 선택한 기간을 기준으로 합니다.","models.recent":"최근","models.favorite":"즐겨찾기","models.images":"이미지 지원","models.text":"텍스트 전용","models.tokens":"{n} 토큰","models.settings":"모델 설정","models.custom":"사용자 지정","models.replacePreset":"같은 이름의 프리셋을 덮어쓸까요?","models.context":"컨텍스트 한도","models.effort":"기본 추론 수준","models.default":"모델 기본값","models.apply":"적용","models.reset":"초기화","models.presetName":"프리셋 이름","models.description":"설명 · 작업 목적","models.savePreset":"프리셋 저장","models.noMatch":"검색 결과가 없어요.","models.empty":"사용할 수 있는 모델이 없어요. 플랜 권한을 확인해 주세요.","models.testTitle":"모델 응답 테스트","models.testCost":"플랜 한도나 크레딧에서 응답 검사는 1회, 도구 검사는 최대 2회 차감됩니다. 모델이 제안한 코드는 실행하지 않습니다.","models.testModel":"테스트 모델","models.confirmResponse":"선택한 모델에 테스트 요청을 한 번 보낼까요?","models.testResponse":"응답 테스트","models.confirmTool":"도구 호출과 결과 전달을 검사할까요? 플랜 요청을 최대 2회 사용합니다.","models.testTool":"도구 호출 검사","presets.preview":"현재 → 적용 후","presets.apply":"프리셋 적용","presets.edit":"편집","presets.duplicate":"복제","presets.confirmDelete":"프리셋을 삭제할까요?","presets.delete":"삭제","presets.confirmDefaults":"지원하지 않는 옵션은 기본값으로 바뀝니다. 저장할까요?","presets.saveAs":"저장할 이름","presets.description":"작업 설명","presets.target":"대상 모델","presets.limit":"저장할 한도","presets.effort":"저장할 추론 수준","presets.default":"기본값","presets.saveCopy":"사본 저장","presets.saveChanges":"변경 저장","presets.close":"닫기","presets.title":"작업 프리셋","presets.review":"검토 필요 ","presets.warning":"적용하면 모델 기본 설정과 테스트 대상이 바뀝니다. 채팅에서는 모델을 직접 선택하세요.","setup.review":"진단으로 이동","setup.signIn":"로그인으로 이동","setup.sync":"모델 동기화로 이동","setup.test":"응답 테스트로 이동","setup.failed":"실패","setup.choose":"모델을 즐겨찾기에 추가한 뒤 채팅에서 선택하세요","setup.response":"응답 확인","setup.title":"ChatGPT 연결 가이드","setup.route":"채팅에서는 chatgpt-connect를 선택하세요. 기본 openai-codex와 로그인 설정이 다릅니다.","setup.providers":"하네스 · 공급자 · 키링","setup.failures":"진단 결과 확인 필요","setup.passed":"진단 통과","setup.run":"진단에서 확인 가능","setup.waiting":"브라우저 확인 중","setup.approved":"완료","setup.loginRequired":"로그인 필요","setup.sharing":"플랜 공유","setup.denied":"승인되지 않음","setup.unknown":"미확인","setup.discovery":"모델 탐색","setup.cached":" (이전 목록)","setup.cost":"검사는 선택 사항입니다. 응답 검사는 플랜 요청 1회, 도구 검사는 최대 2회를 사용합니다.","statistics.dayTokens":"오늘 토큰","statistics.dayRequests":"오늘 요청","statistics.weekTokens":"최근 7일 토큰","statistics.weekRequests":"최근 7일 요청","statistics.contributor":"가장 많이 사용한 모델","statistics.prediction":"예상 도달","statistics.nextDay":"다음 UTC 날짜 시작","statistics.estimate":"직전 7일 중 3일 이상 사용한 경우 7일 평균 속도로 예산 도달 시점을 추정해요.","statistics.limits":"로컬 예산 설정","statistics.warnings":"오늘과 최근 7일(오늘 포함)의 예산을 UTC 기준으로 계산합니다. 50%·80%·100%에서 알리며 요청은 차단하지 않습니다. 비워 두면 알림이 꺼집니다.","statistics.save":"예산 저장","statistics.model":"모델 {n}","statistics.export":"{n} 내보내기","statistics.firstText":"첫 텍스트","statistics.completion":"완료","statistics.smallSample":" · 표본 적음","statistics.requestChange":"이전 대비 요청 ","statistics.tokenChange":" · 토큰 ","statistics.noPrevious":"이전 기간 기록 없음","statistics.compare":"모델별 비교","statistics.sort":"비교 정렬","statistics.mostTokens":"토큰 많은 순","statistics.mostRequests":"요청 많은 순","statistics.highLatency":"완료 P95 높은 순","statistics.partial":"오늘은 진행 중 · 비교 기간","statistics.retention":"{limit}일 보관으로 이전 {n}일 비교 불가","statistics.percentiles":"전체 모델 · P50과 P95는 v0.23부터 완료된 요청의 구간 상한이에요. 표본 20건 미만은 변동이 커요. 성공률은 취소를 제외해요.","statistics.avgFirstText":"평균 첫 텍스트와 속도는 표본이 각각 3건 이상일 때 표시해요. 속도는 첫 텍스트 이후 시간과 추론 포함 출력 토큰으로 계산한 추정치예요.","statistics.requests":"건","statistics.tokens":"토큰","statistics.share":"토큰 비중","statistics.success":"성공률","statistics.completed":"완료","statistics.cancelled":"취소","statistics.average":"평균","statistics.cache":"캐시","statistics.limited":"제한","usage.incomplete":"이 실행에서 요청 {n}건을 저장하지 못해 사용량과 예산 집계가 불완전할 수 있어요.","usage.reached":"로컬 예산 도달","usage.warning":"로컬 예산 경고","usage.mainChat":"메인 대화","usage.title":"로컬 사용량","usage.today":"오늘","usage.days":"{n}일","usage.refresh":"사용량 새로고침","usage.description":"이 기기에서 현재 계정으로 보낸 플러그인 요청만 집계합니다. 구독 잔여량은 표시되지 않습니다.","usage.unavailable":"사용량을 읽지 못했어요. 다시 시도하세요.","usage.loading":"불러오는 중…","usage.empty":"이 기간의 요청이 없어요.","usage.failures":"실패 단계","usage.headers":"응답 헤더","usage.first":"첫 이벤트","usage.stream":"스트리밍","usage.timeout":"전체 시간 초과","usage.tokens":"총 토큰","usage.requests":"요청","usage.cached":"입력 캐시 비율","usage.duration":"평균 소요 시간","usage.firstEvent":"평균 첫 이벤트","usage.firstText":"평균 첫 텍스트","usage.generation":"첫 텍스트 이후 평균","usage.unreported":"{n}건은 토큰 정보가 없어 합계에서 제외했어요.","usage.uncached":"일반 입력","usage.cachedTokens":"캐시 입력","usage.output":"출력","usage.reasoning":"추론 포함","usage.limited":"요청 제한","usage.daily":"일별 토큰","usage.history":"최대 {n}일 보관","usage.confirmClear":"이 계정의 모든 기간 로컬 사용량을 삭제할까요?","usage.clear":"사용량 기록 삭제","ui.collapse":"접기","ui.manage":"계정 관리","ui.language":"표시 언어","ui.auto":"자동","ui.confirm":"확인","ui.tabAccount":"계정","ui.tabModels":"모델","ui.tabUsage":"사용량 · 진단","errors.INVALID_BACKUP":"백업 버전과 파일 내용을 확인하세요.","errors.BACKUP_IO":"백업 경로와 권한을 확인하세요. 기존 파일은 덮어쓰지 않아요.","errors.UPDATE_INVALID":"릴리스와 마켓 정보를 확인할 수 없어요.","errors.UPDATE_UNAVAILABLE":"업데이트 정보를 가져오지 못했어요.","errors.DATABASE_VERSION":"새 버전에서 만든 설정이에요. 플러그인을 업데이트하세요.","errors.ACCOUNT_REMOVED":"삭제된 계정이에요. account use <id>로 다시 선택하거나 account reset으로 프로필 기본값을 확인하세요.","errors.KEYRING_SIZE":"인증 정보가 키링 저장 한도를 초과했어요.","errors.BROWSER_FAILED":"브라우저를 열지 못했어요. 실행 옵션 없이 다시 로그인하세요.","errors.PRESET_LIMIT":"프리셋 병합 결과가 32개를 초과해요.","errors.PRESET_EXISTS":"같은 이름의 프리셋이 있어요. 다른 이름을 입력하세요.","errors.INVALID_MODEL_OPTIONS":"모델의 컨텍스트 한도와 지원 추론 수준을 확인하세요.","errors.TASK_ACTIVE":"진행 중인 작업이 끝난 뒤 다시 시도하세요.","errors.SWITCH_UNAVAILABLE":"프로필 설정 편집기를 사용할 수 없어요.","errors.INVALID_ALIAS":"별칭은 48자까지 사용할 수 있어요.","errors.ACCOUNT_EXISTS":"이미 등록된 ID예요. 목록에서 다시 로그인하세요.","errors.INVALID_ACCOUNT":"계정 ID와 프로필 설정을 확인하세요. 소문자로 시작하는 영문 소문자, 숫자, 하이픈을 48자까지 사용할 수 있어요.","errors.INVALID_MODE":"하네스의 플러그인 모드를 확인하세요.","errors.LOGIN_TIMEOUT":"승인 시간이 지나서 로그인을 다시 시작해야 해요.","errors.LOGIN_CANCELLED":"로그인이 취소됐어요. 필요할 때 다시 시도하세요.","errors.ALREADY_CONNECTED":"이미 연결됐어요. 상태를 새로고침하세요.","errors.CONSENT_INCOMPLETE":"승인이 완료되지 않았어요. 워크스페이스 선택과 권한을 확인하세요.","errors.SESSION_CHANGED":"계정 상태가 변경됐어요. 새로고침하세요.","errors.SESSION_BUSY":"다른 작업이 세션을 사용 중이에요. 잠시 후 다시 시도하세요.","errors.LOGIN_REQUIRED":"ChatGPT에 로그인하세요.","errors.ACCOUNT_MISMATCH":"등록된 계정으로 다시 로그인하세요.","errors.INVALID_CLIENT":"등록이 유효하지 않아요. 계정 연결을 초기화한 뒤 다시 로그인하세요.","errors.EXCHANGE_FAILED":"인증 코드 교환 실패. 로그인을 다시 시작하세요.","errors.REFRESH_FAILED":"세션 갱신 실패. 네트워크 확인 후 다시 시도하세요.","errors.REVOCATION_UNCONFIRMED":"ChatGPT 설정에서 앱 연결 해제를 확인하세요.","errors.TOKEN_INVALID":"인증 응답이 올바르지 않아요. 다시 로그인하세요.","errors.PLAN_RESIDENCY_RESTRICTED":"이 워크스페이스의 데이터 보관 위치 요건으로 플랜 공유가 차단됐어요. 허용되는 다른 워크스페이스를 선택하세요.","errors.PLAN_NOT_GRANTED":"계정의 플랜 사용 권한과 워크스페이스 정책을 확인하세요.","errors.IDENTITY":"계정 검증 실패. 시스템 시각과 로그인 계정을 확인하세요.","errors.VAULT_INVALID":"저장된 등록 정보를 읽을 수 없어요. 키링과 파일 권한을 확인하세요.","errors.HOST_ID":"호스트 ID 파일을 확인하세요.","errors.KEYRING":"운영체제 키링을 잠금 해제하고 다시 시도하세요.","errors.TRANSPORT":"네트워크 연결을 확인하세요.","errors.TIMEOUT":"요청 시간이 초과됐어요. 연결을 확인하세요.","errors.AUTH":"인증 상태와 계정 권한을 확인하세요.","errors.RATE_LIMIT":"사용 한도를 확인하고 잠시 후 다시 시도하세요.","errors.SERVER":"모델 서비스가 일시적으로 응답하지 않아요. 잠시 후 다시 시도하세요.","errors.INVALID_CATALOG":"모델 목록 형식이 달라졌어요. 플러그인 업데이트를 확인하세요.","errors.NO_MODELS":"표시 가능한 모델이 없어요. 플랜을 확인하세요.","errors.UNKNOWN_MODEL":"모델 목록을 동기화한 뒤 사용 가능한 모델을 선택하세요.","errors.SIGN_IN":"계정과 승인 상태를 확인하고 다시 로그인하세요.","errors.STALE":"이전 모델 목록을 표시하고 있어요. 다시 동기화하세요.","errors.MISMATCH":"테스트 응답이 일치하지 않아요. 선택한 모델을 확인하세요.","errors.STREAM_CLOSED":"응답이 중단됐어요. 재시도 전에 실행 결과를 확인하세요.","errors.MALFORMED_RESPONSE":"응답 형식을 확인할 수 없어요. 플러그인 버전을 확인하세요.","errors.UNAVAILABLE":"하네스의 계정 모드와 설치 상태를 확인하세요.","errors.POPUP":"팝업을 허용한 뒤 다시 시도하세요.","errors.INVALID_REQUEST":"요청 옵션과 진행 중인 작업을 확인하세요.","errors.CONTENT_REFUSED":"모델이 응답을 거절했어요. 요청을 확인하세요.","errors.EMPTY_RESPONSE":"표시할 응답이 없어요. 모델 지원 범위를 확인하세요.","errors.INVALID_RESPONSE":"모델 응답 실패. 작업 결과를 확인하세요.","errors.UNSUPPORTED_CONTENT":"지원하는 입력 형식을 확인하세요.","errors.UNKNOWN":"연결 진단을 실행하고 하네스 상태를 확인하세요.","checks.installation":"플러그인 설치","checks.compatibility":"하네스 연동","checks.provider":"모델 공급자 등록","checks.keyring":"운영체제 키링","checks.models":"모델 목록","checks.passed":"정상","checks.failed":"확인 필요","checks.skipped":"건너뜀","checks.configured":"설정됨","checks.verified":"검증 완료","checks.experimental":"실험 지원","checks.unverified":"미검증","checks.unsupported":"미지원","usage.days.one":"{n}일","models.tokens.one":"{n} 토큰","usage.unreported.one":"요청 {n}건의 토큰 수를 알 수 없어요.","batch.title":"모델 능력 비교 및 일괄 검사","batch.description":"이미지는 카탈로그 기준입니다. 실제 사용은 이번 실행의 검사 외 요청입니다. 기본적으로 완료된 검사는 건너뜁니다.","batch.model":"모델 선택","batch.image":"이미지 입력","batch.context":"적용 컨텍스트","batch.text":"응답 검사","batch.tool":"도구 검사","batch.observed":"최근 실제 사용","batch.declared":"지원 명시","batch.noReader":"지원 명시 · 첨부 불가","batch.unspecified":"명시 안 됨","batch.type":"검사 종류","batch.again":"완료된 검사도 다시 실행","batch.maximum":"최대 요청 횟수 {n}회","batch.confirm":"플랜 한도나 크레딧을 사용합니다. 선택한 검사를 실행할까요?","batch.start":"선택 모델 검사","batch.stopped":"검사 중단","pick.title":"작업별 모델 추천","pick.goal":"작업 목적","pick.speed":"빠른 응답","pick.coding":"장시간 코딩","pick.image":"이미지 분석","pick.success":"안정성 우선","pick.context":"대규모 컨텍스트","pick.info":"선택한 기간의 로컬 기록에서 검사와 취소를 제외합니다. 코드 품질 평가는 하지 않으며 채팅 모델도 바뀌지 않습니다.","pick.speedInfo":"속도 표본 3건 이상 · 평균 첫 텍스트 시간에 100토큰 생성 예상 시간을 더해 비교합니다.","pick.none":"조건에 맞는 후보가 없습니다.","pick.noData":"비교 가능한 일반 요청 기록 없음","pick.caution":"참고용 · 표본 부족, 조건 차이 또는 불완전한 기록","pick.comparable":"같은 요청 유형·입력 구간에서 표본 20건 이상","pick.last":"최근 완료일","pick.mode":"요청 유형","pick.text":"텍스트만","pick.tools":"도구 활성화","pick.images":"이미지 포함","pick.mixed":"이미지 및 도구","pick.probes":"연결 검사","pick.input":"입력 토큰","pick.breakdown":"요청 유형·입력 크기별 통계","pick.toolsInfo":"캐시 포함 · 도구 활성화는 실제 호출 여부와 관계없이 도구가 제공된 요청입니다.","pick.legacy":"분류 전 기록 {n}건 · 추천에서 제외","pick.requirements":"프리셋 작업 조건 (선택)","pick.priority":"우선순위","pick.preferred":"선호 추론 수준","pick.needsImage":"이미지 입력 필수","pick.needsTool":"도구 검사 통과 필수","pick.incompatible":"현재 모델이 조건을 충족하지 않습니다.","pick.alternatives":"대체 후보 · 선택하면 편집 화면이 열립니다.","pick.call":"도구 호출·결과"};var Qt={"live.hide":"Don’t show again","live.show":"Show review status in chat","live.close":"Dismiss review status","live.pending":"Awaiting advice","live.reviewing":"Reviewing","live.complete":"Review complete","live.partial":"Partial review","live.failed":"Review failed","live.missed":"Required review missed","live.collapse":"Hide feedback","live.scope.edited":"Edit tool succeeded.","live.scope.unknown":"Changes unconfirmed.","live.scope.mixed":"Edit observed. Other changes unconfirmed.","live.scope.submitted":"Consultation covers the submitted summary only.","live.scope.help":"Only submitted content is reviewed. Use /advise with a summary for more feedback.","history.group":"Main provider / model · stage","history.samples":"Adopted / rated","history.few":"Insufficient data","history.select":"Choose advisor","history.threshold":"Requires a known provider and {n} ratings. This is a display threshold, not statistical significance.","history.reports":"Token reports","live.feedback":"Show feedback","history.title":"Review history","history.rate":"Adoption","history.unknownProvider":"Unknown provider","history.mainModel":"Main model","history.plan":"Plan","history.consultation":"Consultation","history.implementation":"Code review","history.diagnosis":"Diagnosis","history.applied":"Applied","history.partial":"Partly applied","history.declined":"Declined","history.unchanged":"No change needed","history.unknown":"Unreported","history.override":"Your assessment","history.original":"Use main model report","history.unfinished":"Unfinished","history.latest":"Latest 30 in 30 days","history.roi":"Model pair comparison","history.avgTokens":"Avg tokens","history.note":"Includes full and partial adoption among applied, partly applied or declined reviews. Your assessment takes priority. These reports do not measure code quality.","advisor.postReview":"Review changes before finishing","advisor.onRepeat":"Ask after two matching failures","advisor.extraHelp":"Automatic reviews may send code excerpts or error summaries to the selected advisor providers.","advisor.smartHint":"Skip simple edits such as typo fixes.","advisor.manualHint":"Reviews run only when you use /advise in chat.","advisor.minimum":"These options require at least {n} attempts per turn.","advisor.dailyCalls":"Daily requests","advisor.dailyTokens":"Daily tokens budget","preview.remaining":"Remaining today for reviews","preview.unlimited":"Unlimited","preview.single":"Single review · 1 request","preview.dual":"Dual review · up to 2 requests","preview.estimate":"Estimated tokens · {n}","preview.length":"Plan length (optional, 1–8000 characters)","preview.primaryOnly":"Only the primary reviewer fits the current limits.","preview.reserved":"Pending requests reserve {n} tokens.","preview.blocked":"Review currently blocked","advisor.daily":"Daily limits reset at 00:00 UTC. Set either limit to 0 for unlimited use.","advisor.help":"Example and budget rules","advisor.stats":"Today and last 7 days","advisor.success":"Succeeded","advisor.trigger":"Review trigger","advisor.always":"Design and implementation","advisor.smart":"Smart","advisor.manual":"Manual only","advisor.preset":"Review focus","advisor.balanced":"Balanced","advisor.architect":"Architecture","advisor.reviewer":"Code review","advisor.performance":"Performance","advisor.devil":"Challenge assumptions","advisor.routing":"Try /advise architect Review the login flow for feedback without code changes.","advisor.limits":"Advisor budget and usage","advisor.turn":"Attempts per turn","advisor.failure":"On failure or limit","advisor.block":"Stop the task","advisor.solo":"Continue with the main model only","advisor.rules":"The budget counts input and output tokens. A final request can exceed the limit and block subsequent requests.","advisor.retryHint":"After a failed review you can resubmit a revised plan if attempts remain.","advisor.setupMenu":"Connect and star a reviewer in Settings → ChatGPT.","advisor.selectMain":"External main models are disabled. Enable them in review settings.","advisor.same":"Same model. Choose a different advisor.","advisor.unknown":"Missing model details. Checked at runtime.","advisor.reconnect":"Sign-in changed. Reconnect your account.","advisor.reselect":"Advisor unavailable. Select another.","trace.tempOk":"Temporary file written and removed","trace.tempFail":"Temporary file check failed. Check space and permissions.","trace.title":"Latest review stage (last 30 min)","trace.exposed":"Tool exposed","trace.unknown":"No confirmed invocation. Check the Harness trace.","trace.entered":"Tool entered. No confirmed response.","trace.failed":"Review failed. Check the execution trace.","trace.received":"Response received. Delivery unconfirmed.","trace.delivered":"Feedback passed to the next main model step","advisor.sharedMenu":"All profiles sharing this account","advisor.chooseMenu":"Choose an advisor. The main model leads the task.","advisor.title":"Advisor Mode","advisor.off":"Off","advisor.hint":"Star a model in Models to make it available here.","advisor.effort":"Review effort","advisor.maxWords":"Max reply words","advisor.allMain":"Allow non-DeepSeek main models","advisor.dual":"Secondary advisor (Dual)","advisor.dualMode":"Dual trigger","advisor.dualAlways":"Always both advisors","advisor.dualConditional":"Complex, repeated errors & /advise dual","advisor.dualManual":"Only /advise dual","advisor.dualPreset":"Secondary focus","advisor.dualEffort":"Secondary effort","advisor.dualPrivacy":"When dual mode triggers, sanitized summaries may be sent to both providers and consume 2 daily requests.","advisor.dualBadge":"Dual","advisor.dualPairs":"Quick pairs","advisor.pairArchDevil":"Architecture + Devil","advisor.pairReviewPerf":"Review + Perf","advisor.pairBalDevil":"Balanced + Devil","advisor.confirmExternal":"Send the main model’s plan to {n} across all profiles sharing this account? Plans may contain task details or code and use that provider’s quota.","advisor.confirm":"Send the main model’s plan to OpenAI across all profiles sharing this registration? Plans may contain task details or code and use your plan allowance.","transfer.reloadList":"Reload accounts and restore history","transfer.title":"Settings backup and restore","transfer.download":"Download backup","transfer.file":"Load backup","transfer.copy":"Copy from another account","transfer.target":"Destination · {n}","transfer.favorites":"Favorites","transfer.models":"Model settings","transfer.merge":"Merge · keep existing values","transfer.replace":"Replace selected sections","transfer.preview":"Preview changes","transfer.legend":"Added / changed / removed / kept on conflict","transfer.order":"Order changed","transfer.missing":"Missing from catalog","transfer.invalid":"Incompatible settings","transfer.history":"Restore history · 7 days, up to 5 entries","transfer.undo":"Preview undo of last restore","transfer.done":"Settings applied.","transfer.stale":"Settings or history changed. Preview again.","transfer.usage":"Include usage · replace only on restore","transfer.note":"Credentials are excluded. Keep the JSON file private.","account.confirmForget":"Sign out all profiles using this registration and delete its credentials, alias, favorites, recent models, model settings, presets, budgets and local usage history? You can add another account without deleting this one.","account.awaiting":"Awaiting approval","account.connected":"Connected","account.disconnected":"Disconnected","account.unavailable":"Unavailable","account.checking":"Checking","account.refresh":"Refresh status","account.id":"Account ID","account.title":"ChatGPT account","account.planGranted":"Plan access granted","account.autoRefresh":"Auto-refresh","account.expires":"Token expires","account.completeSignIn":"Complete sign-in and select your workspace in the new tab.","account.planDescription":"Use your ChatGPT plan in Harness. Requests use your allowance or credits. Manage access in ChatGPT settings.","account.waiting":"Waiting for consent for","account.consentHelp":"Sign in with the original account. To use a different account, add a new ID below.","account.troubleshoot":"Troubleshoot sign-in and plan sharing","account.residency":"If the browser reports a data residency restriction, cancel any pending sign-in and choose an eligible personal or other workspace.","account.planRequired":"Plan access is required. Ask your admin about app permissions and sharing limits. If you reached a usage limit, retry later.","account.sharingHelp":"OpenAI plan sharing guide","account.adminHelp":"Admin external access settings","account.cancelSignIn":"Cancel sign-in","account.confirmLogout":"Sign out of this account in all profiles that use it?","account.logout":"Sign out","account.reconnect":"Sign in again","account.signIn":"Continue with ChatGPT","account.forget":"Forget account","profiles.title":"Profile accounts","profiles.hide":"Hide accounts","profiles.manage":"Add or switch accounts","profiles.switchHelp":"Switching saves this profile’s default. Start a new chat when changing workspaces.","profiles.active":"Active","profiles.loginRequired":"Sign-in required","profiles.alias":"Alias","profiles.save":"Save","profiles.cancel":"Cancel","profiles.confirmSwitch":"Switch this profile to this account? Existing chats may contain another account’s data.","profiles.switch":"Switch","profiles.editAlias":"Edit alias","profiles.remove":"Remove","profiles.newId":"New account ID","profiles.example":"New ID (e.g. personal)","profiles.add":"Add account","profiles.idRules":"Use lowercase letters, numbers and hyphens, starting with a letter. Adding an account keeps the current one active.","diagnostics.retry":" Suggested wait {n} s","diagnostics.toolPassed":"Tool round trip verified","diagnostics.responsePassed":"Response verified","diagnostics.synced":"Models synced.","diagnostics.working":"Working…","diagnostics.signIn":"ChatGPT sign-in","diagnostics.images":"Images","diagnostics.switching":"Profile account switching","diagnostics.title":"Diagnostics","diagnostics.run":"Run diagnostics","diagnostics.description":"Checks connectivity and model discovery without inference.","diagnostics.features":"Host features","diagnostics.available":"Available","diagnostics.unavailable":"Unavailable","diagnostics.copy":"Copy diagnostics","diagnostics.copied":"Copied.","diagnostics.clipboard":"Check clipboard permission.","catalog.text":"Text","catalog.changes":"Latest catalog changes","catalog.added":"Added","catalog.removed":"Removed","catalog.fields":"Context · Efforts · Default · Input","catalog.defaultContext":"Default context","catalog.defaultEffort":"Default effort","catalog.title":"Catalog","catalog.multimodal":"Text + images","catalog.defaults":"Server defaults","catalog.effective":"Effective settings","catalog.checks":"Latest completed checks. Changes to account, capabilities, effective settings or Harness version invalidate results.","catalog.response":"Response","catalog.tool":"Tool","catalog.untested":"Not tested","catalog.passed":"Passed","catalog.mismatch":"Mismatch","catalog.missing":"Model unavailable.","catalog.changedContext":"Context limit changed","catalog.unsupportedEffort":"Unsupported effort","catalog.review":"Review saved settings","catalog.remove":"Remove settings","catalog.removeInvalid":"Remove incompatible saved values?","catalog.keepCompatible":"Keep compatible settings","models.title":"Available models","models.sync":"Sync models","models.updated":"Last synced","models.search":"Search models","models.order":"Only starred models appear in chat. Select a name here to test it.","models.filters":"Model filters","models.imagesOnly":"Images only","models.minContext":"Minimum context","models.observed":"Observed results","models.all":"All","models.errors":"Errors or limits","models.clean":"No observed errors","models.fastest":"First text, fastest","models.throughput":"Highest tok/s","models.clear":"Clear filters","models.period":"Uses the period selected in Local usage.","models.recent":"Recent","models.favorite":"Favorite","models.images":"Images","models.text":"Text only","models.tokens":"{n} tokens","models.settings":"Model settings","models.custom":"Custom","models.replacePreset":"Replace this preset?","models.context":"Context limit","models.effort":"Reasoning effort","models.default":"Model default","models.apply":"Apply","models.reset":"Reset","models.presetName":"Preset name","models.description":"Description or purpose","models.savePreset":"Save preset","models.noMatch":"No matching models.","models.empty":"No models available. Check your plan access.","models.testTitle":"Connection test","models.testCost":"Response checks use one plan request. Tool checks use up to two. No model-provided code runs.","models.testModel":"Test model","models.confirmResponse":"Send one test request to the selected model?","models.testResponse":"Test response","models.confirmTool":"Check tool calling and result delivery? Uses up to two plan requests.","models.testTool":"Test tool call","presets.preview":"Current → after apply","presets.apply":"Apply preset","presets.edit":"Edit preset","presets.duplicate":"Duplicate preset","presets.confirmDelete":"Delete preset?","presets.delete":"Delete preset","presets.confirmDefaults":"Unsupported options will use defaults. Save?","presets.saveAs":"Save as","presets.description":"Task description","presets.target":"Target model","presets.limit":"Preset limit","presets.effort":"Preset effort","presets.default":"Default","presets.saveCopy":"Save copy","presets.saveChanges":"Save changes","presets.close":"Close","presets.title":"Task presets","presets.review":"Review ","presets.warning":"Applying changes model defaults and the test selection. Select the model in chat yourself.","setup.review":"Review diagnostics","setup.signIn":"Go to sign-in","setup.sync":"Go to model sync","setup.test":"Go to response test","setup.failed":"Failed","setup.choose":"Star a model, then select it under chatgpt-connect in chat","setup.response":"Response check","setup.title":"ChatGPT setup","setup.route":"Use chatgpt-connect in chat. The built-in openai-codex route has separate credentials.","setup.providers":"Harness · provider · keyring","setup.failures":"Review failed checks","setup.passed":"Checks passed","setup.run":"Run diagnostics to verify","setup.waiting":"Waiting for browser","setup.approved":"Approved","setup.loginRequired":"Sign in required","setup.sharing":"Plan sharing","setup.denied":"Not granted","setup.unknown":"Unknown","setup.discovery":"Model discovery","setup.cached":" (cached)","setup.cost":"Optional checks use one plan request for text or up to two for tools.","statistics.dayTokens":"Daily tokens budget","statistics.dayRequests":"Daily requests","statistics.weekTokens":"7-day tokens","statistics.weekRequests":"7-day requests","statistics.contributor":"Top contributor","statistics.prediction":"Estimated crossing","statistics.nextDay":"Next UTC day","statistics.estimate":"Estimates use the preceding 7 full days at a steady rate with at least 3 active days.","statistics.limits":"Local budgets","statistics.warnings":"Warnings at 50%, 80% and 100% for today and the last 7 UTC days including today. Leave blank to disable. Requests remain available.","statistics.save":"Save budgets","statistics.model":"Model {n}","statistics.export":"Export {n}","statistics.firstText":"First text","statistics.completion":"Completion","statistics.smallSample":" · small sample","statistics.requestChange":"Request change ","statistics.tokenChange":" · Token change ","statistics.noPrevious":"No previous activity recorded","statistics.compare":"Compare models","statistics.sort":"Sort comparison","statistics.mostTokens":"Most tokens","statistics.mostRequests":"Most requests","statistics.highLatency":"Highest completion P95","statistics.partial":"Today is partial · Compared with","statistics.retention":"Previous {n} days outside retention ({limit} days)","statistics.percentiles":"All models · P50 and P95 show bucket upper bounds for completions since v0.23. Fewer than 20 samples can be noisy. Success excludes cancellations.","statistics.avgFirstText":"Average first text and speed require 3 samples each. Speed estimates use time after first text and output tokens including reasoning.","statistics.requests":"req","statistics.tokens":"tokens","statistics.share":"Token share","statistics.success":"Success","statistics.completed":"Completed","statistics.cancelled":"Cancelled","statistics.average":"Avg","statistics.cache":"Cache","statistics.limited":"Limited","usage.incomplete":"Usage and budget totals may be incomplete. Requests not saved in this session: {n}","usage.reached":"Local budget reached","usage.warning":"Local budget warning","usage.mainChat":"Main chat","usage.title":"Local usage","usage.today":"Today","usage.days":"{n} days","usage.refresh":"Refresh usage","usage.description":"Only plugin requests for this registration on this device. Plan balance is unavailable.","usage.unavailable":"Usage unavailable. Please retry.","usage.loading":"Loading…","usage.empty":"No requests in this period.","usage.failures":"Failed requests by stage","usage.headers":"Headers","usage.first":"First event","usage.stream":"Streaming","usage.timeout":"Total timeout","usage.tokens":"Total tokens","usage.requests":"Requests","usage.cached":"Cached input","usage.duration":"Avg duration","usage.firstEvent":"Avg first event","usage.firstText":"Avg first text","usage.generation":"Avg after first text","usage.unreported":"Token counts unavailable for {n} requests.","usage.uncached":"Uncached input","usage.cachedTokens":"Cached input tokens","usage.output":"Output","usage.reasoning":"includes reasoning","usage.limited":"Rate limited","usage.daily":"Daily tokens","usage.history":"{n}-day history","usage.confirmClear":"Clear all local usage history for this registration?","usage.clear":"Clear history","ui.collapse":"Collapse","ui.manage":"Manage account","ui.language":"Display language","ui.auto":"Auto","ui.confirm":"Confirm","ui.tabAccount":"Account","ui.tabModels":"Models","ui.tabUsage":"Usage & Diagnostics","errors.INVALID_BACKUP":"Check the backup format and schema version.","errors.BACKUP_IO":"Check the backup path and permissions. Existing files are never overwritten.","errors.UPDATE_INVALID":"Release and market metadata could not be verified.","errors.UPDATE_UNAVAILABLE":"Release information unavailable. Retry later.","errors.DATABASE_VERSION":"Update the plugin to read this newer settings database.","errors.ACCOUNT_REMOVED":"Account removed. Select with account use <id> or return to the profile with account reset.","errors.KEYRING_SIZE":"The registration exceeds keyring storage limits.","errors.BROWSER_FAILED":"Cannot launch the browser. Retry login without a browser flag.","errors.PRESET_LIMIT":"Merging would exceed 32 presets.","errors.PRESET_EXISTS":"A preset with that name already exists. Choose a different name.","errors.INVALID_MODEL_OPTIONS":"Check the model context limit and supported reasoning levels.","errors.TASK_ACTIVE":"Wait for active tasks to finish and try again.","errors.SWITCH_UNAVAILABLE":"The profile editor is unavailable.","errors.INVALID_ALIAS":"Use a label of up to 48 characters.","errors.ACCOUNT_EXISTS":"This ID is registered. Sign in again from the list.","errors.INVALID_ACCOUNT":"Check the profile and account ID. Start with a lowercase letter and use up to 48 lowercase letters, digits or hyphens.","errors.INVALID_MODE":"Check the plugin mode in this profile.","errors.LOGIN_TIMEOUT":"Sign-in timed out. Start again.","errors.LOGIN_CANCELLED":"Sign-in cancelled. Start again when ready.","errors.ALREADY_CONNECTED":"Already connected. Refresh status.","errors.CONSENT_INCOMPLETE":"Finish consent for the intended workspace.","errors.SESSION_CHANGED":"Account changed. Refresh status.","errors.SESSION_BUSY":"Session in use. Wait and retry.","errors.LOGIN_REQUIRED":"Sign in to ChatGPT.","errors.ACCOUNT_MISMATCH":"Sign in with the previously registered account.","errors.INVALID_CLIENT":"Invalid registration. Forget the account and sign in again.","errors.EXCHANGE_FAILED":"Code exchange failed. Restart sign-in.","errors.REFRESH_FAILED":"Refresh failed. Check connectivity and retry.","errors.REVOCATION_UNCONFIRMED":"Check revocation in ChatGPT settings.","errors.TOKEN_INVALID":"Invalid token response. Sign in again.","errors.PLAN_RESIDENCY_RESTRICTED":"Data residency rules block plan sharing in this workspace. Choose another eligible workspace.","errors.PLAN_NOT_GRANTED":"Check plan permission and workspace policy.","errors.IDENTITY":"Identity check failed. Check the system clock and account.","errors.VAULT_INVALID":"Check keyring data and directory permissions.","errors.HOST_ID":"Check the host ID file.","errors.KEYRING":"Unlock the OS keyring and retry.","errors.TRANSPORT":"Check network connectivity.","errors.TIMEOUT":"Request timed out. Check connectivity.","errors.AUTH":"Check sign-in and account permissions.","errors.RATE_LIMIT":"Check usage limits and retry later.","errors.SERVER":"Service unavailable. Retry later.","errors.INVALID_CATALOG":"Invalid catalog. Check plugin updates.","errors.NO_MODELS":"No visible models. Check plan access.","errors.UNKNOWN_MODEL":"Sync models and choose an available ID.","errors.SIGN_IN":"Check consent and retry sign-in.","errors.STALE":"Showing cached models. Sync again.","errors.MISMATCH":"Unexpected test response. Check the selected model.","errors.STREAM_CLOSED":"Stream ended early. Review results before retrying.","errors.MALFORMED_RESPONSE":"Malformed response. Check plugin compatibility.","errors.UNAVAILABLE":"Check Harness installation and account mode.","errors.POPUP":"Allow pop-ups and retry.","errors.INVALID_REQUEST":"Check request options and active operations.","errors.CONTENT_REFUSED":"The model declined. Review the request.","errors.EMPTY_RESPONSE":"No output. Check model capabilities.","errors.INVALID_RESPONSE":"Model response failed. Review the result.","errors.UNSUPPORTED_CONTENT":"Check supported input formats.","errors.UNKNOWN":"Run diagnostics and check Harness.","checks.installation":"Plugin installation","checks.compatibility":"Harness integration","checks.provider":"Provider registration","checks.keyring":"OS keyring","checks.models":"Model catalog","checks.passed":"Passed","checks.failed":"Failed","checks.skipped":"Skipped","checks.configured":"Configured","checks.verified":"Verified","checks.experimental":"Experimental","checks.unverified":"Unverified","checks.unsupported":"Unsupported","usage.days.one":"{n} day","models.tokens.one":"{n} token","usage.unreported.one":"Token counts unavailable for {n} request.","batch.title":"Compare capabilities and run checks","batch.description":"Image input comes from the catalog. Recent use excludes checks and covers this session. Completed checks are skipped by default.","batch.model":"Select models","batch.image":"Image input","batch.context":"Effective context","batch.text":"Response check","batch.tool":"Tool check","batch.observed":"Recent use","batch.declared":"Declared","batch.noReader":"Declared · attachments unavailable","batch.unspecified":"Not listed","batch.type":"Check type","batch.again":"Repeat completed checks","batch.maximum":"Maximum requests: {n}","batch.confirm":"These checks use plan allowance or credits. Run the selected checks?","batch.start":"Check selected models","batch.stopped":"Stopped","pick.title":"Model suggestions by task","pick.goal":"Task goal","pick.speed":"Fast response","pick.coding":"Long coding sessions","pick.image":"Image analysis","pick.success":"Reliability first","pick.context":"Large context","pick.info":"Uses the local usage period, excluding checks and cancellations. Does not assess code quality or change the chat model.","pick.speedInfo":"At least 3 speed samples. Compares average time to first text plus estimated time for 100 tokens.","pick.none":"No matching candidates.","pick.noData":"No comparable chat requests","pick.caution":"Limited evidence · sparse, mixed or incomplete data","pick.comparable":"20+ samples in the same request and input group","pick.last":"Last completion","pick.mode":"Request type","pick.text":"Text only","pick.tools":"Tools enabled","pick.images":"With images","pick.mixed":"Images and tools","pick.probes":"Connection checks","pick.input":"Input tokens","pick.breakdown":"Usage by request type and input size","pick.toolsInfo":"Includes cached input. Tools enabled means tools were offered, even if unused.","pick.legacy":"Unclassified requests excluded from suggestions: {n}","pick.requirements":"Preset requirements (optional)","pick.priority":"Priority","pick.preferred":"Preferred effort","pick.needsImage":"Require image input","pick.needsTool":"Require a passed tool check","pick.incompatible":"Current model does not meet the requirements.","pick.alternatives":"Alternatives · select to edit the preset.","pick.call":"Tool call or result"};var Zt={"live.hide":"不再显示","live.show":"在聊天中显示审阅状态","live.close":"关闭审阅状态","live.pending":"等待咨询","live.reviewing":"审核中","live.complete":"审核完成","live.partial":"部分审核完成","live.failed":"审核失败","live.missed":"缺少必要审核","live.collapse":"收起反馈","live.scope.edited":"编辑工具执行成功。","live.scope.unknown":"无法确认更改。","live.scope.mixed":"已检测到编辑，其他更改未确认。","live.scope.submitted":"仅咨询提交的摘要。","live.scope.help":"仅审核提交的内容。若需补充审核，请在 /advise 后输入摘要。","history.group":"主供应商 / 模型 · 阶段","history.samples":"采纳 / 已评价","history.few":"样本不足","history.select":"选为顾问","history.threshold":"需已知供应商和至少 {n} 条评价。该门槛不代表统计显著性。","history.reports":"令牌报告","live.feedback":"查看反馈","history.title":"审核历史","history.rate":"采纳率","history.unknownProvider":"未知提供商","history.mainModel":"主模型","history.plan":"方案","history.consultation":"手动咨询","history.implementation":"实施后审核","history.diagnosis":"错误诊断","history.applied":"全部采纳","history.partial":"部分采纳","history.declined":"未采纳","history.unchanged":"无需修改","history.unknown":"未报告","history.override":"我的评价","history.original":"使用主模型报告","history.unfinished":"未完成","history.latest":"近 30 天最新 30 条","history.roi":"模型组合效果对比","history.avgTokens":"平均令牌","history.note":"在全部采纳、部分采纳与未采纳中，全部或部分采纳的比例。以你的评价为准，此比例不衡量代码质量。","advisor.postReview":"完成前审核代码修改","advisor.onRepeat":"连续两次出现相同错误时咨询","advisor.extraHelp":"自动审查可能向所选顾问的供应商发送代码片段或错误摘要。","advisor.smartHint":"跳过修正错别字等简单任务。","advisor.manualHint":"仅在聊天中使用 /advise 时审查。","advisor.minimum":"所选选项每轮至少需要 {n} 次尝试。","advisor.dailyCalls":"每日请求数","advisor.dailyTokens":"每日令牌预算","preview.remaining":"今日剩余审查额度","preview.unlimited":"不限","preview.single":"单次审查 · 1 个请求","preview.dual":"双顾问审核 · 最多 2 个请求","preview.estimate":"预计消耗 {n} 个令牌","preview.length":"计划字数（可选，1–8000）","preview.primaryOnly":"当前额度仅够主顾问使用。","preview.reserved":"进行中的请求已预留 {n} 个令牌。","preview.blocked":"当前已阻止审查","advisor.daily":"每日限额在 UTC 00:00 重置。设为 0 表示不限。","advisor.help":"示例和限额规则","advisor.stats":"今天和最近 7 天的用量","advisor.success":"成功","advisor.trigger":"审核时机","advisor.always":"设计与实施审核","advisor.smart":"智能","advisor.manual":"仅手动","advisor.preset":"审核重点","advisor.balanced":"均衡","advisor.architect":"架构","advisor.reviewer":"代码审查","advisor.performance":"性能","advisor.devil":"质疑假设","advisor.routing":"输入「/advise architect 审查登录流程」即可获取设计建议，不会更改代码。","advisor.limits":"顾问预算与用量","advisor.turn":"每轮最多尝试次数","advisor.failure":"审核失败或达到限额时","advisor.block":"停止任务","advisor.solo":"仅由主模型继续执行","advisor.rules":"输入和输出令牌合并计数。 最后一次请求可能超出限额，之后的请求将被阻止。","advisor.retryHint":"审查失败后，若仍有尝试次数，可再次提交修改后的计划。","advisor.setupMenu":"在设置 → ChatGPT 中连接账户并收藏顾问模型。","advisor.selectMain":"外部主模型已禁用，请在审查设置中启用。","advisor.same":"与主模型相同，请更换顾问。","advisor.unknown":"模型信息不足，运行时检查。","advisor.reconnect":"登录已更改，请重新连接。","advisor.reselect":"顾问不可用，请重新选择。","trace.tempOk":"临时文件写入并删除成功","trace.tempFail":"临时文件检查失败，请检查空间和权限。","trace.title":"最近审查阶段（30 分钟内）","trace.exposed":"工具已提供","trace.unknown":"未确认调用，请查看 Harness 运行记录。","trace.entered":"已进入工具，未确认响应。","trace.failed":"审查失败，请查看运行记录。","trace.received":"已收到响应，未确认传递。","trace.delivered":"反馈已传给主模型的下一步","advisor.sharedMenu":"共享此账户的所有配置","advisor.chooseMenu":"主模型负责执行任务。请选择顾问。","advisor.title":"顾问模式","advisor.off":"关闭","advisor.hint":"在模型选项卡中点击 ☆ 添加顾问。","advisor.effort":"审核推理强度","advisor.maxWords":"回复最大词数","advisor.allMain":"允许非 DeepSeek 主模型使用","advisor.dual":"辅助顾问（双顾问）","advisor.dualMode":"双顾问触发时机","advisor.dualAlways":"始终同时调用两位顾问","advisor.dualConditional":"复杂任务、连续错误及 /advise dual","advisor.dualManual":"仅 /advise dual","advisor.dualPreset":"辅助审查重点","advisor.dualEffort":"辅助审查强度","advisor.dualPrivacy":"触发双顾问时，脱敏摘要可能同时发送给两个提供方，并计入 2 次每日请求。","advisor.dualBadge":"双顾问","advisor.dualPairs":"快捷组合","advisor.pairArchDevil":"架构 + 反例","advisor.pairReviewPerf":"审查 + 性能","advisor.pairBalDevil":"均衡 + 反例","advisor.confirmExternal":"要在共享此账户的所有配置中将主模型的方案发送给 {n} 吗？方案可能包含任务详情或代码，并消耗该提供商的额度。","advisor.confirm":"要为使用此账号配置的所有配置文件启用吗？主模型 编写的方案将发送给 OpenAI，可能包含任务详情或代码，并消耗套餐额度。","transfer.reloadList":"重新加载账户和恢复历史","transfer.title":"设置备份与恢复","transfer.download":"下载备份","transfer.file":"载入备份","transfer.copy":"从其他账户复制","transfer.target":"目标账户 · {n}","transfer.favorites":"收藏","transfer.models":"模型设置","transfer.merge":"合并 · 保留现有值","transfer.replace":"替换选中部分","transfer.preview":"预览更改","transfer.legend":"新增 / 更改 / 删除 / 冲突保留","transfer.order":"顺序更改","transfer.missing":"目录中缺失","transfer.invalid":"不兼容的设置","transfer.history":"恢复历史 · 7 天内最多 5 条","transfer.undo":"预览撤销上次恢复","transfer.done":"已应用设置。","transfer.stale":"设置或历史已更改。请重新预览。","transfer.usage":"包含用量记录 · 恢复时仅可替换","transfer.note":"不含凭据。请妥善保管 JSON 文件。","account.confirmForget":"要退出所有共用此账号的配置并删除其凭据、别名、收藏、最近的模型、模型设置、预设、预算及本地用量记录吗？无需删除即可添加其他账号。","account.awaiting":"等待批准","account.connected":"已连接","account.disconnected":"未连接","account.unavailable":"不可用","account.checking":"检查中","account.refresh":"刷新状态","account.id":"账号 ID","account.title":"ChatGPT 账号","account.planGranted":"已授权使用套餐","account.autoRefresh":"自动刷新","account.expires":"令牌到期时间","account.completeSignIn":"在新标签页中登录并选择工作区。","account.planDescription":"在 Harness 中使用 ChatGPT 套餐。请求会消耗额度或点数。可在 ChatGPT 设置中管理授权。","account.waiting":"等待授权","account.consentHelp":"请使用原账号重新登录。若要使用其他账号，请在下方添加新 ID。","account.troubleshoot":"登录和套餐共享帮助","account.residency":"如果浏览器提示数据驻留限制，请取消正在进行的登录，然后选择符合条件的个人或其他工作区。","account.planRequired":"需要授权使用套餐。请向管理员确认应用权限与共享限额。若已达到用量限制，请稍后重试。","account.sharingHelp":"OpenAI 套餐共享指南","account.adminHelp":"管理员外部访问设置","account.cancelSignIn":"取消登录","account.confirmLogout":"要在使用此账号的所有配置中退出登录吗？","account.logout":"退出登录","account.reconnect":"重新登录","account.signIn":"使用 ChatGPT 继续","account.forget":"忘记账号","profiles.title":"配置中的账号","profiles.hide":"隐藏账号","profiles.manage":"添加或切换账号","profiles.switchHelp":"切换后将保存为此配置的默认账号。更换工作区时请新建对话。","profiles.active":"当前账号","profiles.loginRequired":"需要登录","profiles.alias":"别名","profiles.save":"保存","profiles.cancel":"取消","profiles.confirmSwitch":"此配置要切换到该账号吗？现有对话可能包含其他账号的数据。","profiles.switch":"切换","profiles.editAlias":"编辑别名","profiles.remove":"移除","profiles.newId":"新账号 ID","profiles.example":"新 ID（如 personal）","profiles.add":"添加账号","profiles.idRules":"请以小写字母开头，仅使用小写字母、数字和连字符。添加后当前账号仍保持启用。","diagnostics.retry":" 建议等待 {n} 秒","diagnostics.toolPassed":"工具调用与结果返回验证通过","diagnostics.responsePassed":"响应验证通过","diagnostics.synced":"模型已同步。","diagnostics.working":"处理中…","diagnostics.signIn":"ChatGPT 登录","diagnostics.images":"图片","diagnostics.switching":"切换配置文件账户","diagnostics.title":"诊断","diagnostics.run":"运行诊断","diagnostics.description":"检查连接和模型发现，不执行推理。","diagnostics.features":"宿主功能","diagnostics.available":"可用","diagnostics.unavailable":"不可用","diagnostics.copy":"复制诊断信息","diagnostics.copied":"已复制。","diagnostics.clipboard":"请检查剪贴板权限。","catalog.text":"文本","catalog.changes":"最近的目录更改","catalog.added":"已添加","catalog.removed":"已移除","catalog.fields":"上下文 · 推理级别 · 默认值 · 输入","catalog.defaultContext":"默认上下文","catalog.defaultEffort":"默认推理级别","catalog.title":"目录","catalog.multimodal":"文本 + 图片","catalog.defaults":"服务器默认值","catalog.effective":"生效设置","catalog.checks":"最近完成的检查。账户、能力、生效设置或 Harness 版本变化时结果失效。","catalog.response":"响应","catalog.tool":"工具","catalog.untested":"未测试","catalog.passed":"通过","catalog.mismatch":"不匹配","catalog.missing":"模型不可用。","catalog.changedContext":"上下文上限已更改","catalog.unsupportedEffort":"不支持此推理级别","catalog.review":"检查已保存的设置","catalog.remove":"移除设置","catalog.removeInvalid":"移除不兼容的已保存值？","catalog.keepCompatible":"保留兼容设置","models.title":"可用模型","models.sync":"同步模型","models.updated":"上次同步","models.search":"搜索模型","models.order":"聊天中只显示收藏的模型。点击此处的模型名称即可选择测试对象。","models.filters":"模型筛选","models.imagesOnly":"仅支持图片","models.minContext":"最小上下文","models.observed":"观测结果","models.all":"全部","models.errors":"错误或限流","models.clean":"未发现错误","models.fastest":"首段文本最快","models.throughput":"每秒令牌数最高","models.clear":"清除筛选","models.period":"使用本地用量中选择的时段。","models.recent":"最近使用","models.favorite":"收藏","models.images":"图片","models.text":"仅文本","models.tokens":"{n} 个令牌","models.settings":"模型设置","models.custom":"自定义","models.replacePreset":"替换此预设？","models.context":"上下文上限","models.effort":"推理级别","models.default":"模型默认值","models.apply":"应用","models.reset":"重置","models.presetName":"预设名称","models.description":"描述或用途","models.savePreset":"保存预设","models.noMatch":"没有匹配的模型。","models.empty":"没有可用模型。请检查套餐权限。","models.testTitle":"连接测试","models.testCost":"响应测试消耗一次套餐请求，工具测试最多两次。不会运行模型提供的代码。","models.testModel":"测试模型","models.confirmResponse":"向所选模型发送一次测试请求？","models.testResponse":"测试响应","models.confirmTool":"测试工具调用和结果返回？最多消耗两次套餐请求。","models.testTool":"测试工具调用","presets.preview":"当前 → 应用后","presets.apply":"应用预设","presets.edit":"编辑预设","presets.duplicate":"复制预设","presets.confirmDelete":"删除预设？","presets.delete":"删除预设","presets.confirmDefaults":"不支持的选项将使用默认值。保存吗？","presets.saveAs":"另存为","presets.description":"任务描述","presets.target":"目标模型","presets.limit":"预设上限","presets.effort":"预设推理级别","presets.default":"默认","presets.saveCopy":"保存副本","presets.saveChanges":"保存更改","presets.close":"关闭","presets.title":"任务预设","presets.review":"检查 ","presets.warning":"应用后将更改模型默认值和测试选择。请在对话中手动选择模型。","setup.review":"查看诊断","setup.signIn":"前往登录","setup.sync":"前往模型同步","setup.test":"前往响应测试","setup.failed":"失败","setup.choose":"先收藏模型，再在聊天中从 chatgpt-connect 选择该模型","setup.response":"响应检查","setup.title":"设置 ChatGPT","setup.route":"请在对话中使用 chatgpt-connect。内置 openai-codex 使用独立凭据。","setup.providers":"Harness · 提供商 · 密钥环","setup.failures":"查看失败的检查","setup.passed":"检查通过","setup.run":"运行诊断以验证","setup.waiting":"等待浏览器","setup.approved":"已批准","setup.loginRequired":"需要登录","setup.sharing":"套餐共享","setup.denied":"未授权","setup.unknown":"未知","setup.discovery":"模型发现","setup.cached":" （缓存）","setup.cost":"检查可选。文本检查消耗一次套餐请求，工具检查最多两次。","statistics.dayTokens":"每日令牌预算","statistics.dayRequests":"每日请求数","statistics.weekTokens":"7 天令牌数","statistics.weekRequests":"7 天请求数","statistics.contributor":"用量最高的模型","statistics.prediction":"预计达到时间","statistics.nextDay":"下一个 UTC 日","statistics.estimate":"按此前 7 个完整日的平均速度估算，至少需有 3 天使用记录。","statistics.limits":"本地预算","statistics.warnings":"今日和含今日在内的近 7 个 UTC 日用量达到 50%、80%、100% 时提醒。留空可关闭，不会阻止请求。","statistics.save":"保存预算","statistics.model":"模型 {n}","statistics.export":"导出 {n}","statistics.firstText":"首段文本","statistics.completion":"完成耗时","statistics.smallSample":" · 样本少","statistics.requestChange":"请求数变化 ","statistics.tokenChange":" · 令牌数变化 ","statistics.noPrevious":"无上期记录","statistics.compare":"模型对比","statistics.sort":"对比排序","statistics.mostTokens":"令牌数最多","statistics.mostRequests":"请求数最多","statistics.highLatency":"完成耗时 P95 最高","statistics.partial":"今天尚未结束 · 对比时段","statistics.retention":"前 {n} 天超出 {limit} 天的保留期限","statistics.percentiles":"所有模型 · P50 和 P95 是自 v0.23 起完成耗时的分桶上限。样本少于 20 时波动较大。成功率不计取消。","statistics.avgFirstText":"平均首段文本耗时和速度各需 3 个样本。速度根据首段文本后的时间和含推理的输出令牌数估算。","statistics.requests":"次请求","statistics.tokens":"令牌","statistics.share":"令牌占比","statistics.success":"成功率","statistics.completed":"已完成","statistics.cancelled":"已取消","statistics.average":"平均","statistics.cache":"缓存","statistics.limited":"受限","usage.incomplete":"用量和预算统计可能不完整。本次会话未保存的请求数：{n}","usage.reached":"已达到本地预算","usage.warning":"本地预算提醒","usage.mainChat":"主对话","usage.title":"本地用量","usage.today":"今天","usage.days":"{n} 天","usage.refresh":"刷新用量","usage.description":"仅统计此设备上该账号通过插件发出的请求。无法查看套餐余额。","usage.unavailable":"无法获取用量。请重试。","usage.loading":"加载中…","usage.empty":"此时段无请求。","usage.failures":"各阶段失败请求","usage.headers":"响应头","usage.first":"首个事件","usage.stream":"流式传输","usage.timeout":"总超时","usage.tokens":"令牌总数","usage.requests":"请求数","usage.cached":"缓存输入","usage.duration":"平均耗时","usage.firstEvent":"首个事件平均耗时","usage.firstText":"首段文本平均耗时","usage.generation":"首段文本后平均耗时","usage.unreported":"有 {n} 次请求缺少令牌数。","usage.uncached":"未缓存输入","usage.cachedTokens":"缓存输入令牌","usage.output":"输出","usage.reasoning":"含推理","usage.limited":"触发限流","usage.daily":"每日令牌数","usage.history":"保留 {n} 天","usage.confirmClear":"清除此账号的全部本地用量记录？","usage.clear":"清除记录","ui.collapse":"收起","ui.manage":"管理账号","ui.language":"显示语言","ui.auto":"自动","ui.confirm":"确认","ui.tabAccount":"账号","ui.tabModels":"模型","ui.tabUsage":"用量与诊断","errors.INVALID_BACKUP":"请检查备份格式和架构版本。","errors.BACKUP_IO":"检查备份路径和权限。不会覆盖现有文件。","errors.UPDATE_INVALID":"无法验证版本和市场元数据。","errors.UPDATE_UNAVAILABLE":"无法获取版本信息。请稍后重试。","errors.DATABASE_VERSION":"请更新插件以读取新版设置数据库。","errors.ACCOUNT_REMOVED":"账号已移除。用 account use <id> 选择账号或用 account reset 恢复配置默认值。","errors.KEYRING_SIZE":"账号信息超出密钥环容量。","errors.BROWSER_FAILED":"无法打开浏览器。请移除浏览器参数后重新登录。","errors.PRESET_LIMIT":"合并后将超过 32 个预设。","errors.PRESET_EXISTS":"此预设名已存在。请选择其他名称。","errors.INVALID_MODEL_OPTIONS":"检查模型上下文上限和支持的推理级别。","errors.TASK_ACTIVE":"等待当前任务完成后重试。","errors.SWITCH_UNAVAILABLE":"配置编辑器不可用。","errors.INVALID_ALIAS":"标签最多 48 个字符。","errors.ACCOUNT_EXISTS":"此 ID 已注册。请从列表重新登录。","errors.INVALID_ACCOUNT":"检查配置和账号 ID。以小写字母开头，限 48 个小写字母、数字或连字符。","errors.INVALID_MODE":"检查此配置的插件模式。","errors.LOGIN_TIMEOUT":"登录超时。请重新开始。","errors.LOGIN_CANCELLED":"登录已取消。准备好后请重试。","errors.ALREADY_CONNECTED":"已连接。请刷新状态。","errors.CONSENT_INCOMPLETE":"完成目标工作区的授权。","errors.SESSION_CHANGED":"账号已更改。请刷新状态。","errors.SESSION_BUSY":"会话正在使用。请稍后重试。","errors.LOGIN_REQUIRED":"请登录 ChatGPT。","errors.ACCOUNT_MISMATCH":"请使用上次注册的账号登录。","errors.INVALID_CLIENT":"账号记录无效。请忘记此账号并重新登录。","errors.EXCHANGE_FAILED":"授权码交换失败。请重新登录。","errors.REFRESH_FAILED":"刷新失败。检查网络后重试。","errors.REVOCATION_UNCONFIRMED":"请在 ChatGPT 设置中确认撤销授权。","errors.TOKEN_INVALID":"令牌响应无效。请重新登录。","errors.PLAN_RESIDENCY_RESTRICTED":"此工作区的数据驻留要求阻止了套餐共享。请选择其他符合条件的工作区。","errors.PLAN_NOT_GRANTED":"检查套餐权限和工作区策略。","errors.IDENTITY":"身份验证失败。检查系统时间和账号。","errors.VAULT_INVALID":"检查密钥环数据和目录权限。","errors.HOST_ID":"检查主机 ID 文件。","errors.KEYRING":"解锁系统密钥环后重试。","errors.TRANSPORT":"请检查网络连接。","errors.TIMEOUT":"请求超时。请检查网络。","errors.AUTH":"检查登录状态和账号权限。","errors.RATE_LIMIT":"检查用量限制，稍后重试。","errors.SERVER":"服务不可用。请稍后重试。","errors.INVALID_CATALOG":"目录无效。请检查插件更新。","errors.NO_MODELS":"没有可见模型。请检查套餐权限。","errors.UNKNOWN_MODEL":"同步模型并选择可用 ID。","errors.SIGN_IN":"检查授权并重新登录。","errors.STALE":"正在显示缓存模型。请重新同步。","errors.MISMATCH":"测试响应异常。检查所选模型。","errors.STREAM_CLOSED":"流提前结束。重试前请检查结果。","errors.MALFORMED_RESPONSE":"响应格式错误。检查插件兼容性。","errors.UNAVAILABLE":"检查 Harness 安装和账号模式。","errors.POPUP":"允许弹窗后重试。","errors.INVALID_REQUEST":"检查请求选项和正在执行的操作。","errors.CONTENT_REFUSED":"模型拒绝了请求。请检查请求内容。","errors.EMPTY_RESPONSE":"没有输出。检查模型能力。","errors.INVALID_RESPONSE":"模型响应失败。请查看结果。","errors.UNSUPPORTED_CONTENT":"检查支持的输入格式。","errors.UNKNOWN":"运行诊断并检查 Harness。","checks.installation":"插件安装","checks.compatibility":"Harness 集成","checks.provider":"提供商注册","checks.keyring":"系统密钥环","checks.models":"模型目录","checks.passed":"通过","checks.failed":"失败","checks.skipped":"已跳过","checks.configured":"已配置","checks.verified":"已验证","checks.experimental":"实验性","checks.unverified":"未验证","checks.unsupported":"不支持","usage.days.one":"{n} 天","models.tokens.one":"{n} 个令牌","usage.unreported.one":"{n} 个请求没有令牌计数。","batch.title":"能力比较与批量检查","batch.description":"图片输入来自目录。最近使用仅包含本次运行中的非检查请求。默认跳过已完成的检查。","batch.model":"选择模型","batch.image":"图片输入","batch.context":"生效上下文","batch.text":"响应检查","batch.tool":"工具检查","batch.observed":"最近使用","batch.declared":"声明支持","batch.noReader":"已声明 · 附件不可用","batch.unspecified":"未列出","batch.type":"检查类型","batch.again":"重新运行已完成的检查","batch.maximum":"最多请求次数：{n}","batch.confirm":"检查会消耗套餐额度或点数。运行所选检查吗？","batch.start":"检查所选模型","batch.stopped":"已停止","pick.title":"按任务推荐模型","pick.goal":"任务目标","pick.speed":"快速响应","pick.coding":"长时间编程","pick.image":"图像分析","pick.success":"稳定性优先","pick.context":"大上下文","pick.info":"使用所选期间的本地记录，排除检查和取消的请求。不评估代码质量，也不更改聊天模型。","pick.speedInfo":"至少 3 个速度样本。比较平均首文本时间加预计生成 100 个令牌的时间。","pick.none":"没有符合条件的候选模型。","pick.noData":"无可比较的聊天请求","pick.caution":"仅供参考 · 样本少、条件不同或数据不完整","pick.comparable":"相同请求类型与输入区间内至少 20 个样本","pick.last":"最近完成日期","pick.mode":"请求类型","pick.text":"仅文本","pick.tools":"启用工具","pick.images":"包含图片","pick.mixed":"图片与工具","pick.probes":"连接检查","pick.input":"输入令牌","pick.breakdown":"按请求类型和输入大小统计","pick.toolsInfo":"含缓存输入。启用工具表示提供了工具，即使没有调用。","pick.legacy":"未分类且不参与推荐的请求：{n}","pick.requirements":"预设要求（可选）","pick.priority":"优先级","pick.preferred":"偏好推理强度","pick.needsImage":"需要图片输入","pick.needsTool":"需要通过工具检查","pick.incompatible":"当前模型不满足条件。","pick.alternatives":"替代模型 · 选择后编辑预设。","pick.call":"工具调用或结果"};var es={"live.hide":"फिर न दिखाएँ","live.show":"चैट में समीक्षा की स्थिति दिखाएँ","live.close":"समीक्षा की स्थिति बंद करें","live.pending":"सलाह की प्रतीक्षा","live.reviewing":"समीक्षा जारी","live.complete":"समीक्षा पूरी","live.partial":"आंशिक समीक्षा","live.failed":"समीक्षा विफल","live.missed":"आवश्यक समीक्षा छूट गई","live.collapse":"फ़ीडबैक छिपाएँ","live.scope.edited":"संपादन टूल सफल रहा।","live.scope.unknown":"बदलाव की पुष्टि नहीं हुई।","live.scope.mixed":"संपादन हुआ। अन्य बदलावों की पुष्टि नहीं हुई।","live.scope.submitted":"केवल भेजे गए सारांश पर सलाह दी जाती है।","live.scope.help":"केवल भेजी गई सामग्री की समीक्षा होती है। और सलाह के लिए /advise के बाद सारांश लिखें।","history.group":"मुख्य प्रदाता / मॉडल · चरण","history.samples":"अपनाए / मूल्यांकित","history.few":"अपर्याप्त नमूने","history.select":"सलाहकार चुनें","history.threshold":"ज्ञात प्रदाता और {n} मूल्यांकन आवश्यक हैं। यह सीमा सांख्यिकीय महत्व नहीं दर्शाती।","history.reports":"टोकन रिपोर्ट","live.feedback":"फ़ीडबैक देखें","history.title":"समीक्षा इतिहास","history.rate":"स्वीकृति दर","history.unknownProvider":"अज्ञात प्रदाता","history.mainModel":"मुख्य मॉडल","history.plan":"योजना","history.consultation":"परामर्श","history.implementation":"कोड समीक्षा","history.diagnosis":"निदान","history.applied":"पूरी तरह लागू","history.partial":"आंशिक रूप से लागू","history.declined":"अस्वीकृत","history.unchanged":"बदलाव ज़रूरी नहीं","history.unknown":"रिपोर्ट नहीं मिली","history.override":"आपका मूल्यांकन","history.original":"मुख्य मॉडल की रिपोर्ट लें","history.unfinished":"अधूरा","history.latest":"30 दिनों की नवीनतम 30 समीक्षाएँ","history.roi":"मॉडल जोड़ी तुलना","history.avgTokens":"औसत टोकन","history.note":"लागू या अस्वीकृत समीक्षाओं में से पूरी या आंशिक रूप से लागू समीक्षाओं का अनुपात। आपके मूल्यांकन को प्राथमिकता मिलती है। यह कोड की गुणवत्ता का माप नहीं है।","advisor.postReview":"पूरा होने से पहले कोड की समीक्षा करें","advisor.onRepeat":"लगातार दो बार एक ही त्रुटि पर सलाह लें","advisor.extraHelp":"स्वचालित समीक्षा में कोड के अंश या त्रुटियों का सारांश चुने गए सलाहकारों के प्रदाताओं को भेजा जा सकता है।","advisor.smartHint":"वर्तनी सुधार जैसे छोटे बदलाव छोड़ें।","advisor.manualHint":"चैट में /advise देने पर ही समीक्षा होगी।","advisor.minimum":"इन विकल्पों के लिए प्रति टर्न कम से कम {n} प्रयास चाहिए।","advisor.dailyCalls":"दैनिक अनुरोध","advisor.dailyTokens":"दैनिक टोकन बजट","preview.remaining":"समीक्षा के लिए आज शेष","preview.unlimited":"असीमित","preview.single":"एकल समीक्षा · 1 अनुरोध","preview.dual":"दोहरी समीक्षा · अधिकतम 2 अनुरोध","preview.estimate":"अनुमानित टोकन · {n}","preview.length":"योजना की लंबाई (वैकल्पिक, 1–8000 अक्षर)","preview.primaryOnly":"मौजूदा सीमा में केवल मुख्य सलाहकार उपलब्ध है।","preview.reserved":"लंबित अनुरोधों के लिए {n} टोकन आरक्षित हैं।","preview.blocked":"फ़िलहाल समीक्षा अवरुद्ध है","advisor.daily":"दैनिक सीमाएँ 00:00 UTC पर रीसेट होती हैं। 0 का अर्थ है कोई सीमा नहीं।","advisor.help":"उदाहरण और सीमा की गणना","advisor.stats":"आज और पिछले 7 दिनों का उपयोग","advisor.success":"सफल","advisor.trigger":"समीक्षा का समय","advisor.always":"डिज़ाइन और कार्यान्वयन","advisor.smart":"स्मार्ट","advisor.manual":"केवल मैन्युअल","advisor.preset":"समीक्षा का विषय","advisor.balanced":"संतुलित","advisor.architect":"आर्किटेक्चर","advisor.reviewer":"कोड समीक्षा","advisor.performance":"प्रदर्शन","advisor.devil":"मान्यताओं पर सवाल","advisor.routing":"बिना कोड बदले सलाह लेने के लिए चैट में “/advise architect लॉगिन प्रक्रिया की समीक्षा करें” लिखें।","advisor.limits":"सलाहकार का बजट और उपयोग","advisor.turn":"हर टर्न में प्रयास","advisor.failure":"विफलता या सीमा पर","advisor.block":"काम रोकें","advisor.solo":"केवल मुख्य मॉडल के साथ जारी रखें","advisor.rules":"इनपुट और आउटपुट टोकन जोड़े जाते हैं। अंतिम अनुरोध सीमा पार कर सकता है और अगले अनुरोध रोक दिए जाते हैं।","advisor.retryHint":"समीक्षा विफल होने पर प्रयास बचे हों तो संशोधित योजना फिर भेज सकते हैं।","advisor.setupMenu":"सेटिंग्स → ChatGPT में कनेक्ट करें और सलाहकार को स्टार दें।","advisor.selectMain":"बाहरी मुख्य मॉडल बंद हैं। समीक्षा सेटिंग में अनुमति दें।","advisor.same":"एक ही मॉडल है। दूसरा सलाहकार चुनें।","advisor.unknown":"मॉडल की जानकारी अधूरी है। चलाते समय जाँच होगी।","advisor.reconnect":"लॉगिन बदला है। फिर से जुड़ें।","advisor.reselect":"सलाहकार उपलब्ध नहीं है। दूसरा चुनें।","trace.tempOk":"अस्थायी फ़ाइल लिखी और हटाई गई","trace.tempFail":"अस्थायी फ़ाइल जाँच विफल। जगह और अनुमति जाँचें।","trace.title":"हाल की समीक्षा (30 मिनट)","trace.exposed":"टूल उपलब्ध","trace.unknown":"कॉल की पुष्टि नहीं हुई। Harness लॉग देखें।","trace.entered":"टूल शुरू हुआ। जवाब की पुष्टि नहीं हुई।","trace.failed":"समीक्षा विफल। लॉग देखें।","trace.received":"जवाब मिला। वितरण की पुष्टि नहीं हुई।","trace.delivered":"मुख्य मॉडल के अगले चरण में प्रतिक्रिया भेजी गई","advisor.sharedMenu":"इस खाते की सभी प्रोफ़ाइलें","advisor.chooseMenu":"मुख्य मॉडल काम का नेतृत्व करेगा। सलाहकार चुनें।","advisor.title":"सलाहकार मोड","advisor.off":"बंद","advisor.hint":"मॉडल टैब में ☆ दबाकर सलाहकार जोड़ें।","advisor.effort":"समीक्षा तर्क स्तर","advisor.maxWords":"अधिकतम उत्तर शब्द","advisor.allMain":"गैर-DeepSeek मुख्य मॉडल की अनुमति दें","advisor.dual":"द्वितीयक सलाहकार (ड्युअल)","advisor.dualMode":"ड्युअल ट्रिगर","advisor.dualAlways":"हमेशा दोनों सलाहकार","advisor.dualConditional":"जटिल कार्य, लगातार त्रुटियाँ और /advise dual","advisor.dualManual":"केवल /advise dual","advisor.dualPreset":"द्वितीयक दृष्टिकोण","advisor.dualEffort":"द्वितीयक प्रयास","advisor.dualPrivacy":"ड्युअल मोड चलने पर साफ़ किए गए सारांश दोनों प्रदाताओं को भेजे जा सकते हैं और दैनिक सीमा से 2 अनुरोध घटेंगे।","advisor.dualBadge":"ड्युअल","advisor.dualPairs":"त्वरित जोड़ियाँ","advisor.pairArchDevil":"आर्किटेक्चर + प्रतिवाद","advisor.pairReviewPerf":"समीक्षा + प्रदर्शन","advisor.pairBalDevil":"संतुलित + प्रतिवाद","advisor.confirmExternal":"इस खाते को साझा करने वाली सभी प्रोफ़ाइलों में मुख्य मॉडल की योजना {n} को भेजें? योजना में कार्य विवरण या कोड हो सकता है और उस प्रदाता का कोटा खर्च होगा।","advisor.confirm":"इस पंजीकरण का उपयोग करने वाली सभी प्रोफ़ाइलों में मुख्य मॉडल की योजना OpenAI को भेजें? इसमें कार्य का विवरण या कोड हो सकता है और आपके प्लान का कोटा खर्च होगा।","transfer.reloadList":"खाते और बहाली इतिहास फिर से लोड करें","transfer.title":"सेटिंग बैकअप और बहाली","transfer.download":"बैकअप डाउनलोड करें","transfer.file":"बैकअप खोलें","transfer.copy":"दूसरे खाते से कॉपी करें","transfer.target":"लक्ष्य खाता · {n}","transfer.favorites":"पसंदीदा","transfer.models":"मॉडल सेटिंग","transfer.merge":"मिलाएँ · मौजूदा मान रखें","transfer.replace":"चुने हुए भाग बदलें","transfer.preview":"बदलाव देखें","transfer.legend":"जोड़े / बदले / हटाए / टकराव पर रखे","transfer.order":"क्रम बदला","transfer.missing":"सूची में नहीं","transfer.invalid":"असंगत सेटिंग","transfer.history":"बहाली इतिहास · 7 दिन, अधिकतम 5","transfer.undo":"पिछली बहाली वापस लेने का पूर्वावलोकन","transfer.done":"सेटिंग लागू हुईं।","transfer.stale":"सेटिंग या इतिहास बदल गया। फिर से देखें।","transfer.usage":"उपयोग शामिल करें · बहाली पर केवल बदलें","transfer.note":"लॉगिन विवरण शामिल नहीं हैं। JSON फ़ाइल निजी रखें।","account.confirmForget":"इस पंजीकरण का उपयोग करने वाली सभी प्रोफ़ाइल से लॉग आउट करके लॉगिन विवरण, उपनाम, पसंदीदा, हालिया मॉडल, मॉडल सेटिंग, प्रीसेट, बजट और स्थानीय उपयोग इतिहास मिटाएँ? इसे हटाए बिना भी दूसरा खाता जोड़ सकते हैं।","account.awaiting":"अनुमति की प्रतीक्षा","account.connected":"कनेक्ट है","account.disconnected":"डिस्कनेक्ट है","account.unavailable":"उपलब्ध नहीं","account.checking":"जाँच जारी","account.refresh":"स्थिति अपडेट करें","account.id":"खाता आईडी","account.title":"ChatGPT खाता","account.planGranted":"प्लान की अनुमति मिली","account.autoRefresh":"अपने आप अपडेट","account.expires":"टोकन की समाप्ति","account.completeSignIn":"नए टैब में लॉग इन करके कार्यक्षेत्र चुनें।","account.planDescription":"Harness में अपना ChatGPT प्लान इस्तेमाल करें। अनुरोधों पर कोटा या क्रेडिट खर्च होते हैं। अनुमति ChatGPT सेटिंग में बदलें।","account.waiting":"अनुमति की प्रतीक्षा","account.consentHelp":"मूल खाते से फिर लॉग इन करें। दूसरे खाते के लिए नीचे नई आईडी जोड़ें।","account.troubleshoot":"लॉगिन और प्लान साझा करने में सहायता","account.residency":"यदि ब्राउज़र डेटा भंडारण क्षेत्र की रोक दिखाए, तो लंबित लॉगिन रद्द करें और पात्र निजी या अन्य कार्यक्षेत्र चुनें।","account.planRequired":"प्लान की अनुमति ज़रूरी है। ऐप की अनुमति और साझाकरण सीमा के बारे में व्यवस्थापक से पूछें। उपयोग सीमा पूरी हो गई हो तो बाद में प्रयास करें।","account.sharingHelp":"OpenAI प्लान साझा करने की गाइड","account.adminHelp":"व्यवस्थापक की बाहरी पहुँच सेटिंग","account.cancelSignIn":"लॉगिन रद्द करें","account.confirmLogout":"इस खाते का उपयोग करने वाली सभी प्रोफ़ाइल से लॉग आउट करें?","account.logout":"लॉग आउट","account.reconnect":"फिर लॉग इन करें","account.signIn":"ChatGPT से आगे बढ़ें","account.forget":"खाता भूलें","profiles.title":"प्रोफ़ाइल के खाते","profiles.hide":"खाते छिपाएँ","profiles.manage":"खाता जोड़ें या बदलें","profiles.switchHelp":"चयन इस प्रोफ़ाइल का डिफ़ॉल्ट बनेगा। कार्यक्षेत्र बदलने पर नई चैट शुरू करें।","profiles.active":"सक्रिय","profiles.loginRequired":"लॉगिन ज़रूरी","profiles.alias":"उपनाम","profiles.save":"सहेजें","profiles.cancel":"रद्द करें","profiles.confirmSwitch":"इस प्रोफ़ाइल का खाता बदलें? पुरानी चैट में दूसरे खाते का डेटा हो सकता है।","profiles.switch":"बदलें","profiles.editAlias":"उपनाम बदलें","profiles.remove":"हटाएँ","profiles.newId":"नई खाता आईडी","profiles.example":"नई आईडी (जैसे personal)","profiles.add":"खाता जोड़ें","profiles.idRules":"छोटे अंग्रेज़ी अक्षर से शुरू करें। छोटे अक्षर, अंक और हाइफ़न मान्य हैं। मौजूदा खाता सक्रिय रहेगा।","diagnostics.retry":" सुझाया गया इंतज़ार {n} सेकंड","diagnostics.toolPassed":"टूल कॉल और परिणाम सत्यापित","diagnostics.responsePassed":"उत्तर सत्यापित","diagnostics.synced":"मॉडल सिंक हो गए।","diagnostics.working":"काम जारी है…","diagnostics.signIn":"ChatGPT लॉगिन","diagnostics.images":"चित्र","diagnostics.switching":"प्रोफ़ाइल खाता बदलना","diagnostics.title":"निदान","diagnostics.run":"निदान चलाएँ","diagnostics.description":"बिना अनुमान चलाए कनेक्शन और मॉडल खोज जाँचें।","diagnostics.features":"होस्ट सुविधाएँ","diagnostics.available":"उपलब्ध","diagnostics.unavailable":"उपलब्ध नहीं","diagnostics.copy":"निदान कॉपी करें","diagnostics.copied":"कॉपी किया गया।","diagnostics.clipboard":"क्लिपबोर्ड अनुमति जाँचें।","catalog.text":"टेक्स्ट","catalog.changes":"सूची के हालिया बदलाव","catalog.added":"जोड़े गए","catalog.removed":"हटाए गए","catalog.fields":"संदर्भ · प्रयास · डिफ़ॉल्ट · इनपुट","catalog.defaultContext":"डिफ़ॉल्ट संदर्भ","catalog.defaultEffort":"डिफ़ॉल्ट प्रयास","catalog.title":"सूची","catalog.multimodal":"टेक्स्ट + चित्र","catalog.defaults":"सर्वर के डिफ़ॉल्ट","catalog.effective":"लागू सेटिंग","catalog.checks":"हाल की पूरी जाँच। खाता, क्षमता, लागू सेटिंग या Harness संस्करण बदलने पर परिणाम अमान्य होते हैं।","catalog.response":"उत्तर","catalog.tool":"टूल","catalog.untested":"नहीं जाँचा","catalog.passed":"सफल","catalog.mismatch":"मेल नहीं खाता","catalog.missing":"मॉडल उपलब्ध नहीं है।","catalog.changedContext":"संदर्भ सीमा बदली","catalog.unsupportedEffort":"यह प्रयास स्तर असमर्थित है","catalog.review":"सहेजी सेटिंग जाँचें","catalog.remove":"सेटिंग हटाएँ","catalog.removeInvalid":"असंगत मान हटाएँ?","catalog.keepCompatible":"संगत सेटिंग रखें","models.title":"उपलब्ध मॉडल","models.sync":"मॉडल सिंक करें","models.updated":"पिछला सिंक","models.search":"मॉडल खोजें","models.order":"चैट में सिर्फ़ स्टार वाले मॉडल दिखते हैं। जाँच के लिए यहाँ नाम चुनें।","models.filters":"मॉडल फ़िल्टर","models.imagesOnly":"केवल चित्र","models.minContext":"न्यूनतम संदर्भ","models.observed":"देखे गए परिणाम","models.all":"सभी","models.errors":"त्रुटि या सीमा","models.clean":"कोई त्रुटि नहीं दिखी","models.fastest":"सबसे तेज़ पहला टेक्स्ट","models.throughput":"सर्वाधिक टोकन/सेकंड","models.clear":"फ़िल्टर हटाएँ","models.period":"स्थानीय उपयोग में चुनी अवधि लागू है।","models.recent":"हालिया","models.favorite":"पसंदीदा","models.images":"चित्र","models.text":"केवल टेक्स्ट","models.tokens":"{n} टोकन","models.settings":"मॉडल सेटिंग","models.custom":"कस्टम","models.replacePreset":"यह प्रीसेट बदलें?","models.context":"संदर्भ सीमा","models.effort":"तर्क का प्रयास","models.default":"मॉडल का डिफ़ॉल्ट","models.apply":"लागू करें","models.reset":"रीसेट करें","models.presetName":"प्रीसेट का नाम","models.description":"विवरण या उद्देश्य","models.savePreset":"प्रीसेट सहेजें","models.noMatch":"कोई मॉडल मेल नहीं खाता।","models.empty":"मॉडल उपलब्ध नहीं हैं। प्लान की अनुमति जाँचें।","models.testTitle":"कनेक्शन परीक्षण","models.testCost":"उत्तर जाँच में एक और टूल जाँच में अधिकतम दो अनुरोध लगते हैं। मॉडल का कोड नहीं चलेगा।","models.testModel":"परीक्षण मॉडल","models.confirmResponse":"चुने मॉडल को एक परीक्षण अनुरोध भेजें?","models.testResponse":"उत्तर जाँचें","models.confirmTool":"टूल कॉल और परिणाम जाँचें? प्लान के दो अनुरोध तक लगेंगे।","models.testTool":"टूल कॉल जाँचें","presets.preview":"अभी → लागू करने पर","presets.apply":"प्रीसेट लागू करें","presets.edit":"प्रीसेट बदलें","presets.duplicate":"प्रीसेट की प्रति बनाएँ","presets.confirmDelete":"प्रीसेट मिटाएँ?","presets.delete":"प्रीसेट मिटाएँ","presets.confirmDefaults":"असमर्थित विकल्प डिफ़ॉल्ट पर लौटेंगे। सहेजें?","presets.saveAs":"इस नाम से सहेजें","presets.description":"कार्य विवरण","presets.target":"लक्षित मॉडल","presets.limit":"प्रीसेट सीमा","presets.effort":"प्रीसेट प्रयास","presets.default":"डिफ़ॉल्ट","presets.saveCopy":"प्रति सहेजें","presets.saveChanges":"बदलाव सहेजें","presets.close":"बंद करें","presets.title":"कार्य प्रीसेट","presets.review":"समीक्षा करें ","presets.warning":"लागू करने से मॉडल डिफ़ॉल्ट और परीक्षण चयन बदलेंगे। चैट में मॉडल खुद चुनें।","setup.review":"निदान देखें","setup.signIn":"लॉगिन पर जाएँ","setup.sync":"मॉडल सिंक पर जाएँ","setup.test":"उत्तर परीक्षण पर जाएँ","setup.failed":"विफल","setup.choose":"मॉडल को स्टार करें, फिर चैट में chatgpt-connect से उसे चुनें","setup.response":"उत्तर जाँच","setup.title":"ChatGPT सेटअप","setup.route":"चैट में chatgpt-connect चुनें। अंतर्निहित openai-codex का लॉगिन अलग है।","setup.providers":"Harness · प्रदाता · कीरिंग","setup.failures":"विफल जाँच देखें","setup.passed":"जाँच सफल","setup.run":"पुष्टि के लिए निदान चलाएँ","setup.waiting":"ब्राउज़र की प्रतीक्षा","setup.approved":"अनुमोदित","setup.loginRequired":"लॉगिन ज़रूरी","setup.sharing":"प्लान साझा करना","setup.denied":"अनुमति नहीं मिली","setup.unknown":"अज्ञात","setup.discovery":"मॉडल खोज","setup.cached":" (कैश)","setup.cost":"जाँच वैकल्पिक है। टेक्स्ट जाँच में प्लान का एक और टूल जाँच में अधिकतम दो अनुरोध लगते हैं।","statistics.dayTokens":"दैनिक टोकन बजट","statistics.dayRequests":"दैनिक अनुरोध","statistics.weekTokens":"7 दिन के टोकन","statistics.weekRequests":"7 दिन के अनुरोध","statistics.contributor":"सबसे अधिक उपयोग वाला मॉडल","statistics.prediction":"अनुमानित समय","statistics.nextDay":"अगला UTC दिन","statistics.estimate":"पिछले 7 पूरे दिनों की औसत दर से अनुमान लगता है। कम से कम 3 सक्रिय दिन चाहिए।","statistics.limits":"स्थानीय बजट","statistics.warnings":"आज और आज सहित पिछले 7 UTC दिनों के लिए 50%, 80% और 100% पर चेतावनी मिलेगी। बंद करने के लिए खाली छोड़ें। अनुरोध जारी रहेंगे।","statistics.save":"बजट सहेजें","statistics.model":"मॉडल {n}","statistics.export":"{n} निर्यात करें","statistics.firstText":"पहला टेक्स्ट","statistics.completion":"पूरा होने का समय","statistics.smallSample":" · कम नमूने","statistics.requestChange":"अनुरोध में बदलाव ","statistics.tokenChange":" · टोकन में बदलाव ","statistics.noPrevious":"पिछली गतिविधि नहीं मिली","statistics.compare":"मॉडल तुलना","statistics.sort":"तुलना क्रम","statistics.mostTokens":"सबसे अधिक टोकन","statistics.mostRequests":"सबसे अधिक अनुरोध","statistics.highLatency":"सर्वाधिक पूर्णता P95","statistics.partial":"आज का दिन अधूरा है · तुलना","statistics.retention":"पिछले {n} दिन {limit} दिन की संग्रह अवधि से बाहर हैं","statistics.percentiles":"सभी मॉडल · v0.23 से P50 और P95 पूर्णता समूहों की ऊपरी सीमाएँ हैं। 20 से कम नमूनों में उतार-चढ़ाव हो सकता है। सफलता में रद्द अनुरोध शामिल नहीं हैं।","statistics.avgFirstText":"पहले टेक्स्ट के औसत और गति के लिए 3-3 नमूने चाहिए। गति में पहले टेक्स्ट के बाद का समय और तर्क सहित आउटपुट टोकन गिने जाते हैं।","statistics.requests":"अनुरोध","statistics.tokens":"टोकन","statistics.share":"टोकन का हिस्सा","statistics.success":"सफलता","statistics.completed":"पूरे हुए","statistics.cancelled":"रद्द","statistics.average":"औसत","statistics.cache":"कैश","statistics.limited":"सीमित","usage.incomplete":"उपयोग और बजट के आँकड़े अधूरे हो सकते हैं। इस सत्र में सहेजे नहीं गए अनुरोध: {n}","usage.reached":"स्थानीय बजट पूरा हुआ","usage.warning":"स्थानीय बजट चेतावनी","usage.mainChat":"मुख्य चैट","usage.title":"स्थानीय उपयोग","usage.today":"आज","usage.days":"{n} दिन","usage.refresh":"उपयोग अपडेट करें","usage.description":"केवल इस डिवाइस पर इस खाते के प्लगइन अनुरोध। प्लान का शेष कोटा उपलब्ध नहीं है।","usage.unavailable":"उपयोग उपलब्ध नहीं। फिर कोशिश करें।","usage.loading":"लोड हो रहा है…","usage.empty":"इस अवधि में कोई अनुरोध नहीं।","usage.failures":"चरण के अनुसार विफल अनुरोध","usage.headers":"हेडर","usage.first":"पहली घटना","usage.stream":"स्ट्रीमिंग","usage.timeout":"कुल समय सीमा","usage.tokens":"कुल टोकन","usage.requests":"अनुरोध","usage.cached":"कैश किया इनपुट","usage.duration":"औसत अवधि","usage.firstEvent":"पहली घटना का औसत","usage.firstText":"पहले टेक्स्ट का औसत","usage.generation":"पहले टेक्स्ट के बाद का औसत","usage.unreported":"{n} अनुरोधों में टोकन संख्या उपलब्ध नहीं है।","usage.uncached":"बिना कैश का इनपुट","usage.cachedTokens":"कैश किए इनपुट टोकन","usage.output":"आउटपुट","usage.reasoning":"तर्क सहित","usage.limited":"दर सीमा लगी","usage.daily":"दैनिक टोकन","usage.history":"{n} दिन का इतिहास","usage.confirmClear":"इस खाते का स्थानीय उपयोग इतिहास मिटाएँ?","usage.clear":"इतिहास मिटाएँ","ui.collapse":"समेटें","ui.manage":"खाता प्रबंधन","ui.language":"प्रदर्शन भाषा","ui.auto":"स्वचालित","ui.confirm":"पुष्टि करें","ui.tabAccount":"खाता","ui.tabModels":"मॉडल","ui.tabUsage":"उपयोग और जांच","errors.INVALID_BACKUP":"बैकअप प्रारूप और स्कीमा संस्करण जाँचें।","errors.BACKUP_IO":"बैकअप पथ और अनुमतियाँ जाँचें। पुरानी फ़ाइलें नहीं बदली जाएँगी।","errors.UPDATE_INVALID":"रिलीज़ और बाज़ार के मेटाडेटा की पुष्टि नहीं हुई।","errors.UPDATE_UNAVAILABLE":"रिलीज़ जानकारी उपलब्ध नहीं। बाद में प्रयास करें।","errors.DATABASE_VERSION":"नया सेटिंग डेटाबेस पढ़ने के लिए प्लगइन अपडेट करें।","errors.ACCOUNT_REMOVED":"खाता हटा दिया गया। account use <id> से चुनें या account reset से प्रोफ़ाइल पर लौटें।","errors.KEYRING_SIZE":"खाता कीरिंग की क्षमता से बड़ा है।","errors.BROWSER_FAILED":"ब्राउज़र नहीं खुला। ब्राउज़र फ़्लैग के बिना फिर लॉग इन करें।","errors.PRESET_LIMIT":"मिलाने पर 32 से अधिक प्रीसेट होंगे।","errors.PRESET_EXISTS":"प्रीसेट का नाम पहले से है। दूसरा चुनें।","errors.INVALID_MODEL_OPTIONS":"संदर्भ सीमा और समर्थित तर्क स्तर जाँचें।","errors.TASK_ACTIVE":"चल रहे कार्य पूरे होने पर फिर प्रयास करें।","errors.SWITCH_UNAVAILABLE":"प्रोफ़ाइल संपादक उपलब्ध नहीं।","errors.INVALID_ALIAS":"लेबल में अधिकतम 48 अक्षर रखें।","errors.ACCOUNT_EXISTS":"यह आईडी पंजीकृत है। सूची से फिर लॉग इन करें।","errors.INVALID_ACCOUNT":"प्रोफ़ाइल और खाता आईडी जाँचें। छोटे अंग्रेज़ी अक्षर से शुरू करें। अधिकतम 48 छोटे अक्षर, अंक या हाइफ़न रखें।","errors.INVALID_MODE":"प्रोफ़ाइल का प्लगइन मोड जाँचें।","errors.LOGIN_TIMEOUT":"लॉगिन का समय समाप्त। फिर शुरू करें।","errors.LOGIN_CANCELLED":"लॉगिन रद्द हुआ। तैयार होने पर दोहराएँ।","errors.ALREADY_CONNECTED":"पहले से कनेक्ट है। स्थिति अपडेट करें।","errors.CONSENT_INCOMPLETE":"चुने कार्यक्षेत्र की अनुमति पूरी करें।","errors.SESSION_CHANGED":"खाता बदल गया। स्थिति अपडेट करें।","errors.SESSION_BUSY":"सत्र उपयोग में है। बाद में प्रयास करें।","errors.LOGIN_REQUIRED":"ChatGPT में लॉग इन करें।","errors.ACCOUNT_MISMATCH":"पहले पंजीकृत खाते से लॉग इन करें।","errors.INVALID_CLIENT":"पंजीकरण अमान्य। खाता भूलकर फिर लॉग इन करें।","errors.EXCHANGE_FAILED":"कोड का आदान-प्रदान विफल। फिर लॉग इन करें।","errors.REFRESH_FAILED":"अपडेट विफल। नेटवर्क जाँचकर फिर प्रयास करें।","errors.REVOCATION_UNCONFIRMED":"ChatGPT सेटिंग में अनुमति रद्द होने की जाँच करें।","errors.TOKEN_INVALID":"टोकन उत्तर अमान्य। फिर लॉग इन करें।","errors.PLAN_RESIDENCY_RESTRICTED":"डेटा भंडारण क्षेत्र के नियम इस कार्यक्षेत्र में प्लान साझा करने से रोकते हैं। दूसरा पात्र कार्यक्षेत्र चुनें।","errors.PLAN_NOT_GRANTED":"प्लान की अनुमति और कार्यक्षेत्र नीति जाँचें।","errors.IDENTITY":"पहचान की जाँच विफल। सिस्टम घड़ी और खाता जाँचें।","errors.VAULT_INVALID":"कीरिंग डेटा और फ़ोल्डर अनुमतियाँ जाँचें।","errors.HOST_ID":"होस्ट आईडी फ़ाइल जाँचें।","errors.KEYRING":"सिस्टम कीरिंग अनलॉक करके फिर प्रयास करें।","errors.TRANSPORT":"नेटवर्क कनेक्शन जाँचें।","errors.TIMEOUT":"अनुरोध का समय समाप्त। कनेक्शन जाँचें।","errors.AUTH":"लॉगिन और खाते की अनुमतियाँ जाँचें।","errors.RATE_LIMIT":"उपयोग सीमा जाँचें और बाद में प्रयास करें।","errors.SERVER":"सेवा उपलब्ध नहीं। बाद में प्रयास करें।","errors.INVALID_CATALOG":"सूची अमान्य। प्लगइन अपडेट जाँचें।","errors.NO_MODELS":"कोई मॉडल नहीं दिखा। प्लान की अनुमति जाँचें।","errors.UNKNOWN_MODEL":"मॉडल सिंक करके उपलब्ध आईडी चुनें।","errors.SIGN_IN":"अनुमति जाँचकर फिर लॉग इन करें।","errors.STALE":"कैश के मॉडल दिख रहे हैं। फिर सिंक करें।","errors.MISMATCH":"अप्रत्याशित उत्तर। चुना मॉडल जाँचें।","errors.STREAM_CLOSED":"स्ट्रीम जल्दी समाप्त हुई। फिर प्रयास करने से पहले परिणाम देखें।","errors.MALFORMED_RESPONSE":"उत्तर प्रारूप गलत है। प्लगइन संगतता जाँचें।","errors.UNAVAILABLE":"Harness इंस्टॉलेशन और खाता मोड जाँचें।","errors.POPUP":"पॉप-अप की अनुमति देकर फिर प्रयास करें।","errors.INVALID_REQUEST":"अनुरोध विकल्प और चल रहे काम जाँचें।","errors.CONTENT_REFUSED":"मॉडल ने मना किया। अनुरोध जाँचें।","errors.EMPTY_RESPONSE":"आउटपुट नहीं मिला। मॉडल की क्षमताएँ जाँचें।","errors.INVALID_RESPONSE":"मॉडल उत्तर विफल। परिणाम देखें।","errors.UNSUPPORTED_CONTENT":"समर्थित इनपुट प्रारूप जाँचें।","errors.UNKNOWN":"निदान चलाकर Harness जाँचें।","checks.installation":"प्लगइन इंस्टॉलेशन","checks.compatibility":"Harness एकीकरण","checks.provider":"प्रदाता पंजीकरण","checks.keyring":"सिस्टम कीरिंग","checks.models":"मॉडल सूची","checks.passed":"सफल","checks.failed":"विफल","checks.skipped":"छोड़ा गया","checks.configured":"कॉन्फ़िगर किया गया","checks.verified":"सत्यापित","checks.experimental":"प्रयोगात्मक","checks.unverified":"असत्यापित","checks.unsupported":"असमर्थित","usage.days.one":"{n} दिन","models.tokens.one":"{n} टोकन","usage.unreported.one":"{n} अनुरोध की टोकन संख्या उपलब्ध नहीं है।","batch.title":"क्षमता तुलना और सामूहिक जाँच","batch.description":"छवि इनपुट कैटलॉग के अनुसार है। हाल का उपयोग इस सत्र का है और जाँच शामिल नहीं है। पूरी जाँच डिफ़ॉल्ट रूप से छोड़ी जाती है।","batch.model":"मॉडल चुनें","batch.image":"छवि इनपुट","batch.context":"लागू संदर्भ","batch.text":"उत्तर जाँच","batch.tool":"टूल जाँच","batch.observed":"हाल का उपयोग","batch.declared":"घोषित","batch.noReader":"घोषित · अटैचमेंट अनुपलब्ध","batch.unspecified":"सूची में नहीं","batch.type":"जाँच का प्रकार","batch.again":"पूरी जाँच दोहराएँ","batch.maximum":"अधिकतम अनुरोध: {n}","batch.confirm":"जाँच में प्लान कोटा या क्रेडिट लगते हैं। चयनित जाँच चलाएँ?","batch.start":"चुने हुए मॉडल जाँचें","batch.stopped":"रोका गया","pick.title":"कार्य के अनुसार मॉडल सुझाव","pick.goal":"कार्य का लक्ष्य","pick.speed":"तेज़ जवाब","pick.coding":"लंबे कोडिंग सत्र","pick.image":"छवि विश्लेषण","pick.success":"विश्वसनीयता पहले","pick.context":"बड़ा संदर्भ","pick.info":"चुनी गई अवधि का स्थानीय उपयोग। जाँच और रद्द अनुरोध शामिल नहीं हैं। कोड की गुणवत्ता का आकलन या चैट मॉडल में बदलाव नहीं होता।","pick.speedInfo":"कम से कम 3 गति नमूने। पहले पाठ तक औसत समय और 100 टोकन का अनुमानित समय जोड़कर तुलना करते हैं।","pick.none":"कोई उपयुक्त मॉडल नहीं।","pick.noData":"तुलना के लिए चैट अनुरोध नहीं हैं","pick.caution":"सीमित आधार · कम, मिश्रित या अधूरे आँकड़े","pick.comparable":"समान अनुरोध और इनपुट वर्ग में 20 या अधिक नमूने","pick.last":"अंतिम पूर्णता","pick.mode":"अनुरोध प्रकार","pick.text":"केवल पाठ","pick.tools":"टूल सक्षम","pick.images":"छवियों सहित","pick.mixed":"छवियाँ और टूल","pick.probes":"कनेक्शन जाँच","pick.input":"इनपुट टोकन","pick.breakdown":"अनुरोध प्रकार और इनपुट आकार के अनुसार उपयोग","pick.toolsInfo":"कैश शामिल है। टूल सक्षम होने पर टूल उपलब्ध थे, भले ही उपयोग न हुआ हो।","pick.legacy":"सुझाव से बाहर अवर्गीकृत अनुरोध: {n}","pick.requirements":"प्रीसेट आवश्यकताएँ (वैकल्पिक)","pick.priority":"प्राथमिकता","pick.preferred":"पसंदीदा तर्क स्तर","pick.needsImage":"छवि इनपुट आवश्यक","pick.needsTool":"सफल टूल जाँच आवश्यक","pick.incompatible":"वर्तमान मॉडल आवश्यकताएँ पूरी नहीं करता।","pick.alternatives":"विकल्प · प्रीसेट संपादित करने के लिए चुनें।","pick.call":"टूल कॉल या परिणाम"};var ts={"live.hide":"No volver a mostrar","live.show":"Mostrar el estado de revisión en el chat","live.close":"Cerrar el estado de revisión","live.pending":"En espera","live.reviewing":"En revisión","live.complete":"Revisión completa","live.partial":"Revisión parcial","live.failed":"Revisión fallida","live.missed":"Falta la revisión obligatoria","live.collapse":"Ocultar comentarios","live.scope.edited":"Edición detectada.","live.scope.unknown":"Cambios sin confirmar.","live.scope.mixed":"Edición detectada. Otros cambios sin confirmar.","live.scope.submitted":"La consulta solo cubre el resumen enviado.","live.scope.help":"Solo se revisa lo enviado. Para otra revisión, usa /advise con un resumen.","history.group":"Proveedor / modelo · fase","history.samples":"Adoptadas / evaluadas","history.few":"Muestra insuficiente","history.select":"Elegir asesor","history.threshold":"Requiere proveedor conocido y {n} evaluaciones. El umbral no implica significación estadística.","history.reports":"Informes de tokens","live.feedback":"Ver comentarios","history.title":"Historial de revisiones","history.rate":"Adopción","history.unknownProvider":"Proveedor desconocido","history.mainModel":"Modelo principal","history.plan":"Plan","history.consultation":"Consulta","history.implementation":"Revisión de código","history.diagnosis":"Diagnóstico","history.applied":"Aplicada","history.partial":"Aplicada en parte","history.declined":"Rechazada","history.unchanged":"Sin cambios necesarios","history.unknown":"Sin informe","history.override":"Tu evaluación","history.original":"Usar informe del modelo principal","history.unfinished":"Sin finalizar","history.latest":"Últimas 30 en 30 días","history.roi":"Comparación por par de modelos","history.avgTokens":"Tokens prom.","history.note":"Proporción de revisiones aplicadas total o parcialmente entre las aplicadas o rechazadas. Tu evaluación tiene prioridad. No mide la calidad del código.","advisor.postReview":"Revisar el código al finalizar","advisor.onRepeat":"Consultar tras dos fallos idénticos consecutivos","advisor.extraHelp":"Las revisiones automáticas pueden enviar código o resúmenes de errores a los proveedores de los asesores elegidos.","advisor.smartHint":"Omite cambios simples como corregir erratas.","advisor.manualHint":"Solo revisa cuando usas /advise en el chat.","advisor.minimum":"Estas opciones requieren al menos {n} intentos por turno.","advisor.dailyCalls":"Solicitudes diarias","advisor.dailyTokens":"Presupuesto diario de tokens","preview.remaining":"Saldo diario de revisiones","preview.unlimited":"Sin límite","preview.single":"Individual · 1 solicitud","preview.dual":"Revisión doble · hasta 2 solicitudes","preview.estimate":"Tokens estimados · {n}","preview.length":"Longitud del plan (opcional, 1–8000 caracteres)","preview.primaryOnly":"Solo hay margen para el asesor principal.","preview.reserved":"Solicitudes pendientes reservan {n} tokens.","preview.blocked":"Revisión bloqueada","advisor.daily":"Los límites se reinician a las 00:00 UTC. Usa 0 para quitar el límite.","advisor.help":"Ejemplo y cálculo del límite","advisor.stats":"Uso de hoy y de los últimos 7 días","advisor.success":"Con éxito","advisor.trigger":"Cuándo revisar","advisor.always":"Diseño e implementación","advisor.smart":"Inteligente","advisor.manual":"Solo manual","advisor.preset":"Enfoque","advisor.balanced":"Equilibrado","advisor.architect":"Arquitectura","advisor.reviewer":"Revisión de código","advisor.performance":"Rendimiento","advisor.devil":"Cuestionar supuestos","advisor.routing":"Escribe «/advise architect Revisa el inicio de sesión» para recibir sugerencias sin cambiar el código.","advisor.limits":"Presupuesto y uso del asesor","advisor.turn":"Intentos por turno","advisor.failure":"Ante fallos o límites","advisor.block":"Detener la tarea","advisor.solo":"Continuar solo con el modelo principal","advisor.rules":"Se suman los tokens de entrada y salida. La última solicitud puede superar el límite y bloquear las siguientes.","advisor.retryHint":"Si falla la revisión y quedan intentos, puedes enviar un plan corregido.","advisor.setupMenu":"Conecta tu cuenta y marca un asesor en Ajustes → ChatGPT.","advisor.selectMain":"Modelo externo bloqueado. Habilítalo en los ajustes de revisión.","advisor.same":"Mismo modelo. Elige otro asesor.","advisor.unknown":"Faltan datos. Se comprobará al ejecutar.","advisor.reconnect":"La sesión cambió. Vuelve a conectar.","advisor.reselect":"Asesor no disponible. Elige otro.","trace.tempOk":"Archivo temporal escrito y eliminado","trace.tempFail":"Error temporal. Revisa espacio y permisos.","trace.title":"Última revisión (30 min)","trace.exposed":"Herramienta disponible","trace.unknown":"Sin llamada confirmada. Revisa el registro de Harness.","trace.entered":"Llamada iniciada. Sin respuesta confirmada.","trace.failed":"Revisión fallida. Consulta el registro.","trace.received":"Respuesta recibida. Entrega sin confirmar.","trace.delivered":"Comentarios enviados al siguiente paso del modelo principal","advisor.sharedMenu":"Todos los perfiles de esta cuenta","advisor.chooseMenu":"El modelo principal dirige la tarea. Elige un asesor.","advisor.title":"Modo asesor","advisor.off":"Desactivado","advisor.hint":"Marca un modelo con ☆ en Modelos para añadirlo como asesor.","advisor.effort":"Nivel de razonamiento","advisor.maxWords":"Máximo de palabras","advisor.allMain":"Permitir otros modelos principales además de DeepSeek","advisor.dual":"Asesor secundario (Dual)","advisor.dualMode":"Activación dual","advisor.dualAlways":"Siempre ambos asesores","advisor.dualConditional":"Tareas complejas, errores repetidos y /advise dual","advisor.dualManual":"Solo /advise dual","advisor.dualPreset":"Enfoque secundario","advisor.dualEffort":"Esfuerzo secundario","advisor.dualPrivacy":"Cuando se activa el modo dual, los resúmenes depurados se envían a ambos proveedores y consumen 2 solicitudes diarias.","advisor.dualBadge":"Dual","advisor.dualPairs":"Pares rápidos","advisor.pairArchDevil":"Arquitectura + Crítica","advisor.pairReviewPerf":"Revisión + Rendimiento","advisor.pairBalDevil":"Equilibrado + Crítica","advisor.confirmExternal":"¿Enviar el plan del modelo principal a {n} en todos los perfiles de esta cuenta? Puede incluir detalles o código y consumir la cuota de ese proveedor.","advisor.confirm":"¿Enviar el plan del modelo principal a OpenAI en todos los perfiles que usan este registro? Puede incluir código o detalles de la tarea y consume cuota.","transfer.reloadList":"Volver a cargar cuentas e historial de restauración","transfer.title":"Copia y restauración de ajustes","transfer.download":"Descargar copia","transfer.file":"Abrir copia","transfer.copy":"Copiar de otra cuenta","transfer.target":"Destino · {n}","transfer.favorites":"Favoritos","transfer.models":"Ajustes de modelos","transfer.merge":"Combinar · conservar valores actuales","transfer.replace":"Reemplazar secciones seleccionadas","transfer.preview":"Ver cambios","transfer.legend":"Añadidos / modificados / eliminados / conservados por conflicto","transfer.order":"Orden cambiado","transfer.missing":"Fuera del catálogo","transfer.invalid":"Ajustes incompatibles","transfer.history":"Historial · 7 días, hasta 5 entradas","transfer.undo":"Vista previa de deshacer la última restauración","transfer.done":"Ajustes aplicados.","transfer.stale":"Los ajustes o el historial cambiaron. Revise de nuevo.","transfer.usage":"Incluir uso · solo reemplazo al restaurar","transfer.note":"Sin credenciales. Proteja el archivo JSON.","account.confirmForget":"¿Cerrar sesión en todos los perfiles que usan esta cuenta y borrar sus credenciales, alias, favoritos, modelos recientes, ajustes de modelos, preajustes, presupuestos e historial de uso local? Puedes añadir otra cuenta sin borrar esta.","account.awaiting":"Esperando aprobación","account.connected":"Conectado","account.disconnected":"Desconectado","account.unavailable":"No disponible","account.checking":"Comprobando","account.refresh":"Actualizar estado","account.id":"ID de cuenta","account.title":"Cuenta de ChatGPT","account.planGranted":"Acceso al plan concedido","account.autoRefresh":"Actualización automática","account.expires":"Caducidad del token","account.completeSignIn":"Inicia sesión y elige tu espacio de trabajo en la nueva pestaña.","account.planDescription":"Usa tu plan de ChatGPT en Harness. Las solicitudes consumen cuota o créditos. Gestiona el acceso en los ajustes de ChatGPT.","account.waiting":"Esperando permiso para","account.consentHelp":"Inicia sesión con la cuenta original. Para usar otra, añade un nuevo ID abajo.","account.troubleshoot":"Ayuda con el inicio de sesión y el uso compartido del plan","account.residency":"Si el navegador indica una restricción de residencia de datos, cancela el inicio de sesión pendiente y elige un espacio personal u otro que cumpla los requisitos.","account.planRequired":"Se necesita acceso al plan. Consulta los permisos de la aplicación y los límites de uso compartido con tu administrador. Si agotaste el límite, inténtalo más tarde.","account.sharingHelp":"Guía de OpenAI para compartir el plan","account.adminHelp":"Ajustes de acceso externo del administrador","account.cancelSignIn":"Cancelar inicio de sesión","account.confirmLogout":"¿Cerrar sesión en todos los perfiles que usan esta cuenta?","account.logout":"Cerrar sesión","account.reconnect":"Volver a iniciar sesión","account.signIn":"Continuar con ChatGPT","account.forget":"Olvidar cuenta","profiles.title":"Cuentas del perfil","profiles.hide":"Ocultar cuentas","profiles.manage":"Añadir o cambiar de cuenta","profiles.switchHelp":"El cambio guarda la cuenta predeterminada del perfil. Al cambiar de espacio, abre un chat nuevo.","profiles.active":"Activa","profiles.loginRequired":"Inicio de sesión necesario","profiles.alias":"Alias","profiles.save":"Guardar","profiles.cancel":"Cancelar","profiles.confirmSwitch":"¿Usar esta cuenta en el perfil? Los chats existentes pueden contener datos de otra cuenta.","profiles.switch":"Cambiar","profiles.editAlias":"Editar alias","profiles.remove":"Eliminar","profiles.newId":"ID de la nueva cuenta","profiles.example":"Nuevo ID (p. ej. personal)","profiles.add":"Añadir cuenta","profiles.idRules":"Empieza con una minúscula y usa minúsculas, números y guiones. La cuenta actual seguirá activa.","diagnostics.retry":" Espera recomendada de {n} s","diagnostics.toolPassed":"Llamada y resultado verificados","diagnostics.responsePassed":"Respuesta verificada","diagnostics.synced":"Modelos sincronizados.","diagnostics.working":"Procesando…","diagnostics.signIn":"Inicio de sesión en ChatGPT","diagnostics.images":"Imágenes","diagnostics.switching":"Cambio de cuenta del perfil","diagnostics.title":"Diagnóstico","diagnostics.run":"Ejecutar diagnóstico","diagnostics.description":"Comprueba la conexión y la detección de modelos sin ejecutar inferencias.","diagnostics.features":"Funciones del host","diagnostics.available":"Disponible","diagnostics.unavailable":"No disponible","diagnostics.copy":"Copiar diagnóstico","diagnostics.copied":"Copiado.","diagnostics.clipboard":"Revisa los permisos del portapapeles.","catalog.text":"Texto","catalog.changes":"Cambios recientes del catálogo","catalog.added":"Añadidos","catalog.removed":"Eliminados","catalog.fields":"Contexto · Esfuerzo · Predeterminado · Entrada","catalog.defaultContext":"Contexto predeterminado","catalog.defaultEffort":"Esfuerzo predeterminado","catalog.title":"Catálogo","catalog.multimodal":"Texto + imágenes","catalog.defaults":"Valores del servidor","catalog.effective":"Ajustes efectivos","catalog.checks":"Últimas pruebas completadas. Cambiar de cuenta, capacidades, ajustes efectivos o versión de Harness invalida los resultados.","catalog.response":"Respuesta","catalog.tool":"Herramienta","catalog.untested":"Sin probar","catalog.passed":"Correcto","catalog.mismatch":"No coincide","catalog.missing":"Modelo no disponible.","catalog.changedContext":"Límite de contexto modificado","catalog.unsupportedEffort":"Esfuerzo no compatible","catalog.review":"Revisar ajustes guardados","catalog.remove":"Eliminar ajustes","catalog.removeInvalid":"¿Eliminar los valores incompatibles guardados?","catalog.keepCompatible":"Conservar ajustes compatibles","models.title":"Modelos disponibles","models.sync":"Sincronizar modelos","models.updated":"Última sincronización","models.search":"Buscar modelos","models.order":"Solo los favoritos aparecen en el chat. Selecciona un nombre aquí para probarlo.","models.filters":"Filtros de modelos","models.imagesOnly":"Solo imágenes","models.minContext":"Contexto mínimo","models.observed":"Resultados observados","models.all":"Todos","models.errors":"Errores o límites","models.clean":"Sin errores observados","models.fastest":"Primer texto más rápido","models.throughput":"Mayor tok/s","models.clear":"Borrar filtros","models.period":"Usa el periodo elegido en Uso local.","models.recent":"Reciente","models.favorite":"Favorito","models.images":"Imágenes","models.text":"Solo texto","models.tokens":"{n} tokens","models.settings":"Ajustes del modelo","models.custom":"Personalizado","models.replacePreset":"¿Sustituir este ajuste predefinido?","models.context":"Límite de contexto","models.effort":"Esfuerzo de razonamiento","models.default":"Predeterminado del modelo","models.apply":"Aplicar","models.reset":"Restablecer","models.presetName":"Nombre del ajuste","models.description":"Descripción o finalidad","models.savePreset":"Guardar ajuste","models.noMatch":"Ningún modelo coincide.","models.empty":"No hay modelos disponibles. Revisa el acceso al plan.","models.testTitle":"Prueba de conexión","models.testCost":"La prueba de respuesta usa una solicitud del plan y la de herramientas hasta dos. No se ejecuta código del modelo.","models.testModel":"Modelo de prueba","models.confirmResponse":"¿Enviar una solicitud de prueba al modelo seleccionado?","models.testResponse":"Probar respuesta","models.confirmTool":"¿Probar la llamada y el resultado? Usa hasta dos solicitudes del plan.","models.testTool":"Probar llamada a herramienta","presets.preview":"Actual → tras aplicar","presets.apply":"Aplicar ajuste","presets.edit":"Editar ajuste","presets.duplicate":"Duplicar ajuste","presets.confirmDelete":"¿Eliminar el ajuste?","presets.delete":"Eliminar ajuste","presets.confirmDefaults":"Se usarán valores predeterminados para las opciones incompatibles. ¿Guardar?","presets.saveAs":"Guardar como","presets.description":"Descripción de tarea","presets.target":"Modelo de destino","presets.limit":"Límite del ajuste","presets.effort":"Esfuerzo del ajuste","presets.default":"Predeterminado","presets.saveCopy":"Guardar copia","presets.saveChanges":"Guardar cambios","presets.close":"Cerrar","presets.title":"Ajustes de tarea","presets.review":"Revisar ","presets.warning":"Al aplicar se cambian los valores del modelo y la selección de prueba. Elige el modelo en el chat.","setup.review":"Revisar diagnóstico","setup.signIn":"Ir al inicio de sesión","setup.sync":"Ir a sincronización","setup.test":"Ir a la prueba de respuesta","setup.failed":"Fallido","setup.choose":"Marca un modelo con una estrella y elígelo en chatgpt-connect en el chat","setup.response":"Prueba de respuesta","setup.title":"Configuración de ChatGPT","setup.route":"Usa chatgpt-connect en el chat. La ruta integrada openai-codex tiene credenciales propias.","setup.providers":"Harness · proveedor · llavero","setup.failures":"Revisar fallos","setup.passed":"Pruebas superadas","setup.run":"Ejecutar diagnóstico para verificar","setup.waiting":"Esperando al navegador","setup.approved":"Aprobado","setup.loginRequired":"Se requiere iniciar sesión","setup.sharing":"Uso compartido del plan","setup.denied":"Sin autorización","setup.unknown":"Desconocido","setup.discovery":"Detección de modelos","setup.cached":" (en caché)","setup.cost":"Las pruebas son opcionales. La de texto usa una solicitud del plan y la de herramientas hasta dos.","statistics.dayTokens":"Presupuesto diario de tokens","statistics.dayRequests":"Solicitudes diarias","statistics.weekTokens":"Tokens en 7 días","statistics.weekRequests":"Solicitudes en 7 días","statistics.contributor":"Modelo con mayor uso","statistics.prediction":"Umbral previsto","statistics.nextDay":"Próximo día UTC","statistics.estimate":"Se estima a ritmo constante con los 7 días completos anteriores y al menos 3 días activos.","statistics.limits":"Presupuestos locales","statistics.warnings":"Avisos al 50 %, 80 % y 100 % para hoy y los últimos 7 días UTC, incluido hoy. Deja en blanco para desactivarlos. No se bloquean solicitudes.","statistics.save":"Guardar presupuestos","statistics.model":"Modelo {n}","statistics.export":"Exportar {n}","statistics.firstText":"Primer texto","statistics.completion":"Finalización","statistics.smallSample":" · muestra pequeña","statistics.requestChange":"Cambio en solicitudes ","statistics.tokenChange":" · Cambio en tokens ","statistics.noPrevious":"Sin actividad previa registrada","statistics.compare":"Comparar modelos","statistics.sort":"Ordenar comparación","statistics.mostTokens":"Más tokens","statistics.mostRequests":"Más solicitudes","statistics.highLatency":"Mayor P95 de finalización","statistics.partial":"Hoy aún no termina · Comparado con","statistics.retention":"Los {n} días anteriores superan el historial de {limit} días","statistics.percentiles":"Todos los modelos · P50 y P95 indican límites superiores de intervalos de finalización desde v0.23. Menos de 20 muestras pueden dar cifras inestables. El éxito excluye cancelaciones.","statistics.avgFirstText":"El promedio del primer texto y la velocidad requieren 3 muestras cada uno. La velocidad usa el tiempo posterior al primer texto y los tokens de salida, incluido el razonamiento.","statistics.requests":"solic.","statistics.tokens":"tokens","statistics.share":"Proporción de tokens","statistics.success":"Éxito","statistics.completed":"Completadas","statistics.cancelled":"Canceladas","statistics.average":"Media","statistics.cache":"Caché","statistics.limited":"Limitadas","usage.incomplete":"Los totales de uso y presupuesto pueden estar incompletos. Solicitudes sin guardar en esta sesión: {n}","usage.reached":"Presupuesto local alcanzado","usage.warning":"Aviso de presupuesto local","usage.mainChat":"Chat principal","usage.title":"Uso local","usage.today":"Hoy","usage.days":"{n} días","usage.refresh":"Actualizar uso","usage.description":"Solo solicitudes del complemento para esta cuenta en este dispositivo. El saldo del plan no está disponible.","usage.unavailable":"Uso no disponible. Inténtalo de nuevo.","usage.loading":"Cargando…","usage.empty":"Sin solicitudes en este periodo.","usage.failures":"Solicitudes fallidas por etapa","usage.headers":"Cabeceras","usage.first":"Primer evento","usage.stream":"Transmisión","usage.timeout":"Tiempo de espera total","usage.tokens":"Tokens totales","usage.requests":"Solicitudes","usage.cached":"Entrada en caché","usage.duration":"Duración media","usage.firstEvent":"Media al primer evento","usage.firstText":"Media al primer texto","usage.generation":"Media tras el primer texto","usage.unreported":"Falta el recuento de tokens de {n} solicitudes.","usage.uncached":"Entrada sin caché","usage.cachedTokens":"Tokens de entrada en caché","usage.output":"Salida","usage.reasoning":"incluye razonamiento","usage.limited":"Límite de frecuencia","usage.daily":"Tokens diarios","usage.history":"Historial de {n} días","usage.confirmClear":"¿Borrar todo el historial de uso local de esta cuenta?","usage.clear":"Borrar historial","ui.collapse":"Contraer","ui.manage":"Gestionar cuenta","ui.language":"Idioma de la interfaz","ui.auto":"Automático","ui.confirm":"Confirmar","ui.tabAccount":"Cuenta","ui.tabModels":"Modelos","ui.tabUsage":"Uso y diagnóstico","errors.INVALID_BACKUP":"Revisa el formato y la versión del esquema de la copia.","errors.BACKUP_IO":"Revisa la ruta y los permisos. No se sobrescriben archivos.","errors.UPDATE_INVALID":"No se pudieron verificar los metadatos de la versión y el mercado.","errors.UPDATE_UNAVAILABLE":"Versión no disponible. Inténtalo más tarde.","errors.DATABASE_VERSION":"Actualiza el complemento para leer la nueva base de ajustes.","errors.ACCOUNT_REMOVED":"Cuenta eliminada. Usa account use <id> o vuelve al perfil con account reset.","errors.KEYRING_SIZE":"La cuenta supera la capacidad del llavero.","errors.BROWSER_FAILED":"No se pudo abrir el navegador. Inicia sesión sin la opción de navegador.","errors.PRESET_LIMIT":"La combinación superaría los 32 ajustes.","errors.PRESET_EXISTS":"Ya existe un ajuste con ese nombre. Elige otro.","errors.INVALID_MODEL_OPTIONS":"Revisa el límite de contexto y los niveles de razonamiento admitidos.","errors.TASK_ACTIVE":"Espera a que terminen las tareas y vuelve a intentarlo.","errors.SWITCH_UNAVAILABLE":"Editor de perfiles no disponible.","errors.INVALID_ALIAS":"Usa una etiqueta de hasta 48 caracteres.","errors.ACCOUNT_EXISTS":"ID registrado. Vuelve a iniciar sesión desde la lista.","errors.INVALID_ACCOUNT":"Revisa el perfil y el ID. Empieza con minúscula y usa hasta 48 minúsculas, dígitos o guiones.","errors.INVALID_MODE":"Comprueba el modo del complemento en el perfil.","errors.LOGIN_TIMEOUT":"Tiempo de inicio de sesión agotado. Vuelve a empezar.","errors.LOGIN_CANCELLED":"Inicio de sesión cancelado. Vuelve cuando quieras.","errors.ALREADY_CONNECTED":"Ya hay conexión. Actualiza el estado.","errors.CONSENT_INCOMPLETE":"Completa la autorización del espacio elegido.","errors.SESSION_CHANGED":"La cuenta cambió. Actualiza el estado.","errors.SESSION_BUSY":"Sesión en uso. Espera y reintenta.","errors.LOGIN_REQUIRED":"Inicia sesión en ChatGPT.","errors.ACCOUNT_MISMATCH":"Inicia sesión con la cuenta registrada anteriormente.","errors.INVALID_CLIENT":"Registro no válido. Olvida la cuenta e inicia sesión de nuevo.","errors.EXCHANGE_FAILED":"Falló el intercambio de código. Reinicia la sesión.","errors.REFRESH_FAILED":"No se pudo actualizar. Revisa la conexión y reintenta.","errors.REVOCATION_UNCONFIRMED":"Comprueba la revocación en los ajustes de ChatGPT.","errors.TOKEN_INVALID":"Respuesta de token no válida. Inicia sesión de nuevo.","errors.PLAN_RESIDENCY_RESTRICTED":"Los requisitos de residencia de datos impiden compartir el plan en este espacio. Elige otro espacio compatible.","errors.PLAN_NOT_GRANTED":"Revisa los permisos del plan y la política del espacio.","errors.IDENTITY":"Falló la identificación. Revisa el reloj y la cuenta.","errors.VAULT_INVALID":"Revisa el llavero y los permisos de la carpeta.","errors.HOST_ID":"Revisa el archivo de ID del host.","errors.KEYRING":"Desbloquea el llavero del sistema y reintenta.","errors.TRANSPORT":"Comprueba la conexión de red.","errors.TIMEOUT":"La solicitud agotó el tiempo. Revisa la conexión.","errors.AUTH":"Revisa la sesión y los permisos de cuenta.","errors.RATE_LIMIT":"Revisa los límites de uso e inténtalo más tarde.","errors.SERVER":"Servicio no disponible. Inténtalo más tarde.","errors.INVALID_CATALOG":"Catálogo no válido. Busca actualizaciones.","errors.NO_MODELS":"No hay modelos visibles. Revisa el acceso al plan.","errors.UNKNOWN_MODEL":"Sincroniza los modelos y elige un ID disponible.","errors.SIGN_IN":"Revisa la autorización y vuelve a iniciar sesión.","errors.STALE":"Se muestran modelos en caché. Sincroniza de nuevo.","errors.MISMATCH":"Respuesta inesperada. Revisa el modelo elegido.","errors.STREAM_CLOSED":"La transmisión terminó antes de tiempo. Revisa los resultados antes de reintentar.","errors.MALFORMED_RESPONSE":"Respuesta incorrecta. Revisa la compatibilidad del complemento.","errors.UNAVAILABLE":"Revisa la instalación de Harness y el modo de cuenta.","errors.POPUP":"Permite las ventanas emergentes y reintenta.","errors.INVALID_REQUEST":"Revisa las opciones y las operaciones activas.","errors.CONTENT_REFUSED":"El modelo rechazó la solicitud. Revísala.","errors.EMPTY_RESPONSE":"Sin salida. Revisa las capacidades del modelo.","errors.INVALID_RESPONSE":"Falló la respuesta del modelo. Revisa el resultado.","errors.UNSUPPORTED_CONTENT":"Revisa los formatos de entrada admitidos.","errors.UNKNOWN":"Ejecuta el diagnóstico y revisa Harness.","checks.installation":"Instalación del complemento","checks.compatibility":"Integración con Harness","checks.provider":"Registro del proveedor","checks.keyring":"Llavero del sistema","checks.models":"Catálogo de modelos","checks.passed":"Correcto","checks.failed":"Fallido","checks.skipped":"Omitido","checks.configured":"Configurado","checks.verified":"Verificado","checks.experimental":"Experimental","checks.unverified":"Sin verificar","checks.unsupported":"No compatible","usage.days.one":"{n} día","models.tokens.one":"{n} token","usage.unreported.one":"Falta el recuento de tokens de {n} solicitud.","batch.title":"Comparar capacidades y ejecutar pruebas","batch.description":"La imagen se basa en el catálogo. El uso reciente excluye las pruebas y cubre esta sesión. Se omiten las pruebas completadas por defecto.","batch.model":"Seleccionar modelos","batch.image":"Entrada de imagen","batch.context":"Contexto efectivo","batch.text":"Prueba de respuesta","batch.tool":"Prueba de herramienta","batch.observed":"Uso reciente","batch.declared":"Declarada","batch.noReader":"Declarada · adjuntos no disponibles","batch.unspecified":"Sin indicar","batch.type":"Tipo de prueba","batch.again":"Repetir pruebas completadas","batch.maximum":"Máximo de solicitudes: {n}","batch.confirm":"Se usará cuota o créditos del plan. ¿Ejecutar las pruebas seleccionadas?","batch.start":"Probar modelos seleccionados","batch.stopped":"Interrumpida","pick.title":"Modelos por tarea","pick.goal":"Objetivo","pick.speed":"Respuesta rápida","pick.coding":"Programación prolongada","pick.image":"Análisis de imágenes","pick.success":"Priorizar fiabilidad","pick.context":"Contexto amplio","pick.info":"Se usa el período local sin pruebas ni cancelaciones. No se evalúa la calidad del código ni se cambia el modelo del chat.","pick.speedInfo":"Mínimo 3 muestras de velocidad. Se suma el tiempo medio al primer texto y el estimado para 100 tokens.","pick.none":"No hay candidatos compatibles.","pick.noData":"Sin solicitudes de chat comparables","pick.caution":"Evidencia limitada · datos escasos, mixtos o incompletos","pick.comparable":"20 o más muestras del mismo tipo y tamaño de entrada","pick.last":"Última finalización","pick.mode":"Tipo de solicitud","pick.text":"Solo texto","pick.tools":"Herramientas activadas","pick.images":"Con imágenes","pick.mixed":"Imágenes y herramientas","pick.probes":"Pruebas de conexión","pick.input":"Tokens de entrada","pick.breakdown":"Uso por tipo y tamaño de entrada","pick.toolsInfo":"Incluye la caché. Las herramientas se ofrecieron aunque no se usaran.","pick.legacy":"Solicitudes sin clasificar excluidas: {n}","pick.requirements":"Requisitos opcionales","pick.priority":"Prioridad","pick.preferred":"Esfuerzo preferido","pick.needsImage":"Exigir imágenes","pick.needsTool":"Exigir prueba de herramienta superada","pick.incompatible":"El modelo actual no cumple los requisitos.","pick.alternatives":"Alternativas · selecciona para editar.","pick.call":"Llamada o resultado de herramienta"};var ss={"live.hide":"Ne plus afficher","live.show":"Afficher le statut de la revue dans le chat","live.close":"Masquer le statut de la revue","live.pending":"En attente","live.reviewing":"Examen en cours","live.complete":"Examen terminé","live.partial":"Examen partiel","live.failed":"Échec de l’examen","live.missed":"Examen obligatoire manquant","live.collapse":"Masquer les avis","live.scope.edited":"Modification détectée.","live.scope.unknown":"Modifications non confirmées.","live.scope.mixed":"Modification détectée. Autres changements non confirmés.","live.scope.submitted":"La consultation porte sur le résumé fourni.","live.scope.help":"Seul le contenu soumis est examiné. Pour un autre avis, utilisez /advise suivi du résumé.","history.group":"Fournisseur / modèle · étape","history.samples":"Adoptés / évalués","history.few":"Échantillon insuffisant","history.select":"Choisir ce conseiller","history.threshold":"Fournisseur connu et {n} évaluations requis. Ce seuil ne garantit pas la significativité statistique.","history.reports":"Rapports de jetons","live.feedback":"Voir les avis","history.title":"Historique des avis","history.rate":"Adoption","history.unknownProvider":"Fournisseur inconnu","history.mainModel":"Modèle principal","history.plan":"Plan","history.consultation":"Consultation","history.implementation":"Revue de code","history.diagnosis":"Diagnostic","history.applied":"Appliqué","history.partial":"Partiellement appliqué","history.declined":"Refusé","history.unchanged":"Aucun changement requis","history.unknown":"Non renseigné","history.override":"Votre avis","history.original":"Utiliser le rapport du modèle principal","history.unfinished":"Inachevé","history.latest":"30 derniers avis sur 30 jours","history.roi":"Comparaison par paire de modèles","history.avgTokens":"Jetons moy.","history.note":"Part des avis appliqués totalement ou en partie parmi les avis appliqués ou refusés. Votre avis est prioritaire. Ce taux ne mesure pas la qualité du code.","advisor.postReview":"Vérifier le code avant de terminer","advisor.onRepeat":"Consulter après deux échecs identiques consécutifs","advisor.extraHelp":"Les examens automatiques peuvent envoyer des extraits de code ou des résumés d’erreurs aux fournisseurs des conseillers choisis.","advisor.smartHint":"Ignore les modifications simples comme les corrections de fautes.","advisor.manualHint":"Utilisez /advise dans le chat pour demander une revue.","advisor.minimum":"Ces options nécessitent au moins {n} tentatives par tour.","advisor.dailyCalls":"Requêtes par jour","advisor.dailyTokens":"Budget quotidien de jetons","preview.remaining":"Solde quotidien des avis","preview.unlimited":"Illimité","preview.single":"Simple · 1 requête","preview.dual":"Double examen · jusqu’à 2 requêtes","preview.estimate":"Jetons estimés · {n}","preview.length":"Longueur du plan (facultatif, 1–8000 caractères)","preview.primaryOnly":"Seul le premier avis est possible avec ces limites.","preview.reserved":"Les requêtes en cours réservent {n} jetons.","preview.blocked":"Avis actuellement bloqué","advisor.daily":"Les limites sont réinitialisées à 00:00 UTC. Indiquez 0 pour une utilisation illimitée.","advisor.help":"Exemple et calcul du plafond","advisor.stats":"Utilisation du jour et des 7 derniers jours","advisor.success":"Réussites","advisor.trigger":"Déclenchement","advisor.always":"Conception et mise en œuvre","advisor.smart":"Intelligent","advisor.manual":"Manuel uniquement","advisor.preset":"Axe de révision","advisor.balanced":"Équilibré","advisor.architect":"Architecture","advisor.reviewer":"Revue de code","advisor.performance":"Performances","advisor.devil":"Contester les hypothèses","advisor.routing":"Saisissez « /advise architect Examine la connexion » pour obtenir un avis sans modifier le code.","advisor.limits":"Budget et utilisation du conseiller","advisor.turn":"Essais par tour","advisor.failure":"En cas d’échec ou de limite","advisor.block":"Arrêter la tâche","advisor.solo":"Continuer avec le modèle principal seul","advisor.rules":"Les jetons en entrée et en sortie sont additionnés. La dernière demande peut dépasser le plafond et bloquer les suivantes.","advisor.retryHint":"Après un échec, vous pouvez soumettre un plan corrigé s’il reste des tentatives.","advisor.setupMenu":"Connectez-vous et ajoutez un conseiller aux favoris dans Paramètres → ChatGPT.","advisor.selectMain":"Modèle externe bloqué. Autorisez-le dans les réglages de revue.","advisor.same":"Même modèle. Choisissez un autre conseiller.","advisor.unknown":"Informations manquantes. Vérification à l’exécution.","advisor.reconnect":"Connexion modifiée. Reconnectez-vous.","advisor.reselect":"Conseiller indisponible. Changez de conseiller.","trace.tempOk":"Fichier temporaire écrit et supprimé","trace.tempFail":"Échec du test temporaire. Vérifiez l’espace et les droits.","trace.title":"Dernière revue (30 min)","trace.exposed":"Outil proposé","trace.unknown":"Appel non confirmé. Consultez le journal de Harness.","trace.entered":"Appel commencé. Réponse non confirmée.","trace.failed":"Échec de la revue. Consultez le journal.","trace.received":"Réponse reçue. Transmission non confirmée.","trace.delivered":"Avis transmis à la prochaine étape du modèle principal","advisor.sharedMenu":"Tous les profils de ce compte","advisor.chooseMenu":"Le modèle principal mène la tâche. Choisissez un conseiller.","advisor.title":"Mode conseiller","advisor.off":"Désactivé","advisor.hint":"Dans Modèles, cliquez sur ☆ pour ajouter un conseiller.","advisor.effort":"Niveau de raisonnement","advisor.maxWords":"Nombre max. de mots","advisor.allMain":"Autoriser d’autres modèles principaux que DeepSeek","advisor.dual":"Conseiller secondaire (Double)","advisor.dualMode":"Déclenchement double","advisor.dualAlways":"Toujours les deux conseillers","advisor.dualConditional":"Tâches complexes, erreurs répétées et /advise dual","advisor.dualManual":"/advise dual uniquement","advisor.dualPreset":"Angle secondaire","advisor.dualEffort":"Effort secondaire","advisor.dualPrivacy":"En mode double, les résumés expurgés peuvent être envoyés aux deux fournisseurs et consomment 2 requêtes quotidiennes.","advisor.dualBadge":"Double","advisor.dualPairs":"Paires rapides","advisor.pairArchDevil":"Architecture + Contre-exemples","advisor.pairReviewPerf":"Revue + Performance","advisor.pairBalDevil":"Équilibré + Contre-exemples","advisor.confirmExternal":"Envoyer le plan du modèle principal à {n} dans tous les profils de ce compte ? Il peut contenir du code ou des détails de la tâche et consommer le quota de ce fournisseur.","advisor.confirm":"Envoyer le plan du modèle principal à OpenAI dans tous les profils utilisant ce compte enregistré ? Il peut contenir du code ou des détails de la tâche et consomme votre quota.","transfer.reloadList":"Recharger les comptes et l’historique des restaurations","transfer.title":"Sauvegarde et restauration des réglages","transfer.download":"Télécharger la sauvegarde","transfer.file":"Charger une sauvegarde","transfer.copy":"Copier depuis un autre compte","transfer.target":"Destination du transfert · {n}","transfer.favorites":"Favoris","transfer.models":"Réglages des modèles","transfer.merge":"Fusionner · garder les valeurs existantes","transfer.replace":"Remplacer les sections choisies","transfer.preview":"Aperçu des changements","transfer.legend":"Ajouts / modifications / suppressions / conflits conservés","transfer.order":"Ordre modifié","transfer.missing":"Absents du catalogue","transfer.invalid":"Réglages incompatibles","transfer.history":"Historique · 7 jours, 5 entrées maximum","transfer.undo":"Aperçu de l’annulation de la dernière restauration","transfer.done":"Réglages appliqués.","transfer.stale":"Les réglages ou l’historique ont changé. Relancez l’aperçu.","transfer.usage":"Inclure l’utilisation · remplacement uniquement à la restauration","transfer.note":"Les identifiants sont exclus. Gardez le fichier JSON privé.","account.confirmForget":"Déconnecter tous les profils utilisant ce compte et supprimer ses identifiants, alias, favoris, modèles récents, paramètres des modèles, préréglages, budgets et historique local ? Vous pouvez ajouter un autre compte sans supprimer celui-ci.","account.awaiting":"En attente d’accord","account.connected":"Connecté","account.disconnected":"Déconnecté","account.unavailable":"Indisponible","account.checking":"Vérification","account.refresh":"Actualiser l’état","account.id":"ID du compte","account.title":"Compte ChatGPT","account.planGranted":"Accès au forfait accordé","account.autoRefresh":"Actualisation automatique","account.expires":"Expiration du jeton","account.completeSignIn":"Connectez-vous et choisissez votre espace de travail dans le nouvel onglet.","account.planDescription":"Utilisez votre forfait ChatGPT dans Harness. Les requêtes consomment votre quota ou vos crédits. Gérez les accès dans les paramètres ChatGPT.","account.waiting":"En attente d’accord pour","account.consentHelp":"Reconnectez-vous avec le compte initial. Pour en utiliser un autre, ajoutez un nouvel ID ci-dessous.","account.troubleshoot":"Aide à la connexion et au partage du forfait","account.residency":"Si le navigateur signale une restriction de résidence des données, annulez la connexion en cours et choisissez un espace personnel ou un autre espace éligible.","account.planRequired":"L’accès au forfait est requis. Vérifiez les autorisations de l’application et les limites de partage avec votre administrateur. Si la limite est atteinte, réessayez plus tard.","account.sharingHelp":"Guide OpenAI du partage de forfait","account.adminHelp":"Paramètres d’accès externe de l’administrateur","account.cancelSignIn":"Annuler la connexion","account.confirmLogout":"Déconnecter ce compte de tous les profils qui l’utilisent ?","account.logout":"Se déconnecter","account.reconnect":"Se reconnecter","account.signIn":"Continuer avec ChatGPT","account.forget":"Oublier le compte","profiles.title":"Comptes du profil","profiles.hide":"Masquer les comptes","profiles.manage":"Ajouter ou changer de compte","profiles.switchHelp":"Le compte choisi devient celui du profil par défaut. Ouvrez une nouvelle discussion si vous changez d’espace.","profiles.active":"Actif","profiles.loginRequired":"Connexion requise","profiles.alias":"Alias","profiles.save":"Enregistrer","profiles.cancel":"Annuler","profiles.confirmSwitch":"Utiliser ce compte pour le profil ? Les discussions existantes peuvent contenir des données d’un autre compte.","profiles.switch":"Changer","profiles.editAlias":"Modifier l’alias","profiles.remove":"Retirer","profiles.newId":"ID du nouveau compte","profiles.example":"Nouvel ID (ex. personal)","profiles.add":"Ajouter un compte","profiles.idRules":"Commencez par une minuscule et utilisez des minuscules, chiffres et tirets. Le compte actuel restera actif.","diagnostics.retry":" Attente conseillée de {n} s","diagnostics.toolPassed":"Appel d’outil et retour vérifiés","diagnostics.responsePassed":"Réponse vérifiée","diagnostics.synced":"Modèles synchronisés.","diagnostics.working":"En cours…","diagnostics.signIn":"Connexion à ChatGPT","diagnostics.images":"Images","diagnostics.switching":"Changement de compte du profil","diagnostics.title":"Diagnostic","diagnostics.run":"Lancer le diagnostic","diagnostics.description":"Vérifie la connexion et la détection des modèles sans lancer d’inférence.","diagnostics.features":"Fonctionnalités de l’hôte","diagnostics.available":"Disponible","diagnostics.unavailable":"Indisponible","diagnostics.copy":"Copier le diagnostic","diagnostics.copied":"Copié.","diagnostics.clipboard":"Vérifiez les autorisations du presse-papiers.","catalog.text":"Texte","catalog.changes":"Dernières modifications du catalogue","catalog.added":"Ajouts","catalog.removed":"Retraits","catalog.fields":"Contexte · Efforts · Défaut · Entrée","catalog.defaultContext":"Contexte par défaut","catalog.defaultEffort":"Effort par défaut","catalog.title":"Catalogue","catalog.multimodal":"Texte + images","catalog.defaults":"Valeurs par défaut du serveur","catalog.effective":"Paramètres effectifs","catalog.checks":"Derniers tests terminés. Un changement de compte, de capacités, de paramètres effectifs ou de version de Harness invalide les résultats.","catalog.response":"Réponse","catalog.tool":"Outil","catalog.untested":"Non testé","catalog.passed":"Réussi","catalog.mismatch":"Incompatibilité","catalog.missing":"Modèle indisponible.","catalog.changedContext":"Limite de contexte modifiée","catalog.unsupportedEffort":"Effort non pris en charge","catalog.review":"Vérifier les paramètres enregistrés","catalog.remove":"Supprimer les paramètres","catalog.removeInvalid":"Supprimer les valeurs incompatibles enregistrées ?","catalog.keepCompatible":"Garder les paramètres compatibles","models.title":"Modèles disponibles","models.sync":"Synchroniser les modèles","models.updated":"Dernière synchronisation","models.search":"Rechercher un modèle","models.order":"Seuls les favoris apparaissent dans la discussion. Sélectionnez un nom ici pour tester le modèle.","models.filters":"Filtres de modèles","models.imagesOnly":"Images uniquement","models.minContext":"Contexte minimal","models.observed":"Résultats observés","models.all":"Tous","models.errors":"Erreurs ou limites","models.clean":"Aucune erreur observée","models.fastest":"Premier texte le plus rapide","models.throughput":"Débit maximal en tok/s","models.clear":"Effacer les filtres","models.period":"Utilise la période choisie dans Utilisation locale.","models.recent":"Récent","models.favorite":"Favori","models.images":"Images","models.text":"Texte uniquement","models.tokens":"{n} jetons","models.settings":"Paramètres du modèle","models.custom":"Personnalisé","models.replacePreset":"Remplacer ce préréglage ?","models.context":"Limite de contexte","models.effort":"Effort de raisonnement","models.default":"Valeur par défaut du modèle","models.apply":"Appliquer","models.reset":"Réinitialiser","models.presetName":"Nom du préréglage","models.description":"Description ou objectif","models.savePreset":"Enregistrer le préréglage","models.noMatch":"Aucun modèle correspondant.","models.empty":"Aucun modèle disponible. Vérifiez l’accès au forfait.","models.testTitle":"Test de connexion","models.testCost":"Le test de réponse consomme une requête du forfait, celui des outils jusqu’à deux. Aucun code du modèle n’est exécuté.","models.testModel":"Modèle à tester","models.confirmResponse":"Envoyer une requête de test au modèle choisi ?","models.testResponse":"Tester la réponse","models.confirmTool":"Tester l’appel d’outil et le retour du résultat ? Jusqu’à deux requêtes du forfait.","models.testTool":"Tester l’appel d’outil","presets.preview":"Actuel → après application","presets.apply":"Appliquer le préréglage","presets.edit":"Modifier le préréglage","presets.duplicate":"Dupliquer le préréglage","presets.confirmDelete":"Supprimer le préréglage ?","presets.delete":"Supprimer le préréglage","presets.confirmDefaults":"Les options incompatibles reprendront leurs valeurs par défaut. Enregistrer ?","presets.saveAs":"Enregistrer sous","presets.description":"Description de la tâche","presets.target":"Modèle cible","presets.limit":"Limite du préréglage","presets.effort":"Effort du préréglage","presets.default":"Par défaut","presets.saveCopy":"Enregistrer une copie","presets.saveChanges":"Enregistrer les modifications","presets.close":"Fermer","presets.title":"Préréglages de tâche","presets.review":"Vérifier ","presets.warning":"L’application modifie les valeurs par défaut du modèle et la sélection du test. Choisissez le modèle dans la discussion.","setup.review":"Voir le diagnostic","setup.signIn":"Accéder à la connexion","setup.sync":"Accéder à la synchronisation","setup.test":"Accéder au test de réponse","setup.failed":"Échec","setup.choose":"Ajoutez un modèle aux favoris, puis choisissez-le sous chatgpt-connect dans la discussion","setup.response":"Test de réponse","setup.title":"Configuration de ChatGPT","setup.route":"Utilisez chatgpt-connect dans la discussion. Le fournisseur intégré openai-codex a ses propres identifiants.","setup.providers":"Harness · fournisseur · trousseau","setup.failures":"Voir les échecs","setup.passed":"Tests réussis","setup.run":"Lancer le diagnostic pour vérifier","setup.waiting":"En attente du navigateur","setup.approved":"Approuvé","setup.loginRequired":"Connexion requise","setup.sharing":"Partage du forfait","setup.denied":"Non autorisé","setup.unknown":"Inconnu","setup.discovery":"Détection des modèles","setup.cached":" (en cache)","setup.cost":"Les tests sont facultatifs. Le texte consomme une requête du forfait, les outils jusqu’à deux.","statistics.dayTokens":"Budget quotidien de jetons","statistics.dayRequests":"Requêtes par jour","statistics.weekTokens":"Jetons sur 7 jours","statistics.weekRequests":"Requêtes sur 7 jours","statistics.contributor":"Modèle le plus utilisé","statistics.prediction":"Seuil prévu","statistics.nextDay":"Jour UTC suivant","statistics.estimate":"Estimation à rythme constant sur les 7 derniers jours complets, avec au moins 3 jours actifs.","statistics.limits":"Budgets locaux","statistics.warnings":"Alertes à 50 %, 80 % et 100 % pour aujourd’hui et les 7 derniers jours UTC, aujourd’hui inclus. Laissez vide pour les désactiver. Les requêtes restent possibles.","statistics.save":"Enregistrer les budgets","statistics.model":"Modèle {n}","statistics.export":"Exporter {n}","statistics.firstText":"Premier texte","statistics.completion":"Durée totale","statistics.smallSample":" · petit échantillon","statistics.requestChange":"Variation des requêtes ","statistics.tokenChange":" · Variation des jetons ","statistics.noPrevious":"Aucune activité précédente","statistics.compare":"Comparer les modèles","statistics.sort":"Trier la comparaison","statistics.mostTokens":"Plus de jetons","statistics.mostRequests":"Plus de requêtes","statistics.highLatency":"P95 de durée le plus élevé","statistics.partial":"Journée en cours · Comparaison avec","statistics.retention":"Les {n} jours précédents dépassent la conservation de {limit} jours","statistics.percentiles":"Tous les modèles · P50 et P95 indiquent les bornes supérieures des plages de durée depuis v0.23. Moins de 20 mesures peuvent être peu fiables. Le taux de réussite exclut les annulations.","statistics.avgFirstText":"Le délai moyen du premier texte et le débit exigent chacun 3 mesures. Le débit utilise le temps écoulé après le premier texte et les jetons de sortie, raisonnement inclus.","statistics.requests":"req.","statistics.tokens":"jetons","statistics.share":"Part des jetons","statistics.success":"Réussite","statistics.completed":"Terminées","statistics.cancelled":"Annulées","statistics.average":"Moy.","statistics.cache":"Cache","statistics.limited":"Limitées","usage.incomplete":"Les totaux d’utilisation et de budget peuvent être incomplets. Requêtes non enregistrées pendant cette session : {n}","usage.reached":"Budget local atteint","usage.warning":"Alerte de budget local","usage.mainChat":"Chat principal","usage.title":"Utilisation locale","usage.today":"Aujourd’hui","usage.days":"{n} jours","usage.refresh":"Actualiser l’utilisation","usage.description":"Uniquement les requêtes de cette extension pour ce compte sur cet appareil. Le solde du forfait est indisponible.","usage.unavailable":"Utilisation indisponible. Réessayez.","usage.loading":"Chargement…","usage.empty":"Aucune requête sur cette période.","usage.failures":"Échecs par étape","usage.headers":"En-têtes","usage.first":"Premier événement","usage.stream":"Diffusion en continu","usage.timeout":"Délai total dépassé","usage.tokens":"Total des jetons","usage.requests":"Requêtes","usage.cached":"Entrée en cache","usage.duration":"Durée moyenne","usage.firstEvent":"Délai moyen du premier événement","usage.firstText":"Délai moyen du premier texte","usage.generation":"Durée moyenne après le premier texte","usage.unreported":"Nombre de jetons indisponible pour {n} requêtes.","usage.uncached":"Entrée hors cache","usage.cachedTokens":"Jetons d’entrée en cache","usage.output":"Sortie","usage.reasoning":"raisonnement inclus","usage.limited":"Débit limité","usage.daily":"Jetons quotidiens","usage.history":"Historique de {n} jours","usage.confirmClear":"Effacer tout l’historique local d’utilisation de ce compte ?","usage.clear":"Effacer l’historique","ui.collapse":"Réduire","ui.manage":"Gérer le compte","ui.language":"Langue d’affichage","ui.auto":"Automatique","ui.confirm":"Confirmer","ui.tabAccount":"Compte","ui.tabModels":"Modèles","ui.tabUsage":"Utilisation et diagnostic","errors.INVALID_BACKUP":"Vérifiez le format et la version du schéma de sauvegarde.","errors.BACKUP_IO":"Vérifiez le chemin et les autorisations. Les fichiers existants sont préservés.","errors.UPDATE_INVALID":"Impossible de vérifier les métadonnées de la version et du marché.","errors.UPDATE_UNAVAILABLE":"Informations de version indisponibles. Réessayez plus tard.","errors.DATABASE_VERSION":"Mettez à jour l’extension pour lire la nouvelle base de paramètres.","errors.ACCOUNT_REMOVED":"Compte retiré. Utilisez account use <id> ou revenez au profil avec account reset.","errors.KEYRING_SIZE":"Le compte dépasse la capacité du trousseau.","errors.BROWSER_FAILED":"Impossible d’ouvrir le navigateur. Reconnectez-vous sans option de navigateur.","errors.PRESET_LIMIT":"La fusion dépasserait 32 préréglages.","errors.PRESET_EXISTS":"Ce nom de préréglage existe déjà. Choisissez-en un autre.","errors.INVALID_MODEL_OPTIONS":"Vérifiez la limite de contexte et les niveaux de raisonnement acceptés.","errors.TASK_ACTIVE":"Attendez la fin des tâches puis réessayez.","errors.SWITCH_UNAVAILABLE":"Éditeur de profil indisponible.","errors.INVALID_ALIAS":"Limitez le libellé à 48 caractères.","errors.ACCOUNT_EXISTS":"ID déjà enregistré. Reconnectez-vous depuis la liste.","errors.INVALID_ACCOUNT":"Vérifiez le profil et l’ID. Commencez par une minuscule et utilisez au plus 48 minuscules, chiffres ou tirets.","errors.INVALID_MODE":"Vérifiez le mode de l’extension dans ce profil.","errors.LOGIN_TIMEOUT":"Délai de connexion dépassé. Recommencez.","errors.LOGIN_CANCELLED":"Connexion annulée. Réessayez quand vous le souhaitez.","errors.ALREADY_CONNECTED":"Déjà connecté. Actualisez l’état.","errors.CONSENT_INCOMPLETE":"Terminez l’autorisation de l’espace choisi.","errors.SESSION_CHANGED":"Le compte a changé. Actualisez l’état.","errors.SESSION_BUSY":"Session utilisée. Patientez et réessayez.","errors.LOGIN_REQUIRED":"Connectez-vous à ChatGPT.","errors.ACCOUNT_MISMATCH":"Connectez-vous avec le compte enregistré auparavant.","errors.INVALID_CLIENT":"Enregistrement invalide. Oubliez le compte puis reconnectez-vous.","errors.EXCHANGE_FAILED":"Échec de l’échange de code. Relancez la connexion.","errors.REFRESH_FAILED":"Échec de l’actualisation. Vérifiez la connexion et réessayez.","errors.REVOCATION_UNCONFIRMED":"Vérifiez la révocation dans les paramètres ChatGPT.","errors.TOKEN_INVALID":"Réponse de jeton invalide. Reconnectez-vous.","errors.PLAN_RESIDENCY_RESTRICTED":"Les règles de résidence des données empêchent le partage du forfait dans cet espace. Choisissez un autre espace éligible.","errors.PLAN_NOT_GRANTED":"Vérifiez les droits du forfait et les règles de l’espace.","errors.IDENTITY":"Échec de l’identification. Vérifiez l’horloge et le compte.","errors.VAULT_INVALID":"Vérifiez le trousseau et les droits du dossier.","errors.HOST_ID":"Vérifiez le fichier d’ID de l’hôte.","errors.KEYRING":"Déverrouillez le trousseau système puis réessayez.","errors.TRANSPORT":"Vérifiez la connexion réseau.","errors.TIMEOUT":"Délai dépassé. Vérifiez la connexion.","errors.AUTH":"Vérifiez la connexion et les droits du compte.","errors.RATE_LIMIT":"Vérifiez les limites d’utilisation et réessayez plus tard.","errors.SERVER":"Service indisponible. Réessayez plus tard.","errors.INVALID_CATALOG":"Catalogue invalide. Vérifiez les mises à jour.","errors.NO_MODELS":"Aucun modèle visible. Vérifiez l’accès au forfait.","errors.UNKNOWN_MODEL":"Synchronisez les modèles et choisissez un ID disponible.","errors.SIGN_IN":"Vérifiez l’autorisation et reconnectez-vous.","errors.STALE":"Modèles en cache affichés. Relancez la synchronisation.","errors.MISMATCH":"Réponse inattendue. Vérifiez le modèle choisi.","errors.STREAM_CLOSED":"Flux interrompu. Vérifiez les résultats avant de réessayer.","errors.MALFORMED_RESPONSE":"Réponse mal formée. Vérifiez la compatibilité de l’extension.","errors.UNAVAILABLE":"Vérifiez l’installation de Harness et le mode du compte.","errors.POPUP":"Autorisez les fenêtres contextuelles puis réessayez.","errors.INVALID_REQUEST":"Vérifiez les options et les opérations en cours.","errors.CONTENT_REFUSED":"Le modèle a refusé. Vérifiez la requête.","errors.EMPTY_RESPONSE":"Aucune sortie. Vérifiez les capacités du modèle.","errors.INVALID_RESPONSE":"Échec de la réponse du modèle. Vérifiez le résultat.","errors.UNSUPPORTED_CONTENT":"Vérifiez les formats d’entrée acceptés.","errors.UNKNOWN":"Lancez le diagnostic et vérifiez Harness.","checks.installation":"Installation de l’extension","checks.compatibility":"Intégration à Harness","checks.provider":"Enregistrement du fournisseur","checks.keyring":"Trousseau système","checks.models":"Catalogue des modèles","checks.passed":"Réussi","checks.failed":"Échec","checks.skipped":"Ignoré","checks.configured":"Configuré","checks.verified":"Vérifié","checks.experimental":"Expérimental","checks.unverified":"Non vérifié","checks.unsupported":"Non pris en charge","usage.days.one":"{n} jour","models.tokens.one":"{n} jeton","usage.unreported.one":"Le nombre de jetons manque pour {n} requête.","batch.title":"Comparer les capacités et lancer des tests","batch.description":"Les images sont indiquées par le catalogue. L’usage récent exclut les tests et couvre cette session. Les tests terminés sont ignorés par défaut.","batch.model":"Sélection des modèles","batch.image":"Entrée image","batch.context":"Contexte effectif","batch.text":"Test de réponse","batch.tool":"Test d’outil","batch.observed":"Usage récent","batch.declared":"Déclarée","batch.noReader":"Déclarée · pièces jointes indisponibles","batch.unspecified":"Non indiquée","batch.type":"Type de test","batch.again":"Répéter les tests terminés","batch.maximum":"Nombre maximal de requêtes : {n}","batch.confirm":"Ces tests consomment du quota ou des crédits. Lancer les tests sélectionnés ?","batch.start":"Tester les modèles sélectionnés","batch.stopped":"Arrêté","pick.title":"Modèles par tâche","pick.goal":"Objectif","pick.speed":"Réponse rapide","pick.coding":"Programmation longue","pick.image":"Analyse d’image","pick.success":"Priorité à la fiabilité","pick.context":"Grand contexte","pick.info":"Utilisation locale sur la période choisie, hors tests et annulations. Aucun jugement sur la qualité du code ni changement de modèle.","pick.speedInfo":"Au moins 3 mesures. Durée moyenne avant le premier texte plus durée estimée pour 100 jetons.","pick.none":"Aucun modèle compatible.","pick.noData":"Aucune requête de chat comparable","pick.caution":"Indication limitée · données rares, mixtes ou incomplètes","pick.comparable":"20 mesures ou plus du même type et de la même tranche","pick.last":"Dernière réussite","pick.mode":"Type de requête","pick.text":"Texte seul","pick.tools":"Outils activés","pick.images":"Avec images","pick.mixed":"Images et outils","pick.probes":"Tests de connexion","pick.input":"Jetons en entrée","pick.breakdown":"Usage par type et taille d’entrée","pick.toolsInfo":"Cache inclus. Les outils étaient disponibles, même sans appel.","pick.legacy":"Requêtes non classées exclues des suggestions : {n}","pick.requirements":"Critères facultatifs","pick.priority":"Priorité","pick.preferred":"Effort préféré","pick.needsImage":"Images requises","pick.needsTool":"Test d’outil réussi requis","pick.incompatible":"Le modèle actuel ne remplit pas les critères.","pick.alternatives":"Alternatives · sélectionner pour modifier.","pick.call":"Appel ou résultat d’outil"};var Rt={ko:"한국어",en:"EN","zh-Hans":"简体中文",hi:"हिन्दी",es:"Español",fr:"Français"};function Oe(e=""){let t=e.trim().toLowerCase().split(/[-_.@]/)[0];return t==="zh"?"zh-Hans":t==="ko"||t==="hi"||t==="es"||t==="fr"?t:"en"}var Ro={ko:$t,en:Qt,"zh-Hans":Zt,hi:es,es:ts,fr:ss},Lo={"usage.days":"usage.days.one","models.tokens":"models.tokens.one","usage.unreported":"usage.unreported.one"};function os(e){let t=new Intl.PluralRules(e),s=new Intl.NumberFormat(e);return Object.assign((o,...[a,r])=>{let i=Lo[o],c=i&&typeof a=="number"&&t.select(a)==="one"?i:o,n=Ro[e][c];return a===void 0?n:n.replaceAll("{n}",()=>typeof a=="number"?s.format(a):a).replaceAll("{limit}",()=>r===void 0?"":s.format(r))},{locale:e})}function as(e){let t={installation:e("checks.installation"),compatibility:e("checks.compatibility"),provider:e("checks.provider"),keyring:e("checks.keyring"),login:e("diagnostics.signIn"),models:e("checks.models")},s={ok:e("checks.passed"),failed:e("checks.failed"),skipped:e("checks.skipped"),unknown:e("setup.unknown"),configured:e("checks.configured")},o={verified:e("checks.verified"),experimental:e("checks.experimental"),unverified:e("checks.unverified"),unsupported:e("checks.unsupported")};return{labels:t,statuses:s,support:o}}var Me=require("react"),Lt="dsh-chatgpt-connect.language";function Do(){try{let e=localStorage.getItem(Lt);if(e)return Oe(e)}catch{}}function rs(e){let t=Oe(navigator.language),s=e?.getLocale();if(!s)return t;let o=Oe(s.active);return o==="en"&&!s.locales.some(({id:a})=>Oe(a)===t)?t:o}function He(e){let[t,s]=(0,Me.useState)(Do),[o,a]=(0,Me.useState)(()=>rs(e));(0,Me.useEffect)(()=>e?.subscribe(()=>a(rs(e))),[e]);function r(n){s(n);try{n?localStorage.setItem(Lt,n):localStorage.removeItem(Lt)}catch{}}let i=t??o;return{t:(0,Me.useMemo)(()=>os(i),[i]),preference:t,language:r}}var is=require("react"),it=new Map;function Ge(e,t){(0,is.useEffect)(()=>{if(typeof document>"u"||!document.head)return;let s=it.get(e);if(!s){let o=document.createElement("style");o.dataset.cgpc=e,o.textContent=t,document.head.appendChild(o),s={count:0,node:o},it.set(e,s)}return s.count++,()=>{let o=it.get(e);o&&(o.count--,o.count<=0&&(o.node.remove(),it.delete(e)))}},[e,t])}var ns=`.cg-dock-seat {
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
.cg-review-dock {
  container: review / inline-size;
}
.cg-review-dock .cg-review-scope {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: color-mix(in srgb, currentColor 78%, transparent);
}
@container review (min-width: 750px) {
  .cg-review-dock .cg-feedback[data-compare="true"] {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 24px;
  }
  .cg-review-dock .cg-feedback[data-compare="true"] article {
    padding: 10px 0;
    margin: 0;
  }
}
`;var Z=require("react/jsx-runtime"),Oo={pending:"live.pending",reviewing:"live.reviewing",complete:"live.complete",partial:"live.partial",failed:"live.failed",missed:"live.missed"},_e="dsh-chatgpt-connect.hide-review-dock",nt;function cs(){if(nt!==void 0)return nt;try{return localStorage.getItem(_e)!=="1"}catch{return!0}}function ls(e){try{e?localStorage.removeItem(_e):localStorage.setItem(_e,"1"),nt=void 0}catch{nt=e}window.dispatchEvent(new Event(_e))}function ds(e){return window.addEventListener(_e,e),window.addEventListener("storage",e),()=>{window.removeEventListener(_e,e),window.removeEventListener("storage",e)}}function Dt({label:e}){let t=(0,Ee.useSyncExternalStore)(ds,cs);return(0,Z.jsxs)("label",{className:"cg-dock-preference",children:[(0,Z.jsx)("input",{type:"checkbox",checked:t,onChange:s=>ls(s.currentTarget.checked)}),e]})}function us(e){return(0,Ee.useSyncExternalStore)(ds,cs)?(0,Z.jsx)(Mo,{...e},e.sessionId):null}function Mo({sessionId:e,host:t,useSession:s}){let o=_e+"."+e,[a,r]=(0,Ee.useState)(()=>{try{return sessionStorage.getItem(o)}catch{return null}}),[i,c]=(0,Ee.useState)(),[n,p]=(0,Ee.useState)();Ge("advisor-dock",ns);let{t:g}=He(t),l=s(m=>m.running),[d,h]=(0,Ee.useState)(null);if((0,Ee.useEffect)(()=>{if(!e)return;let m=new AbortController,{signal:I}=m,v,E;async function x(){try{let D=await Ae({method:"POST",cache:"no-store",redirect:"error",signal:AbortSignal.any([I,AbortSignal.timeout(25e3)]),headers:{"x-chatgpt-connect":"1","x-connect-action":"advisor-live","x-connect-session":e,...E===void 0?{}:{"x-connect-since":String(E)}}});if(!D.ok)throw Error("Unavailable");let w=await D.json();if(I.aborted||!Number.isSafeInteger(w.revision))return;E!==w.revision&&h(w.review),E=w.revision,l?v=setTimeout(x,50):w.review&&(v=setTimeout(()=>h(null),w.expiresIn??18e5))}catch{if(I.aborted)return;h(null),E=void 0,l&&(v=setTimeout(x,3e3))}}return x(),()=>{m.abort(),clearTimeout(v)}},[e,l]),!d||a===String(d.turn))return null;let f=!l&&(d.status==="pending"||d.status==="reviewing")?"missed":Wt(d),b=d.feedback.length>1,y=i?.turn===d.turn?i.expanded:b;return(0,Z.jsx)("div",{className:"cg-dock-seat",children:(0,Z.jsxs)("section",{className:"cg-review-dock",lang:g.locale,"data-state":f,children:[(0,Z.jsxs)("div",{className:"cg-dock-header",children:[(0,Z.jsxs)("div",{role:"status",children:[(0,Z.jsx)("strong",{children:g(Oo[f])}),(0,Z.jsxs)("span",{children:[g(`history.${d.stage}`)," · ",d.model]})]}),!!d.feedback.length&&(0,Z.jsxs)("button",{type:"button",className:"cg-feedback-toggle","aria-expanded":y,onClick:()=>c({turn:d.turn,expanded:!y}),children:[g(y?"live.collapse":"live.feedback")," (",d.feedback.length,")"]}),(0,Z.jsxs)("div",{className:"cg-dock-actions",children:[(0,Z.jsxs)("label",{children:[(0,Z.jsx)("input",{type:"checkbox",checked:n===d.turn,onChange:m=>p(m.currentTarget.checked?d.turn:void 0)}),g("live.hide")]}),(0,Z.jsx)("button",{type:"button",title:g("live.close"),"aria-label":g("live.close"),onClick:()=>{if(n===d.turn)return ls(!1);let m=String(d.turn);r(m);try{sessionStorage.setItem(o,m)}catch{}},children:"×"})]})]}),d.scope&&(0,Z.jsxs)("small",{className:"cg-review-scope",children:[g({edited:"live.scope.edited",unknown:"live.scope.unknown",mixed:"live.scope.mixed",submitted:"live.scope.submitted"}[d.scope])," ",d.scope!=="submitted"&&g("live.scope.help")]}),y&&!!d.feedback.length&&(0,Z.jsx)("div",{className:"cg-feedback","data-compare":b,children:d.feedback.map(({model:m,text:I,stage:v},E)=>(0,Z.jsxs)("article",{children:[(d.feedback.length>1||v!==d.stage||m!==d.model)&&(0,Z.jsxs)("header",{children:[(0,Z.jsx)("span",{children:g(`history.${v}`)}),m]}),I.split(/\r?\n(?:[ \t]*\r?\n)+/).map((x,D)=>(0,Z.jsx)("p",{children:x},D))]},E))},d.turn)]})})}var lt=require("react");function ps(e,t,s,o){let a=e.filter(r=>t.has(r.id)&&(o||!r.checks?.[s])).map(r=>r.id);return{ids:a,kind:s,maximum:a.length*(s==="tool"?2:1)}}async function gs(e,t,s,o){let a=0;for(let r of e.ids){t.throwIfAborted();let i=await s(e.kind==="tool"?"test-tool":"test",r);if(t.throwIfAborted(),i.error)throw Object.assign(Error(i.error),{retrySeconds:i.retrySeconds});if(!i.connected||i.pending)throw Error("SESSION_CHANGED");if(typeof i.verified!="boolean")throw Error("INVALID_RESPONSE");o(i,++a)}}var ms=8*1024*1024,Pt=["alias","favorites","models","presets","budget","advisor"],fs=[...Pt,"usage"];function vs(e){return e==="alias"||e==="usage"}function _o(e,t=!1){return t?!!e:e==="deepseek-account"||e==="deepseek-official"}function Uo(e){let t=e.indexOf("::");return t>0&&t+2<e.length?{provider:e.slice(0,t),model:e.slice(t+2)}:{provider:"chatgpt-connect",model:e}}function hs(e,t,s,o){if(t)return"child";if(!e.provider)return"unknown";if(!_o(e.provider,s))return"restricted";if(!e.model)return"unknown";if(o){let a=Uo(o);if(a.provider===e.provider&&a.model===e.model)return"same"}return"eligible"}var le={maxPerTurn:3,planLength:8e3,calls:{min:0,max:1e4},tokens:{min:0,max:1e9},words:{min:100,max:1200,default:400}};function bs(e=!1,t=!1){return 1+Number(e)+Number(t)}var Ne={nameLength:48,descriptionLength:160,count:32},Ot={status:{target:"none"},doctor:{target:"none"},accounts:{target:"none"},login:{target:"none"},cancel:{target:"none"},logout:{target:"none"},forget:{target:"none"},sync:{target:"none"},local:{target:"none"},revision:{target:"none"},add:{target:"account"},reconnect:{target:"account"},remove:{target:"account"},switch:{target:"account"},rename:{target:"account",value:"label"},test:{target:"model",selected:!0},"test-tool":{target:"model",selected:!0},"edit-preset":{target:"model",value:"label"},configure:{target:"model",value:"options"},repair:{target:"model"},preset:{target:"model",value:"label"},"delete-preset":{target:"model",value:"label"},budget:{target:"period",value:"label"},"advisor-decision":{target:"model",value:"options"},"advisor-policy":{target:"model",value:"options"},advise:{target:"model"},"advisor-off":{target:"model"},favorite:{target:"model"},unfavorite:{target:"model"},recent:{target:"model"},usage:{target:"period"},"usage-summary":{target:"period"},"clear-usage":{target:"period"}};function qo(e){let t=Ot[e];return"value"in t?t.value:void 0}function ys(e){return"selected"in Ot[e]}var Vo=1,Ha=64*1024;function xs(e,t,s="",o="",a=!1,r,i){let c=Ot[e].target==="model",n=qo(e);return{v:Vo,action:e,accountId:t,...c&&s?{model:s}:{},...!c&&s?{target:s}:{},...o&&n==="options"?{options:o}:{},...o&&n!=="options"?{label:o}:{},...a?{list:!0}:{},...r!==void 0?{since:r}:{},...i?{checkContext:i}:{}}}function ks(e,t=!1,s,o="full"){return{...o==="full"?{}:{"x-connect-view":o},"content-type":"application/json; charset=utf-8","x-chatgpt-connect":"1","x-connect-action":e,...t?{"x-connect-list":"1"}:{},...s!==void 0?{"x-connect-since":String(s)}:{}}}function ws(e,t){let s=new Map([...new Set(t)].map((o,a)=>[o,a]));return e.sort((o,a)=>(s.get(o.id)??1/0)-(s.get(a.id)??1/0))}function Es(e,t,s,o,a,r=new Map(t?.models.map(i=>[i.model,i]))){let i=e.filter(c=>{if(s&&!c.image||o>0&&(c.context??0)<o)return!1;let n=r.get(c.id);return a==="errors"?n&&n.failed+n.limited>0:a==="clean"?n&&n.requests>n.cancelled&&!n.failed&&!n.limited:a==="fast"?n&&n.textSamples>=3:a==="speed"?n&&n.speedSamples>=3:!0});return a==="fast"&&i.sort((c,n)=>r.get(c.id).textMs-r.get(n.id).textMs),a==="speed"&&i.sort((c,n)=>r.get(n.id).tps-r.get(c.id).tps),i}function je(e,t){let s=!e,o=t.context!==void 0&&(!e?.limit||t.context>e.limit),a=t.effort!==void 0&&!e?.efforts.includes(t.effort);return{missing:s,contextConflict:o,effortConflict:a,valid:!s&&!o&&!a,options:{context:o?void 0:t.context,effort:a?void 0:t.effort}}}function Xe(e,t){let s=t.requirements;return je(e,t).valid&&(!s?.image||e.image)&&(!s?.verifiedTool||!!e.checks?.tool?.passed)&&(!s?.minContext||(t.context??e.limit??0)>=s.minContext)}var Ce=require("react");var fe={RESTORE_CHANGED:"transfer.stale",INVALID_BACKUP:"errors.INVALID_BACKUP",BACKUP_IO:"errors.BACKUP_IO",UPDATE_INVALID:"errors.UPDATE_INVALID",UPDATE_UNAVAILABLE:"errors.UPDATE_UNAVAILABLE",DATABASE_VERSION:"errors.DATABASE_VERSION",ACCOUNT_REMOVED:"errors.ACCOUNT_REMOVED",KEYRING_SIZE:"errors.KEYRING_SIZE",BROWSER_FAILED:"errors.BROWSER_FAILED",PRESET_LIMIT:"errors.PRESET_LIMIT",PRESET_EXISTS:"errors.PRESET_EXISTS",INVALID_MODEL_OPTIONS:"errors.INVALID_MODEL_OPTIONS",TASK_ACTIVE:"errors.TASK_ACTIVE",SWITCH_UNAVAILABLE:"errors.SWITCH_UNAVAILABLE",INVALID_ALIAS:"errors.INVALID_ALIAS",ACCOUNT_EXISTS:"errors.ACCOUNT_EXISTS",INVALID_ACCOUNT:"errors.INVALID_ACCOUNT",INVALID_MODE:"errors.INVALID_MODE",LOGIN_TIMEOUT:"errors.LOGIN_TIMEOUT",LOGIN_CANCELLED:"errors.LOGIN_CANCELLED",ALREADY_CONNECTED:"errors.ALREADY_CONNECTED",CONSENT_INCOMPLETE:"errors.CONSENT_INCOMPLETE",SESSION_CHANGED:"errors.SESSION_CHANGED",SESSION_BUSY:"errors.SESSION_BUSY",LOGIN_REQUIRED:"errors.LOGIN_REQUIRED",ACCOUNT_MISMATCH:"errors.ACCOUNT_MISMATCH",INVALID_CLIENT:"errors.INVALID_CLIENT",EXCHANGE_FAILED:"errors.EXCHANGE_FAILED",REFRESH_FAILED:"errors.REFRESH_FAILED",REVOCATION_UNCONFIRMED:"errors.REVOCATION_UNCONFIRMED",TOKEN_INVALID:"errors.TOKEN_INVALID",PLAN_RESIDENCY_RESTRICTED:"errors.PLAN_RESIDENCY_RESTRICTED",PLAN_NOT_GRANTED:"errors.PLAN_NOT_GRANTED",IDENTITY:"errors.IDENTITY",VAULT_INVALID:"errors.VAULT_INVALID",HOST_ID:"errors.HOST_ID",KEYRING:"errors.KEYRING",TRANSPORT:"errors.TRANSPORT",TIMEOUT:"errors.TIMEOUT",AUTH:"errors.AUTH",RATE_LIMIT:"errors.RATE_LIMIT",SERVER:"errors.SERVER",INVALID_CATALOG:"errors.INVALID_CATALOG",NO_MODELS:"errors.NO_MODELS",UNKNOWN_MODEL:"errors.UNKNOWN_MODEL",SIGN_IN:"errors.SIGN_IN",STALE:"errors.STALE",MISMATCH:"errors.MISMATCH",STREAM_CLOSED:"errors.STREAM_CLOSED",MALFORMED_RESPONSE:"errors.MALFORMED_RESPONSE",UNAVAILABLE:"errors.UNAVAILABLE",POPUP:"errors.POPUP",INVALID_REQUEST:"errors.INVALID_REQUEST",CONTENT_REFUSED:"errors.CONTENT_REFUSED",EMPTY_RESPONSE:"errors.EMPTY_RESPONSE",INVALID_RESPONSE:"errors.INVALID_RESPONSE",UNSUPPORTED_CONTENT:"errors.UNSUPPORTED_CONTENT",UNKNOWN:"errors.UNKNOWN"};function de(e,t="UNKNOWN"){if(e instanceof Error){if(e.name==="TimeoutError")return"TIMEOUT";for(let s of["code"in e?e.code:void 0,e.message])if(typeof s=="string"&&Object.hasOwn(fe,s))return s}return t}function Ns(e){if(!(e instanceof Error)||!("retrySeconds"in e))return;let t=e.retrySeconds;return typeof t=="number"&&Number.isSafeInteger(t)&&t>0?t:void 0}async function ue(e,t,s="",o="",a="",r=!1,i,c,n="summary"){return ot(e,t,async p=>{let g=await Ae({method:"POST",signal:p,headers:ks(e,r,i,n),body:JSON.stringify(xs(e,s,o,a,r,i,c)),cache:"no-store",redirect:"error"});return at(g)})}function Cs(e,t,s,o,a){let[r]=(0,Ce.useState)(Jt),i=(0,Ce.useRef)(0),c=(0,Ce.useRef)(null),n=(0,Ce.useRef)({accountId:t,modelId:s,managing:o});n.current={accountId:t,modelId:s,managing:o};let p=(0,Ce.useCallback)(async function(...d){let[h,f=!1,b="",y=""]=d,{accountId:m,modelId:I,managing:v}=n.current,E=r.start(f);if(!E)return;f||e({type:"begin",op:h});let x=null;try{h==="cancel"&&(c.current?.close(),c.current=null);let D=["login","add","reconnect"].includes(h);if(D&&!It()){if(x=window.open("about:blank","_blank"),!x)throw Error("POPUP");x.opener=null,c.current=x}let w=await ue(h,E,m,ys(h)?I:b,y,v||h==="accounts");if(w.switched&&(w=await Xt(w.switched,E,M=>ue("status",M,"","","",!0))),E.aborted){x?.close();return}if(i.current=0,D&&w.url){let M=new URL(w.url);if(M.origin!=="https://auth.openai.com"||M.pathname!=="/api/accounts/authorize"||M.username||M.password)throw Error("INVALID_REQUEST");x?x.location.replace(M.href):window.open(M.href,"_blank","noopener,noreferrer")}else x?.close();return delete w.url,e({type:"result",op:h,data:w,quiet:f}),h==="configure"&&!w.error&&a(b),!0}catch(D){x?.close(),E.aborted||(i.current++,e({type:"failed",error:de(D),retrySeconds:Ns(D)}))}finally{r.finish(E)&&!f&&e({type:"end"})}},[r,e,a]),g=(0,Ce.useCallback)(async function(d,h,f,b){let{accountId:y,managing:m}=n.current,I=r.start(!1);if(!I)return!1;let v=AbortSignal.any([I,f]),E=d.kind==="tool"?"test-tool":"test";e({type:"begin",op:E});try{return await gs(d,v,(x,D)=>ue(x,v,y,D,"",m,void 0,h),(x,D)=>{e({type:"result",op:"local",data:{...x,verified:void 0},quiet:!1}),b(D)}),!0}catch(x){return v.aborted||e({type:"failed",error:de(x),retrySeconds:Ns(x)}),!1}finally{r.finish(I)&&e({type:"end"})}},[r,e]);return{requests:r,failures:i,run:p,batch:g}}function dt(e,t){let[s,o]=(0,lt.useState)();return(0,lt.useEffect)(()=>{if(o(void 0),!t||!e?.accountId||e.pending)return;let a=new AbortController;return ue("local",a.signal,e.accountId,"","",!1,void 0,void 0,"advisors").then(r=>{!a.signal.aborted&&r.accountId===e.accountId&&o({view:e,rows:r.externalAdvisors??[]})}).catch(()=>{a.signal.aborted||o({view:e,rows:[]})}),()=>a.abort()},[t,e]),t&&s&&s.view===e?s.rows:void 0}var $=require("react");function Ss(e,t,s,o,a){let r=hs(e,!1,t,s);return{route:r,hint:a?"advisor.reconnect":s?r==="restricted"?"advisor.selectMain":r==="same"?"advisor.same":s&&!o?"advisor.reselect":s&&r==="unknown"?"advisor.unknown":void 0:void 0}}var Mt=64*1024,zo=6e4;async function Ho(e,t,s,o=zo){let a=await Ae({method:"POST",signal:t,cache:"no-store",redirect:"error",headers:{accept:"text/event-stream","x-chatgpt-connect":"1","x-connect-action":"events",...e?{"x-connect-account":e}:{}}});if(!a.ok||!a.headers.get("content-type")?.includes("text/event-stream")||!a.body)throw a.body?.cancel().catch(()=>{}),Error("SSE_UNAVAILABLE");let r=a.body.getReader(),i=new TextDecoder,c="",n=!1,p,g=()=>{clearTimeout(p),p=setTimeout(()=>{n=!0,r.cancel(Error("SSE_UNAVAILABLE")).catch(()=>{})},o)},l=()=>{r.cancel(t.reason).catch(()=>{})};t.addEventListener("abort",l,{once:!0}),g();try{for(;;){let{done:d,value:h}=await r.read();if(n)throw Error("SSE_UNAVAILABLE");if(d)break;if(g(),h.byteLength>Mt||c.length+h.byteLength>Mt)throw r.cancel().catch(()=>{}),Error("SSE_UNAVAILABLE");if(c+=i.decode(h,{stream:!0}),c.length>Mt)throw r.cancel().catch(()=>{}),Error("SSE_UNAVAILABLE");let f=c.split(/\r?\n\r?\n/);c=f.pop()??"";for(let b of f)for(let y of b.split(/\r?\n/))if(y.startsWith("data:"))try{let m=JSON.parse(y.slice(5).trim());m&&typeof m.revision=="number"&&Number.isSafeInteger(m.revision)&&s(m.revision)}catch{}}}finally{clearTimeout(p),t.removeEventListener("abort",l),r.releaseLock()}}function ut(e){let t=!1,s=!e.useSse,o=0,a,r;function i(p){clearTimeout(r),!t&&!document.hidden&&(r=setTimeout(c,p))}async function c(){if(t||document.hidden||a)return;if(e.isBusy?.())return i(2e3);let p=a=new AbortController,g=performance.now(),l=e.getRevision(),d=2e3;try{if(!s)e.onSseState?.(!0),await Ho(e.accountId,p.signal,h=>{p.signal.aborted||e.onSseRevision(h,p.signal)}),e.onSseState?.(!1),o=0;else{let h=await e.pollRevision(p.signal,l),f=performance.now()-g;h!==e.getRevision()||f>=1e3?o=0:o=Math.min(4,o+1),d=2e3*2**o,!p.signal.aborted&&!e.isBusy?.()&&h!==e.getRevision()&&await e.onPollRevision(h,p.signal)}}catch{e.onSseState?.(!1),p.signal.aborted||(s?o=Math.min(4,o+1):s=!0,d=2e3*2**o)}finally{a===p&&(a=void 0,i(Math.max(0,d-(performance.now()-g))))}}function n(){clearTimeout(r),o=0,e.onReset?.(),a?.abort(),a=void 0,document.hidden||(e.onVisible?.(),c())}return c(),document.addEventListener("visibilitychange",n),()=>{t=!0,e.onSseState?.(!1),document.removeEventListener("visibilitychange",n),clearTimeout(r),o=0,e.onReset?.(),a?.abort()}}var Ts=`.cg-advisor-menu {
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
  background: #155fa4;
  color: #fff;
  font-weight: 600;
}
.cg-advisor-menu button.cg-advisor-confirm-accept:enabled:is(:hover, :focus-visible) {
  background: #114f88;
}
`;var ae=require("react/jsx-runtime");function As(e){let t=e.useSession(o=>o.subagent!=null),s=e.useProjection("modelSelection");return t?null:(0,ae.jsx)(jo,{...e,provider:s?.next?.provider,model:s?.next?.model})}function jo({host:e,locked:t,reportFailure:s,provider:o,model:a}){Ge("advisor-menu",Ts);let{t:r}=He(e),[i,c]=(0,$.useState)(),[n,p]=(0,$.useState)(),[g,l]=(0,$.useState)(!1),[d,h]=(0,$.useState)(!1),[f,b]=(0,$.useState)(),y=(0,$.useRef)(!0),m=(0,$.useRef)(0),I=(0,$.useRef)(void 0),v=(0,$.useRef)(void 0),E=(0,$.useRef)(2e3),x=(0,$.useRef)(void 0),D=(0,$.useRef)(void 0),w=(0,$.useRef)(!1),M=(0,$.useRef)(void 0);M.current=i?.revision,I.current=n;let L=(0,$.useCallback)(()=>{clearTimeout(v.current),v.current=void 0,x.current?.abort(),x.current=void 0},[]),j=(0,$.useCallback)(async _=>{let X=++m.current;clearTimeout(v.current),v.current=void 0,D.current?.abort();let we=D.current=new AbortController,We=AbortSignal.any([_,we.signal]);try{let Ye=await ue("status",We);if(We.aborted||!y.current||X!==m.current)return;E.current=2e3,c(Ye),p(void 0)}catch(Ye){if(We.aborted||!y.current||X!==m.current)return;if(p(r(fe[de(Ye)])),!document.hidden){let R=E.current;E.current=Math.min(R*2,3e4),v.current=setTimeout(()=>{if(!y.current||document.hidden)return;let W=new AbortController;x.current?.abort(),x.current=W,j(W.signal)},R)}}finally{D.current===we&&(D.current=void 0)}},[r]);(0,$.useEffect)(()=>{y.current=!0;let _=new AbortController;return j(_.signal),()=>{y.current=!1,L(),D.current?.abort(),_.abort()}},[j,L]),(0,$.useEffect)(()=>{if(!g){b(void 0);return}if(i?.events&&w.current&&!I.current)return;let _=new AbortController;return j(_.signal),()=>_.abort()},[g,j]),(0,$.useEffect)(()=>{let _=i?.accountId;if(!(!i?.events||!_))return ut({accountId:_,useSse:!0,getRevision:()=>M.current,pollRevision:(X,we)=>ue("revision",X,_,"","",!1,we),onSseRevision:(X,we)=>{X!==M.current&&j(we)},onPollRevision:(X,we)=>j(we),onSseState:X=>{w.current=X},onVisible:()=>{if(I.current){L();let X=new AbortController;x.current=X,j(X.signal)}}})},[i?.events,i?.accountId,j]);let k=new Set(i?.prefs?.favorites),J=(i?.models.filter(_=>k.has(_.id))??[]).map(_=>({id:_.id,name:_.name,providerName:void 0})),oe=dt(i,g),ce=(oe??[]).map(_=>({id:_.key,name:`${_.name} · ${_.providerName}`,providerName:_.providerName})),ge=[...J,...ce],H=i?.advisor,re=ge.find(_=>_.id===H),ke=H?.includes("::")&&oe===void 0,N=i?.advisorReport?.policy.secondary?.model,z=N?ge.find(_=>_.id===N):void 0,ee=i?.advisorReport?.policy.trigger??"always",se=!!i?.advisorReport?.policy.allMainProviders,{route:Q,hint:me}=Ss({provider:o,model:a},se,H,!!re||!!ke,!!i?.advisorReconnect),Te=n||i?.error&&r(fe[de(Error(i.error))]),et=!!(i?.connected||ge.length||H||!g)&&!!i?.accountId&&!i.pending&&!Te,be=t||d||!et,Ve=Te||(!i||d?r("usage.loading"):me?r(me):g&&!oe?r("usage.loading"):g&&!ge.length&&!H?r("advisor.setupMenu"):H&&o?o+" / "+a+" · "+r("advisor.sharedMenu")+" · "+r(`advisor.${ee}`)+(N?" · "+r("advisor.dualBadge"):""):r("advisor.chooseMenu")),De=ge.find(_=>_.id===f);async function tt(_){if(!(be||!i?.accountId)){b(void 0),h(!0);try{let X=await ue(_?"advise":"advisor-off",new AbortController().signal,i.accountId,_||H);y.current&&(m.current++,L(),E.current=2e3,c(X),X.error||p(void 0),l(!1)),X.error&&s(r(fe[de(Error(X.error))]))}catch(X){s(r(fe[de(X)]))}finally{y.current&&h(!1)}}}function ze(_){if(!(be||!i?.accountId)){if(_===(H??"")){b(void 0),l(!1);return}if(_){b(_);return}tt("")}}return(0,ae.jsxs)("div",{className:"cg-advisor-menu",lang:r.locale,children:[(0,ae.jsxs)("button",{type:"button",role:"menuitem",disabled:t||d||!i?.accountId||i.pending||!!Te,"aria-expanded":g,onClick:()=>l(!g),children:[(0,ae.jsx)("span",{children:r("advisor.title")}),(0,ae.jsx)("span",{className:"cg-advisor-value","data-on":Q==="eligible"&&!me&&!!re&&!Te&&!d,children:i&&!Te&&(H?(re?.name??(ke?H:r("account.unavailable")))+(N?" + "+(z?.name??N):""):r("advisor.off"))})]}),(0,ae.jsx)("div",{className:"cg-advisor-hint",role:"status",children:Ve}),g&&f&&(0,ae.jsxs)("div",{className:"cg-advisor-confirm",role:"alertdialog",children:[(0,ae.jsx)("p",{children:De?.providerName?r("advisor.confirmExternal",De.providerName):r("advisor.confirm")}),(0,ae.jsxs)("div",{className:"cg-advisor-confirm-actions",children:[(0,ae.jsx)("button",{type:"button",disabled:be,onClick:()=>b(void 0),children:r("profiles.cancel")}),(0,ae.jsx)("button",{type:"button",className:"cg-advisor-confirm-accept",disabled:be,onClick:()=>{tt(f)},children:r("ui.confirm")})]})]}),g&&!f&&(0,ae.jsx)("div",{className:"cg-advisor-choices",children:[{id:"",name:r("advisor.off")},...ge].map(({id:_,name:X})=>(0,ae.jsxs)("button",{type:"button",role:"menuitemradio",disabled:be,"aria-checked":_===(H??""),onClick:()=>ze(_),children:[(0,ae.jsx)("span",{children:X}),(0,ae.jsx)("span",{"aria-hidden":"true",children:_===(H??"")?"✓":""})]},_))})]})}var pe=require("react");var ft=require("react");var _t=["speed","coding","image","success","context"];function Is(){return{n:0,completed:0,failed:0,limited:0,textN:0,textMs:0,speedN:0,output:0,ms:0,lastSuccess:"",groups:new Set}}function pt(e,t={}){let s=new Map;for(let o of e){if(o.mode==="probe"||o.mode==="advisor"||t.mode&&o.mode!==t.mode||t.size&&o.size!==t.size||o.n===o.cancelled)continue;let a=s.get(o.model)??Is();a.n+=o.n-o.cancelled;for(let r of["completed","failed","limited","textN","textMs","speedN","output","ms"])a[r]+=o[r];o.lastSuccess&&o.lastSuccess>a.lastSuccess&&(a.lastSuccess=o.lastSuccess),a.groups.add(o.mode+"/"+o.size),s.set(o.model,a)}return s}function gt(e,t,s,o){let a=e.flatMap(i=>{if(o&&!Xe(i,o)||s==="image"&&!i.image)return[];let c=t.get(i.id)??Is(),n=c.textN?c.textMs/c.textN:null,p=c.ms?1e3*c.output/c.ms:null,g=n!==null&&p!==null&&p>0&&c.speedN>=3;if(!o&&(s==="speed"&&!g||s==="success"&&!c.n))return[];let l=c.n?(c.completed+1)/(c.n+2):0,d=o?o.context??i.limit:i.context,h=i.checks?.tool?.passed,f=i.checks?.text?.passed,b=o?.requirements?.preferredEffort,y=!!b&&(o?.effort?o.effort===b:i.efforts.includes(b)),m={speed:[Number(g),g?-(n+1e5/p):0,l],coding:[h===!0?2:h===!1?0:1,l,d??0],image:[f===!0?2:f===!1?0:1,l,d??0],success:[l,c.n?-c.limited/c.n:0,Date.parse(c.lastSuccess)||0],context:[d??0,l]};return[{m:i,a:c,context:d,first:n,speed:p,effortMatch:y,rank:[Number(y),...m[s],c.n]}]});a.sort((i,c)=>{for(let n=0;n<i.rank.length;n++)if(i.rank[n]!==c.rank[n])return c.rank[n]-i.rank[n];return i.m.id.localeCompare(c.m.id)});let r=new Set(a.flatMap(i=>[...i.a.groups]));return a.map(i=>({...i,limitedEvidence:(s==="speed"?i.a.speedN:i.a.n)<20||r.size>1||[...r].some(c=>c.endsWith("/unknown"))}))}var mt=10;function Rs(e){let t=e.applied+e.partial,s=t+e.declined;return{adopted:t,rated:s,comparable:!!e.mainProvider&&s>=mt}}function Ls(e,t){let s=["requests","completed","failed","limited","cancelled","reported","input","cached","output","reasoning","total","elapsed"],o=["avgMs","textMs","textSamples","tps","speedSamples","cachePct","failurePct","successPct","limitedPct","tokenSharePct"],a=["textP50Ms","textP95Ms","textN","completionP50Ms","completionP95Ms","completionN","previousRequests","previousTokens"];return[["group","from_utc","through_utc","model",...s,...o,...a],...(t===void 0?e.daily:[]).map(i=>["day",i.day,i.day,"",...s.map(c=>i[c]),...o.map(()=>""),...a.map(()=>"")]),...e.models.filter(i=>t===void 0||t===i.model).map(i=>["model",e.from,e.through,i.model,...s.map(c=>i[c]),...o.map(c=>i[c]),...[i.latency?.text,i.latency?.completion].flatMap(c=>[c?.p50??null,c?.p95??null,c?.n??null]),i.previous?.requests??null,i.previous?.total??null])].map(i=>i.map(c=>Ut(c,!0)).join(",")).join(`\r
`)+`\r
`}function Ut(e,t=!0){let s=String(e??""),o=/^\s*[=+@-]|^[\t\r\n]/.test(s)?"'"+s:s;return!t&&!/[",\r\n']/.test(o)?o:'"'+o.replaceAll('"','""')+'"'}var T=require("react/jsx-runtime");function Fo(e){return[["main","advisor","calls","success","applied","partial","declined","unchanged","unknown","adoption_pct","avg_elapsed_ms","total_tokens","avg_tokens","stage","token_samples","main_provider"].join(","),...e.map(s=>[s.main,s.advisor,s.calls,s.success,s.applied,s.partial,s.declined,s.unchanged,s.unknown,s.adoptionPct,s.avgElapsedMs,s.totalTokens,s.avgTokens,s.stage,s.tokenSamples,s.mainProvider??""].map(o=>Ut(o,!1)).join(","))].join(`
`)+`
`}function Ds({t:e,disabled:t,run:s,history:o,available:a,chooseAdvisor:r}){let[i,c]=(0,ft.useState)(""),[n,p]=(0,ft.useState)(()=>o.byPair.length>0?7:30),{recent:g}=o,l=k=>(k.mainProvider??e("history.unknownProvider"))+" / "+k.main,d=o.byStage[i]??o.counts,h=o.byPair.length>0||o.byPair30d.length>0,[f,b]=(0,ft.useState)(""),y=n===30?o.stagePairs30d:o.stagePairs,m=k=>JSON.stringify([k.mainProvider,k.main,k.stage]),I=new Map(y.map(k=>[m(k),k])),v=I.has(f)?f:I.keys().next().value,E=y.filter(k=>m(k)===v);if(!g.length)return null;let x={plan:e("history.plan"),consultation:e("history.consultation"),implementation:e("history.implementation"),diagnosis:e("history.diagnosis")},D={balanced:e("advisor.balanced"),architect:e("advisor.architect"),reviewer:e("advisor.reviewer"),performance:e("advisor.performance"),devil:e("advisor.devil")},w={applied:e("history.applied"),partial:e("history.partial"),declined:e("history.declined"),unchanged:e("history.unchanged")},M=d.applied+d.partial,L=M+d.declined,j=g.filter(k=>!i||k.stage===i);return(0,T.jsxs)("section",{className:"cg-history",children:[(0,T.jsxs)("h3",{children:[e("history.title")," · ",e("usage.days",7)," ·"," ",x[i]??e("models.all")," · ",e("history.rate")," ",L?(M/L).toLocaleString(e.locale,{style:"percent"}):"—"," ","(",M,"/",L,")"]}),(0,T.jsx)("p",{className:"cg-secondary",children:e("history.note")}),(0,T.jsxs)("div",{className:"cg-history-counts",children:[["applied","partial","declined","unchanged"].map(k=>(0,T.jsxs)("span",{children:[w[k]," ",(0,T.jsx)("b",{children:d[k]})]},k)),(0,T.jsxs)("span",{children:[e("history.unknown")," ",(0,T.jsx)("b",{children:d.unknown})]})]}),h&&(0,T.jsxs)("section",{className:"cg-tune",children:[(0,T.jsx)("h3",{children:e("history.roi")}),(0,T.jsxs)("div",{className:"cg-row",children:[(0,T.jsxs)("div",{className:"cg-lang",children:[(0,T.jsx)("button",{type:"button","aria-pressed":n===7,onClick:()=>p(7),children:e("usage.days",7)}),(0,T.jsx)("button",{type:"button","aria-pressed":n===30,onClick:()=>p(30),children:e("usage.days",30)})]}),(0,T.jsxs)("div",{className:"cg-actions",children:[(0,T.jsx)("button",{type:"button",className:"cg-link",disabled:!E.length,onClick:()=>Pe(`advisor-roi-${n}d.csv`,Fo(E),"text/csv;charset=utf-8"),children:e("statistics.export","CSV")}),(0,T.jsx)("button",{type:"button",className:"cg-link",disabled:!E.length,onClick:()=>Pe(`advisor-roi-${n}d.json`,JSON.stringify(E,null,2),"application/json"),children:e("statistics.export","JSON")})]})]}),!E.length&&(0,T.jsx)("p",{children:e("usage.empty")}),E.length>0&&(0,T.jsxs)(T.Fragment,{children:[(0,T.jsxs)("label",{className:"cg-history-filter",children:[e("history.group"),(0,T.jsx)("select",{value:v,onChange:k=>b(k.currentTarget.value),children:Array.from(I,([k,J])=>(0,T.jsxs)("option",{value:k,children:[l(J)," · ",x[J.stage]]},k))})]}),(0,T.jsx)("p",{className:"cg-secondary",children:e("history.threshold",mt)}),(0,T.jsx)("div",{className:"cg-pair-scroll",children:(0,T.jsxs)("table",{children:[(0,T.jsx)("thead",{children:(0,T.jsxs)("tr",{children:[(0,T.jsx)("th",{children:e("advisor.title")}),(0,T.jsx)("th",{children:e("history.samples")}),(0,T.jsx)("th",{children:e("history.unknown")}),(0,T.jsx)("th",{children:e("history.reports")}),(0,T.jsx)("th",{children:e("history.avgTokens")}),(0,T.jsx)("th",{children:e("usage.duration")})]})}),(0,T.jsx)("tbody",{children:E.map(k=>{let{adopted:J,rated:oe,comparable:ce}=Rs(k);return(0,T.jsxs)("tr",{children:[(0,T.jsxs)("th",{scope:"row",children:[k.advisor,ce&&a.has(k.advisor)&&(0,T.jsx)("button",{type:"button",className:"cg-link",disabled:t,onClick:()=>r(k.advisor),children:e("history.select")})]}),(0,T.jsxs)("td",{children:[J,"/",oe,(0,T.jsx)("small",{children:oe<mt?e("history.few"):ce?k.adoptionPct+"%":e("history.unknownProvider")})]}),(0,T.jsx)("td",{children:k.unknown}),(0,T.jsxs)("td",{children:[k.tokenSamples,"/",k.calls]}),(0,T.jsxs)("td",{children:[k.avgTokens?.toLocaleString(e.locale)??"—",(0,T.jsx)("small",{children:k.tokenSamples?k.totalTokens.toLocaleString(e.locale)+" "+e("statistics.tokens"):"—"})]}),(0,T.jsx)("td",{children:k.avgElapsedMs===null?"—":k.avgElapsedMs.toLocaleString(e.locale)+" ms"})]},k.advisor)})})]})})]})]}),(0,T.jsxs)("label",{className:"cg-history-filter",children:[e("history.latest"),(0,T.jsxs)("select",{disabled:t,value:i,onChange:k=>c(k.currentTarget.value),children:[(0,T.jsx)("option",{value:"",children:e("models.all")}),Object.entries(x).map(([k,J])=>(0,T.jsx)("option",{value:k,children:J},k))]})]}),!j.length&&(0,T.jsx)("p",{className:"cg-muted",children:e("usage.empty")}),j.map(k=>(0,T.jsxs)("div",{className:"cg-history-item",children:[(0,T.jsxs)("div",{className:"cg-row",children:[(0,T.jsxs)("strong",{children:[x[k.stage]," · ",D[k.preset]]}),(0,T.jsx)("time",{children:new Date(k.started).toLocaleString(e.locale)})]}),(0,T.jsxs)("div",{className:"cg-row",children:[(0,T.jsxs)("span",{className:"cg-secondary",children:[l(k)," → ",k.model]}),(0,T.jsxs)("span",{className:"cg-muted",children:[k.tokens===null?"—":e("models.tokens",k.tokens)," ·"," ",k.elapsed===null?"—":k.elapsed.toLocaleString(e.locale)+" ms"]})]}),k.success?(0,T.jsxs)("div",{className:"cg-row",children:[(0,T.jsxs)("span",{className:"cg-muted",children:[e("history.mainModel")," ·"," ",k.reported?w[k.reported]:e("history.unknown")]}),(0,T.jsxs)("label",{className:"cg-history-override",children:[e("history.override"),(0,T.jsxs)("select",{disabled:t,value:k.correction??"",onChange:J=>{s("advisor-decision",!1,k.model,JSON.stringify({day:k.day,request:k.request,decision:J.currentTarget.value||null}))},children:[(0,T.jsx)("option",{value:"",children:e("history.original")}),Object.entries(w).map(([J,oe])=>(0,T.jsx)("option",{value:J,children:oe},J))]})]})]}):(0,T.jsx)("span",{className:"cg-muted",children:k.success===!1?e("setup.failed"):e("history.unfinished")})]},k.request))]})}function Bo(e=le.words.default,t=!1){return t?Math.max(le.words.min,Math.round(e*.7)):e}function Ko(e,t=le.words.default){return e===void 0?1500:Math.ceil(e/3)+250+Math.ceil(t*1.5)}function Ps(e,t,s,o){if(s!==void 0&&s>=e.turn)return"turn";if(e.calls&&t.calls>=e.calls)return"calls";let a=t.input+t.output;if(e.tokens&&a>=e.tokens)return"tokens";if(e.tokens&&t.pending&&a+t.reserved+o>e.tokens)return"pending"}function Os(e,t,s,o){let a=Ko(o??1,Bo(e.maxWords,s)),r=Ps(e,t,0,a),i=s&&!r?Ps(e,{...t,calls:t.calls+1,pending:t.pending+1,reserved:t.reserved+a},void 0,a):void 0,c=r?0:s&&!i?2:1;return{blocked:r,second:i,maxCalls:c,remainingCalls:e.calls?Math.max(0,e.calls-t.calls):null,remainingTokens:e.tokens?Math.max(0,e.tokens-t.input-t.output):null,estimate:o!==void 0&&c?a*c:void 0}}var u=require("react/jsx-runtime");function _s(e){let t=new Map;for(let s of e){let o=t.get(s.provider);o||(o={provider:s.provider,providerName:s.providerName,items:[]},t.set(s.provider,o)),o.items.push(s)}return[...t.values()]}function Us({chatgptChoices:e,externalGroups:t}){return(0,u.jsxs)(u.Fragment,{children:[e.length>0&&(t.length>0?(0,u.jsx)("optgroup",{label:"ChatGPT Connect",children:e.map(s=>(0,u.jsx)("option",{value:s.id,children:s.name},s.id))}):e.map(s=>(0,u.jsx)("option",{value:s.id,children:s.name},s.id))),t.map(s=>(0,u.jsx)("optgroup",{label:s.providerName,children:s.items.map(o=>(0,u.jsx)("option",{value:o.key,children:o.name},o.key))},s.provider))]})}var Wo=[{key:"advisor.pairArchDevil",primary:"architect",secondary:"devil"},{key:"advisor.pairReviewPerf",primary:"reviewer",secondary:"performance"},{key:"advisor.pairBalDevil",primary:"balanced",secondary:"devil"}];function Ms(e,t,s){return t.find(o=>o.id===e)?.name??s.find(o=>o.key===e)?.name??e}function qs({t:e,ask:t,state:s,active:o,disabled:a,run:r,onOpenModels:i}){let c=dt(s,!0);if(!s)return null;let n=s.prefs?.favorites??[],p=o?s.models.filter(y=>n.includes(y.id)):[],g=c??[],l=_s(g);if(!o&&!g.length&&!s.advisor&&!s.advisorReport?.history.recent.length)return(0,u.jsxs)(u.Fragment,{children:[(0,u.jsx)("p",{className:"cg-muted",children:e(c===void 0&&s.accountId&&!s.pending?"usage.loading":"account.disconnected")}),(0,u.jsx)(Dt,{label:e("live.show")})]});let d=p.length>0||g.length>0,h=!!s.advisor&&(p.some(y=>y.id===s.advisor)||g.some(y=>y.key===s.advisor)),f=s.models.find(y=>y.id===s.advisor)?.efforts??g.find(y=>y.key===s.advisor)?.efforts??[],b=async y=>{if(!y&&s.advisor)return r("advisor-off",!1,s.advisor);let m=g.find(v=>v.key===y);if(!m&&!p.some(v=>v.id===y))return;let I=m?e("advisor.confirmExternal",m.providerName):e("advisor.confirm");await t(I)&&await r("advise",!1,y)};return(0,u.jsxs)("section",{className:"cg-section",children:[(0,u.jsxs)("label",{className:"cg-row",children:[(0,u.jsx)("h3",{children:e("advisor.title")}),(0,u.jsxs)("select",{"aria-label":e("advisor.title"),disabled:a||!s.advisor&&!d,value:s.advisor??"",onChange:y=>{b(y.currentTarget.value)},children:[(0,u.jsx)("option",{value:"",children:e("advisor.off")}),s.advisor&&!h&&(0,u.jsxs)("option",{value:s.advisor,children:[s.advisor," · ",e("account.unavailable")]}),(0,u.jsx)(Us,{chatgptChoices:p,externalGroups:l})]})]}),s.advisor&&s.advisorReport?.policy.secondary&&(0,u.jsxs)("p",{className:"cg-muted cg-dual-summary",children:[(0,u.jsx)("b",{children:e("advisor.dualBadge")}),":"," ",Ms(s.advisor,p,g)," ·"," ",e(`advisor.${s.advisorReport.policy.preset??"balanced"}`)," +"," ",Ms(s.advisorReport.policy.secondary.model,p,g)," ","·"," ",e(`advisor.${s.advisorReport.policy.secondary.preset??s.advisorReport.policy.preset??"balanced"}`)]}),!s.advisor&&(0,u.jsxs)("div",{className:"cg-row",children:[(0,u.jsx)("p",{className:"cg-muted",children:e(d?"advisor.chooseMenu":"advisor.hint")}),o&&!n.length&&i&&(0,u.jsx)("button",{type:"button",className:"cg-link",onClick:i,children:e("ui.tabModels")})]}),(0,u.jsx)(Dt,{label:e("live.show")}),(0,u.jsx)(Yo,{chooseAdvisor:b,t:e,ask:t,state:s,run:r,disabled:a,efforts:f,chatgptChoices:p,externalChoices:g})]})}function Yo({chooseAdvisor:e,t,ask:s,state:o,run:a,disabled:r,efforts:i=[],chatgptChoices:c=[],externalChoices:n=[]}){let p=o?.advisorReport;if(!p)return null;let{policy:g,today:l,week:d}=p,h=o.advisor,f=m=>m.toLocaleString(t.locale),b=g.calls>0&&l.calls>=g.calls||g.tokens>0&&l.input+l.output>=g.tokens;if(!h&&!d.calls&&!p.history?.recent.length)return null;let y=(0,u.jsxs)("h3",{className:"cg-budget-heading",children:[(0,u.jsx)("b",{children:t("advisor.limits")})," ",(0,u.jsxs)("span",{className:"cg-review-today",children:[t("usage.today")," ",t("usage.requests")," ",f(l.calls),g.calls>0&&" / "+f(g.calls)," ·"," ",f(l.input+l.output),g.tokens>0&&" / "+f(g.tokens)," ",t("statistics.tokens")]}),b&&" · "+t("usage.reached")]});return(0,u.jsxs)("section",{className:"cg-tune cg-advisor",children:[!h&&y,h&&(0,u.jsx)(Jo,{budgetHeading:y,accountId:o.accountId,model:h,policy:g,report:p,efforts:i,chatgptChoices:c,externalChoices:n,t,ask:s,run:a,disabled:r},JSON.stringify([o.accountId,h])),(0,u.jsxs)("section",{className:"cg-review-stats",children:[(0,u.jsxs)("h3",{children:[t("advisor.stats")," · UTC"]}),(0,u.jsxs)("table",{children:[(0,u.jsx)("thead",{children:(0,u.jsxs)("tr",{children:[(0,u.jsx)("td",{}),(0,u.jsx)("th",{scope:"col",children:t("usage.today")}),(0,u.jsx)("th",{scope:"col",children:t("usage.days",7)})]})}),(0,u.jsx)("tbody",{children:[[t("usage.requests"),f(l.calls),f(d.calls)],[t("advisor.success"),f(l.success),f(d.success)],[t("usage.duration"),f(l.duration)+" ms",f(d.duration)+" ms"],[t("usage.uncached")+" + "+t("usage.cachedTokens"),f(l.input),f(d.input)],[t("usage.output"),f(l.output),f(d.output)]].map(([m,I,v])=>(0,u.jsxs)("tr",{children:[(0,u.jsx)("th",{scope:"row",children:m}),(0,u.jsx)("td",{children:I}),(0,u.jsx)("td",{children:v})]},m))})]}),[l,d].map((m,I)=>m.missing>0&&(0,u.jsxs)("small",{children:[I?t("usage.days",7):t("usage.today")," ·"," ",t("usage.unreported",m.missing)]},I))]}),p.history&&(0,u.jsx)(Ds,{history:p.history,chooseAdvisor:e,available:new Set([...c.map(m=>m.id),...n.map(m=>m.key)].filter(m=>m!==h&&m!==g.secondary?.model)),run:a,t,disabled:r},o.accountId)]})}function Jo({budgetHeading:e,accountId:t,report:s,policy:o,model:a,efforts:r,chatgptChoices:i,externalChoices:c,t:n,ask:p,run:g,disabled:l}){let[d,h]=(0,pe.useState)(!1),[f,b]=(0,pe.useState)(),[y,m]=(0,pe.useState)(""),I=s.budgetWindow?.day,v=s.budgetWindow?.expires;(0,pe.useEffect)(()=>{if(!I)return;let R=Date.parse(I)+864e5,W=Math.min(v??R,R)-Date.now(),st=setTimeout(()=>{g("status",!0)},Math.max(0,W)+100);return()=>clearTimeout(st)},[I,v,g]);let E=R=>R===null?n("preview.unlimited"):R.toLocaleString(n.locale),x=JSON.stringify([t,a,o]),[D,w]=(0,pe.useState)(x),[M,L]=(0,pe.useState)(o.trigger??"always"),[j,k]=(0,pe.useState)(o.preset??"balanced"),[J,oe]=(0,pe.useState)(o.postReview??!1),[ce,ge]=(0,pe.useState)(o.onRepeat??!1),[H,re]=(0,pe.useState)(o.secondary?.model??""),[ke,N]=(0,pe.useState)(o.secondary?.preset??((o.preset??"balanced")==="devil"?"architect":"devil")),[z,ee]=(0,pe.useState)(o.secondary?.mode??"always"),[se,Q]=(0,pe.useState)(o.secondary?.effort??"");!d&&D!==x&&(w(x),L(o.trigger??"always"),k(o.preset??"balanced"),oe(o.postReview??!1),ge(o.onRepeat??!1),re(o.secondary?.model??""),N(o.secondary?.preset??((o.preset??"balanced")==="devil"?"architect":"devil")),ee(o.secondary?.mode??"always"),Q(o.secondary?.effort??""));let me=d&&f?f:o,Te=/^\d+$/.test(y)&&Number(y)>0&&Number(y)<=le.planLength?Number(y):void 0,et=R=>Os({...me,turn:o.turn},{...s.today,reserved:s.budgetWindow?.reserved??0},R,Te),be=et(!!H),Ve=H&&z!=="always"?et(!1):void 0,De=bs(J,ce),tt=[...new Set([...r,...o.effort&&o.effort!=="default"?[o.effort]:[]])],ze=i.filter(R=>R.id!==a),_=c.filter(R=>R.key!==a),X=_s(_),we=!!H&&(ze.some(R=>R.id===H)||_.some(R=>R.key===H)),We=[...new Set([...ze.find(R=>R.id===H)?.efforts??_.find(R=>R.key===H)?.efforts??[],...se&&se!=="default"?[se]:[]])],Ye=ze.length>0||_.length>0||!!H;return(0,u.jsxs)("form",{className:"cg-review-form",onChange:R=>{let W=new FormData(R.currentTarget);b({calls:Number(W.get("calls")),tokens:Number(W.get("tokens")),maxWords:Number(W.get("maxWords")),continueOnFailure:W.get("failure")==="solo"}),h(!0)},onSubmit:async R=>{R.preventDefault();let W=new FormData(R.currentTarget),st=String(W.get("effort")??""),Ct=Number(W.get("maxWords")),xo=W.has("allMainProviders"),St=String(W.get("secondaryModel")??""),jt=String(W.get("secondaryPreset")??""),Ft=String(W.get("secondaryMode")??"always"),Bt=String(W.get("secondaryEffort")??""),Je=St&&St!==a?{model:St,...jt?{preset:jt}:{},...Ft?{mode:Ft}:{},...Bt?{effort:Bt}:{}}:void 0;if(p&&Je&&Je.model!==o.secondary?.model){let Kt=c.find(ko=>ko.key===Je.model);if(!await p(Kt?n("advisor.confirmExternal",Kt.providerName):n("advisor.confirm")))return}await g("advisor-policy",!1,a,JSON.stringify({postReview:W.has("postReview"),onRepeat:W.has("onRepeat"),trigger:W.get("trigger"),preset:W.get("preset"),turn:Number(W.get("turn")),calls:Number(W.get("calls")),tokens:Number(W.get("tokens")),continueOnFailure:W.get("failure")==="solo",...st?{effort:st}:{},...Ct&&Ct!==le.words.default?{maxWords:Ct}:{},...xo?{allMainProviders:!0}:{},...o.toolPatterns?{toolPatterns:o.toolPatterns}:{},...Je?{secondary:Je}:{}}))&&(h(!1),w(x))},children:[(0,u.jsxs)("div",{className:"cg-review-fields",children:[(0,u.jsxs)("label",{children:[n("advisor.trigger"),(0,u.jsxs)("select",{name:"trigger",disabled:l,value:M,onChange:R=>L(R.currentTarget.value),children:[(0,u.jsx)("option",{value:"always",children:n("advisor.always")}),(0,u.jsx)("option",{value:"smart",children:n("advisor.smart")}),(0,u.jsx)("option",{value:"manual",children:n("advisor.manual")})]})]}),(0,u.jsxs)("label",{children:[n("advisor.preset"),(0,u.jsxs)("select",{name:"preset",disabled:l,value:j,onChange:R=>k(R.currentTarget.value),children:[(0,u.jsx)("option",{value:"balanced",children:n("advisor.balanced")}),(0,u.jsx)("option",{value:"architect",children:n("advisor.architect")}),(0,u.jsx)("option",{value:"reviewer",children:n("advisor.reviewer")}),(0,u.jsx)("option",{value:"performance",children:n("advisor.performance")}),(0,u.jsx)("option",{value:"devil",children:n("advisor.devil")})]})]}),(0,u.jsxs)("label",{children:[n("advisor.effort"),(0,u.jsxs)("select",{name:"effort",disabled:l,defaultValue:o.effort??"",children:[(0,u.jsx)("option",{value:"",children:n("ui.auto")}),(0,u.jsx)("option",{value:"default",children:n("models.default")}),tt.map(R=>(0,u.jsx)("option",{value:R,children:R},R))]})]}),(0,u.jsxs)("label",{children:[n("advisor.maxWords"),(0,u.jsx)("input",{type:"number",min:le.words.min,max:le.words.max,step:50,required:!0,name:"maxWords",defaultValue:o.maxWords??le.words.default,disabled:l})]})]}),M==="smart"&&(0,u.jsx)("p",{className:"cg-muted",children:n("advisor.smartHint")}),M==="manual"&&(0,u.jsx)("p",{className:"cg-muted",children:n("advisor.manualHint")}),(0,u.jsxs)("div",{className:"cg-review-extras",children:[(0,u.jsxs)("label",{className:"cg-extra",children:[(0,u.jsx)("input",{type:"checkbox",disabled:l,checked:J,onChange:R=>oe(R.currentTarget.checked),name:"postReview"}),n("advisor.postReview")]}),(0,u.jsxs)("label",{className:"cg-extra",children:[(0,u.jsx)("input",{type:"checkbox",disabled:l,checked:ce,onChange:R=>ge(R.currentTarget.checked),name:"onRepeat"}),n("advisor.onRepeat")]}),(0,u.jsxs)("label",{className:"cg-extra",children:[(0,u.jsx)("input",{type:"checkbox",disabled:l,defaultChecked:o.allMainProviders??!1,name:"allMainProviders"}),n("advisor.allMain")]}),De>1&&(0,u.jsx)("p",{className:"cg-muted",children:n("advisor.extraHelp")})]}),Ye&&(0,u.jsxs)("div",{className:"cg-review-dual",children:[(0,u.jsxs)("div",{className:"cg-review-fields",children:[(0,u.jsxs)("label",{children:[n("advisor.dual"),(0,u.jsxs)("select",{name:"secondaryModel",disabled:l,value:H,onChange:R=>{let W=R.currentTarget.value;re(W),W&&!H&&N(j==="devil"?"architect":"devil")},children:[(0,u.jsx)("option",{value:"",children:n("advisor.off")}),H&&!we&&(0,u.jsxs)("option",{value:H,children:[H," · ",n("account.unavailable")]}),(0,u.jsx)(Us,{chatgptChoices:ze,externalGroups:X})]})]}),H&&(0,u.jsxs)(u.Fragment,{children:[(0,u.jsxs)("label",{children:[n("advisor.dualMode"),(0,u.jsxs)("select",{name:"secondaryMode",disabled:l,value:z,onChange:R=>ee(R.currentTarget.value),children:[(0,u.jsx)("option",{value:"always",children:n("advisor.dualAlways")}),(0,u.jsx)("option",{value:"conditional",children:n("advisor.dualConditional")}),(0,u.jsx)("option",{value:"manual",children:n("advisor.dualManual")})]})]}),(0,u.jsxs)("label",{children:[n("advisor.dualPreset"),(0,u.jsxs)("select",{name:"secondaryPreset",disabled:l,value:ke,onChange:R=>N(R.currentTarget.value),children:[(0,u.jsx)("option",{value:"balanced",children:n("advisor.balanced")}),(0,u.jsx)("option",{value:"architect",children:n("advisor.architect")}),(0,u.jsx)("option",{value:"reviewer",children:n("advisor.reviewer")}),(0,u.jsx)("option",{value:"performance",children:n("advisor.performance")}),(0,u.jsx)("option",{value:"devil",children:n("advisor.devil")})]})]}),(0,u.jsxs)("label",{children:[n("advisor.dualEffort"),(0,u.jsxs)("select",{name:"secondaryEffort",disabled:l,value:se,onChange:R=>Q(R.currentTarget.value),children:[(0,u.jsx)("option",{value:"",children:n("ui.auto")}),(0,u.jsx)("option",{value:"default",children:n("models.default")}),We.map(R=>(0,u.jsx)("option",{value:R,children:R},R))]})]})]})]}),H&&(0,u.jsxs)(u.Fragment,{children:[(0,u.jsxs)("div",{className:"cg-dual-pairs",children:[(0,u.jsxs)("span",{className:"cg-muted",children:[n("advisor.dualPairs"),":"]}),Wo.map(R=>(0,u.jsx)("button",{type:"button",disabled:l,onClick:()=>{k(R.primary),N(R.secondary),h(!0)},children:n(R.key)},R.key))]}),(0,u.jsx)("p",{className:"cg-muted",children:n("advisor.dualPrivacy")})]})]}),(0,u.jsxs)("div",{className:"cg-review-budget",children:[e,(0,u.jsxs)("div",{className:"cg-review-fields",children:[(0,u.jsxs)("label",{children:[n("advisor.turn"),(0,u.jsx)("input",{type:"number",min:De,max:le.maxPerTurn,required:!0,name:"turn",defaultValue:o.turn,disabled:l})]}),(0,u.jsxs)("label",{children:[n("advisor.dailyCalls"),(0,u.jsx)("input",{type:"number",min:le.calls.min,max:le.calls.max,required:!0,name:"calls",defaultValue:o.calls,disabled:l})]}),(0,u.jsxs)("label",{children:[n("advisor.dailyTokens"),(0,u.jsx)("input",{type:"number",min:le.tokens.min,max:le.tokens.max,required:!0,name:"tokens",defaultValue:o.tokens,disabled:l})]})]}),De>1&&(0,u.jsx)("p",{className:"cg-muted",role:"status",children:n("advisor.minimum",De)}),(0,u.jsx)("p",{className:"cg-muted",children:n("advisor.daily")}),(0,u.jsxs)("label",{className:"cg-inline-label cg-plan-length",children:[n("preview.length"),(0,u.jsx)("input",{type:"text",size:5,inputMode:"numeric",maxLength:4,disabled:l,value:y,"aria-invalid":!!y&&!Te,onChange:R=>{R.stopPropagation(),m(R.currentTarget.value)}})]}),(0,u.jsxs)("div",{className:"cg-review-preview",role:"status",children:[(0,u.jsxs)("div",{className:"cg-remaining",children:[(0,u.jsx)("strong",{children:n("preview.remaining")}),(0,u.jsxs)("span",{children:[n("usage.requests")," ",(0,u.jsx)("b",{children:E(be.remainingCalls)})]}),(0,u.jsxs)("span",{children:[n("statistics.tokens")," ",(0,u.jsx)("b",{children:E(be.remainingTokens)})]})]}),Ve&&(0,u.jsxs)("p",{children:[n("preview.single"),Ve.estimate!==void 0&&(0,u.jsxs)(u.Fragment,{children:[" · ",n("preview.estimate",Ve.estimate)]}),Ve.blocked&&(0,u.jsxs)(u.Fragment,{children:[" · ",n("preview.blocked")]})]}),(0,u.jsxs)("p",{children:[n(H?"preview.dual":"preview.single"),be.estimate!==void 0&&(0,u.jsxs)(u.Fragment,{children:[" · ",n("preview.estimate",be.estimate)]}),be.blocked&&(0,u.jsxs)("span",{className:"cg-alert",children:[" · ",n("preview.blocked")]})]}),s.today.pending>0&&(0,u.jsx)("p",{children:n("preview.reserved",s.budgetWindow?.reserved??0)}),be.second&&(0,u.jsx)("p",{children:n("preview.primaryOnly")}),(0,u.jsxs)("p",{className:"cg-secondary",children:[n("advisor.failure")," · ",n(me.continueOnFailure?"advisor.solo":"advisor.block")]})]})]}),(0,u.jsxs)("div",{className:"cg-review-save",children:[(0,u.jsxs)("label",{children:[n("advisor.failure"),(0,u.jsxs)("select",{name:"failure",disabled:l,defaultValue:o.continueOnFailure?"solo":"block",children:[(0,u.jsx)("option",{value:"block",children:n("advisor.block")}),(0,u.jsx)("option",{value:"solo",children:n("advisor.solo")})]})]}),(0,u.jsx)("button",{className:"cg-main",disabled:l,children:n("profiles.save")})]}),(0,u.jsxs)("section",{className:"cg-review-help",children:[(0,u.jsx)("h3",{children:n("advisor.help")}),(0,u.jsxs)("ul",{children:[(0,u.jsx)("li",{children:n("advisor.rules")}),(0,u.jsx)("li",{children:n("advisor.retryHint")}),(0,u.jsx)("li",{children:n("advisor.routing")})]})]})]},D)}var ie=require("react");var P=require("react/jsx-runtime"),Vs={alias:"profiles.alias",favorites:"transfer.favorites",models:"transfer.models",presets:"presets.title",budget:"statistics.limits",advisor:"advisor.title",usage:"usage.title"};function zs(e){let[t,s]=(0,ie.useState)(!1);return(0,P.jsxs)("div",{className:"cg-section cg-transfer",children:[(0,P.jsx)("button",{type:"button",className:"cg-disclosure","aria-label":e.t("transfer.title"),"aria-expanded":t,onClick:()=>s(!t),children:e.t("transfer.title")}),t&&(0,P.jsx)(Xo,{...e})]})}function Xo({account:e,t,run:s,disabled:o,pending:a}){let[r,i]=(0,ie.useState)({sources:[],history:[]}),[c,n]=(0,ie.useState)(""),[p,g]=(0,ie.useState)(),[l,d]=(0,ie.useState)(!1),[h,f]=(0,ie.useState)([...Pt]),[b,y]=(0,ie.useState)(!0),[m,I]=(0,ie.useState)(!1),[v,E]=(0,ie.useState)(""),[x,D]=(0,ie.useState)(),[w,M]=(0,ie.useState)(),L=(0,ie.useRef)(null),j=fs.filter(N=>!c||!vs(N)),k=h.filter(N=>j.includes(N)),J=k.join(",");async function oe(N,z=L.current?.signal){if(!z||z.aborted)throw new DOMException("Aborted","AbortError");return ot("transfer",z,async ee=>{let se=await Ae({method:"POST",signal:ee,cache:"no-store",redirect:"error",headers:{"content-type":"application/json","x-chatgpt-connect":"1","x-connect-action":"transfer","x-connect-account":e},body:JSON.stringify(N)});return at(se)})}async function ce(N){try{i(await oe({op:"list"},N)),D(void 0)}catch(z){if(N?.aborted||L.current?.signal.aborted)return;i({sources:[],history:[]}),n(""),D(de(z))}}function ge(){M(void 0),E("")}async function H(N,z){I(!0),N!=="list"&&ge();try{if(N==="list"){await ce(z);return}if(N==="export"){let me=await oe({op:"export",usage:l},z);Pe("chatgpt-connect.json",JSON.stringify(me),"application/json");return}let ee=N==="apply"?w?.token:void 0,se;if(N==="undo"||N==="apply"&&w?.undo)se={op:"undo",confirm:ee};else if(c)se={op:"copy",source:c,only:J,merge:b,confirm:ee};else{if(!p||p.size>ms)throw Error("INVALID_BACKUP");let me;try{me=JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(await p.arrayBuffer()))}catch{throw Error("INVALID_BACKUP")}se={op:"import",file:me,only:J,merge:b,confirm:ee}}let Q=await oe(se,z);if(!Q.applied){M(Q);return}E(t("transfer.done")),s("local"),await ce(z)}catch(ee){if(z?.aborted||L.current?.signal.aborted)return;let se=de(ee);E(t(fe[se])),se==="RESTORE_CHANGED"&&await ce(z)}finally{!z?.aborted&&!L.current?.signal.aborted&&I(!1)}}(0,ie.useEffect)(()=>{let N=new AbortController;return L.current=N,H("list",N.signal),()=>{N.abort(),L.current===N&&(L.current=null)}},[]);let re=N=>Object.entries(Vs).find(([z])=>z===N)?.[1];function ke(N){return N.split(",").map(z=>{let ee=re(z);return ee?t(ee):z}).join(", ")}return(0,P.jsxs)(P.Fragment,{children:[(0,P.jsx)("b",{children:t("transfer.target",e)}),(0,P.jsxs)("fieldset",{disabled:m||o||a,onChange:ge,children:[(0,P.jsx)("p",{children:t("transfer.note")}),(0,P.jsxs)("div",{className:"cg-actions",children:[(0,P.jsx)("button",{onClick:()=>H("export"),children:t("transfer.download")}),(0,P.jsxs)("label",{children:[(0,P.jsx)("input",{type:"checkbox",checked:l,onChange:N=>d(N.target.checked)}),t("usage.title")]})]}),(0,P.jsx)("hr",{}),r.sources.length>0&&(0,P.jsxs)("label",{children:[t("transfer.copy")," ",(0,P.jsxs)("select",{value:c,onChange:N=>{n(N.target.value),g(void 0),f(z=>z.filter(ee=>ee!=="usage")),y(!0)},children:[(0,P.jsx)("option",{value:"",children:t("transfer.file")}),r.sources.map(N=>(0,P.jsx)("option",{children:N},N))]})]}),!c&&(0,P.jsxs)("label",{children:[t("transfer.file")," ",(0,P.jsx)("input",{type:"file",accept:".json,application/json",onChange:N=>g(N.target.files?.[0])})]}),(0,P.jsx)("div",{className:"cg-actions",children:j.map(N=>(0,P.jsxs)("label",{children:[(0,P.jsx)("input",{type:"checkbox",checked:h.includes(N),onChange:z=>{N==="usage"&&z.target.checked&&y(!1),f(z.target.checked?[...h,N]:h.filter(ee=>ee!==N))}}),t(N==="usage"?"transfer.usage":Vs[N])]},N))}),(0,P.jsxs)("div",{className:"cg-actions",children:[(0,P.jsxs)("select",{value:b?"merge":"replace",onChange:N=>y(N.target.value==="merge"),children:[(0,P.jsx)("option",{value:"merge",disabled:k.includes("usage"),children:t("transfer.merge")}),(0,P.jsx)("option",{value:"replace",children:t("transfer.replace")})]}),(0,P.jsx)("button",{disabled:!J||!c&&!p,onClick:()=>H("preview"),children:t("transfer.preview")})]}),r.history.length>0&&(0,P.jsxs)(P.Fragment,{children:[(0,P.jsx)("hr",{}),(0,P.jsx)("b",{children:t("transfer.history")}),r.history.map(N=>(0,P.jsxs)("small",{children:[new Date(N.at).toLocaleString(t.locale)," ·"," ",t(N.mode==="merge"?"transfer.merge":"transfer.replace")," ","· ",ke(N.sections)]},N.seq)),(0,P.jsx)("button",{onClick:()=>H("undo"),children:t("transfer.undo")})]}),w&&(0,P.jsxs)("div",{className:"cg-section","aria-live":"polite",children:[(0,P.jsx)("strong",{children:w.undo?t("transfer.undo"):t(w.mode==="merge"?"transfer.merge":"transfer.replace")}),(0,P.jsx)("small",{children:t("transfer.legend")}),Object.entries(w.changes).map(([N,z])=>(0,P.jsxs)("div",{className:"cg-row",children:[(0,P.jsxs)("span",{children:[ke(N)," ","reordered"in z&&t("transfer.order")]}),(0,P.jsx)("b",{children:[z.added,z.changed,z.removed,z.keptConflicts].join(" / ")})]},N)),w.usage&&(0,P.jsxs)("p",{children:[t("usage.title")," · ",w.usage.before," →"," ",w.usage.after]}),!!w.missing.length&&(0,P.jsxs)("p",{children:[t("transfer.missing")," · ",w.missing.join(", ")]}),!!w.invalid.length&&(0,P.jsxs)("p",{children:[t("transfer.invalid")," · ",w.invalid.join(", ")]}),(0,P.jsx)("button",{onClick:()=>H("apply"),children:t("models.apply")})]})]}),v&&(0,P.jsx)("p",{role:"status",children:v}),x&&(0,P.jsxs)("div",{role:"alert",children:[(0,P.jsx)("p",{children:t(fe[x])}),(0,P.jsx)("button",{disabled:m||o||a,onClick:()=>H("list"),children:t("transfer.reloadList")})]})]})}var ne=require("react/jsx-runtime");function Hs({t:e,state:t,report:s,pending:o,disabled:a,selected:r,errorCode:i,onJump:c}){let n=s?.checks,p=!!t?.connected&&!!t.models.length&&t.error!=="STALE",g=n&&[n.installation,n.compatibility,n.provider,n.keyring],l=g?.includes("failed"),d=l||!t||i==="KEYRING"||i==="UNAVAILABLE",[h,f]=d?["doctor",e("setup.review")]:t.connected?p?["test",e("setup.test")]:["sync",e("setup.sync")]:["login",e("setup.signIn")],b=!!t?.connected,y=o&&!t?.adding,m=M=>{let L=r?.checks?.[M];return L?L.passed?e("catalog.passed"):e("setup.failed"):e("catalog.untested")},I=p&&!d&&!o&&!s?.error,v=l?"warn":g?.every(M=>M==="ok")?"ok":void 0,E=b?"ok":void 0,x=b?"ok":i==="PLAN_RESIDENCY_RESTRICTED"||i==="PLAN_NOT_GRANTED"?"warn":void 0,D=t?.models.length&&t.error!=="STALE"?"ok":void 0,w=M=>{let L=r?.checks?.[M];if(L)return L.passed?"ok":"warn"};return(0,ne.jsxs)("section",{className:"cg-steps",children:[(0,ne.jsx)("h3",{children:e(I?"setup.choose":"setup.title")}),(0,ne.jsx)("p",{className:"cg-secondary",children:e("setup.route")}),r&&(0,ne.jsxs)("p",{className:"cg-muted",children:[e("models.testModel")," · ",(0,ne.jsx)("b",{children:r.id})]}),(0,ne.jsxs)("ul",{children:[(0,ne.jsxs)("li",{"data-tone":E,children:[e("diagnostics.signIn")," —"," ",e(y?"setup.waiting":b?"setup.approved":"setup.loginRequired")]}),(0,ne.jsxs)("li",{"data-tone":x,children:[e("setup.sharing")," —"," ",e(b?"setup.approved":i==="PLAN_RESIDENCY_RESTRICTED"||i==="PLAN_NOT_GRANTED"?"setup.denied":"setup.unknown")]}),(0,ne.jsxs)("li",{"data-tone":v,children:[e("setup.providers")," —"," ",l?e("setup.failures"):g?.every(M=>M==="ok")?e("setup.passed"):e("setup.run")]}),(0,ne.jsxs)("li",{"data-tone":D,children:[e("setup.discovery")," — ",t?.models.length??0,t?.error==="STALE"&&e("setup.cached")]}),(0,ne.jsxs)("li",{"data-tone":w("text"),children:[e("setup.response")," — ",m("text")]}),(0,ne.jsxs)("li",{"data-tone":w("tool"),children:[e("models.testTool")," — ",m("tool")]})]}),(0,ne.jsx)("p",{className:"cg-note",children:e("setup.cost")}),!o&&(0,ne.jsx)("button",{type:"button",disabled:a,onClick:M=>{let L=M.currentTarget.closest(".cgpc");if(c){c(h,L);return}let j=L?.querySelector(`button[data-step="${h}"]`);j?.focus(),j?.scrollIntoView({block:"center"})},children:f})]})}var Qe=require("react");var A=require("react/jsx-runtime"),Gs=["text","tools","call","image","mixed"],js=["small","medium","large","unknown"];function Fs(e){return{text:e("pick.text"),tools:e("pick.tools"),call:e("pick.call"),image:e("pick.images"),mixed:e("pick.mixed"),probe:e("pick.probes"),advisor:e("advisor.title"),small:"< 4,096",medium:"4,096 – 32,767",large:"≥ 32,768",unknown:e("setup.unknown")}}function Bs({t:e,data:t}){let s=Fs(e),o=new Map,a=t.totals.requests;for(let r of t.workloads){let i=s[r.mode]+" · "+s[r.size],c=o.get(i)??{n:0,textN:0,ms:0};c.n+=r.n,c.textN+=r.textN,c.ms+=r.textMs,a-=r.n,o.set(i,c)}return(0,A.jsxs)("section",{className:"cg-tune cg-breakdown",children:[(0,A.jsx)("h3",{children:e("pick.breakdown")}),(0,A.jsxs)("small",{className:"cg-muted",children:[e("pick.input")," · ",e("pick.toolsInfo")]}),o.size>0&&(0,A.jsx)("div",{className:"cg-table",children:(0,A.jsxs)("table",{children:[(0,A.jsx)("thead",{children:(0,A.jsxs)("tr",{children:[(0,A.jsx)("th",{scope:"col",children:e("pick.mode")}),(0,A.jsx)("th",{scope:"col",className:"cg-num",children:e("usage.requests")}),(0,A.jsx)("th",{scope:"col",className:"cg-num",children:e("statistics.firstText")}),(0,A.jsx)("th",{scope:"col",className:"cg-num",children:"n"})]})}),(0,A.jsx)("tbody",{children:Array.from(o,([r,i])=>(0,A.jsxs)("tr",{children:[(0,A.jsx)("th",{scope:"row",children:r}),(0,A.jsxs)("td",{className:"cg-num",children:[i.n.toLocaleString(e.locale)," ",e("statistics.requests")]}),(0,A.jsx)("td",{className:"cg-num",children:i.textN?Math.round(i.ms/i.textN).toLocaleString(e.locale)+" ms":"—"}),(0,A.jsxs)("td",{className:"cg-num",children:[i.textN,i.textN<20&&(0,A.jsx)("small",{children:e("statistics.smallSample").replace(/^\s*·\s*/,"")})]})]},r))})]})}),a>0&&(0,A.jsx)("small",{className:"cg-muted",children:e("pick.legacy",a)})]})}function Ks({t:e,state:t,usage:s}){let[o,a]=(0,Qe.useState)("success"),[r,i]=(0,Qe.useState)({}),c=Fs(e),n={speed:e("pick.speed"),coding:e("pick.coding"),image:e("pick.image"),success:e("pick.success"),context:e("pick.context")},p=(0,Qe.useMemo)(()=>gt(t.models,pt(s?.workloads??[],r),o).slice(0,3),[t.models,s,r,o]),g=(l,d)=>(l/d).toLocaleString(e.locale,{style:"percent",maximumFractionDigits:1});return(0,A.jsxs)("section",{className:"cg-tune cg-pick",children:[(0,A.jsx)("h3",{children:e("pick.title")}),(0,A.jsx)("p",{className:"cg-secondary",children:e("pick.info")}),s&&(0,A.jsxs)("small",{className:"cg-muted",children:[s.from," – ",s.through," UTC"]}),(0,A.jsxs)("div",{className:"cg-pick-controls",children:[(0,A.jsxs)("label",{children:[e("pick.goal"),(0,A.jsx)("select",{value:o,onChange:l=>a(_t.find(d=>d===l.target.value)??"success"),children:_t.map(l=>(0,A.jsx)("option",{value:l,children:n[l]},l))})]}),(0,A.jsxs)("label",{children:[e("pick.mode"),(0,A.jsxs)("select",{value:r.mode??"",onChange:l=>i({...r,mode:Gs.find(d=>d===l.target.value)}),children:[(0,A.jsx)("option",{value:"",children:e("models.all")}),Gs.map(l=>(0,A.jsx)("option",{value:l,children:c[l]},l))]})]}),(0,A.jsxs)("label",{children:[e("pick.input"),(0,A.jsxs)("select",{value:r.size??"",onChange:l=>i({...r,size:js.find(d=>d===l.target.value)}),children:[(0,A.jsx)("option",{value:"",children:e("models.all")}),js.map(l=>(0,A.jsx)("option",{value:l,children:c[l]},l))]})]})]}),o==="speed"&&(0,A.jsx)("small",{className:"cg-muted",children:e("pick.speedInfo")}),!p.length&&(0,A.jsx)("p",{className:"cg-muted",children:e("pick.none")}),p.map(({m:l,a:d,first:h,speed:f,limitedEvidence:b})=>(0,A.jsxs)("div",{className:"cg-candidate",children:[(0,A.jsxs)("div",{className:"cg-row cg-row-start",children:[(0,A.jsx)("b",{children:l.name}),(0,A.jsx)("small",{className:"cg-muted",children:l.id})]}),(0,A.jsxs)("div",{className:"cg-stat-row",children:[(0,A.jsxs)("span",{children:[e("batch.context")," ",(0,A.jsx)("b",{children:l.context?.toLocaleString(e.locale)??"—"})]}),(0,A.jsxs)("span",{children:[e("batch.image")," ",(0,A.jsx)("b",{children:l.image?e("batch.declared"):e("diagnostics.unavailable")})]}),(0,A.jsx)("span",{children:["text","tool"].map(y=>e(y==="text"?"batch.text":"batch.tool")+" · "+(l.checks?.[y]?l.checks[y].passed?e("catalog.passed"):e("catalog.mismatch"):e("catalog.untested"))).join(" / ")})]}),d.n>0?(0,A.jsxs)("div",{className:"cg-stat-row",children:[(0,A.jsxs)("span",{children:[e("statistics.completed")," ",(0,A.jsx)("b",{children:g(d.completed,d.n)})]}),(0,A.jsxs)("span",{children:[e("setup.failed")," ",(0,A.jsx)("b",{children:g(d.failed,d.n)})]}),(0,A.jsxs)("span",{children:[e("statistics.limited")," ",(0,A.jsx)("b",{children:g(d.limited,d.n)})]}),(0,A.jsxs)("span",{children:[e("statistics.firstText")," ",(0,A.jsx)("b",{children:h===null?"—":Math.round(h).toLocaleString(e.locale)+" ms"})," ","(n=",d.textN,")"]}),(0,A.jsxs)("span",{children:[(0,A.jsx)("b",{children:f===null?"—":f.toLocaleString(e.locale,{maximumFractionDigits:1})+" tok/s"})," ","(n=",d.speedN,")"]}),(0,A.jsxs)("span",{className:"cg-muted",children:["n=",d.n]})]}):(0,A.jsx)("small",{className:"cg-muted",children:e("pick.noData")}),(0,A.jsx)("small",{className:"cg-muted",children:[d.lastSuccess?`${e("pick.last")} ${d.lastSuccess} UTC`:null,b||s?.recordingIssue?e("pick.caution"):e("pick.comparable")].filter(Boolean).join(" · ")})]},l.id))]})}var ye=require("react");var vt=require("react");var qt=["dayTokens","dayRequests","weekTokens","weekRequests"];var S=require("react/jsx-runtime");function Be(e){return{dayTokens:e("statistics.dayTokens"),dayRequests:e("statistics.dayRequests"),weekTokens:e("statistics.weekTokens"),weekRequests:e("statistics.weekRequests")}}function $s({data:e,t,disabled:s,save:o}){let a=Be(t);return(0,S.jsxs)(S.Fragment,{children:[e.progress.map(({key:r,limit:i,value:c,percent:n,etaUtc:p})=>{let g=e.contributors.reduce((l,d)=>!l||d[r]>l[r]?d:l,void 0);return(0,S.jsxs)("div",{className:"cg-compare",children:[(0,S.jsxs)("div",{className:"cg-progress-row",children:[(0,S.jsxs)("span",{className:"cg-secondary",children:[a[r]," · ",n,"%"]}),(0,S.jsx)("progress",{"aria-label":a[r],max:i,value:c}),(0,S.jsxs)("b",{children:[c.toLocaleString(t.locale)," /"," ",i.toLocaleString(t.locale)]})]}),g&&c>0&&(0,S.jsxs)("small",{className:"cg-muted",children:[t("statistics.contributor")," · ",g.model," (",Math.round(100*g[r]/c),"%)"]}),p&&(0,S.jsxs)("small",{className:"cg-muted",children:[t("statistics.prediction")," · ",Ws(t,p)," (",Qo(p),")"]})]},r)}),e.progress.length>0&&(0,S.jsxs)("small",{children:[t("statistics.nextDay")," ·"," ",Ws(t,new Date(Date.parse(e.through)+864e5).toISOString()),". ",t("statistics.estimate")]}),(0,S.jsxs)("section",{className:"cg-tune",children:[(0,S.jsx)("h3",{children:t("statistics.limits")}),(0,S.jsx)("p",{className:"cg-muted",children:t("statistics.warnings")}),(0,S.jsx)($o,{t,limits:e.limits,names:a,disabled:s,save:o})]}),(0,S.jsx)(Qs,{data:e,t})]})}function $o({t:e,limits:t,names:s,disabled:o,save:a}){let[r,i]=(0,vt.useState)(!1),c=JSON.stringify(t),[n,p]=(0,vt.useState)(c);return!r&&n!==c&&p(c),(0,S.jsxs)("form",{onChange:()=>i(!0),onSubmit:async g=>{g.preventDefault();let l=new FormData(g.currentTarget),d={};for(let h of qt)l.get(h)&&(d[h]=Number(l.get(h)));await a(d)&&(i(!1),p(JSON.stringify(d)))},children:[qt.map(g=>(0,S.jsxs)("label",{children:[s[g],(0,S.jsx)("input",{type:"number",min:1,max:Number.MAX_SAFE_INTEGER,name:g,defaultValue:t[g],disabled:o})]},g)),(0,S.jsx)("button",{disabled:o,children:e("statistics.save")})]},n)}function Ws(e,t){return new Date(t).toLocaleString(e.locale,{timeZoneName:"short"})}function Qo(e){return e.slice(0,16).replace("T"," ")+" UTC"}function Qs({data:e,t,model:s}){return(0,S.jsx)("div",{className:"cg-export-row",children:["CSV","JSON"].map(o=>(0,S.jsx)("button",{className:"cg-link",onClick:()=>{Pe((s?"usage-model-":"usage-")+e.from+"-"+e.through+"."+o.toLowerCase(),o==="CSV"?Ls(e,s?.model):JSON.stringify(s?{from:e.from,through:e.through,timezone:e.timezone,model:s}:e,null,2),o==="CSV"?"text/csv;charset=utf-8":"application/json")},children:t(s?"statistics.model":"statistics.export",o)},o))})}function Ys({value:e,t}){return e?(0,S.jsx)("div",{className:"cg-latency",children:["text","completion"].map(s=>{let{n:o,p50:a,p95:r}=e[s];return(0,S.jsxs)("div",{children:[(0,S.jsxs)("small",{children:[t(s==="text"?"statistics.firstText":"statistics.completion")," ","· n=",o,o>0&&o<20?t("statistics.smallSample"):""]}),(0,S.jsx)("b",{children:o?"P50 ≤ "+a+" ms · P95 ≤ "+r+" ms":"—"})]},s)})}):null}function Js(e,t,s){let o=t-s;return(o>0?"+":"")+o.toLocaleString(e.locale)+(s?" ("+(o>0?"+":"")+(o*100/s).toFixed(1)+"%)":"")}function Xs({current:e,previous:t,t:s}){return(0,S.jsx)("small",{children:t?.requests?s("statistics.requestChange")+Js(s,e.requests,t.requests)+s("statistics.tokenChange")+Js(s,e.total,t.total):s("statistics.noPrevious")})}function Zs({data:e,t}){let[s,o]=(0,vt.useState)("tokens"),a=[...e.models];s==="requests"&&a.sort((i,c)=>c.requests-i.requests),s==="p95"&&a.sort((i,c)=>(c.latency?.completion.p95??-1)-(i.latency?.completion.p95??-1));let r=i=>i===null?"—":i+"%";return(0,S.jsxs)(S.Fragment,{children:[(0,S.jsxs)("div",{className:"cg-row",children:[(0,S.jsx)("h3",{children:t("statistics.compare")}),(0,S.jsxs)("select",{"aria-label":t("statistics.sort"),value:s,onChange:i=>o(i.target.value),children:[(0,S.jsx)("option",{value:"tokens",children:t("statistics.mostTokens")}),(0,S.jsx)("option",{value:"requests",children:t("statistics.mostRequests")}),(0,S.jsx)("option",{value:"p95",children:t("statistics.highLatency")})]})]}),e.previous?(0,S.jsxs)("div",{className:"cg-compare",children:[(0,S.jsxs)("small",{children:[t("statistics.partial")," ",e.previous.from," –"," ",e.previous.through," UTC"]}),(0,S.jsx)(Xs,{current:e.totals,previous:e.previous.totals,t})]}):(0,S.jsx)("small",{children:t("statistics.retention",e.days,30)}),(0,S.jsx)("p",{className:"cg-muted",children:t("statistics.percentiles")}),(0,S.jsx)(Ys,{value:e.latency,t}),(0,S.jsx)("p",{className:"cg-muted",children:t("statistics.avgFirstText")}),a.map(i=>(0,S.jsxs)("div",{className:"cg-compare",children:[(0,S.jsxs)("div",{className:"cg-row",children:[(0,S.jsx)("strong",{children:i.model}),(0,S.jsxs)("b",{children:[i.requests," ",t("statistics.requests")," ·"," ",i.total.toLocaleString(t.locale)," ",t("statistics.tokens")]})]}),(0,S.jsxs)("div",{className:"cg-stat-row",children:[(0,S.jsxs)("span",{children:[t("statistics.share")," ",(0,S.jsx)("b",{children:r(i.tokenSharePct)})]}),(0,S.jsxs)("span",{children:[t("statistics.success")," ",(0,S.jsx)("b",{children:r(i.successPct)})]}),(0,S.jsxs)("span",{children:[t("statistics.cache")," ",(0,S.jsx)("b",{children:r(i.cachePct)})]}),(0,S.jsxs)("span",{children:[t("setup.failed")," ",(0,S.jsx)("b",{children:r(i.failurePct)})]}),(0,S.jsxs)("span",{children:[t("statistics.limited")," ",(0,S.jsx)("b",{children:i.limited})," (",r(i.limitedPct),")"]})]}),(0,S.jsxs)("div",{className:"cg-stat-row cg-muted",children:[(0,S.jsxs)("span",{children:[t("statistics.completed")," ",i.completed]}),(0,S.jsxs)("span",{children:[t("setup.failed")," ",i.failed]}),(0,S.jsxs)("span",{children:[t("statistics.cancelled")," ",i.cancelled]}),(0,S.jsxs)("span",{children:[t("statistics.average")," ",i.avgMs," ms"]}),(0,S.jsxs)("span",{children:[t("statistics.firstText")," ",i.textSamples>=3?i.textMs+" ms":"—"," (n=",i.textSamples,")"]}),(0,S.jsxs)("span",{children:[i.speedSamples>=3?i.tps:"—"," tok/s (n=",i.speedSamples,")"]})]}),e.previous&&(0,S.jsx)(Xs,{current:i,previous:i.previous,t}),(0,S.jsx)(Ys,{value:i.latency,t}),(0,S.jsx)(Qs,{data:e,t,model:i})]},i.model))]})}var C=require("react/jsx-runtime");function eo({account:e,usage:t,usageKey:s,setStats:o,t:a,ask:r,disabled:i,state:c}){let[n,p]=(0,ye.useState)(7),[g,l]=(0,ye.useState)(!1),[d,h]=(0,ye.useState)(void 0),f=(0,ye.useRef)(null),b=(0,ye.useRef)(null),y=(0,ye.useRef)(!1),m=w=>w.toLocaleString(a.locale),I=rt(e,n,c),v=(w,M)=>o({account:e,data:w,key:M});async function E(w=!1,M){let L=w||M!==void 0;if(!L&&y.current)return!1;let j=w?"clear-usage":M?"budget":"usage";f.current?.abort(),f.current=null,L&&b.current?.abort();let k=new AbortController;L?(b.current=k,y.current=!0):f.current=k,l(!0),h(void 0);try{let J=await ue(j,k.signal,e,String(n),M?JSON.stringify(M):"");return k.signal.aborted?!1:(v(J,J.recordingIssue?void 0:I),!0)}catch(J){return k.signal.aborted||(L||v(void 0),h(de(J))),!1}finally{L&&b.current===k?(b.current=null,y.current=!1):!L&&f.current===k&&(f.current=null),k.signal.aborted||l(!1)}}(0,ye.useEffect)(()=>()=>{f.current?.abort(),b.current?.abort(),y.current=!1},[]),(0,ye.useEffect)(()=>{!y.current&&!(s===I&&t?.detail)&&E();let w=setInterval(()=>{!document.hidden&&!f.current&&!y.current&&E()},6e4);return()=>{clearInterval(w),f.current?.abort(),f.current=null}},[I]);let x=t?.totals,D=Math.max(1,...t?.daily.map(w=>w.total)??[]);return(0,C.jsxs)(C.Fragment,{children:[t?.recordingIssue&&(0,C.jsx)("p",{className:"cg-alert",role:"status",children:a("usage.incomplete",m(t.recordingIssue.missing))}),!!t?.alerts.length&&(0,C.jsxs)("p",{className:"cg-alert",role:"status",children:[a("usage.reached")," ·"," ",t.alerts.map(w=>Be(a)[w]).join(", ")]}),t?.progress.filter(w=>w.stage>=50&&w.stage<100).map(w=>(0,C.jsxs)("p",{className:"cg-alert",role:"status",children:[a("usage.warning")," · ",Be(a)[w.key]," ",w.percent,"%"]},w.key)),(0,C.jsxs)("section",{className:"cg-usage",children:[(0,C.jsxs)("div",{className:"cg-row cg-usage-heading",children:[(0,C.jsx)("h3",{children:a("usage.title")}),(0,C.jsx)("div",{className:"cg-lang",children:At.map(w=>(0,C.jsx)("button",{disabled:g,"aria-pressed":w===n,onClick:()=>{w!==n&&(v(void 0),p(w))},children:w===1?a("usage.today"):a("usage.days",w)},w))}),(0,C.jsx)("button",{className:"cg-link",disabled:g||i,onClick:()=>{E()},children:a("usage.refresh")})]}),(0,C.jsx)("p",{className:"cg-muted",children:a("usage.description")}),d&&(0,C.jsxs)("p",{role:"alert",children:[a("usage.unavailable")," · ",d," (",a(fe[d]),")"]}),g&&!t?.detail&&(0,C.jsx)("p",{role:"status",children:a("usage.loading")}),t?.detail&&x&&(0,C.jsxs)(C.Fragment,{children:[(0,C.jsxs)("small",{children:[t.from," – ",t.through," UTC"]}),(()=>{let M=t.advisorUsage.requests>0||t.advisorUsage.calls>0?(()=>{let L=t.advisorUsage.mainTokens+t.advisorUsage.tokens,j=t.advisorUsage.mainRequests+t.advisorUsage.calls,k=L?Math.round(100*t.advisorUsage.mainTokens/L):j?Math.round(100*t.advisorUsage.mainRequests/j):0;return(0,C.jsxs)("div",{className:"cg-split",children:[(0,C.jsxs)("div",{className:"cg-row",children:[(0,C.jsxs)("span",{children:[(0,C.jsx)("b",{children:a("usage.mainChat")})," ",m(t.advisorUsage.mainRequests)," ",a("statistics.requests")," ·"," ",m(t.advisorUsage.mainTokens)," ",a("statistics.tokens")]}),(0,C.jsxs)("span",{children:[(0,C.jsx)("b",{children:a("advisor.title")})," ",m(t.advisorUsage.calls)," ",a("statistics.requests")," ·"," ",m(t.advisorUsage.tokens)," ",a("statistics.tokens")]})]}),(0,C.jsxs)("div",{className:"cg-split-bar","aria-hidden":"true",children:[(0,C.jsx)("span",{className:"cg-split-main",style:{width:`${k}%`}}),(0,C.jsx)("span",{className:"cg-split-advisor",style:{width:`${100-k}%`}})]})]})})():null;return x.requests===0?M??(0,C.jsx)("p",{children:a("usage.empty")}):(0,C.jsxs)(C.Fragment,{children:[t.interruptions.length>0&&(0,C.jsxs)("p",{className:"cg-muted",children:[a("usage.failures")," ·"," ",t.interruptions.map(({stage:L,count:j})=>({headers:a("usage.headers"),first:a("usage.first"),idle:a("usage.stream"),total:a("usage.timeout")})[L]+" "+m(j)).join(" · ")]}),(0,C.jsx)("div",{className:"cg-metrics",children:[[a("usage.tokens"),m(x.total)],[a("usage.requests"),m(x.requests)],[a("usage.cached"),x.input+x.cached?Math.round(100*x.cached/(x.input+x.cached))+"%":"—"],[a("usage.duration"),(x.elapsed/x.requests/1e3).toFixed(2)+" s"]].map(([L,j])=>(0,C.jsxs)("div",{children:[(0,C.jsx)("small",{children:L}),(0,C.jsx)("b",{children:j})]},L))}),(0,C.jsx)("div",{className:"cg-timings",children:[["firstMs",a("usage.firstEvent")],["textMs",a("usage.firstText")],["generationMs",a("usage.generation")]].flatMap(([L,j])=>t.timing[L]===null?[]:[[j,m(t.timing[L])+" ms"]]).map(([L,j])=>(0,C.jsxs)("span",{children:[(0,C.jsx)("small",{children:L})," ",(0,C.jsx)("b",{children:j})]},L))}),x.reported<x.requests&&(0,C.jsx)("p",{role:"status",children:a("usage.unreported",x.requests-x.reported)}),(0,C.jsxs)("div",{className:"cg-stat-row",children:[(0,C.jsxs)("span",{children:[a("usage.uncached")," ",(0,C.jsx)("b",{children:m(x.input)})]}),(0,C.jsxs)("span",{children:[a("usage.cachedTokens")," ",(0,C.jsx)("b",{children:m(x.cached)})]}),(0,C.jsxs)("span",{children:[a("usage.output")," ",(0,C.jsx)("b",{children:m(x.output)})," (",a("usage.reasoning")," ",m(x.reasoning),")"]})]}),(0,C.jsxs)("div",{className:"cg-stat-row cg-muted",children:[(0,C.jsxs)("span",{children:[a("statistics.completed")," ",x.completed]}),(0,C.jsxs)("span",{children:[a("setup.failed")," ",x.failed]}),(0,C.jsxs)("span",{children:[a("statistics.cancelled")," ",x.cancelled]}),(0,C.jsxs)("span",{children:[a("usage.limited")," ",x.limited]})]}),M]})})(),(0,C.jsx)($s,{t:a,data:t,disabled:g||i,save:w=>E(!1,w)}),x.requests>0&&(0,C.jsxs)(C.Fragment,{children:[n>1&&(0,C.jsxs)("section",{children:[(0,C.jsx)("h3",{children:a("usage.daily")}),(0,C.jsx)("div",{className:"cg-days",children:t.daily.map(w=>(0,C.jsxs)("div",{children:[(0,C.jsx)("span",{children:w.day.slice(5)}),(0,C.jsx)("progress",{max:D,value:w.total,"aria-label":w.day}),(0,C.jsx)("span",{children:m(w.total)})]},w.day))})]}),(0,C.jsx)(Bs,{t:a,data:t}),(0,C.jsx)("section",{className:"cg-usage-comparison",children:(0,C.jsx)(Zs,{data:t,t:a})})]}),(0,C.jsxs)("div",{className:"cg-row",children:[(0,C.jsx)("small",{className:"cg-muted",children:a("usage.history",30)}),(0,C.jsx)("button",{className:"cg-link",disabled:g||i,onClick:async()=>{await r(a("usage.confirmClear"))&&await E(!0)},children:a("usage.clear")})]})]})]})]})}var K=require("react/jsx-runtime");function Vt(e,t){return t+`

`+e("account.confirmForget")}function zt({t:e,ask:t,state:s,pending:o,active:a,errorCode:r,disabled:i,run:c}){let n=e(o?"account.awaiting":a?"account.connected":s?"account.disconnected":r?"account.unavailable":"account.checking");return(0,K.jsxs)("div",{className:"cg-section",children:[(0,K.jsxs)("div",{className:"cg-row",children:[(0,K.jsxs)("span",{className:"cg-status","data-tone":o?"waiting":a?"on":"off",children:[(0,K.jsx)("i",{}),n]}),s?.accountId&&(0,K.jsxs)("span",{className:"cg-muted cg-account-id",children:[e("account.id")," · ",(0,K.jsx)("b",{children:s.accountId})]}),(0,K.jsx)("button",{className:"cg-link",disabled:i,onClick:()=>c("status"),children:e("account.refresh")})]}),a&&s?(0,K.jsxs)("div",{className:"cg-account-block",children:[(0,K.jsxs)("div",{className:"cg-account",children:[s.prefs?.alias||s.account||e("account.title"),s.prefs?.alias&&s.account&&(0,K.jsxs)("small",{className:"cg-muted",children:[" · ",s.account]})]}),(0,K.jsxs)("div",{className:"cg-secondary",children:[s.business?"ChatGPT Business":e("account.planGranted")," ·"," ",e("account.autoRefresh")]}),s.expires&&(0,K.jsxs)("div",{className:"cg-muted",children:[e("account.expires")," ",new Date(s.expires).toLocaleString(e.locale)]})]}):(0,K.jsx)("p",{className:"cg-secondary",children:e(o?"account.completeSignIn":"account.planDescription")}),s?.adding&&(0,K.jsxs)("p",{children:[e("account.waiting")," · ",s.adding]}),s?.registered&&!a&&!o&&(0,K.jsx)("p",{className:"cg-muted",children:e("account.consentHelp")}),(o||["PLAN_RESIDENCY_RESTRICTED","PLAN_NOT_GRANTED","CONSENT_INCOMPLETE","LOGIN_TIMEOUT","ACCOUNT_MISMATCH","SIGN_IN","RATE_LIMIT"].includes(r??""))&&(0,K.jsxs)("section",{className:"cg-consent",children:[(0,K.jsx)("h3",{children:e("account.troubleshoot")}),(0,K.jsx)("p",{children:e("account.residency")}),(0,K.jsx)("p",{children:e("account.planRequired")}),(0,K.jsxs)("div",{className:"cg-row cg-row-start",children:[(0,K.jsxs)("a",{href:"https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites",target:"_blank",rel:"noopener noreferrer",children:[e("account.sharingHelp")," ↗"]}),(0,K.jsxs)("a",{href:"https://admin.openai.com/external-access?app=dynamic_agent&view=scopes",target:"_blank",rel:"noopener noreferrer",children:[e("account.adminHelp")," ↗"]})]})]},o?"pending":r),(0,K.jsxs)("div",{className:"cg-actions",children:[o?(0,K.jsx)("button",{onClick:()=>c("cancel"),disabled:i,children:e("account.cancelSignIn")}):a?(0,K.jsx)("button",{disabled:i,onClick:async()=>{await t(e("account.confirmLogout"))&&c("logout")},children:e("account.logout")}):(0,K.jsx)("button",{"data-step":"login",disabled:i||!s,className:"cg-main",onClick:()=>c("login"),children:s?.registered?e("account.reconnect"):e("account.signIn")}),(a||s?.registered)&&!o&&(0,K.jsx)("button",{disabled:i,className:"cg-link",onClick:async()=>{await t(Vt(e,s?.accountId??""))&&c("forget")},children:e("account.forget")})]})]})}var bt=require("react"),Y=require("react/jsx-runtime");function Ht({t:e,ask:t,state:s,managing:o,manage:a,run:r,disabled:i,pending:c}){let[n,p]=(0,bt.useState)(""),[g,l]=(0,bt.useState)(""),[d,h]=(0,bt.useState)(""),f=i||c;return s?(0,Y.jsxs)("div",{className:"cg-section cg-dashboard",children:[(0,Y.jsxs)("div",{className:"cg-row",children:[(0,Y.jsx)("h3",{children:e("profiles.title")}),(0,Y.jsx)("button",{"aria-expanded":o,disabled:f,onClick:()=>o?a(!1):r("accounts"),children:e(o?"profiles.hide":"profiles.manage")})]}),o&&(0,Y.jsxs)(Y.Fragment,{children:[(0,Y.jsx)("p",{className:"cg-muted",children:e("profiles.switchHelp")}),s.accounts?.map(b=>{let y=b.id===s.accountId;return(0,Y.jsxs)("div",{className:"cg-entry","data-current":y,children:[(0,Y.jsxs)("div",{className:"cg-row",children:[(0,Y.jsx)("b",{children:b.alias||b.id}),y&&(0,Y.jsx)("span",{className:"cg-recent",children:e("profiles.active")})]}),(0,Y.jsx)("div",{className:"cg-muted",children:[b.alias&&b.id,b.account,b.business&&"Business",!b.connected&&e("profiles.loginRequired")].filter(Boolean).join(" · ")}),g===b.id?(0,Y.jsxs)("form",{className:"cg-actions",onSubmit:m=>{m.preventDefault(),r("rename",!1,b.id,d),l("")},children:[(0,Y.jsx)("input",{"aria-label":e("profiles.alias"),maxLength:48,value:d,onChange:m=>h(m.target.value)}),(0,Y.jsx)("button",{disabled:f,children:e("profiles.save")}),(0,Y.jsx)("button",{type:"button",onClick:()=>l(""),children:e("profiles.cancel")})]}):(0,Y.jsxs)("div",{className:"cg-actions",children:[!y&&(b.connected?(0,Y.jsx)("button",{className:"cg-main",disabled:f,onClick:async()=>{await t(e("profiles.confirmSwitch")+`
`+b.id)&&r("switch",!1,b.id)},children:e("profiles.switch")}):(0,Y.jsx)("button",{disabled:f,onClick:()=>r("reconnect",!1,b.id),children:e("account.reconnect")})),(0,Y.jsx)("button",{disabled:f,onClick:()=>{h(b.alias),l(b.id)},children:e("profiles.editAlias")}),!y&&(0,Y.jsx)("button",{disabled:f,className:"cg-link",onClick:async()=>{await t(Vt(e,b.id))&&r("remove",!1,b.id)},children:e("profiles.remove")})]})]},b.id)}),(0,Y.jsxs)("form",{className:"cg-actions",onSubmit:b=>{b.preventDefault(),r("add",!1,n)},children:[(0,Y.jsx)("input",{value:n,pattern:"[a-z][a-z0-9\\-]{0,47}",required:!0,maxLength:48,onChange:b=>p(b.target.value),"aria-label":e("profiles.newId"),placeholder:e("profiles.example")}),(0,Y.jsx)("button",{disabled:f||!n||n===s.accountId,children:e("profiles.add")})]}),(0,Y.jsx)("p",{className:"cg-muted",children:e("profiles.idRules")})]})]}):null}var yo=require("react");var ve=require("react");function yt(e,t){return e?.models.find(s=>s.id===t)??e?.models.find(s=>s.id===e.prefs?.recent[0])??e?.models[0]}var to={busy:"",error:"",notice:"",chosen:"",query:"",managing:!1};function so(e,t){switch(t.type){case"begin":return{...e,busy:t.op,report:void 0,notice:""};case"end":return{...e,busy:""};case"failed":return{...e,error:t.error,retrySeconds:t.retrySeconds};case"manage":return{...e,managing:t.value};case"chosen":return{...e,chosen:t.value,error:e.error==="MISMATCH"?"":e.error,notice:e.notice==="verified"||e.notice==="tool-verified"?"":e.notice};case"query":case"notice":return{...e,[t.type]:t.value};case"result":{let{op:s,quiet:o,data:a}=t;if(s==="doctor")return{...e,report:a.report,error:""};if(e.state&&(s==="add"||s==="reconnect"))return{...e,state:{...e.state,pending:!!a.adding,adding:a.adding,error:a.adding?void 0:a.error},error:""};let r=a.accountId!==e.state?.accountId||a.connected!==e.state?.connected||s==="logout"||s==="forget",i=a.verified!==void 0?s==="test-tool"?"tool":"text":e.probeKind,c=yt(a,r?"":e.chosen),n=i&&c?.checks?.[i],p=!r&&n&&c?.id===yt(e.state,e.chosen)?.id&&n.at===(a.checkedAt??e.state?.checkedAt),g=(e.notice==="verified"||e.notice==="tool-verified")&&!(p&&n.passed),l=o&&!r&&!a.error&&(e.error==="REVOCATION_UNCONFIRMED"||e.error==="MISMATCH"&&p&&!n.passed);return{...e,state:r||a.checkedAt!==void 0?a:{...a,checkedAt:e.state?.checkedAt},probeKind:p?i:void 0,retrySeconds:a.retrySeconds,managing:e.managing||s==="accounts",report:o&&!r?e.report:void 0,chosen:r?"":e.chosen,query:r?"":e.query,notice:a.verified&&p&&n.passed?s==="test-tool"?"tool-verified":"verified":s==="sync"&&!a.error?"synced":r||g?"":e.notice,error:a.revoked===!1?"REVOCATION_UNCONFIRMED":a.verified===!1&&p&&!n.passed?"MISMATCH":l?e.error:""}}}}var xt=require("react");function oo(e,t,s){let o=e?.models,a=e?.prefs,r=(0,xt.useMemo)(()=>yt(e,t),[e,t]),i=(0,xt.useMemo)(()=>ws([...o??[]],a?[...a.favorites,...a.recent]:[]),[o,a]);return{list:(0,xt.useMemo)(()=>{let n=s.trim().toLowerCase();return n?i.filter(p=>(p.name+" "+p.id).toLowerCase().includes(n)):i},[i,s]),selected:r}}var Ue=require("react");function ao({requests:e,failures:t,run:s},o,a,r,i){let c=o?.connected,n=o?.pending,p=o?.revision!==void 0,g=(0,Ue.useRef)(void 0),l=(0,Ue.useRef)("");g.current=o?.revision,l.current=r,(0,Ue.useEffect)(()=>(a&&s("status"),()=>{e.dispose()}),[a]),(0,Ue.useEffect)(()=>{if(r||!a)return;let d=!1,h;function f(){if(d||document.hidden)return;let m=t.current?Math.min(12e4,5e3*2**Math.min(5,t.current-1)):n?1500:c?Math.max(5e3,Math.min(6e4,(o?.expires??1/0)-Date.now()-12e4)):3e4;clearTimeout(h),h=setTimeout(b,m)}async function b(){d||document.hidden||(clearTimeout(h),await s("status",!0),f())}function y(){clearTimeout(h),!document.hidden&&(e.busy?f():b())}return f(),document.addEventListener("visibilitychange",y),()=>{d=!0,clearTimeout(h),document.removeEventListener("visibilitychange",y)}},[n,r,a,c,o?.expires,o?.accountId,i]),(0,Ue.useEffect)(()=>{let d=o?.accountId,h=o?.events===!0;if(!a||!c||n||!d||!p)return;let f,b,y=!1;function m(){clearTimeout(f),b=void 0}function I(E){if(!(y||E===g.current)){if(l.current||e.busy){b=E,clearTimeout(f),f=setTimeout(()=>{b!==void 0&&I(b)},250);return}m(),s("local",!0)}}let v=ut({accountId:d,useSse:h,getRevision:()=>g.current,pollRevision:(E,x)=>ue("revision",E,d,"","",!1,x),onSseRevision:E=>I(E),onPollRevision:()=>s("local",!0),isBusy:()=>!!(l.current||e.busy),onReset:m});return()=>{y=!0,v()}},[a,c,n,o?.accountId,p,o?.events])}var xe=require("react"),Ie=require("react/jsx-runtime");function ro(e){let[t,s]=(0,xe.useState)(null),o=(0,xe.useRef)(null),a=(0,xe.useRef)(null),r=(0,xe.useCallback)(n=>{let p=o.current;p&&(o.current=null,s(null),p.resolve(n))},[]),i=(0,xe.useCallback)(n=>(o.current&&(o.current.resolve(!1),o.current=null),new Promise(p=>{let g={message:n,resolve:p};o.current=g,s(g)})),[]);(0,xe.useEffect)(()=>{if(!t)return;a.current?.focus();let n=p=>{p.key==="Escape"&&(p.preventDefault(),r(!1))};return window.addEventListener("keydown",n),()=>window.removeEventListener("keydown",n)},[t,r]),(0,xe.useEffect)(()=>()=>{o.current&&(o.current.resolve(!1),o.current=null)},[]);let c=t?(0,Ie.jsx)("div",{className:"cg-modal-backdrop",onClick:n=>{n.target===n.currentTarget&&r(!1)},children:(0,Ie.jsxs)("div",{className:"cg-modal",role:"alertdialog","aria-modal":"true","aria-label":e("ui.confirm"),children:[(0,Ie.jsx)("p",{children:t.message}),(0,Ie.jsxs)("div",{className:"cg-actions cg-modal-actions",children:[(0,Ie.jsx)("button",{type:"button",onClick:()=>r(!1),children:e("profiles.cancel")}),(0,Ie.jsx)("button",{ref:a,type:"button",className:"cg-main",onClick:()=>r(!0),children:e("ui.confirm")})]})]})}):null;return{ask:i,dialog:c}}function io(e,t,s=!1){let{t:o,preference:a,language:r}=He(t),{ask:i,dialog:c}=ro(o),n="dsh-chatgpt-connect.accounts."+(e?"footer":"panel"),[p,g]=(0,ve.useState)(!e),[{state:l,report:d,busy:h,error:f,retrySeconds:b,notice:y,chosen:m,query:I,managing:v},E]=(0,ve.useReducer)(so,to,Q=>{try{return{...Q,managing:sessionStorage.getItem(n)==="open"}}catch{return Q}});(0,ve.useEffect)(()=>{try{v?sessionStorage.setItem(n,"open"):sessionStorage.removeItem(n)}catch{}},[v,n]);let x=(0,ve.useCallback)(Q=>E({type:"manage",value:Q}),[]),D=(0,ve.useCallback)(Q=>E({type:"query",value:Q}),[]),w=(0,ve.useCallback)(Q=>E({type:"chosen",value:Q}),[]),M=(0,ve.useCallback)(Q=>E({type:"notice",value:Q}),[]),{list:L,selected:j}=oo(l,m,I),k=l?.connected,J=l?.pending,oe=f||l?.error,ce=Cs(E,l?.accountId,j?.id,v,w),{run:ge}=ce;ao(ce,l,p,h,f);let H=!!h,[re,ke]=(0,ve.useState)(),N=l?.accountId,z=N?rt(N,7,l):void 0;(0,ve.useEffect)(()=>{if(e||!p||!k||!N||s||z&&re?.key===z&&re.data&&!re.data.recordingIssue)return;let Q=new AbortController;return ue("usage-summary",Q.signal,N,String(7)).then(me=>{Q.signal.aborted||ke({account:N,data:me,key:me.recordingIssue?void 0:z})}).catch(()=>{}),()=>Q.abort()},[e,p,k,N,s,z]);let ee=k&&re?.account===N?re?.data:void 0,se=k&&re?.account===N?re?.key:void 0;return{t:o,ask:i,confirmDialog:c,usage:ee,usageKey:se,setStats:ke,managing:v,manage:x,state:l,language:r,preference:a,disabled:H,active:k,pending:J,busy:h,run:ge,batch:ce.batch,expanded:p,expand:g,notice:y,errorCode:oe,retrySeconds:b,query:I,filter:D,list:L,selected:j,choose:w,tell:M,report:d}}var Se=require("react");var q=require("react/jsx-runtime");function no({state:e,t,ask:s,disabled:o,batch:a}){let[r,i]=(0,Se.useState)(new Set),[c,n]=(0,Se.useState)("text"),[p,g]=(0,Se.useState)(!1),[l,d]=(0,Se.useState)(),h=(0,Se.useRef)(null);(0,Se.useEffect)(()=>()=>h.current?.abort(),[]);let f=ps(e.models,r,c,p),b=l?.status==="running",y=t("batch.maximum",f.maximum);async function m(){if(!e.checkContext||!f.maximum||h.current||!await s(y+" "+t("batch.confirm")))return;let v=h.current=new AbortController,E=0,x=f.ids.length;d({count:E,total:x,status:"running"});let D=await a(f,e.checkContext,v.signal,w=>{E=w,d({count:E,total:x,status:"running"})});h.current=null,d({count:E,total:x,status:D?"done":"stopped"})}let I={completed:t("statistics.completed"),limited:t("usage.limited"),failed:t("setup.failed"),cancelled:t("statistics.cancelled")};return(0,q.jsxs)("section",{className:"cg-section cg-capabilities",children:[(0,q.jsx)("h3",{children:t("batch.title")}),(0,q.jsxs)("small",{className:"cg-secondary",children:[t("batch.description")," ",e.checkHost&&" · DSH "+e.checkHost]}),(0,q.jsx)("div",{className:"cg-table",children:(0,q.jsxs)("table",{children:[(0,q.jsx)("thead",{children:(0,q.jsx)("tr",{children:[t("batch.model"),t("batch.image"),t("batch.context"),t("batch.text"),t("batch.tool"),t("batch.observed")].map(v=>(0,q.jsx)("th",{scope:"col",className:v===t("batch.context")?"cg-num":void 0,children:v},v))})}),(0,q.jsx)("tbody",{children:e.models.map(v=>(0,q.jsxs)("tr",{children:[(0,q.jsx)("th",{scope:"row",children:(0,q.jsxs)("label",{className:"cg-model-check",children:[(0,q.jsx)("input",{type:"checkbox",disabled:o,checked:r.has(v.id),onChange:E=>{let x=new Set(r);E.target.checked?x.add(v.id):x.delete(v.id),i(x),d(void 0)}}),(0,q.jsxs)("span",{children:[(0,q.jsx)("span",{children:v.name}),(0,q.jsx)("small",{children:v.id})]})]})}),(0,q.jsx)("td",{children:v.declaredImage?v.image?t("batch.declared"):t("batch.noReader"):t("batch.unspecified")}),(0,q.jsx)("td",{className:"cg-num",children:v.context?.toLocaleString(t.locale)??"—"}),["text","tool"].map(E=>{let x=v.checks?.[E];return(0,q.jsx)("td",{children:x?(0,q.jsxs)(q.Fragment,{children:[(0,q.jsx)("span",{className:x.passed?"cg-good":"cg-alert",children:x.passed?t("catalog.passed"):t("catalog.mismatch")}),(0,q.jsx)("small",{children:new Date(x.at).toLocaleString(t.locale)})]}):t("catalog.untested")},E)}),(0,q.jsx)("td",{children:v.observed?(0,q.jsxs)(q.Fragment,{children:[I[v.observed.outcome],(0,q.jsx)("small",{children:new Date(v.observed.at).toLocaleString(t.locale)})]}):"—"})]},v.id))})]})}),(0,q.jsxs)("div",{className:"cg-batch-bar",children:[(0,q.jsxs)("div",{className:"cg-actions",children:[(0,q.jsxs)("select",{"aria-label":t("batch.type"),disabled:o,value:c,onChange:v=>{n(v.target.value==="tool"?"tool":"text"),d(void 0)},children:[(0,q.jsx)("option",{value:"text",children:t("batch.text")}),(0,q.jsx)("option",{value:"tool",children:t("batch.tool")})]}),(0,q.jsxs)("label",{className:"cg-inline-label",children:[(0,q.jsx)("input",{type:"checkbox",checked:p,disabled:o,onChange:v=>{g(v.target.checked),d(void 0)}}),t("batch.again")]})]}),(0,q.jsxs)("div",{className:"cg-actions",children:[!b&&(0,q.jsx)("small",{className:"cg-muted",children:y}),l&&(0,q.jsxs)("span",{className:"cg-muted",role:"status",children:[l.status==="running"?t("diagnostics.working"):l.status==="done"?t("statistics.completed"):t("batch.stopped")," ","· ",l.count,"/",l.total]}),b?(0,q.jsx)("button",{onClick:()=>h.current?.abort(),children:t("profiles.cancel")}):(0,q.jsx)("button",{disabled:o||!f.maximum||!e.checkContext,onClick:()=>{m()},children:t("batch.start")})]})]})]})}var B=require("react/jsx-runtime");function co({changes:e,t}){if(!e)return null;let s=o=>[o.context?.toLocaleString(t.locale)??"—",o.efforts.join("/")||"—",o.defaultEffort??"—",o.image?t("diagnostics.images"):t("catalog.text")].join(" · ");return(0,B.jsxs)("section",{className:"cg-tune",children:[(0,B.jsxs)("h3",{children:[t("catalog.changes")," · +",e.added.length," / −",e.removed.length," / Δ",e.changed.length]}),e.added.length>0&&(0,B.jsxs)("p",{children:[t("catalog.added")," · ",e.added.join(", ")]}),e.removed.length>0&&(0,B.jsxs)("p",{children:[t("catalog.removed")," · ",e.removed.join(", ")]}),e.changed.length>0&&(0,B.jsx)("small",{children:t("catalog.fields")}),e.changed.map(({before:o,after:a})=>(0,B.jsxs)("div",{className:"cg-compare",children:[(0,B.jsx)("b",{children:a.id}),(0,B.jsxs)("small",{children:[s(o)," → ",s(a)]})]},a.id))]})}function Re(e,t){return[e.context?.toLocaleString(t.locale)??t("catalog.defaultContext"),e.effort??t("catalog.defaultEffort")].join(" · ")}function kt({model:e,t,detailed:s=!1}){return(0,B.jsxs)("div",{className:s?"cg-section cg-probes cg-probe-panel":"cg-probes",children:[s&&(0,B.jsxs)(B.Fragment,{children:[(0,B.jsx)("strong",{children:e.name}),(0,B.jsxs)("dl",{className:"cg-kv",children:[(0,B.jsx)("dt",{children:t("catalog.title")}),(0,B.jsxs)("dd",{children:[e.image?t("catalog.multimodal"):t("catalog.text")," ·"," ",e.efforts.join(" / ")||"—"]}),(0,B.jsx)("dt",{children:t("catalog.defaults")}),(0,B.jsx)("dd",{children:Re({context:e.limit,effort:e.defaultEffort},t)}),(0,B.jsx)("dt",{children:t("catalog.effective")}),(0,B.jsx)("dd",{children:Re({context:e.context,effort:e.effort??e.defaultEffort},t)})]}),(0,B.jsx)("small",{className:"cg-muted",children:t("catalog.checks")})]}),(0,B.jsx)("div",{className:"cg-probe-line",children:["text","tool"].map(o=>{let a=e.checks?.[o];return(0,B.jsxs)("small",{className:a?a.passed?"cg-good":"cg-alert":"cg-unchecked",children:[t(o==="text"?"catalog.response":"catalog.tool")," ·"," ",a?a.passed?t("catalog.passed"):t("catalog.mismatch"):t("catalog.untested"),a&&s&&" · "+new Date(a.at).toLocaleString(t.locale)]},o)})})]})}function wt({model:e,saved:t,t:s}){let o=je(e,t);return o.valid?null:(0,B.jsx)("small",{className:"cg-alert",children:o.missing?s("catalog.missing"):[o.contextConflict&&s("catalog.changedContext")+" ("+t.context+" → "+(e?.limit??"—")+")",o.effortConflict&&s("catalog.unsupportedEffort")+": "+t.effort].filter(Boolean).join(" · ")})}function lo({state:e,t,ask:s,run:o,disabled:a}){return e.incompatible?.length?(0,B.jsxs)("section",{className:"cg-tune",children:[(0,B.jsxs)("h3",{className:"cg-alert",children:[t("catalog.review")," · ",e.incompatible.length]}),e.incompatible.map(r=>{let i=e.models.find(n=>n.id===r.model),c=je(i,r);return(0,B.jsxs)("div",{className:"cg-compare",children:[(0,B.jsx)("strong",{children:r.model}),(0,B.jsx)(wt,{model:i,saved:r,t}),(0,B.jsxs)("small",{children:[Re(r,t)," →"," ",i?Re(c.options,t):t("catalog.remove")]}),(0,B.jsx)("button",{disabled:a||e.error==="STALE",onClick:async()=>{await s(t("catalog.removeInvalid"))&&o("repair",!1,r.model)},children:t("catalog.keepCompatible")})]},r.model)})]}):null}var he=require("react/jsx-runtime");function uo({t:e,ask:t,selected:s,disabled:o,state:a,choose:r,tell:i,run:c}){return(0,he.jsxs)(he.Fragment,{children:[(0,he.jsx)("h3",{children:e("models.testTitle")}),(0,he.jsx)("p",{className:"cg-secondary",children:e("models.testCost")}),(0,he.jsxs)("div",{className:"cg-actions",children:[(0,he.jsx)("select",{"aria-label":e("models.testModel"),disabled:o,value:s?.id,onChange:n=>{r(n.target.value),i("")},children:a.models.map(n=>(0,he.jsx)("option",{value:n.id,children:n.name},n.id))}),(0,he.jsx)("button",{disabled:o,"data-step":"test",className:"cg-main",onClick:async()=>{await t(e("models.confirmResponse"))&&c("test")},children:e("models.testResponse")}),(0,he.jsx)("button",{disabled:o||!s,onClick:async()=>{await t(e("models.confirmTool"))&&c("test-tool")},children:e("models.testTool")})]}),s&&(0,he.jsx)(kt,{model:s,t:e,detailed:!0})]})}var te=require("react/jsx-runtime");function Et(e){let t={minContext:e.get("minimum")?Number(e.get("minimum")):void 0,image:e.has("needsImage")||void 0,verifiedTool:e.has("needsTool")||void 0,preferredEffort:e.get("preferred")||void 0,priority:e.get("priority")||void 0};return Object.values(t).some(s=>s!==void 0)?t:void 0}function Nt({t:e,value:t,efforts:s}){return(0,te.jsxs)("fieldset",{className:"cg-requirements",children:[(0,te.jsx)("legend",{children:e("pick.requirements")}),(0,te.jsxs)("div",{className:"cg-actions",children:[(0,te.jsxs)("label",{children:[e("models.minContext"),(0,te.jsx)("input",{type:"number",min:1,max:Number.MAX_SAFE_INTEGER,name:"minimum",defaultValue:t?.minContext})]}),(0,te.jsxs)("label",{children:[e("pick.priority"),(0,te.jsxs)("select",{"aria-label":e("pick.priority"),name:"priority",defaultValue:t?.priority??"",children:[(0,te.jsx)("option",{value:"",children:e("presets.default")}),(0,te.jsx)("option",{value:"speed",children:e("pick.speed")}),(0,te.jsx)("option",{value:"success",children:e("pick.success")})]})]}),(0,te.jsxs)("label",{children:[e("pick.preferred"),(0,te.jsxs)("select",{"aria-label":e("pick.preferred"),name:"preferred",defaultValue:t?.preferredEffort??"",children:[(0,te.jsx)("option",{value:"",children:e("presets.default")}),[...new Set([...s,...t?.preferredEffort?[t.preferredEffort]:[]])].map(o=>(0,te.jsx)("option",{children:o},o))]})]}),(0,te.jsxs)("label",{children:[(0,te.jsx)("input",{type:"checkbox",name:"needsImage",defaultChecked:t?.image}),e("pick.needsImage")]}),(0,te.jsxs)("label",{children:[(0,te.jsx)("input",{type:"checkbox",name:"needsTool",defaultChecked:t?.verifiedTool}),e("pick.needsTool")]})]})]})}var Le=require("react");var G=require("react/jsx-runtime"),po=(0,Le.memo)(function({list:t,t:s,ask:o,state:a,disabled:r,choose:i,tell:c,run:n}){return(0,G.jsxs)("div",{className:"cg-list",children:[t.map(p=>(0,G.jsxs)("div",{children:[(0,G.jsxs)("div",{className:"cg-row",children:[(0,G.jsx)("button",{disabled:r,className:"cg-model",onClick:()=>{i(p.id),c(""),n("recent",!1,p.id)},children:(0,G.jsx)("b",{children:p.name})}),a.prefs?.recent.includes(p.id)&&(0,G.jsx)("small",{className:"cg-recent",children:s("models.recent")}),(0,G.jsx)("button",{className:"cg-star",disabled:r,"aria-pressed":!!a.prefs?.favorites.includes(p.id),"aria-label":s("models.favorite")+" "+p.name,onClick:()=>n(a.prefs?.favorites.includes(p.id)?"unfavorite":"favorite",!1,p.id),children:a.prefs?.favorites.includes(p.id)?"★":"☆"})]}),(0,G.jsxs)("div",{className:"cg-model-spec",children:[(0,G.jsx)("span",{children:p.id}),(0,G.jsx)("span",{children:p.image?s("models.images"):s("models.text")}),(0,G.jsx)("span",{children:p.context?s("models.tokens",p.context):"—"})]}),p.efforts.length>0&&(0,G.jsx)("small",{className:"cg-efforts",children:p.efforts.join(" / ")}),(0,G.jsx)(kt,{model:p,t:s}),(0,G.jsx)(ea,{label:s("models.settings")+(p.cap||p.effort?" · "+s("models.custom"):""),children:()=>(0,G.jsx)(Zo,{m:p,state:a,t:s,ask:o,disabled:r,run:n})})]},p.id)),!t.length&&(0,G.jsx)("p",{children:s("models.noMatch")})]})});function Zo({m:e,state:t,t:s,ask:o,disabled:a,run:r}){let[i,c]=(0,Le.useState)(!1),n=JSON.stringify([t.accountId,e.id,e.limit,e.cap,e.effort,e.efforts]),[p,g]=(0,Le.useState)(n);return!i&&p!==n&&g(n),(0,G.jsxs)("form",{onChange:()=>c(!0),onSubmit:async l=>{l.preventDefault();let d=l.currentTarget,h=new FormData(d),f=l.nativeEvent.submitter?.getAttribute("name")==="save",b=String(h.get("name")??"").trim();if(f&&!b){d.querySelector('input[name="name"]')?.focus();return}if(f&&t.presets?.some(m=>m.name===b)&&!await o(s("models.replacePreset")))return;await r(f?"preset":"configure",!1,e.id,JSON.stringify({name:f?b:void 0,requirements:f?Et(h):void 0,description:f&&String(h.get("description")??"").trim()||void 0,context:h.get("cap")?Number(h.get("cap")):void 0,effort:h.get("effort")||void 0}))&&(c(!1),g(n))},children:[e.limit&&(0,G.jsxs)("label",{children:[s("models.context"),(0,G.jsx)("input",{name:"cap",type:"number",min:"1",max:e.limit,placeholder:String(e.limit),defaultValue:e.cap,disabled:a})]}),e.efforts.length>0&&(0,G.jsxs)("label",{children:[s("models.effort"),(0,G.jsxs)("select",{name:"effort",defaultValue:e.effort??"",disabled:a,children:[(0,G.jsxs)("option",{value:"",children:[s("models.default")," ",e.defaultEffort]}),e.efforts.map(l=>(0,G.jsx)("option",{value:l,children:l},l))]})]}),(0,G.jsx)("button",{type:"submit",disabled:a,children:s("models.apply")}),(0,G.jsx)("button",{type:"button",disabled:a,onClick:async l=>{let d=l.currentTarget.form;await r("configure",!1,e.id,"{}")&&(c(!1),d?.reset())},children:s("models.reset")}),(0,G.jsxs)("label",{children:[s("models.presetName"),(0,G.jsx)("input",{name:"name",maxLength:Ne.nameLength,disabled:a})]}),(0,G.jsxs)("label",{className:"cg-description",children:[s("models.description"),(0,G.jsx)("input",{name:"description",maxLength:Ne.descriptionLength,disabled:a})]}),(0,G.jsx)(Nt,{t:s,efforts:e.efforts}),(0,G.jsx)("button",{disabled:a,name:"save",type:"submit",children:s("models.savePreset")})]},p)}function ea({label:e,children:t}){let s=(0,Le.useId)(),[o,a]=(0,Le.useState)();return(0,G.jsxs)(G.Fragment,{children:[(0,G.jsx)("button",{type:"button",className:"cg-edit-model","aria-expanded":!!o,"aria-controls":s,onClick:()=>a(!o),children:e}),(0,G.jsx)("div",{className:"cg-tune",id:s,hidden:!o,children:o!==void 0&&t()})]})}var qe=require("react");var Ke=require("react");var U=require("react/jsx-runtime");function ta({preset:e,stats:t,state:s,t:o,ask:a,run:r,disabled:i}){let[c,n]=(0,Ke.useState)(),[p,g]=(0,Ke.useState)(e.model),l=s.models.find(m=>m.id===e.model),d=s.models.find(m=>m.id===p),h=je(d,e),f=l&&Xe(l,e),b=(0,Ke.useMemo)(()=>f&&!e.requirements?[]:gt(s.models,t,e.requirements?.priority??"success",e).filter(m=>m.m.id!==e.model).slice(0,3),[s.models,t,e,f]),y=m=>{g(e.model),n(m)};return(0,U.jsxs)("div",{className:"cg-compare",children:[(0,U.jsx)("b",{children:e.name}),e.description&&(0,U.jsx)("small",{className:"cg-secondary",children:e.description}),(0,U.jsxs)("small",{className:"cg-muted",children:[e.model," · ",Re(e,o)]}),(0,U.jsx)(wt,{model:l,saved:e,t:o}),(!f||e.requirements)&&(0,U.jsxs)("div",{className:"cg-alternatives",children:[!f&&(0,U.jsx)("small",{className:"cg-alert",children:o("pick.incompatible")}),(0,U.jsx)("small",{className:"cg-muted",children:o("pick.alternatives")}),b.length>0&&(0,U.jsx)("div",{className:"cg-alt-buttons",children:b.map(({m,a:I,effortMatch:v,limitedEvidence:E})=>(0,U.jsxs)("button",{disabled:i,onClick:()=>{g(m.id),n("edit")},children:[m.name," · n=",I.n,v?" · "+e.requirements?.preferredEffort:"",E?" *":""]},m.id))}),!b.length&&(0,U.jsx)("small",{className:"cg-muted",children:o("pick.none")}),b.some(m=>m.limitedEvidence)&&(0,U.jsxs)("small",{className:"cg-muted",children:["* ",o("pick.caution")]})]}),l&&f&&(0,U.jsxs)("small",{className:"cg-muted",children:[o("presets.preview")," ·"," ",Re({context:l.cap,effort:l.effort},o)," →"," ",Re(e,o)]}),(0,U.jsxs)("div",{className:"cg-actions",children:[(0,U.jsx)("button",{disabled:i||!f,onClick:()=>{r("configure",!1,e.model,JSON.stringify({context:e.context,effort:e.effort}))},children:o("presets.apply")}),(0,U.jsx)("button",{disabled:i,onClick:()=>y("edit"),children:o("presets.edit")}),(0,U.jsx)("button",{disabled:i||s.presets?.length===Ne.count,onClick:()=>y("copy"),children:o("presets.duplicate")}),(0,U.jsx)("button",{disabled:i,className:"cg-link",onClick:async()=>{await a(o("presets.confirmDelete"))&&r("delete-preset",!1,e.model,e.name)},children:o("presets.delete")})]}),c&&(0,U.jsxs)("form",{onSubmit:async m=>{if(m.preventDefault(),!d)return;let I=new FormData(m.currentTarget),v=String(I.get("name")).trim();if(!v||!h.valid&&!await a(o("presets.confirmDefaults")))return;await r("edit-preset",!1,d.id,JSON.stringify({source:e.name,requirements:Et(I),copy:c==="copy",name:v,description:String(I.get("description")).trim()||void 0,context:I.get("cap")?Number(I.get("cap")):void 0,effort:I.get("effort")||void 0}))&&n(void 0)},children:[(0,U.jsxs)("label",{children:[o("presets.saveAs"),(0,U.jsx)("input",{name:"name",required:!0,pattern:".*\\S.*",maxLength:Ne.nameLength,defaultValue:c==="copy"?"":e.name})]}),(0,U.jsxs)("label",{className:"cg-description",children:[o("presets.description"),(0,U.jsx)("input",{name:"description",maxLength:Ne.descriptionLength,defaultValue:e.description})]}),(0,U.jsxs)("label",{children:[o("presets.target"),(0,U.jsxs)("select",{value:p,onChange:m=>g(m.target.value),children:[!l&&(0,U.jsx)("option",{disabled:!0,value:e.model,children:e.model}),s.models.map(m=>(0,U.jsx)("option",{value:m.id,children:m.name},m.id))]})]}),d?.limit&&(0,U.jsxs)("label",{children:[o("presets.limit"),(0,U.jsx)("input",{type:"number",name:"cap",min:1,max:d.limit,defaultValue:h.options.context,placeholder:String(d.limit)},p)]}),!!d?.efforts.length&&(0,U.jsxs)("label",{children:[o("presets.effort"),(0,U.jsxs)("select",{name:"effort",defaultValue:h.options.effort??"",children:[(0,U.jsx)("option",{value:"",children:o("presets.default")}),d.efforts.map(m=>(0,U.jsx)("option",{children:m},m))]},p)]}),(0,U.jsx)(Nt,{t:o,value:e.requirements,efforts:Array.from(new Set(s.models.flatMap(m=>m.efforts)))}),p!==e.model&&(0,U.jsx)(wt,{model:d,saved:e,t:o}),(0,U.jsx)("button",{disabled:i||!d,type:"submit",children:o(c==="copy"?"presets.saveCopy":"presets.saveChanges")}),(0,U.jsx)("button",{type:"button",disabled:i,onClick:()=>n(void 0),children:o("presets.close")})]},c)]})}function go(e){let t=(0,Ke.useMemo)(()=>pt(e.usage?.workloads??[]),[e.usage]),{state:s,t:o}=e;if(!s.presets?.length)return null;let a=s.presets.filter(r=>!s.models.some(i=>i.id===r.model&&Xe(i,r))).length;return(0,U.jsxs)("section",{className:"cg-tune cg-presets",children:[(0,U.jsxs)("h3",{children:[o("presets.title")," · ",s.presets.length,"/",Ne.count,a>0&&" · "+o("presets.review")+a]}),(0,U.jsx)("p",{className:"cg-secondary",children:o("presets.warning")}),s.presets.map(r=>(0,U.jsx)(ta,{stats:t,preset:r,...e},r.name))]})}var V=require("react/jsx-runtime");function mo({t:e,ask:t,state:s,active:o,disabled:a,run:r,batch:i,query:c,filter:n,list:p,usage:g,selected:l,choose:d,tell:h}){let[f,b]=(0,qe.useState)(!1),[y,m]=(0,qe.useState)(""),[I,v]=(0,qe.useState)(""),E=(0,qe.useMemo)(()=>new Map(g?.models.map(D=>[D.model,D])),[g?.models]),x=(0,qe.useMemo)(()=>Es(p,g,f,Number(y),I,E),[p,g,f,y,I,E]);return s?o?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)("div",{className:"cg-models-header",children:(0,V.jsxs)("div",{className:"cg-row",children:[(0,V.jsxs)("h3",{children:[e("models.title")," · ",s.models.length]}),s.updated&&(0,V.jsxs)("div",{className:"cg-muted",children:[e("models.updated")," ",new Date(s.updated).toLocaleString(e.locale)]}),(0,V.jsx)("button",{disabled:a,"data-step":"sync",onClick:()=>r("sync"),children:e("models.sync")})]})}),(0,V.jsx)(co,{changes:s.changes,t:e}),(0,V.jsx)(lo,{state:s,run:r,t:e,ask:t,disabled:a}),s.models.length>0?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsxs)("div",{className:"cg-models-toolbar",children:[(0,V.jsx)("input",{value:c,type:"search","aria-label":e("models.search"),placeholder:e("models.search"),onChange:D=>n(D.target.value)}),(0,V.jsxs)("section",{className:"cg-tune cg-model-filters",children:[(0,V.jsxs)("div",{className:"cg-row cg-row-start",children:[(0,V.jsxs)("h3",{children:[e("models.filters")," · ",x.length,"/",s.models.length]}),(0,V.jsx)("small",{className:"cg-muted",children:e("models.period")})]}),(0,V.jsxs)("form",{onSubmit:D=>D.preventDefault(),children:[(0,V.jsx)("button",{type:"button","aria-pressed":f,onClick:()=>b(!f),children:e("models.imagesOnly")}),(0,V.jsxs)("label",{children:[e("models.minContext"),(0,V.jsx)("input",{type:"number",min:0,value:y,onChange:D=>m(D.target.value)})]}),(0,V.jsxs)("label",{children:[e("models.observed")," ",g&&e("usage.days",g.days),(0,V.jsxs)("select",{value:I,onChange:D=>v(D.target.value),children:[(0,V.jsx)("option",{value:"",children:e("models.all")}),(0,V.jsx)("option",{value:"errors",children:e("models.errors")}),(0,V.jsx)("option",{value:"clean",children:e("models.clean")}),(0,V.jsxs)("option",{value:"fast",children:[e("models.fastest")," (n ≥ 3)"]}),(0,V.jsxs)("option",{value:"speed",children:[e("models.throughput")," (n ≥ 3)"]})]})]}),(0,V.jsx)("button",{type:"button",className:"cg-link",onClick:()=>{b(!1),m(""),v("")},children:e("models.clear")})]})]}),(0,V.jsx)("p",{className:"cg-note",children:e("models.order")})]}),(0,V.jsx)(po,{list:x,t:e,ask:t,state:s,disabled:a,choose:d,tell:h,run:r}),(0,V.jsx)("section",{className:"cg-probe-section",children:(0,V.jsx)(uo,{t:e,ask:t,selected:l,disabled:a,state:s,choose:d,tell:h,run:r})}),(0,V.jsx)(no,{state:s,t:e,ask:t,disabled:a,batch:i})]}):(0,V.jsx)("p",{className:"cg-secondary",children:e("models.empty")}),(0,V.jsx)(Ks,{t:e,state:s,usage:g}),(0,V.jsx)(go,{usage:g,state:s,run:r,t:e,ask:t,disabled:a})]}):(0,V.jsx)("p",{className:"cg-muted",children:e("account.disconnected")}):null}var fo=require("react");var Ze={name:"@0disoft/dsh-chatgpt-connect",version:"0.51.1",type:"module",engines:{node:">=22.18",dsh:">=0.2.2-rc.5"},scripts:{test:"node --test test/*.test.ts","sync:hosts":"node scripts/matrix.mjs --write",check:"tsc --noEmit && node scripts/matrix.mjs",upgrades:"node scripts/upgrades.mjs","release:check":"node scripts/release.mjs","test:keyring":"node --test test/account.test.ts test/registry.test.ts","inspect:dsh":"node src/inspect.ts",build:"tsc -p tsconfig.build.json && node scripts/client.mjs",bundle:"npm run build && npm pack --ignore-scripts",smoke:"npm run bundle && node scripts/smoke.mjs",verify:"npm run check && npm test && npm run inspect:dsh && npm run smoke",auth:"node src/plugin/cli.ts",models:"node src/plugin/cli.ts models","test:web":"npm run bundle && node scripts/browser.mjs",lifecycle:"node scripts/lifecycle.mjs","verify:release":"npm run verify && npm run lifecycle && npm run verify:browser","verify:browser":"node scripts/browser.mjs","verify:browser:determinism":"node scripts/browser.mjs && node scripts/browser.mjs",doctor:"node src/plugin/cli.ts doctor","test:model":"node src/plugin/cli.ts test","benchmark:usage":"npm run build && node scripts/usage-benchmark.mjs",benchmark:"npm run build && node --expose-gc scripts/benchmark.mjs"},devDependencies:{"@deepseek-ai/dsh-authorization":"0.2.2-rc.5","@deepseek-ai/dsh-credentials":"0.2.2-rc.5","@deepseek-ai/dsh-llm":"0.2.2-rc.5","@types/node":"^24.19.5","@types/react":"^18.3.32","@types/semver":"^7.8.0",esbuild:"^0.28.2","playwright-core":"^1.66.0",prettier:"^3.10.2",typescript:"^7.0.2"},main:"./dist/index.js",icon:"./icon.svg",files:["icon.svg","locale/en.json","docs/es.md","docs/fr.md","docs/hi.md","docs/ko.md","docs/zh-Hans.md","dist/*.js","dist/hosts.json","cordis.patch.yml"],dsh:{bundle:{patch:"./cordis.patch.yml"},client:{platform:"web",inject:["@deepseek-ai/dsh-client-ui-settings","@deepseek-ai/dsh-client-ui-settings-models"]}},peerDependencies:{"@deepseek-ai/dsh-llm":">=0.2.2-rc.5"},peerDependenciesMeta:{"@deepseek-ai/dsh-llm":{optional:!0}},dependencies:{"@napi-rs/keyring":"2.1.2","eventsource-parser":"4.1.3",jose:"6.3.1",semver:"^7.8.6"},bin:{"dsh-chatgpt-connect":"./dist/cli.js"},exports:{".":"./dist/index.js","./client":"./dist/client.js","./locale/en.json":"./locale/en.json","./package.json":"./package.json"},description:"Connect a ChatGPT account to DeepSeek Harness with browser sign-in, model discovery and streamed tool calls.",license:"MIT",author:"0disoft",repository:{type:"git",url:"git+https://github.com/0disoft/dsh-chatgpt-connect.git"},homepage:"https://github.com/0disoft/dsh-chatgpt-connect#readme",bugs:{url:"https://github.com/0disoft/dsh-chatgpt-connect/issues"},publishConfig:{access:"public",tag:"latest"},keywords:["dsh","deepseek-harness","chatgpt"]};var F=require("react/jsx-runtime");function Gt({t:e,retrySeconds:t,errorCode:s,notice:o,busy:a}){let r=s&&de(Error(s));return(0,F.jsx)("div",{"aria-live":"polite",children:r?(0,F.jsxs)("p",{className:"cg-alert",children:[(0,F.jsx)("b",{children:r})," · ",e(fe[r]),t&&(r==="RATE_LIMIT"||r==="SERVER")?e("diagnostics.retry",t):null]}):o?(0,F.jsx)("p",{className:"cg-good",children:e(o==="tool-verified"?"diagnostics.toolPassed":o==="verified"?"diagnostics.responsePassed":"diagnostics.synced")}):a?(0,F.jsx)("p",{children:e("diagnostics.working")}):null})}var oa={unknown:"trace.unknown",entered:"trace.entered",failed:"trace.failed",received:"trace.received",delivered:"trace.delivered"};function vo({t:e,disabled:t,run:s,pending:o,report:a}){let[r,i]=(0,fo.useState)(""),{labels:c,statuses:n,support:p}=as(e),g={login:e("diagnostics.signIn"),images:e("diagnostics.images"),switching:e("diagnostics.switching")};async function l(){try{await navigator.clipboard.writeText(JSON.stringify({version:Ze.version,...a},null,2)),i("ok")}catch{i("failed")}}return(0,F.jsxs)("div",{className:"cg-section",children:[(0,F.jsxs)("div",{className:"cg-row",children:[(0,F.jsx)("h3",{children:e("diagnostics.title")}),(0,F.jsx)("button",{"data-step":"doctor",disabled:t||o,onClick:()=>{i(""),s("doctor")},children:e("diagnostics.run")})]}),(0,F.jsx)("p",{className:"cg-secondary",children:e("diagnostics.description")}),a&&(0,F.jsxs)("div",{"aria-live":"polite",children:[(a.environment||a.harness)&&(0,F.jsxs)("div",{className:"cg-diag-meta",children:[a.environment&&(0,F.jsxs)("span",{children:["ChatGPT Connect ",Ze.version," · ",a.environment.os," ",a.environment.arch," · Node ",a.environment.node]}),a.harness&&(0,F.jsxs)("span",{children:["DSH LLM ",a.harness.version," ·"," ",p[a.harness.status]??a.harness.status]})]}),a.temporaryStorage!==void 0&&(0,F.jsx)("p",{className:a.temporaryStorage?"cg-secondary":"cg-alert",children:e(a.temporaryStorage?"trace.tempOk":"trace.tempFail")}),(0,F.jsxs)("div",{className:"cg-review-trace",children:[(0,F.jsx)("strong",{children:e("trace.title")}),(0,F.jsxs)("p",{children:[a.reviewTrace?.mode&&a.reviewTrace.mode+" · ",a.reviewTrace?.exposed&&e("trace.exposed")+" · ",e(oa[a.reviewTrace?.step??"unknown"])]})]}),(0,F.jsx)("div",{className:"cg-diag-list",children:Object.keys(c).map(d=>(0,F.jsxs)("div",{className:"cg-row cg-check",children:[(0,F.jsx)("span",{className:"cg-secondary",children:c[d]}),(0,F.jsxs)("span",{className:a.checks[d]==="ok"?"cg-good":a.checks[d]==="failed"?"cg-alert":"cg-muted",children:[n[a.checks[d]],d==="models"&&a.count!==void 0?" · "+a.count:""]})]},d))}),a.features&&(0,F.jsxs)(F.Fragment,{children:[(0,F.jsx)("h3",{className:"cg-diag-sub",children:e("diagnostics.features")}),(0,F.jsx)("div",{className:"cg-diag-list",children:Object.keys(g).map(d=>(0,F.jsxs)("div",{className:"cg-row cg-feature",children:[(0,F.jsx)("span",{className:"cg-secondary",children:g[d]}),(0,F.jsx)("span",{className:a.features?.[d]?"cg-good":"cg-muted",children:a.features?.[d]?e("diagnostics.available"):e("diagnostics.unavailable")})]},d))})]}),a.error&&(0,F.jsxs)("p",{className:"cg-alert",children:[(0,F.jsx)("b",{children:a.error})," · ",e(fe[a.error])]}),(0,F.jsxs)("div",{className:"cg-actions",style:{marginTop:10},children:[(0,F.jsx)("button",{onClick:l,children:e("diagnostics.copy")}),(0,F.jsx)("span",{className:"cg-muted",role:"status",children:r==="ok"?e("diagnostics.copied"):r==="failed"?e("diagnostics.clipboard"):null})]})]})]})}var ho=`.cgpc {
  container: connect / inline-size;
  --cg-action: color-mix(in srgb, currentColor 45%, #278acb);
  --cg-fg-2: color-mix(in srgb, currentColor 76%, transparent);
  --cg-muted: color-mix(in srgb, currentColor 67%, transparent);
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
  gap: 12px;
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
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.025em;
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
  background: var(--cg-tint-strong);
  border: 0;
}
.cgpc button:hover:not(:disabled) {
  background: var(--cg-hover);
}
.cgpc button[aria-pressed="true"] {
  background: var(--cg-tint-strong);
  color: var(--cg-action);
  font-weight: 600;
}
.cgpc button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.cgpc button.cg-main {
  background: #155fa4;
  color: #fff;
  border-color: transparent;
  font-weight: 600;
}
.cgpc button.cg-main:hover:not(:disabled) {
  background: #114f88;
  border-color: transparent;
}
.cgpc button.cg-link {
  min-height: 0;
  background: none;
  border-color: transparent;
  padding: 3px 0;
  font-size: 13px;
  color: var(--cg-action);
  text-decoration: none;
  text-underline-offset: 3px;
  text-decoration-color: color-mix(in srgb, currentColor 35%, transparent);
}
.cgpc button.cg-link:hover:not(:disabled) {
  background: none;
  border-color: transparent;
  color: inherit;
  text-decoration: underline;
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
.cgpc button.cg-disclosure::after {
  content: "+";
  font-size: 16px;
  font-weight: 400;
}
.cgpc button.cg-disclosure[aria-expanded="true"]::after {
  content: "−";
}
.cgpc .cg-header .cg-locale {
  flex: none;
  width: auto;
  field-sizing: content;
  min-height: 30px;
  padding: 4px 6px;
  border: 0;
  font-size: 13px;
  color: var(--cg-fg-2);
  background-color: transparent;
}
.cgpc .cg-header .cg-locale:hover {
  background-color: var(--cg-tint);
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
  gap: 4px 22px;
  padding-bottom: 2px;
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
  border-bottom-color: var(--cg-action);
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
  padding-top: 8px;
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
  padding: 10px 0;
  font-size: 13px;
  margin-top: 4px;
}
.cgpc .cg-consent a {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.cgpc .cg-account-id {
  margin-inline-end: auto;
}
.cgpc .cg-account-block {
  gap: 1px;
}
.cgpc .cg-status[data-tone="on"] {
  color: var(--cg-success-fg);
}
.cgpc .cg-section:has(> .cg-account-block) {
  gap: 6px;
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
  gap: 4px 18px;
}
@container connect (min-width: 490px) {
  .cgpc .cg-steps ul {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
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
.cgpc .cg-entry[data-current="true"] .cg-recent {
  color: var(--cg-success-fg);
}
@container connect (min-width: 490px) {
  .cgpc .cg-entry:not(:has(form)) {
    grid-template-columns: minmax(0, 1fr) minmax(0, auto);
    gap: 2px 14px;
    align-items: center;
  }
  .cgpc .cg-entry > .cg-row {
    justify-content: start;
  }
  .cgpc .cg-entry > div.cg-actions {
    grid-area: 1 / 2 / 3;
    justify-content: end;
    margin: 0;
  }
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
  align-items: center;
  grid-template-columns: minmax(0, 1fr) auto;
  padding: 12px 0;
  row-gap: 4px;
  transition: background-color 0.12s ease;
}
.cgpc .cg-list > div:hover {
  background: var(--cg-tint);
}
.cgpc .cg-list > p {
  padding: 10px 0;
  color: var(--cg-muted);
}
.cgpc .cg-list > div > .cg-row {
  grid-area: 1 / 1;
  justify-content: start;
}
.cgpc .cg-list > div > .cg-tune {
  grid-column: 1 / -1;
}
.cgpc .cg-list > div > [hidden] {
  display: none;
}
.cgpc .cg-model-spec,
.cgpc .cg-efforts {
  grid-column: 1 / -1;
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
  color: var(--cg-fg-2);
}
.cgpc .cg-model-spec {
  display: flex;
  gap: 2px 16px;
  flex-wrap: wrap;
}
.cgpc .cg-efforts {
  color: var(--cg-muted);
}
.cgpc .cg-list .cg-probes {
  grid-column: 1 / -1;
}
.cgpc button.cg-edit-model {
  grid-area: 1 / 2;
  color: var(--cg-action);
  font-size: 12.5px;
  min-height: 28px;
  padding: 4px 9px;
  background: transparent;
}
.cgpc button.cg-edit-model[aria-expanded="true"] {
  background: var(--cg-tint-strong);
}
.cgpc .cg-models-header .cg-muted {
  font-size: 12px;
  margin-inline-end: auto;
}
.cgpc .cg-model-filters form {
  margin: 0;
}
.cgpc .cg-model-filters label:has(select) {
  flex: 1 1 130px;
}
@container connect (min-width: 490px) {
  .cgpc .cg-list > div {
    grid-template-columns: 36% 24% minmax(0, 1fr);
    column-gap: 8px;
  }
  .cgpc .cg-list > div > .cg-row {
    grid-column: 1 / 3;
  }
  .cgpc button.cg-edit-model {
    grid-column: 3;
    justify-self: end;
  }
  .cgpc .cg-model-spec {
    display: grid;
    grid-template-columns: 36% 24% 1fr;
    gap: 8px;
  }
  .cgpc .cg-efforts {
    grid-column: 1;
  }
  .cgpc .cg-list .cg-probes {
    grid-column: 2 / -1;
  }
  .cgpc .cg-list .cg-probes .cg-probe-line {
    display: grid;
    grid-template-columns: minmax(0, 24fr) minmax(0, 38fr);
    gap: 8px;
  }
  @supports (grid-template-columns: subgrid) {
    .cgpc .cg-list :is(.cg-model-spec, .cg-probes),
    .cgpc .cg-list .cg-probes .cg-probe-line {
      grid-template-columns: subgrid;
    }
    .cgpc .cg-list .cg-probe-line {
      grid-column: 1 / -1;
    }
  }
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
  font-size: 14px;
  overflow-wrap: anywhere;
}
.cgpc .cg-model:hover:not(:disabled) {
  background: transparent;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.cgpc .cg-star {
  order: -1;
  font-size: 18px;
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
.cgpc .cg-tune form {
  display: flex;
  align-items: end;
  flex-wrap: wrap;
  gap: 8px 10px;
  margin: 4px 0 0;
}
.cgpc
  .cg-tune
  label:not(.cg-inline-label):not(.cg-model-check):not(
    .cg-history-override
  ):not(.cg-history-filter):not(.cg-extra) {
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
  padding: 12px 0 6px;
  margin: 0;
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
@container connect (max-width: 600px) {
  .cgpc .cg-table {
    border-radius: 0;
  }
  .cgpc .cg-table :is(th, td) {
    padding-inline: 7px;
  }
  .cgpc .cg-table th:first-child,
  .cgpc .cg-pair-scroll th:first-child {
    position: sticky;
    inset-inline-start: 0;
    background: var(--cg-surface);
    max-width: 38cqi;
    overflow-wrap: anywhere;
  }
  .cgpc .cg-table tbody th:first-child {
    min-width: min(132px, 36cqi);
  }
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
.cgpc .cg-usage-heading h3 {
  margin-inline-end: auto;
}
.cgpc .cg-metrics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-block: 6px;
}
@container connect (min-width: 480px) {
  .cgpc .cg-metrics {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
.cgpc .cg-timings {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  font-size: 12.5px;
  color: var(--cg-fg-2);
}
.cgpc .cg-timings:empty {
  display: none;
}
.cgpc .cg-timings b {
  white-space: nowrap;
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
  padding: 10px 0;
}
.cgpc .cg-split-bar {
  display: flex;
  height: 6px;
  border-radius: 999px;
  overflow: hidden;
  background: color-mix(in srgb, currentColor 12%, transparent);
}
.cgpc .cg-split-main {
  background: #528fd6;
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
  padding: 4px 0;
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
  margin-block-start: 12px;
}
.cgpc .cg-review-today {
  display: inline-block;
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
  padding: 4px 0;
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
  margin-top: 4px;
  padding-top: 8px;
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

@container connect (max-width: 455px) {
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
  padding: 10px 0;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  line-height: 1.6;
  background: var(--cg-tint);
  padding-inline: 10px;
}
.cgpc .cg-review-preview p {
  margin: 2px 0;
}
.cgpc .cg-review-budget input[inputmode="numeric"] {
  width: 11ch;
  box-sizing: border-box;
}
.cgpc .cg-review-budget .cg-plan-length {
  justify-content: space-between;
}
.cgpc .cg-review-form .cg-review-budget {
  row-gap: 10px;
  margin-top: 12px;
}
.cgpc .cg-review-budget .cg-muted {
  font-size: 12.5px;
}
.cgpc .cg-budget-heading,
.cgpc .cg-remaining {
  display: flex;
  gap: 4px 14px;
  align-items: baseline;
  flex-wrap: wrap;
}
.cgpc .cg-budget-heading b,
.cgpc .cg-remaining strong {
  margin-inline-end: auto;
}
.cgpc .cg-remaining {
  margin-bottom: 6px;
}
.cgpc .cg-remaining b {
  color: var(--cg-action);
}
.cgpc .cg-review-preview > p {
  color: var(--cg-fg-2);
}
.cgpc .cg-review-fields:has(> :only-child) {
  grid-template-columns: minmax(0, 1fr);
}
@container connect (max-width: 425px) {
  .cgpc .cg-models-header .cg-muted {
    order: 1;
    flex-basis: 100%;
  }
  .cgpc .cg-model-filters form {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .cgpc .cg-model-filters input[type="number"] { width: 100%; }
  .cgpc .cg-model-filters form .cg-link { min-height: 34px; }
  .cgpc .cg-tabs [role="tab"][aria-selected="true"] {
    border-color: transparent;
    border-radius: 6px;
    background: var(--cg-tint-strong);
    color: var(--cg-action);
  }
  .cgpc .cg-probe-section > .cg-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .cgpc .cg-probe-section > .cg-actions select {
    grid-column: 1 / -1;
    width: 100%;
  }
  .cgpc .cg-probe-section > .cg-actions button {
    white-space: normal;
  }
  .cgpc .cg-usage-heading h3 {
    flex-basis: 100%;
  }
  .cgpc .cg-tabs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2px 8px;
  }
  .cgpc .cg-tabs [role="tab"]:is([aria-selected]) {
    padding: 7px 4px;
    margin: 0;
    border: 0;
    min-width: 0;
    white-space: normal;
  }
  .cgpc .cg-header .cg-locale {
    max-width: 44%;
  }
  .cgpc .cg-list > div {
    grid-template-columns: minmax(0, 1fr) minmax(0, auto);
  }
  .cgpc .cg-edit-model {
    white-space: normal;
  }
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
`;var O=require("react/jsx-runtime"),ra=["slots","locale"];function ia(e){function t(s,o,a={}){e.slots.inject(s,()=>e.slots.register({name:s,id:"chatgpt-connect",...a},o))}t("settings.section",()=>(0,O.jsx)(bo,{host:e.locale}),{label:()=>"ChatGPT",order:15}),t("settings.section.icon",na),t("conversation.input.model.options",s=>(0,O.jsx)(As,{...s,host:e.locale})),t("conversation.input.dock",s=>(0,O.jsx)(us,{...s,host:e.locale},s.sessionId)),t("settings.models.footer",()=>(0,O.jsx)(bo,{compact:!0,host:e.locale}))}function na({size:e=18}){return(0,O.jsx)("svg",{"aria-hidden":"true",width:e,height:e,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",children:(0,O.jsx)("path",{d:"M8 13a5 5 0 0 0 7.6.6l4-4a5 5 0 0 0-7-7l-2.2 2.2M16 11a5 5 0 0 0-7.6-.6l-4 4a5 5 0 0 0 7 7l2.2-2.2"})})}function bo({compact:e=!1,host:t}){Ge("panel",ho);let[s,o]=(0,yo.useState)("account"),a=io(e,t,s==="usage"),{t:r,expanded:i,expand:c,disabled:n,language:p,preference:g,state:l,active:d,pending:h,usage:f}=a,b=d?l?.prefs?.favorites.length??0:0,y=!!f?.alerts.length||!!f?.recordingIssue||!!f?.progress.some(v=>v.stage>=50&&v.stage<100),m=[["account",r("ui.tabAccount")],["models",r("ui.tabModels")],["advisor",r("advisor.title")],["usage",r("ui.tabUsage")]];function I(v,E){o(v==="doctor"?"usage":v==="sync"||v==="test"?"models":"account"),setTimeout(()=>{let D=E?.querySelector(`button[data-step="${v}"]`);D?.focus(),D?.scrollIntoView({block:"center"})},0)}return(0,O.jsxs)("section",{className:"cgpc",lang:r.locale,"data-compact":e,children:[(0,O.jsxs)("div",{className:"cg-header",children:[(0,O.jsxs)("div",{className:"cg-brand",children:[(0,O.jsx)("strong",{children:"ChatGPT Connect"}),(0,O.jsxs)("small",{className:"cg-version",children:["v",Ze.version]})]}),e?(0,O.jsxs)("div",{className:"cg-actions cg-compact-summary",children:[l&&(0,O.jsx)("small",{className:"cg-muted",children:d?[l.prefs?.alias||l.accountId,`★ ${l.prefs?.favorites.length??0}`,l.advisor?`${r("advisor.title")}: ${l.advisor}`:null].filter(Boolean).join(" · "):r("account.disconnected")}),(0,O.jsx)("button",{className:"cg-link",disabled:n,"aria-expanded":i,onClick:()=>c(!i),children:r(i?"ui.collapse":"ui.manage")})]}):(0,O.jsxs)("select",{className:"cg-locale","aria-label":r("ui.language"),value:g??"",onChange:({currentTarget:v})=>p(v.value?Oe(v.value):void 0),children:[(0,O.jsxs)("option",{value:"",children:[r("ui.auto")," · ",Rt[r.locale]]}),Object.entries(Rt).map(([v,E])=>(0,O.jsx)("option",{value:v,lang:v,children:E},v))]})]}),i&&e&&(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)(zt,{...a}),(0,O.jsx)(Ht,{...a},l?.accountId),(0,O.jsx)(Gt,{...a})]}),i&&!e&&(0,O.jsxs)(O.Fragment,{children:[(0,O.jsx)("div",{className:"cg-tabs",role:"tablist","aria-label":"ChatGPT Connect",children:m.map(([v,E])=>(0,O.jsxs)("button",{type:"button",role:"tab","aria-selected":s===v,onClick:()=>o(v),children:[v==="account"&&(d||h)&&(0,O.jsx)("span",{className:"cg-tab-dot","aria-hidden":"true","data-tone":h?"waiting":"on"}),v==="advisor"&&l?.advisor&&(0,O.jsx)("span",{className:"cg-tab-dot","aria-hidden":"true","data-tone":"on"}),v==="usage"&&y&&(0,O.jsx)("span",{className:"cg-tab-dot","aria-hidden":"true","data-tone":"warn"}),(0,O.jsx)("span",{children:E}),v==="models"&&b>0&&(0,O.jsxs)("span",{className:"cg-favorites-count","aria-hidden":"true",children:["★ ",b]})]},v))}),(0,O.jsx)(Gt,{...a}),s!=="usage"&&!!f?.alerts.length&&(0,O.jsxs)("p",{className:"cg-alert",role:"status",children:[r("usage.reached")," ·"," ",f.alerts.map(v=>Be(r)[v]).join(", ")]}),s==="account"&&(0,O.jsxs)("div",{role:"tabpanel",className:"cg-tabpanel",children:[(0,O.jsx)(zt,{...a}),(0,O.jsx)(Hs,{...a,onJump:I}),(0,O.jsx)(Ht,{...a},l?.accountId),d&&l?.accountId&&(0,O.jsx)(zs,{account:l.accountId,...a},"transfer:"+l.accountId)]}),s==="models"&&(0,O.jsx)("div",{role:"tabpanel",className:"cg-tabpanel",children:(0,O.jsx)(mo,{...a},"models:"+l?.accountId)}),s==="advisor"&&(0,O.jsx)("div",{role:"tabpanel",className:"cg-tabpanel",children:(0,O.jsx)(qs,{...a,onOpenModels:()=>o("models")})}),s==="usage"&&(0,O.jsxs)("div",{role:"tabpanel",className:"cg-tabpanel",children:[d&&l?.accountId&&(0,O.jsx)(eo,{account:l.accountId,...a},"usage:"+l.accountId),(0,O.jsx)(vo,{...a})]})]}),a.confirmDialog]})}
;return module.exports}});
