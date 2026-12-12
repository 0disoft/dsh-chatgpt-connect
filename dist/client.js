window.__ModuleLoader__.load({id:"@0disoft/dsh-chatgpt-connect",factory:require=>{var module={exports:{}};var exports=module.exports;
"use strict";var X=Object.defineProperty;var he=Object.getOwnPropertyDescriptor;var be=Object.getOwnPropertyNames;var ve=Object.prototype.hasOwnProperty;var ye=(e,t)=>{for(var d in t)X(e,d,{get:t[d],enumerable:!0})},ke=(e,t,d,o)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of be(t))!ve.call(e,i)&&i!==d&&X(e,i,{get:()=>t[i],enumerable:!(o=he(t,i))||o.enumerable});return e};var Ce=e=>ke(X({},"__esModule",{value:!0}),e);var Ee={};ye(Ee,{apply:()=>Te,inject:()=>Se});module.exports=Ce(Ee);var R=require("react");var N=require("react");var q={ACCOUNT_REMOVED:["\uC0AD\uC81C\uB41C \uACC4\uC815\uC774\uC5D0\uC694. account use <id>\uB85C \uB2E4\uC2DC \uC120\uD0DD\uD558\uAC70\uB098 account reset\uC73C\uB85C \uD504\uB85C\uD544 \uAE30\uBCF8\uAC12\uC744 \uD655\uC778\uD558\uC138\uC694.","Account removed. Select with account use <id> or return to the profile with account reset."],KEYRING_SIZE:["\uC778\uC99D \uC815\uBCF4\uAC00 \uD0A4\uB9C1 \uC800\uC7A5 \uD55C\uB3C4\uB97C \uCD08\uACFC\uD588\uC5B4\uC694.","The registration exceeds keyring storage limits."],BROWSER_FAILED:["\uBE0C\uB77C\uC6B0\uC800\uB97C \uC5F4\uC9C0 \uBABB\uD588\uC5B4\uC694. \uC2E4\uD589 \uC635\uC158 \uC5C6\uC774 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Cannot launch the browser. Retry login without a browser flag."],INVALID_MODEL_OPTIONS:["\uBAA8\uB378\uC758 \uCEE8\uD14D\uC2A4\uD2B8 \uD55C\uB3C4\uC640 \uC9C0\uC6D0 \uCD94\uB860 \uC218\uC900\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the model context limit and supported reasoning levels."],TASK_ACTIVE:["\uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC774 \uB05D\uB09C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Wait for active tasks to finish and try again."],SWITCH_UNAVAILABLE:["\uD504\uB85C\uD544 \uC124\uC815 \uD3B8\uC9D1\uAE30\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC5B4\uC694.","The profile editor is unavailable."],INVALID_ALIAS:["\uBCC4\uCE6D\uC740 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Use a label of up to 48 characters."],ACCOUNT_EXISTS:["\uC774\uBBF8 \uB4F1\uB85D\uB41C ID\uC608\uC694. \uBAA9\uB85D\uC5D0\uC11C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","This ID is registered. Sign in again from the list."],INVALID_ACCOUNT:["\uACC4\uC815 ID\uC640 \uD504\uB85C\uD544 \uC124\uC815\uC744 \uD655\uC778\uD558\uC138\uC694. \uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uB294 \uC601\uBB38 \uC18C\uBB38\uC790, \uC22B\uC790, \uD558\uC774\uD508\uC744 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Check the profile and account ID. Start with a lowercase letter and use up to 48 lowercase letters, digits or hyphens."],INVALID_MODE:["\uD558\uB124\uC2A4\uC758 \uD50C\uB7EC\uADF8\uC778 \uBAA8\uB4DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check the plugin mode in this profile."],LOGIN_TIMEOUT:["\uC2B9\uC778 \uC2DC\uAC04\uC774 \uC9C0\uB098\uC11C \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD574\uC57C \uD574\uC694.","Sign-in timed out. Start again."],LOGIN_CANCELLED:["\uB85C\uADF8\uC778\uC774 \uCDE8\uC18C\uB410\uC5B4\uC694. \uD544\uC694\uD560 \uB54C \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Sign-in cancelled. Start again when ready."],ALREADY_CONNECTED:["\uC774\uBBF8 \uC5F0\uACB0\uB410\uC5B4\uC694. \uC0C1\uD0DC\uB97C \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Already connected. Refresh status."],CONSENT_INCOMPLETE:["\uC2B9\uC778\uC774 \uC644\uB8CC\uB418\uC9C0 \uC54A\uC558\uC5B4\uC694. \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC120\uD0DD\uACFC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Finish consent for the intended workspace."],SESSION_CHANGED:["\uACC4\uC815 \uC0C1\uD0DC\uAC00 \uBCC0\uACBD\uB410\uC5B4\uC694. \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Account changed. Refresh status."],SESSION_BUSY:["\uB2E4\uB978 \uC791\uC5C5\uC774 \uC138\uC158\uC744 \uC0AC\uC6A9 \uC911\uC774\uC5D0\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Session in use. Wait and retry."],LOGIN_REQUIRED:["ChatGPT\uC5D0 \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in to ChatGPT."],ACCOUNT_MISMATCH:["\uB4F1\uB85D\uB41C \uACC4\uC815\uC73C\uB85C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in with the previously registered account."],INVALID_CLIENT:["\uB4F1\uB85D\uC774 \uC720\uD6A8\uD558\uC9C0 \uC54A\uC544\uC694. \uACC4\uC815 \uC5F0\uACB0\uC744 \uCD08\uAE30\uD654\uD55C \uB4A4 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid registration. Forget the account and sign in again."],EXCHANGE_FAILED:["\uC778\uC99D \uCF54\uB4DC \uAD50\uD658 \uC2E4\uD328. \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD558\uC138\uC694.","Code exchange failed. Restart sign-in."],REFRESH_FAILED:["\uC138\uC158 \uAC31\uC2E0 \uC2E4\uD328. \uB124\uD2B8\uC6CC\uD06C \uD655\uC778 \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Refresh failed. Check connectivity and retry."],REVOCATION_UNCONFIRMED:["ChatGPT \uC124\uC815\uC5D0\uC11C \uC571 \uC5F0\uACB0 \uD574\uC81C\uB97C \uD655\uC778\uD558\uC138\uC694.","Check revocation in ChatGPT settings."],TOKEN_INVALID:["\uC778\uC99D \uC751\uB2F5\uC774 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC544\uC694. \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid token response. Sign in again."],PLAN_NOT_GRANTED:["\uACC4\uC815\uC758 \uD50C\uB79C \uC0AC\uC6A9 \uAD8C\uD55C\uACFC \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC815\uCC45\uC744 \uD655\uC778\uD558\uC138\uC694.","Check plan permission and workspace policy."],IDENTITY:["\uACC4\uC815 \uAC80\uC99D \uC2E4\uD328. \uC2DC\uC2A4\uD15C \uC2DC\uAC01\uACFC \uB85C\uADF8\uC778 \uACC4\uC815\uC744 \uD655\uC778\uD558\uC138\uC694.","Identity check failed. Check the system clock and account."],VAULT_INVALID:["\uC800\uC7A5\uB41C \uB4F1\uB85D \uC815\uBCF4\uB97C \uC77D\uC744 \uC218 \uC5C6\uC5B4\uC694. \uD0A4\uB9C1\uACFC \uD30C\uC77C \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check keyring data and directory permissions."],HOST_ID:["\uD638\uC2A4\uD2B8 ID \uD30C\uC77C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the host ID file."],KEYRING:["\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1\uC744 \uC7A0\uAE08 \uD574\uC81C\uD558\uACE0 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Unlock the OS keyring and retry."],TRANSPORT:["\uB124\uD2B8\uC6CC\uD06C \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Check network connectivity."],TIMEOUT:["\uC694\uCCAD \uC2DC\uAC04\uC774 \uCD08\uACFC\uB410\uC5B4\uC694. \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Request timed out. Check connectivity."],AUTH:["\uC778\uC99D \uC0C1\uD0DC\uC640 \uACC4\uC815 \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check sign-in and account permissions."],RATE_LIMIT:["\uC0AC\uC6A9 \uD55C\uB3C4\uB97C \uD655\uC778\uD558\uACE0 \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Check usage limits and retry later."],SERVER:["\uBAA8\uB378 \uC11C\uBE44\uC2A4\uAC00 \uC77C\uC2DC\uC801\uC73C\uB85C \uC751\uB2F5\uD558\uC9C0 \uC54A\uC544\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Service unavailable. Retry later."],INVALID_CATALOG:["\uBAA8\uB378 \uBAA9\uB85D \uD615\uC2DD\uC774 \uB2EC\uB77C\uC84C\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uC5C5\uB370\uC774\uD2B8\uB97C \uD655\uC778\uD558\uC138\uC694.","Invalid catalog. Check plugin updates."],NO_MODELS:["\uD45C\uC2DC \uAC00\uB2A5\uD55C \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C\uC744 \uD655\uC778\uD558\uC138\uC694.","No visible models. Check plan access."],UNKNOWN_MODEL:["\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD55C \uB4A4 \uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378\uC744 \uC120\uD0DD\uD558\uC138\uC694.","Sync models and choose an available ID."],SIGN_IN:["\uACC4\uC815\uACFC \uC2B9\uC778 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uACE0 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Check consent and retry sign-in."],STALE:["\uC774\uC804 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD45C\uC2DC\uD558\uACE0 \uC788\uC5B4\uC694. \uB2E4\uC2DC \uB3D9\uAE30\uD654\uD558\uC138\uC694.","Showing cached models. Sync again."],MISMATCH:["\uD14C\uC2A4\uD2B8 \uC751\uB2F5\uC774 \uC77C\uCE58\uD558\uC9C0 \uC54A\uC544\uC694. \uC120\uD0DD\uD55C \uBAA8\uB378\uC744 \uD655\uC778\uD558\uC138\uC694.","Unexpected test response. Check the selected model."],STREAM_CLOSED:["\uC751\uB2F5\uC774 \uC911\uB2E8\uB410\uC5B4\uC694. \uC7AC\uC2DC\uB3C4 \uC804\uC5D0 \uC2E4\uD589 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Stream ended early. Review results before retrying."],MALFORMED_RESPONSE:["\uC751\uB2F5 \uD615\uC2DD\uC744 \uD655\uC778\uD560 \uC218 \uC5C6\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uBC84\uC804\uC744 \uD655\uC778\uD558\uC138\uC694.","Malformed response. Check plugin compatibility."],UNAVAILABLE:["\uD558\uB124\uC2A4\uC758 \uACC4\uC815 \uBAA8\uB4DC\uC640 \uC124\uCE58 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check Harness installation and account mode."],POPUP:["\uD31D\uC5C5\uC744 \uD5C8\uC6A9\uD55C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Allow pop-ups and retry."],INVALID_REQUEST:["\uC694\uCCAD \uC635\uC158\uACFC \uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC744 \uD655\uC778\uD558\uC138\uC694.","Check request options and active operations."],CONTENT_REFUSED:["\uBAA8\uB378\uC774 \uC751\uB2F5\uC744 \uAC70\uC808\uD588\uC5B4\uC694. \uC694\uCCAD\uC744 \uD655\uC778\uD558\uC138\uC694.","The model declined. Review the request."],EMPTY_RESPONSE:["\uD45C\uC2DC\uD560 \uC751\uB2F5\uC774 \uC5C6\uC5B4\uC694. \uBAA8\uB378 \uC9C0\uC6D0 \uBC94\uC704\uB97C \uD655\uC778\uD558\uC138\uC694.","No output. Check model capabilities."],INVALID_RESPONSE:["\uBAA8\uB378 \uC751\uB2F5 \uC2E4\uD328. \uC791\uC5C5 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Model response failed. Review the result."],UNSUPPORTED_CONTENT:["\uC9C0\uC6D0\uD558\uB294 \uC785\uB825 \uD615\uC2DD\uC744 \uD655\uC778\uD558\uC138\uC694.","Check supported input formats."],UNKNOWN:["\uC5F0\uACB0 \uC9C4\uB2E8\uC744 \uC2E4\uD589\uD558\uACE0 \uD558\uB124\uC2A4 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Run diagnostics and check Harness."]};function z(e,t="UNKNOWN"){if(e instanceof Error){if(e.name==="TimeoutError")return"TIMEOUT";for(let d of["code"in e?e.code:void 0,e.message])if(typeof d=="string"&&Object.hasOwn(q,d))return d}return t}async function H(e,t="",d,o="",i="",c="",h=!1){let u=await fetch("./chatgpt-connect/settings",{method:"POST",signal:d,headers:{"x-chatgpt-connect":"1","x-connect-action":e,"x-connect-account":o,"x-connect-model":encodeURIComponent(t),"x-connect-target":i,...e==="configure"?{"x-connect-options":c}:{"x-connect-label":encodeURIComponent(c)},"x-connect-list":h?"1":"0"},cache:"no-store",redirect:"error"});if(u.status===404||!u.headers.get("content-type")?.includes("application/json"))throw Error("UNAVAILABLE");let C=await u.json();if(!u.ok)throw Error(C.error||"HOST");return C}var $="dsh-chatgpt-connect.language";function xe(){try{let e=localStorage.getItem($);if(e)return e==="ko"}catch{}return navigator.language.startsWith("ko")}function oe(e){let[t,d]=(0,N.useState)(xe),[o,i]=(0,N.useState)(),[c,h]=(0,N.useState)(),[u,C]=(0,N.useState)(""),[b,T]=(0,N.useState)(""),[w,n]=(0,N.useState)(""),[x,l]=(0,N.useState)(""),[A,S]=(0,N.useState)(""),[O,U]=(0,N.useState)(!e),[g,G]=(0,N.useState)(!1),r=(0,N.useRef)(0),E=(0,N.useRef)(!1),P=(0,N.useRef)(null),V=(0,N.useRef)(0),K=(0,N.useRef)(null),ge=(p,I)=>t?p:I,Z=o?.models.find(p=>p.id===x)??o?.models.find(p=>p.id===o.prefs?.recent[0])??o?.models[0],Y=o?.connected,J=o?.pending,ee=o?.models.filter(p=>(p.name+" "+p.id).toLowerCase().includes(A.trim().toLowerCase()))??[],te=p=>{if(o?.prefs?.favorites.includes(p))return-1;let I=o?.prefs?.recent.indexOf(p)??-1;return I<0?10:I};ee.sort((p,I)=>te(p.id)-te(I.id));let me=b||o?.error;async function Q(p,I=!1,M="",j=""){if(I&&E.current)return;P.current?.abort();let L=new AbortController;P.current=L,E.current=!0;let _=++r.current;I||(h(void 0),C(p),n(""));let D=null;try{if(p==="cancel"&&(K.current?.close(),K.current=null),["login","add","reconnect"].includes(p)){if(D=window.open("about:blank","_blank"),!D)throw Error("POPUP");D.opener=null,K.current=D}let v=await H(p,p==="test"?Z?.id:["favorite","unfavorite","recent","configure"].includes(p)?M:"",L.signal,o?.accountId,["favorite","unfavorite","recent","configure"].includes(p)?"":M,j,g||p==="accounts");if(v.switched){let fe=v.switched;for(let ne=0;ne<12;ne++){if(L.signal.aborted)return;try{let F=await H("status","",L.signal,"","","",!0);if(F.accountId===fe){v=F;break}}catch{}await new Promise(F=>setTimeout(F,250))}if(v.switched)throw Error("SESSION_CHANGED")}if(_!==r.current){D?.close();return}if(V.current=0,D&&(v.url&&new URL(v.url).origin==="https://auth.openai.com"?D.location.replace(v.url):D.close()),delete v.url,p==="accounts"&&G(!0),v.adding&&o&&(p==="add"||p==="reconnect")){i({...o,pending:!0,adding:v.adding,error:void 0}),T("");return}if(o&&v.accountId!==o.accountId&&p!=="doctor"&&(S(""),l(""),n(""),h(void 0)),p==="doctor"){h(v.report),T("");return}(!I||o?.connected!==v.connected)&&h(void 0),i(v),(!I||v.error||!["REVOCATION_UNCONFIRMED","MISMATCH"].includes(b))&&T(v.revoked===!1?"REVOCATION_UNCONFIRMED":v.verified===!1?"MISMATCH":""),I&&o?.connected!==v.connected&&(n(""),S(""),l(""),T("")),v.verified&&n("verified"),p==="sync"&&!v.error&&n("synced"),(p==="logout"||p==="forget")&&(S(""),l(""))}catch(v){D?.close(),_===r.current&&(V.current++,T(z(v)))}finally{_===r.current&&(P.current=null,C(""),E.current=!1)}}return(0,N.useEffect)(()=>(O&&Q("status"),()=>{r.current++,P.current?.abort(),E.current=!1}),[O]),(0,N.useEffect)(()=>{if(u||!O)return;let p=!1,I;function M(){if(p||document.hidden)return;let _=V.current?Math.min(12e4,5e3*2**Math.min(5,V.current-1)):J?1500:Y?Math.max(5e3,Math.min(6e4,(o?.expires??1/0)-Date.now()-12e4)):3e4;I=setTimeout(j,_)}async function j(){p||document.hidden||(clearTimeout(I),await Q("status",!0),M())}function L(){clearTimeout(I),!document.hidden&&!E.current&&j()}return M(),document.addEventListener("visibilitychange",L),()=>{p=!0,clearTimeout(I),document.removeEventListener("visibilitychange",L)}},[J,u,O,Y,o?.expires,o?.accountId,g,b]),{t:ge,managing:g,manage:G,state:o,ko:t,language:d,disabled:!!u,active:Y,pending:J,busy:u,run:Q,expanded:O,expand:U,notice:w,errorCode:me,query:A,filter:S,list:ee,selected:Z,choose:l,tell:n,report:c}}var s=require("react/jsx-runtime");function ie({account:e,t,ko:d,disabled:o,state:i}){let[c,h]=(0,R.useState)(7),[u,C]=(0,R.useState)(!1),[b,T]=(0,R.useState)(),[w,n]=(0,R.useState)(!1),[x,l]=(0,R.useState)(!1),A=(0,R.useRef)(null),S=r=>r.toLocaleString(d?"ko-KR":"en-US");async function O(r=!1){A.current?.abort();let E=new AbortController;A.current=E,n(!0),l(!1);try{let P=await H(r?"clear-usage":"usage","",E.signal,e,String(c));E.signal.aborted||T(P)}catch{E.signal.aborted||(T(void 0),l(!0))}finally{E.signal.aborted||n(!1)}}(0,R.useEffect)(()=>{if(!u)return;O();let r=setInterval(()=>{!document.hidden&&!A.current?.signal.aborted&&!U.current&&O()},6e4);return()=>{clearInterval(r),A.current?.abort()}},[u,c,i?.verified]);let U=(0,R.useRef)(!1),g=b?.totals,G=Math.max(1,...b?.daily.map(r=>r.total)??[]);return(0,s.jsxs)("details",{className:"cg-card cg-usage",onToggle:r=>C(r.currentTarget.open),children:[(0,s.jsx)("summary",{children:t("\uB85C\uCEEC \uC0AC\uC6A9\uB7C9","Local usage")}),(0,s.jsxs)("div",{className:"cg-row",children:[(0,s.jsx)("div",{className:"cg-lang",children:[1,7,30].map(r=>(0,s.jsx)("button",{disabled:w,"aria-pressed":r===c,onClick:()=>{r!==c&&(T(void 0),h(r))},children:r===1?t("\uC624\uB298","Today"):t(r+"\uC77C",r+" days")},r))}),(0,s.jsx)("button",{className:"cg-link",disabled:w||o,onClick:()=>{O()},children:t("\uC0AC\uC6A9\uB7C9 \uC0C8\uB85C\uACE0\uCE68","Refresh usage")})]}),(0,s.jsx)("p",{className:"cg-muted",children:t("\uC774 \uAE30\uAE30\uC758 \uD604\uC7AC \uACC4\uC815\uC5D0\uC11C \uD50C\uB7EC\uADF8\uC778\uC774 \uBCF4\uB0B8 \uC694\uCCAD\uB9CC \uC9D1\uACC4\uD574\uC694. \uAD6C\uB3C5 \uC794\uC5EC\uB7C9\uC740 \uD45C\uC2DC\uB418\uC9C0 \uC54A\uC544\uC694.","Only plugin requests for this registration on this device. Plan balance is unavailable.")}),x&&(0,s.jsx)("p",{role:"alert",children:t("\uC0AC\uC6A9\uB7C9\uC744 \uC77D\uC9C0 \uBABB\uD588\uC5B4\uC694. \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Usage unavailable. Please retry.")}),w&&!b&&(0,s.jsx)("p",{role:"status",children:t("\uBD88\uB7EC\uC624\uB294 \uC911\u2026","Loading\u2026")}),b&&g&&(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)("small",{children:[b.from," \u2013 ",b.through," UTC"]}),g.requests===0?(0,s.jsx)("p",{children:t("\uC774 \uAE30\uAC04\uC758 \uC694\uCCAD\uC774 \uC5C6\uC5B4\uC694.","No requests in this period.")}):(0,s.jsxs)(s.Fragment,{children:[(0,s.jsx)("div",{className:"cg-metrics",children:[[t("\uCD1D \uD1A0\uD070","Total tokens"),S(g.total)],[t("\uC694\uCCAD","Requests"),S(g.requests)],[t("\uC785\uB825 \uCE90\uC2DC \uBE44\uC728","Cached input"),g.input+g.cached?Math.round(100*g.cached/(g.input+g.cached))+"%":"\u2014"],[t("\uD3C9\uADE0 \uC18C\uC694 \uC2DC\uAC04","Avg duration"),(g.elapsed/g.requests/1e3).toFixed(2)+" s"]].map(([r,E])=>(0,s.jsxs)("div",{children:[(0,s.jsx)("small",{children:r}),(0,s.jsx)("b",{children:E})]},r))}),g.reported<g.requests&&(0,s.jsx)("p",{role:"status",children:t(`${g.requests-g.reported}\uAC74\uC740 \uD1A0\uD070 \uC815\uBCF4\uAC00 \uC5C6\uC5B4 \uD569\uACC4\uC5D0\uC11C \uC81C\uC678\uD588\uC5B4\uC694.`,`Token counts unavailable for ${g.requests-g.reported} requests.`)}),(0,s.jsxs)("p",{children:[t("\uC77C\uBC18 \uC785\uB825","Uncached input")," ",S(g.input)," \xB7"," ",t("\uCE90\uC2DC \uC785\uB825","Cached input tokens")," ",S(g.cached)," \xB7"," ",t("\uCD9C\uB825","Output")," ",S(g.output)," (",t("\uCD94\uB860 \uD3EC\uD568","includes reasoning")," ",S(g.reasoning),")"]}),(0,s.jsxs)("p",{className:"cg-muted",children:[t("\uC644\uB8CC","Completed")," ",g.completed," \xB7 ",t("\uC2E4\uD328","Failed")," ",g.failed," \xB7 ",t("\uCDE8\uC18C","Cancelled")," ",g.cancelled," \xB7"," ",t("\uC694\uCCAD \uC81C\uD55C","Rate limited")," ",g.limited]}),c>1&&(0,s.jsxs)("details",{children:[(0,s.jsx)("summary",{children:t("\uC77C\uBCC4 \uD1A0\uD070","Daily tokens")}),(0,s.jsx)("div",{className:"cg-days",children:b.daily.map(r=>(0,s.jsxs)("div",{children:[(0,s.jsx)("span",{children:r.day.slice(5)}),(0,s.jsx)("progress",{max:G,value:r.total,"aria-label":r.day}),(0,s.jsx)("span",{children:S(r.total)})]},r.day))})]}),(0,s.jsx)("strong",{children:t("\uBAA8\uB378\uBCC4 \uC0AC\uC6A9\uB7C9","By model")}),b.models.map(r=>(0,s.jsxs)("div",{className:"cg-row",children:[(0,s.jsx)("span",{children:r.model}),(0,s.jsxs)("b",{children:[t(S(r.requests)+"\uAC74",S(r.requests)+" req")," ","\xB7 ",S(r.total)," ",t("\uD1A0\uD070","tokens")]})]},r.model))]}),(0,s.jsxs)("div",{className:"cg-row",children:[(0,s.jsx)("small",{children:t("\uCD5C\uB300 30\uC77C \uBCF4\uAD00","30-day history")}),(0,s.jsx)("button",{className:"cg-link",disabled:w||o,onClick:async()=>{if(confirm(t("\uC774 \uACC4\uC815\uC758 \uBAA8\uB4E0 \uAE30\uAC04 \uB85C\uCEEC \uC0AC\uC6A9\uB7C9\uC744 \uC0AD\uC81C\uD560\uAE4C\uC694?","Clear all local usage history for this registration?"))){U.current=!0;try{await O(!0)}finally{U.current=!1}}},children:t("\uC0AC\uC6A9\uB7C9 \uAE30\uB85D \uC0AD\uC81C","Clear history")})]})]})]})}var W=require("react"),m=require("react/jsx-runtime");function ae({t:e,state:t,managing:d,manage:o,run:i,disabled:c,pending:h}){let[u,C]=(0,W.useState)(""),[b,T]=(0,W.useState)(""),[w,n]=(0,W.useState)(""),x=c||h;return t?(0,m.jsxs)("div",{className:"cg-card cg-dashboard",children:[(0,m.jsxs)("div",{className:"cg-row",children:[(0,m.jsx)("strong",{children:e("\uD504\uB85C\uD544 \uACC4\uC815","Profile accounts")}),(0,m.jsx)("button",{"aria-expanded":d,disabled:x,onClick:()=>d?o(!1):i("accounts"),children:d?e("\uBAA9\uB85D \uB2EB\uAE30","Hide accounts"):e("\uACC4\uC815 \uCD94\uAC00 \uBC0F \uC804\uD658","Add or switch accounts")})]}),d&&(0,m.jsxs)(m.Fragment,{children:[(0,m.jsx)("p",{className:"cg-muted",children:e("\uC804\uD658\uD558\uBA74 \uC774 \uD504\uB85C\uD544\uC758 \uAE30\uBCF8 \uACC4\uC815\uC774 \uBC14\uB00C\uC5B4\uC694. \uB2E4\uB978 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uC5D0\uC11C\uB294 \uC0C8 \uCC44\uD305\uC744 \uC2DC\uC791\uD558\uC138\uC694.","Switching saves this profile\u2019s default. Start a new chat when changing workspaces.")}),t.accounts?.map(l=>{let A=l.id===t.accountId;return(0,m.jsxs)("div",{className:"cg-entry","data-current":A,children:[(0,m.jsxs)("div",{className:"cg-row",children:[(0,m.jsx)("b",{children:l.alias||l.id}),A&&(0,m.jsx)("span",{className:"cg-recent",children:e("\uC0AC\uC6A9 \uC911","Active")})]}),(0,m.jsx)("div",{className:"cg-muted",children:[l.alias&&l.id,l.account,l.business&&"Business",!l.connected&&e("\uB85C\uADF8\uC778 \uD544\uC694","Sign-in required")].filter(Boolean).join(" \xB7 ")}),b===l.id?(0,m.jsxs)("form",{className:"cg-actions",onSubmit:S=>{S.preventDefault(),i("rename",!1,l.id,w),T("")},children:[(0,m.jsx)("input",{"aria-label":e("\uBCC4\uCE6D","Alias"),maxLength:48,value:w,onChange:S=>n(S.target.value)}),(0,m.jsx)("button",{disabled:x,children:e("\uC800\uC7A5","Save")}),(0,m.jsx)("button",{type:"button",onClick:()=>T(""),children:e("\uCDE8\uC18C","Cancel")})]}):(0,m.jsxs)("div",{className:"cg-actions",children:[!A&&(l.connected?(0,m.jsx)("button",{className:"cg-main",disabled:x,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uD504\uB85C\uD544 \uAE30\uBCF8\uAC12\uC73C\uB85C \uC124\uC815\uD560\uAE4C\uC694? \uAE30\uC874 \uB300\uD654\uC5D0\uB294 \uB2E4\uB978 \uACC4\uC815\uC758 \uB0B4\uC6A9\uC774 \uD3EC\uD568\uB420 \uC218 \uC788\uC5B4\uC694.","Switch this profile to this account? Existing chats may contain another account\u2019s data.")+`
`+l.id)&&i("switch",!1,l.id)},children:e("\uC804\uD658","Switch")}):(0,m.jsx)("button",{disabled:x,onClick:()=>i("reconnect",!1,l.id),children:e("\uB2E4\uC2DC \uB85C\uADF8\uC778","Sign in again")})),(0,m.jsx)("button",{disabled:x,onClick:()=>{n(l.alias),T(l.id)},children:e("\uBCC4\uCE6D \uD3B8\uC9D1","Edit alias")}),!A&&(0,m.jsx)("button",{disabled:x,className:"cg-link",onClick:()=>{confirm(e("\uC774 \uB4F1\uB85D\uC744 \uC0AD\uC81C\uD558\uBA74 \uACF5\uC720 \uC911\uC778 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uB429\uB2C8\uB2E4.","Removing this registration signs out every profile sharing it.")+`
`+l.id)&&i("remove",!1,l.id)},children:e("\uC0AD\uC81C","Remove")})]})]},l.id)}),(0,m.jsxs)("form",{className:"cg-actions",onSubmit:l=>{l.preventDefault(),i("add",!1,u)},children:[(0,m.jsx)("input",{value:u,pattern:"[a-z][a-z0-9\\-]{0,47}",required:!0,maxLength:48,onChange:l=>C(l.target.value),"aria-label":e("\uC0C8 \uACC4\uC815 ID","New account ID"),placeholder:e("\uC0C8 \uACC4\uC815 ID (\uC608: personal)","New ID (e.g. personal)")}),(0,m.jsx)("button",{disabled:x||!u||u===t.accountId,children:e("\uACC4\uC815 \uCD94\uAC00","Add account")})]}),(0,m.jsx)("p",{className:"cg-muted",children:e("\uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uACE0 \uC601\uBB38 \uC18C\uBB38\uC790\xB7\uC22B\uC790\xB7\uD558\uC774\uD508\uB9CC \uC0AC\uC6A9\uD558\uC138\uC694. \uB85C\uADF8\uC778\uD574\uB3C4 \uC790\uB3D9 \uC804\uD658\uB418\uC9C0 \uC54A\uC544\uC694.","Use lowercase letters, numbers and hyphens, starting with a letter. Adding an account keeps the current one active.")})]})]}):null}var y=require("react/jsx-runtime");function ce({t:e,state:t,ko:d,pending:o,active:i,errorCode:c,disabled:h,run:u}){let C=o?e("\uC2B9\uC778 \uB300\uAE30 \uC911","Awaiting approval"):i?e("\uC5F0\uACB0\uB428","Connected"):t?e("\uC5F0\uACB0 \uC548 \uB428","Disconnected"):c?e("\uD655\uC778 \uBD88\uAC00","Unavailable"):e("\uD655\uC778 \uC911","Checking");return(0,y.jsxs)("div",{className:"cg-card",children:[(0,y.jsxs)("div",{className:"cg-row",children:[(0,y.jsxs)("span",{className:"cg-status","data-tone":o?"waiting":i?"on":"off",children:[(0,y.jsx)("i",{}),C]}),(0,y.jsx)("button",{className:"cg-link",disabled:h,onClick:()=>u("status"),children:e("\uC0C1\uD0DC \uD655\uC778","Refresh status")})]}),t?.accountId&&(0,y.jsxs)("div",{className:"cg-muted",children:[e("\uACC4\uC815 ID","Account ID")," \xB7 ",(0,y.jsx)("b",{children:t.accountId})]}),i&&t?(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)("div",{className:"cg-account",children:t.prefs?.alias||t.account||e("ChatGPT \uACC4\uC815","ChatGPT account")}),(0,y.jsxs)("div",{className:"cg-muted",children:[t.business?"ChatGPT Business":e("\uD50C\uB79C \uC0AC\uC6A9 \uC2B9\uC778\uB428","Plan access granted")," ","\xB7 ",e("\uC790\uB3D9 \uAC31\uC2E0","Auto-refresh")]}),t.expires&&(0,y.jsxs)("div",{className:"cg-muted",children:[e("\uD1A0\uD070 \uB9CC\uB8CC","Token expires")," ",new Date(t.expires).toLocaleString(d?"ko-KR":"en-US")]})]}):(0,y.jsx)("p",{children:o?e("\uC0C8 \uD0ED\uC5D0\uC11C \uB85C\uADF8\uC778\uD558\uACE0 \uC0AC\uC6A9\uD560 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.","Complete sign-in and select your workspace in the new tab."):e("ChatGPT \uD50C\uB79C\uC73C\uB85C \uD558\uB124\uC2A4\uC5D0\uC11C GPT\uB97C \uC0AC\uC6A9\uD558\uC138\uC694. \uC694\uCCAD\uC740 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD558\uBA70 ChatGPT \uC124\uC815\uC5D0\uC11C \uAD00\uB9AC\uD560 \uC218 \uC788\uC5B4\uC694.","Use your ChatGPT plan in Harness. Requests use your allowance or credits. Manage access in ChatGPT settings.")}),t?.adding&&(0,y.jsxs)("p",{children:[e("\uC2B9\uC778 \uB300\uAE30 \uC911\uC778 \uACC4\uC815","Waiting for consent for")," \xB7 ",t.adding]}),(0,y.jsxs)("div",{className:"cg-actions",children:[o?(0,y.jsx)("button",{onClick:()=>u("cancel"),disabled:h,children:e("\uB85C\uADF8\uC778 \uCDE8\uC18C","Cancel sign-in")}):i?(0,y.jsx)("button",{disabled:h,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uACF5\uC720\uD558\uB294 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uD560\uAE4C\uC694?","Sign out of this account in all profiles that use it?"))&&u("logout")},children:e("\uB85C\uADF8\uC544\uC6C3","Sign out")}):(0,y.jsx)("button",{disabled:h||!t,className:"cg-main",onClick:()=>u("login"),children:e("ChatGPT\uB85C \uACC4\uC18D\uD558\uAE30","Continue with ChatGPT")}),(i||t?.registered)&&!o&&(0,y.jsx)("button",{disabled:h,className:"cg-link",onClick:()=>{confirm(e("\uC800\uC7A5\uD55C \uACC4\uC815 \uC5F0\uACB0\uC744 \uC9C0\uC6B8\uAE4C\uC694? \uB2E4\uC74C \uB85C\uADF8\uC778\uC5D0\uC11C \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uB2E4\uC2DC \uC120\uD0DD\uD560 \uC218 \uC788\uC5B4\uC694.","Forget this registration and sign out? You can select another workspace next time."))&&u("forget")},children:e("\uACC4\uC815 \uC5F0\uACB0 \uCD08\uAE30\uD654","Forget account")})]})]})}var a=require("react/jsx-runtime");function se({t:e,state:t,ko:d,active:o,disabled:i,run:c,query:h,filter:u,list:C,selected:b,choose:T,tell:w}){return t?(0,a.jsxs)(a.Fragment,{children:[" ",o&&(0,a.jsxs)(a.Fragment,{children:[(0,a.jsxs)("div",{className:"cg-row",children:[(0,a.jsxs)("strong",{children:[e("\uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378","Available models")," \xB7"," ",t.models.length]}),(0,a.jsx)("button",{disabled:i,onClick:()=>c("sync"),children:e("\uB3D9\uAE30\uD654","Sync models")})]}),t.updated&&(0,a.jsxs)("div",{className:"cg-muted",children:[e("\uCD5C\uADFC \uB3D9\uAE30\uD654","Last synced")," ",new Date(t.updated).toLocaleString(d?"ko-KR":"en-US")]}),t.models.length>0?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)("input",{value:h,type:"search","aria-label":e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),placeholder:e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),onChange:n=>u(n.target.value)}),(0,a.jsx)("p",{className:"cg-muted",children:e("\uC990\uACA8\uCC3E\uAE30\uC640 \uCD5C\uADFC \uBAA8\uB378\uC744 \uBA3C\uC800 \uD45C\uC2DC\uD574\uC694. \uBAA8\uB378 \uC774\uB984\uC744 \uB204\uB974\uBA74 \uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uB300\uC0C1\uC73C\uB85C \uC120\uD0DD\uB3FC\uC694.","Favorites and recent models appear first. Select a name to use it for testing.")}),(0,a.jsxs)("div",{className:"cg-list",children:[C.map(n=>(0,a.jsxs)("div",{children:[(0,a.jsxs)("div",{className:"cg-row",children:[(0,a.jsx)("button",{disabled:i,className:"cg-model",onClick:()=>{T(n.id),w(""),c("recent",!1,n.id)},children:(0,a.jsx)("b",{children:n.name})}),t.prefs?.recent.includes(n.id)&&(0,a.jsx)("small",{className:"cg-recent",children:e("\uCD5C\uADFC","Recent")}),(0,a.jsx)("button",{className:"cg-star",disabled:i,"aria-pressed":!!t.prefs?.favorites.includes(n.id),"aria-label":e("\uC990\uACA8\uCC3E\uAE30","Favorite")+" "+n.name,onClick:()=>c(t.prefs?.favorites.includes(n.id)?"unfavorite":"favorite",!1,n.id,n.image?e("\uC774\uBBF8\uC9C0 \uC9C0\uC6D0","Images"):e("\uD14D\uC2A4\uD2B8 \uC804\uC6A9","Text only")),children:t.prefs?.favorites.includes(n.id)?"\u2605":"\u2606"})]}),(0,a.jsx)("div",{className:"cg-muted",children:[n.id,n.image?e("\uC774\uBBF8\uC9C0 \uC9C0\uC6D0","Images"):e("\uD14D\uC2A4\uD2B8 \uC804\uC6A9","Text only"),n.context?e(n.context.toLocaleString()+" \uD1A0\uD070",n.context.toLocaleString()+" tokens"):null,n.efforts.join(" / ")].filter(Boolean).join(" \xB7 ")}),(n.limit||n.efforts.length>0)&&(0,a.jsxs)("details",{className:"cg-tune",children:[(0,a.jsxs)("summary",{children:[e("\uBAA8\uB378 \uC124\uC815","Model settings"),n.cap||n.effort?" \xB7 "+e("\uC0AC\uC6A9\uC790 \uC9C0\uC815","Custom"):""]}),(0,a.jsxs)("form",{onSubmit:x=>{x.preventDefault();let l=new FormData(x.currentTarget);c("configure",!1,n.id,JSON.stringify({context:l.get("cap")?Number(l.get("cap")):void 0,effort:l.get("effort")||void 0}))},children:[n.limit&&(0,a.jsxs)("label",{children:[e("\uCEE8\uD14D\uC2A4\uD2B8 \uD55C\uB3C4","Context limit"),(0,a.jsx)("input",{name:"cap",type:"number",min:"1",max:n.limit,placeholder:String(n.limit),defaultValue:n.cap,disabled:i})]}),n.efforts.length>0&&(0,a.jsxs)("label",{children:[e("\uAE30\uBCF8 \uCD94\uB860 \uC218\uC900","Reasoning effort"),(0,a.jsxs)("select",{name:"effort",defaultValue:n.effort??"",disabled:i,children:[(0,a.jsxs)("option",{value:"",children:[e("\uBAA8\uB378 \uAE30\uBCF8\uAC12","Model default")," ",n.defaultEffort]}),n.efforts.map(x=>(0,a.jsx)("option",{value:x,children:x},x))]})]}),(0,a.jsx)("button",{type:"submit",disabled:i,children:e("\uC801\uC6A9","Apply")}),(0,a.jsx)("button",{type:"button",disabled:i,onClick:x=>{x.currentTarget.form?.reset(),c("configure",!1,n.id,"{}")},children:e("\uCD08\uAE30\uD654","Reset")})]},JSON.stringify([t.accountId,n]))]})]},n.id)),!C.length&&(0,a.jsx)("p",{children:e("\uAC80\uC0C9 \uACB0\uACFC\uAC00 \uC5C6\uC5B4\uC694.","No matching models.")})]}),(0,a.jsx)("strong",{children:e("\uBAA8\uB378 \uC751\uB2F5 \uD14C\uC2A4\uD2B8","Connection test")}),(0,a.jsx)("p",{className:"cg-muted",children:e("\uC694\uCCAD 1\uD68C\uAC00 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD574\uC694. \uAE30\uBCF8 \uBAA8\uB378\uC740 \uC720\uC9C0\uB3FC\uC694.","One short request uses plan allowance or credits. Your chat model stays unchanged.")}),(0,a.jsxs)("div",{className:"cg-actions",children:[(0,a.jsx)("select",{"aria-label":e("\uD14C\uC2A4\uD2B8 \uBAA8\uB378","Test model"),disabled:i,value:b?.id,onChange:n=>{T(n.target.value),w("")},children:t.models.map(n=>(0,a.jsx)("option",{value:n.id,children:n.name},n.id))}),(0,a.jsx)("button",{disabled:i,className:"cg-main",onClick:()=>{confirm(e("\uC120\uD0DD\uD55C \uBAA8\uB378\uC5D0 \uD14C\uC2A4\uD2B8 \uC694\uCCAD\uC744 \uD55C \uBC88 \uBCF4\uB0BC\uAE4C\uC694?","Send one test request to the selected model?"))&&c("test")},children:e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8","Test response")})]})]}):(0,a.jsx)("p",{children:e("\uC0AC\uC6A9\uD560 \uC218 \uC788\uB294 \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C \uAD8C\uD55C\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.","No models available. Check your plan access.")})]})]}):null}var re=require("react");var B={name:"@0disoft/dsh-chatgpt-connect",version:"0.15.0",type:"module",engines:{node:">=22.18",dsh:"0.2.2-rc.5 || 0.3.0-alpha.1"},scripts:{test:"node --test test/*.test.ts",check:"tsc --noEmit && node scripts/matrix.mjs",upgrades:"node scripts/upgrades.mjs","release:check":"node scripts/release.mjs","test:keyring":"node --test test/account.test.ts test/registry.test.ts","inspect:dsh":"node src/inspect.ts",build:"tsc -p tsconfig.build.json && node scripts/client.mjs",bundle:"npm run build && npm pack --ignore-scripts",smoke:"npm run bundle && node scripts/smoke.mjs",verify:"npm run check && npm test && npm run inspect:dsh && npm run smoke",auth:"node src/plugin/cli.ts",models:"node src/plugin/cli.ts models","test:web":"npm run bundle && node scripts/browser.mjs",lifecycle:"node scripts/lifecycle.mjs","verify:release":"npm run verify && npm run lifecycle && node scripts/browser.mjs",doctor:"node src/plugin/cli.ts doctor","test:model":"node src/plugin/cli.ts test",benchmark:"npm run build && node --expose-gc scripts/benchmark.mjs"},devDependencies:{"@deepseek-ai/dsh-authorization":"0.2.2-rc.5","@deepseek-ai/dsh-credentials":"0.2.2-rc.5","@deepseek-ai/dsh-llm":"0.2.2-rc.5","@types/node":"^24.19.5","@types/react":"^18.3.32",esbuild:"^0.28.2","playwright-core":"^1.66.0",prettier:"^3.10.2",typescript:"^7.0.2"},main:"./dist/index.js",files:["dist/*.js","cordis.patch.yml"],dsh:{bundle:{patch:"./cordis.patch.yml"},client:{platform:"web",inject:["@deepseek-ai/dsh-client-ui-settings","@deepseek-ai/dsh-client-ui-settings-models"]}},peerDependencies:{"@deepseek-ai/dsh-llm":"0.2.2-rc.5 || 0.3.0-alpha.1"},peerDependenciesMeta:{"@deepseek-ai/dsh-llm":{optional:!0}},dependencies:{"@napi-rs/keyring":"2.1.2","eventsource-parser":"4.1.3",jose:"6.3.1"},bin:{"dsh-chatgpt-connect":"./dist/cli.js"},exports:{".":"./dist/index.js","./client":"./dist/client.js","./package.json":"./package.json"},description:"Connect a ChatGPT account to DeepSeek Harness with browser sign-in, model discovery and streamed tool calls.",license:"MIT",author:"0disoft",repository:{type:"git",url:"git+https://github.com/0disoft/dsh-chatgpt-connect.git"},homepage:"https://github.com/0disoft/dsh-chatgpt-connect#readme",bugs:{url:"https://github.com/0disoft/dsh-chatgpt-connect/issues"},publishConfig:{access:"public",tag:"latest"},keywords:["dsh","deepseek-harness","chatgpt"]};var k=require("react/jsx-runtime");function de({t:e,errorCode:t,ko:d,notice:o,busy:i}){let c=t&&z(Error(t));return(0,k.jsx)("div",{"aria-live":"polite",children:c?(0,k.jsxs)("p",{className:"cg-alert",children:[(0,k.jsx)("b",{children:c})," \xB7 ",q[c][d?0:1]]}):o?(0,k.jsx)("p",{className:"cg-good",children:o==="verified"?e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uD1B5\uACFC","Response verified"):e("\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD588\uC5B4\uC694.","Models synced.")}):i?(0,k.jsx)("p",{children:e("\uCC98\uB9AC \uC911\u2026","Working\u2026")}):null})}function le({t:e,ko:t,disabled:d,run:o,pending:i,report:c}){let[h,u]=(0,re.useState)(""),C={installation:e("\uD50C\uB7EC\uADF8\uC778 \uC124\uCE58","Plugin installation"),compatibility:e("\uD558\uB124\uC2A4 \uC5F0\uB3D9","Harness integration"),provider:e("\uBAA8\uB378 \uACF5\uAE09\uC790 \uB4F1\uB85D","Provider registration"),keyring:e("\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1","OS keyring"),login:e("ChatGPT \uB85C\uADF8\uC778","ChatGPT sign-in"),models:e("\uBAA8\uB378 \uBAA9\uB85D","Model catalog")},b={ok:e("\uC815\uC0C1","Passed"),failed:e("\uD655\uC778 \uD544\uC694","Failed"),skipped:e("\uAC74\uB108\uB700","Skipped"),unknown:e("\uBBF8\uD655\uC778","Unknown"),configured:e("\uC124\uC815\uB428","Configured")};async function T(){try{await navigator.clipboard.writeText(JSON.stringify({version:B.version,...c},null,2)),u("ok")}catch{u("failed")}}return(0,k.jsxs)("div",{className:"cg-card",children:[(0,k.jsxs)("div",{className:"cg-row",children:[(0,k.jsx)("strong",{children:e("\uC5F0\uACB0 \uC9C4\uB2E8","Diagnostics")}),(0,k.jsx)("button",{disabled:d||i,onClick:()=>{u(""),o("doctor")},children:e("\uC9C4\uB2E8 \uC2E4\uD589","Run diagnostics")})]}),(0,k.jsx)("p",{className:"cg-muted",children:e("\uCD94\uB860 \uC694\uCCAD \uC5C6\uC774 \uC5F0\uACB0 \uC0C1\uD0DC\uC640 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD655\uC778\uD574\uC694.","Checks connectivity and model discovery without inference.")}),c&&(0,k.jsxs)("div",{"aria-live":"polite",children:[c.harness&&(0,k.jsxs)("small",{children:["DSH LLM ",c.harness.version," \xB7"," ",{verified:e("\uAC80\uC99D \uC644\uB8CC","Verified"),experimental:e("\uC2E4\uD5D8 \uC9C0\uC6D0","Experimental"),unverified:e("\uBBF8\uAC80\uC99D","Unverified"),unsupported:e("\uBBF8\uC9C0\uC6D0","Unsupported")}[c.harness.status]]}),Object.keys(C).map(w=>(0,k.jsxs)("div",{className:"cg-row cg-check",children:[(0,k.jsx)("span",{children:C[w]}),(0,k.jsxs)("span",{className:c.checks[w]==="ok"?"cg-good":c.checks[w]==="failed"?"cg-alert":"cg-muted",children:[b[c.checks[w]],w==="models"&&c.count!==void 0?" \xB7 "+c.count:""]})]},w)),c.error&&(0,k.jsxs)("p",{className:"cg-alert",children:[(0,k.jsx)("b",{children:c.error})," \xB7 ",q[c.error][t?0:1]]}),(0,k.jsxs)("div",{className:"cg-actions",children:[(0,k.jsx)("button",{onClick:T,children:e("\uC9C4\uB2E8 \uACB0\uACFC \uBCF5\uC0AC","Copy diagnostics")}),(0,k.jsx)("span",{role:"status",children:h==="ok"?e("\uBCF5\uC0AC\uD588\uC5B4\uC694.","Copied."):h==="failed"?e("\uD074\uB9BD\uBCF4\uB4DC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check clipboard permission."):null})]})]})]})}var pe=`.cgpc {
  display: grid;
  gap: 12px;
  min-width: 0;
  grid-template-columns: minmax(0, 1fr);
  padding: 6px 2px 24px;
  font-size: 14px;
  line-height: 1.5;
  color: inherit;
  overflow-wrap: anywhere;
}
.cgpc[data-compact="true"] {
  border-top: 1px solid #8884;
  margin-top: 20px;
  padding-top: 18px;
}
.cgpc strong {
  font-size: 16px;
  font-weight: 600;
}
.cgpc p {
  margin: 0;
}
.cgpc .cg-row,
.cgpc .cg-actions,
.cgpc .cg-lang,
.cgpc .cg-status {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
}
.cgpc .cg-row {
  justify-content: space-between;
}
.cgpc button,
.cgpc input,
.cgpc select {
  font: inherit;
  line-height: 1.4;
  border: 1px solid #8886;
  border-radius: 9px;
  background: transparent;
  color: inherit;
  padding: 8px 13px;
  min-width: 0;
  max-width: 100%;
}
.cgpc button {
  cursor: pointer;
  font-weight: 500;
}
.cgpc button:hover,
.cgpc button[aria-pressed="true"] {
  background: #8883;
}
.cgpc button:disabled {
  opacity: 0.5;
  cursor: wait;
}
.cgpc button.cg-main {
  background: #2862cb;
  color: white;
  border: 1px solid transparent;
}
.cgpc button.cg-main:hover {
  background: #2053b2;
}
.cgpc button.cg-link {
  background: none;
  border-color: transparent;
  padding: 4px 0;
  font-size: 13px;
  text-decoration: underline;
  text-underline-offset: 3px;
}
.cgpc .cg-lang {
  gap: 2px;
  border-radius: 9px;
  border: 1px solid #8885;
  padding: 2px;
}
.cgpc .cg-lang button {
  font-size: 12px;
  border: none;
  padding: 5px 10px;
  border-radius: 6px;
}
.cgpc .cg-card,
.cgpc .cg-list {
  border: 1px solid #8885;
  border-radius: 14px;
  padding: 15px 17px;
  background: #8881;
  display: grid;
  gap: 6px;
}
.cgpc .cg-list {
  max-height: 285px;
  overflow: auto;
  gap: 0;
  padding: 0;
  margin-bottom: 6px;
}
.cgpc .cg-list > div,
.cgpc .cg-list p {
  padding: 9px 16px;
}
.cgpc .cg-list > div + div {
  border-top: 1px solid #8884;
}
.cgpc .cg-status i {
  width: 9px;
  height: 9px;
  border-radius: 100%;
  background: #9297a1;
}
.cgpc .cg-status[data-tone="on"] i {
  background: #19b283;
}
.cgpc .cg-status[data-tone="waiting"] i {
  background: #de9e31;
}
.cgpc .cg-account {
  font-size: 18px;
  font-weight: 600;
}
.cgpc .cg-muted {
  font-size: 13px;
  opacity: 0.76;
}
.cgpc .cg-alert,
.cgpc .cg-good {
  padding: 10px 14px;
  background: #f5932220;
  border-inline-start: 3px solid #df972e;
  border-radius: 4px;
}
.cgpc .cg-good {
  background: #16ad8420;
  border-color: #16ad84;
}
.cgpc select {
  flex: 1 1 160px;
}
.cgpc option {
  background: Canvas;
  color: CanvasText;
}
.cgpc :focus-visible {
  outline: 2px solid #6093f2;
  outline-offset: 2px;
}
.cgpc [aria-live]:empty {
  display: none;
}

.cgpc .cg-card .cg-actions {
  margin-top: 6px;
}
.cgpc .cg-row:first-of-type strong {
  font-size: 19px;
  letter-spacing: -0.4px;
}
.cgpc .cg-card p,
.cgpc .cg-muted {
  word-break: keep-all;
  overflow-wrap: anywhere;
}
.cgpc .cg-list b {
  font-weight: 600;
}
.cgpc .cg-list .cg-muted {
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-card .cg-muted {
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-link:hover {
  text-decoration-thickness: 2px;
}
.cgpc .cg-check {
  padding: 6px 0;
  border-bottom: 1px solid #8883;
}
.cgpc .cg-check:last-of-type {
  margin-bottom: 8px;
}
.cgpc small {
  font-weight: 400;
}
.cgpc .cg-steps {
  border-left: 3px solid #6599ee;
  padding: 4px 12px;
}
.cgpc .cg-steps p {
  margin-top: 5px;
  font-size: 13px;
  opacity: 0.83;
}
.cgpc .cg-entry {
  border: 1px solid #8885;
  border-radius: 10px;
  padding: 12px;
  margin: 4px 0;
  min-width: 0;
}
.cgpc .cg-entry[data-current="true"] {
  border-color: #349f8c;
  background: #349f8c0c;
}
.cgpc .cg-dashboard input {
  flex: 1 1 140px;
}
.cgpc .cg-dashboard .cg-actions button {
  font-size: 13px;
  padding: 6px 10px;
}
.cgpc .cg-model,
.cgpc .cg-star {
  padding: 2px 4px;
  border: 0;
}
.cgpc .cg-model {
  text-align: left;
  margin-right: auto;
  overflow-wrap: anywhere;
}
.cgpc .cg-star {
  font-size: 19px;
  line-height: 1.2;
}
.cgpc .cg-star[aria-pressed="true"] {
  color: #ebad28;
  background: none;
}
.cgpc .cg-recent {
  font-size: 12px;
  font-weight: 500;
  padding: 2px 7px;
  background: #16af8a20;
  border-radius: 5px;
}
.cgpc .cg-dashboard {
  grid-template-columns: minmax(0, 1fr);
}
.cgpc .cg-tune summary {
  cursor: pointer;
  font-size: 12px;
  margin-top: 5px;
}
.cgpc .cg-tune form {
  display: flex;
  align-items: end;
  flex-wrap: wrap;
  gap: 8px;
  margin: 9px 0;
}
.cgpc .cg-tune label {
  display: grid;
  gap: 4px;
  font-size: 12px;
}
.cgpc .cg-tune input {
  width: 115px;
}
.cgpc .cg-usage summary {
  cursor: pointer;
  font-weight: 600;
}
.cgpc .cg-usage[open] > * + * {
  margin-top: 9px;
}
.cgpc .cg-usage {
  font-variant-numeric: tabular-nums;
}
.cgpc .cg-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(110px, 100%), 1fr));
  gap: 8px;
}
.cgpc .cg-metrics div {
  display: grid;
  background: #8882;
  padding: 10px;
  border-radius: 9px;
}
.cgpc .cg-metrics b {
  font-size: 18px;
}
.cgpc .cg-days {
  max-height: 190px;
  overflow: auto;
}
.cgpc .cg-days div {
  display: grid;
  align-items: center;
  grid-template-columns: auto 1fr auto;
  gap: 10px;
  font-size: 13px;
}
.cgpc .cg-days progress {
  width: 100%;
  accent-color: #4887ef;
}
`;var f=require("react/jsx-runtime"),Se=["slots"];function Te(e){function t(d,o,i={}){e.slots.inject(d,()=>e.slots.register({name:d,id:"chatgpt-connect",...i},o))}t("settings.section",ue,{label:()=>"ChatGPT",order:15}),t("settings.section.icon",Ie),t("settings.models.footer",()=>(0,f.jsx)(ue,{compact:!0}))}function Ie({size:e=18}){return(0,f.jsx)("svg",{"aria-hidden":"true",width:e,height:e,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",children:(0,f.jsx)("path",{d:"M8 13a5 5 0 0 0 7.6.6l4-4a5 5 0 0 0-7-7l-2.2 2.2M16 11a5 5 0 0 0-7.6-.6l-4 4a5 5 0 0 0 7 7l2.2-2.2"})})}function ue({compact:e=!1}){let t=oe(e),{t:d,ko:o,expanded:i,expand:c,disabled:h,language:u}=t;return(0,f.jsxs)("section",{className:"cgpc",lang:o?"ko":"en","data-compact":e,children:[(0,f.jsx)("style",{children:pe}),(0,f.jsxs)("div",{className:"cg-row",children:[(0,f.jsxs)("strong",{children:["ChatGPT Connect"," ",(0,f.jsxs)("small",{className:"cg-muted",children:["v",B.version]})]}),e?(0,f.jsx)("button",{className:"cg-link",disabled:h,"aria-expanded":i,onClick:()=>c(!i),children:i?d("\uC811\uAE30","Collapse"):d("\uACC4\uC815 \uAD00\uB9AC","Manage account")}):(0,f.jsx)("div",{className:"cg-lang",children:["\uD55C\uAD6D\uC5B4","EN"].map((C,b)=>(0,f.jsx)("button",{"aria-pressed":o===(b===0),onClick:()=>{u(b===0);try{localStorage.setItem($,b===0?"ko":"en")}catch{}},children:C},C))})]}),i&&(0,f.jsxs)(f.Fragment,{children:[!t.active&&t.state&&!t.pending&&(0,f.jsxs)("div",{className:"cg-steps",children:[(0,f.jsx)("strong",{children:d("ChatGPT \uC5F0\uACB0 \uC2DC\uC791","Connect your ChatGPT account")}),(0,f.jsx)("p",{children:d("1. \uB85C\uADF8\uC778\uD558\uACE0 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC120\uD0DD \u2192 2. \uBAA8\uB378 \uB3D9\uAE30\uD654 \u2192 3. \uCC44\uD305\uC5D0\uC11C ChatGPT Connect \uBAA8\uB378 \uC120\uD0DD","1. Sign in and select a workspace \u2192 2. Sync models \u2192 3. Choose a ChatGPT Connect model in chat")})]}),(0,f.jsx)(ce,{...t}),(0,f.jsx)(ae,{...t},t.state?.accountId),(0,f.jsx)(de,{...t}),t.active&&t.state?.accountId&&(0,f.jsx)(ie,{account:t.state.accountId,...t},"usage:"+t.state.accountId),(0,f.jsx)(se,{...t}),(0,f.jsx)(le,{...t})]})]})}
;return module.exports}});
