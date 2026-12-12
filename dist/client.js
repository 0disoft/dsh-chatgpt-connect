window.__ModuleLoader__.load({id:"@0disoft/dsh-chatgpt-connect",factory:require=>{var module={exports:{}};var exports=module.exports;
"use strict";var Q=Object.defineProperty;var be=Object.getOwnPropertyDescriptor;var ye=Object.getOwnPropertyNames;var ve=Object.prototype.hasOwnProperty;var ke=(e,t)=>{for(var a in t)Q(e,a,{get:t[a],enumerable:!0})},xe=(e,t,a,c)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of ye(t))!ve.call(e,o)&&o!==a&&Q(e,o,{get:()=>t[o],enumerable:!(c=be(t,o))||c.enumerable});return e};var Ce=e=>xe(Q({},"__esModule",{value:!0}),e);var Re={};ke(Re,{apply:()=>Ae,inject:()=>Te});module.exports=Ce(Re);var R=require("react");var Ne={status:"none",doctor:"none",accounts:"none",login:"none",cancel:"none",logout:"none",forget:"none",sync:"none",local:"none",revision:"none",add:"account",reconnect:"account",remove:"account",switch:"account",rename:"account",test:"model",configure:"model",favorite:"model",unfavorite:"model",recent:"model",usage:"period","clear-usage":"period"};function te(e,t,a="",c="",o=!1){let n=Ne[e]==="model";return{"x-chatgpt-connect":"1","x-connect-action":e,"x-connect-account":t,"x-connect-model":n?encodeURIComponent(a):"","x-connect-target":n?"":a,...e==="configure"?{"x-connect-options":c}:{"x-connect-label":encodeURIComponent(c)},"x-connect-list":o?"1":"0"}}function ne(e,t){let a=new Map([...new Set(t)].map((c,o)=>[c,o]));return e.sort((c,o)=>(a.get(c.id)??1/0)-(a.get(o.id)??1/0))}var oe={busy:"",error:"",notice:"",chosen:"",query:"",managing:!1};function ie(e,t){switch(t.type){case"begin":return{...e,busy:t.op,report:void 0,notice:""};case"end":return{...e,busy:""};case"failed":return{...e,error:t.error};case"manage":return{...e,managing:t.value};case"chosen":case"query":case"notice":return{...e,[t.type]:t.value};case"result":{let{op:a,quiet:c,data:o}=t;if(a==="doctor")return{...e,report:o.report,error:""};if(o.adding&&e.state&&(a==="add"||a==="reconnect"))return{...e,state:{...e.state,pending:!0,adding:o.adding,error:void 0},error:""};let n=o.accountId!==e.state?.accountId||o.connected!==e.state?.connected||a==="logout"||a==="forget",f=c&&!n&&!o.error&&["REVOCATION_UNCONFIRMED","MISMATCH"].includes(e.error);return{...e,state:o,managing:e.managing||a==="accounts",report:c&&!n?e.report:void 0,chosen:n?"":e.chosen,query:n?"":e.query,notice:o.verified?"verified":a==="sync"&&!o.error?"synced":n?"":e.notice,error:o.revoked===!1?"REVOCATION_UNCONFIRMED":o.verified===!1?"MISMATCH":f?e.error:""}}}}var S=require("react");var K={DATABASE_VERSION:["\uC0C8 \uBC84\uC804\uC5D0\uC11C \uB9CC\uB4E0 \uC124\uC815\uC774\uC5D0\uC694. \uD50C\uB7EC\uADF8\uC778\uC744 \uC5C5\uB370\uC774\uD2B8\uD558\uC138\uC694.","Update the plugin to read this newer settings database."],ACCOUNT_REMOVED:["\uC0AD\uC81C\uB41C \uACC4\uC815\uC774\uC5D0\uC694. account use <id>\uB85C \uB2E4\uC2DC \uC120\uD0DD\uD558\uAC70\uB098 account reset\uC73C\uB85C \uD504\uB85C\uD544 \uAE30\uBCF8\uAC12\uC744 \uD655\uC778\uD558\uC138\uC694.","Account removed. Select with account use <id> or return to the profile with account reset."],KEYRING_SIZE:["\uC778\uC99D \uC815\uBCF4\uAC00 \uD0A4\uB9C1 \uC800\uC7A5 \uD55C\uB3C4\uB97C \uCD08\uACFC\uD588\uC5B4\uC694.","The registration exceeds keyring storage limits."],BROWSER_FAILED:["\uBE0C\uB77C\uC6B0\uC800\uB97C \uC5F4\uC9C0 \uBABB\uD588\uC5B4\uC694. \uC2E4\uD589 \uC635\uC158 \uC5C6\uC774 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Cannot launch the browser. Retry login without a browser flag."],INVALID_MODEL_OPTIONS:["\uBAA8\uB378\uC758 \uCEE8\uD14D\uC2A4\uD2B8 \uD55C\uB3C4\uC640 \uC9C0\uC6D0 \uCD94\uB860 \uC218\uC900\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the model context limit and supported reasoning levels."],TASK_ACTIVE:["\uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC774 \uB05D\uB09C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Wait for active tasks to finish and try again."],SWITCH_UNAVAILABLE:["\uD504\uB85C\uD544 \uC124\uC815 \uD3B8\uC9D1\uAE30\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC5B4\uC694.","The profile editor is unavailable."],INVALID_ALIAS:["\uBCC4\uCE6D\uC740 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Use a label of up to 48 characters."],ACCOUNT_EXISTS:["\uC774\uBBF8 \uB4F1\uB85D\uB41C ID\uC608\uC694. \uBAA9\uB85D\uC5D0\uC11C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","This ID is registered. Sign in again from the list."],INVALID_ACCOUNT:["\uACC4\uC815 ID\uC640 \uD504\uB85C\uD544 \uC124\uC815\uC744 \uD655\uC778\uD558\uC138\uC694. \uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uB294 \uC601\uBB38 \uC18C\uBB38\uC790, \uC22B\uC790, \uD558\uC774\uD508\uC744 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Check the profile and account ID. Start with a lowercase letter and use up to 48 lowercase letters, digits or hyphens."],INVALID_MODE:["\uD558\uB124\uC2A4\uC758 \uD50C\uB7EC\uADF8\uC778 \uBAA8\uB4DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check the plugin mode in this profile."],LOGIN_TIMEOUT:["\uC2B9\uC778 \uC2DC\uAC04\uC774 \uC9C0\uB098\uC11C \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD574\uC57C \uD574\uC694.","Sign-in timed out. Start again."],LOGIN_CANCELLED:["\uB85C\uADF8\uC778\uC774 \uCDE8\uC18C\uB410\uC5B4\uC694. \uD544\uC694\uD560 \uB54C \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Sign-in cancelled. Start again when ready."],ALREADY_CONNECTED:["\uC774\uBBF8 \uC5F0\uACB0\uB410\uC5B4\uC694. \uC0C1\uD0DC\uB97C \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Already connected. Refresh status."],CONSENT_INCOMPLETE:["\uC2B9\uC778\uC774 \uC644\uB8CC\uB418\uC9C0 \uC54A\uC558\uC5B4\uC694. \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC120\uD0DD\uACFC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Finish consent for the intended workspace."],SESSION_CHANGED:["\uACC4\uC815 \uC0C1\uD0DC\uAC00 \uBCC0\uACBD\uB410\uC5B4\uC694. \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Account changed. Refresh status."],SESSION_BUSY:["\uB2E4\uB978 \uC791\uC5C5\uC774 \uC138\uC158\uC744 \uC0AC\uC6A9 \uC911\uC774\uC5D0\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Session in use. Wait and retry."],LOGIN_REQUIRED:["ChatGPT\uC5D0 \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in to ChatGPT."],ACCOUNT_MISMATCH:["\uB4F1\uB85D\uB41C \uACC4\uC815\uC73C\uB85C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in with the previously registered account."],INVALID_CLIENT:["\uB4F1\uB85D\uC774 \uC720\uD6A8\uD558\uC9C0 \uC54A\uC544\uC694. \uACC4\uC815 \uC5F0\uACB0\uC744 \uCD08\uAE30\uD654\uD55C \uB4A4 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid registration. Forget the account and sign in again."],EXCHANGE_FAILED:["\uC778\uC99D \uCF54\uB4DC \uAD50\uD658 \uC2E4\uD328. \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD558\uC138\uC694.","Code exchange failed. Restart sign-in."],REFRESH_FAILED:["\uC138\uC158 \uAC31\uC2E0 \uC2E4\uD328. \uB124\uD2B8\uC6CC\uD06C \uD655\uC778 \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Refresh failed. Check connectivity and retry."],REVOCATION_UNCONFIRMED:["ChatGPT \uC124\uC815\uC5D0\uC11C \uC571 \uC5F0\uACB0 \uD574\uC81C\uB97C \uD655\uC778\uD558\uC138\uC694.","Check revocation in ChatGPT settings."],TOKEN_INVALID:["\uC778\uC99D \uC751\uB2F5\uC774 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC544\uC694. \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid token response. Sign in again."],PLAN_NOT_GRANTED:["\uACC4\uC815\uC758 \uD50C\uB79C \uC0AC\uC6A9 \uAD8C\uD55C\uACFC \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC815\uCC45\uC744 \uD655\uC778\uD558\uC138\uC694.","Check plan permission and workspace policy."],IDENTITY:["\uACC4\uC815 \uAC80\uC99D \uC2E4\uD328. \uC2DC\uC2A4\uD15C \uC2DC\uAC01\uACFC \uB85C\uADF8\uC778 \uACC4\uC815\uC744 \uD655\uC778\uD558\uC138\uC694.","Identity check failed. Check the system clock and account."],VAULT_INVALID:["\uC800\uC7A5\uB41C \uB4F1\uB85D \uC815\uBCF4\uB97C \uC77D\uC744 \uC218 \uC5C6\uC5B4\uC694. \uD0A4\uB9C1\uACFC \uD30C\uC77C \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check keyring data and directory permissions."],HOST_ID:["\uD638\uC2A4\uD2B8 ID \uD30C\uC77C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the host ID file."],KEYRING:["\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1\uC744 \uC7A0\uAE08 \uD574\uC81C\uD558\uACE0 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Unlock the OS keyring and retry."],TRANSPORT:["\uB124\uD2B8\uC6CC\uD06C \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Check network connectivity."],TIMEOUT:["\uC694\uCCAD \uC2DC\uAC04\uC774 \uCD08\uACFC\uB410\uC5B4\uC694. \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Request timed out. Check connectivity."],AUTH:["\uC778\uC99D \uC0C1\uD0DC\uC640 \uACC4\uC815 \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check sign-in and account permissions."],RATE_LIMIT:["\uC0AC\uC6A9 \uD55C\uB3C4\uB97C \uD655\uC778\uD558\uACE0 \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Check usage limits and retry later."],SERVER:["\uBAA8\uB378 \uC11C\uBE44\uC2A4\uAC00 \uC77C\uC2DC\uC801\uC73C\uB85C \uC751\uB2F5\uD558\uC9C0 \uC54A\uC544\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Service unavailable. Retry later."],INVALID_CATALOG:["\uBAA8\uB378 \uBAA9\uB85D \uD615\uC2DD\uC774 \uB2EC\uB77C\uC84C\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uC5C5\uB370\uC774\uD2B8\uB97C \uD655\uC778\uD558\uC138\uC694.","Invalid catalog. Check plugin updates."],NO_MODELS:["\uD45C\uC2DC \uAC00\uB2A5\uD55C \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C\uC744 \uD655\uC778\uD558\uC138\uC694.","No visible models. Check plan access."],UNKNOWN_MODEL:["\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD55C \uB4A4 \uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378\uC744 \uC120\uD0DD\uD558\uC138\uC694.","Sync models and choose an available ID."],SIGN_IN:["\uACC4\uC815\uACFC \uC2B9\uC778 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uACE0 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Check consent and retry sign-in."],STALE:["\uC774\uC804 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD45C\uC2DC\uD558\uACE0 \uC788\uC5B4\uC694. \uB2E4\uC2DC \uB3D9\uAE30\uD654\uD558\uC138\uC694.","Showing cached models. Sync again."],MISMATCH:["\uD14C\uC2A4\uD2B8 \uC751\uB2F5\uC774 \uC77C\uCE58\uD558\uC9C0 \uC54A\uC544\uC694. \uC120\uD0DD\uD55C \uBAA8\uB378\uC744 \uD655\uC778\uD558\uC138\uC694.","Unexpected test response. Check the selected model."],STREAM_CLOSED:["\uC751\uB2F5\uC774 \uC911\uB2E8\uB410\uC5B4\uC694. \uC7AC\uC2DC\uB3C4 \uC804\uC5D0 \uC2E4\uD589 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Stream ended early. Review results before retrying."],MALFORMED_RESPONSE:["\uC751\uB2F5 \uD615\uC2DD\uC744 \uD655\uC778\uD560 \uC218 \uC5C6\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uBC84\uC804\uC744 \uD655\uC778\uD558\uC138\uC694.","Malformed response. Check plugin compatibility."],UNAVAILABLE:["\uD558\uB124\uC2A4\uC758 \uACC4\uC815 \uBAA8\uB4DC\uC640 \uC124\uCE58 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check Harness installation and account mode."],POPUP:["\uD31D\uC5C5\uC744 \uD5C8\uC6A9\uD55C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Allow pop-ups and retry."],INVALID_REQUEST:["\uC694\uCCAD \uC635\uC158\uACFC \uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC744 \uD655\uC778\uD558\uC138\uC694.","Check request options and active operations."],CONTENT_REFUSED:["\uBAA8\uB378\uC774 \uC751\uB2F5\uC744 \uAC70\uC808\uD588\uC5B4\uC694. \uC694\uCCAD\uC744 \uD655\uC778\uD558\uC138\uC694.","The model declined. Review the request."],EMPTY_RESPONSE:["\uD45C\uC2DC\uD560 \uC751\uB2F5\uC774 \uC5C6\uC5B4\uC694. \uBAA8\uB378 \uC9C0\uC6D0 \uBC94\uC704\uB97C \uD655\uC778\uD558\uC138\uC694.","No output. Check model capabilities."],INVALID_RESPONSE:["\uBAA8\uB378 \uC751\uB2F5 \uC2E4\uD328. \uC791\uC5C5 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Model response failed. Review the result."],UNSUPPORTED_CONTENT:["\uC9C0\uC6D0\uD558\uB294 \uC785\uB825 \uD615\uC2DD\uC744 \uD655\uC778\uD558\uC138\uC694.","Check supported input formats."],UNKNOWN:["\uC5F0\uACB0 \uC9C4\uB2E8\uC744 \uC2E4\uD589\uD558\uACE0 \uD558\uB124\uC2A4 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Run diagnostics and check Harness."]};function B(e,t="UNKNOWN"){if(e instanceof Error){if(e.name==="TimeoutError")return"TIMEOUT";for(let a of["code"in e?e.code:void 0,e.message])if(typeof a=="string"&&Object.hasOwn(K,a))return a}return t}async function F(e,t,a="",c="",o="",n=!1){let f=await fetch("./chatgpt-connect/settings",{method:"POST",signal:t,headers:te(e,a,c,o,n),cache:"no-store",redirect:"error"});if(f.status===404||!f.headers.get("content-type")?.includes("application/json"))throw Error("UNAVAILABLE");let u=await f.json();if(!f.ok)throw Error(u.error||"HOST");return u}var $="dsh-chatgpt-connect.language";function we(){try{let e=localStorage.getItem($);if(e)return e==="ko"}catch{}return navigator.language.startsWith("ko")}function ae(e){let[t,a]=(0,S.useState)(we),[c,o]=(0,S.useState)(!e),[{state:n,report:f,busy:u,error:C,notice:k,chosen:I,query:x,managing:i},m]=(0,S.useReducer)(ie,oe),d=h=>m({type:"manage",value:h}),T=h=>m({type:"query",value:h}),w=h=>m({type:"chosen",value:h}),_=h=>m({type:"notice",value:h}),D=(0,S.useRef)(0),p=(0,S.useRef)(!1),q=(0,S.useRef)(null),l=(0,S.useRef)(0),A=(0,S.useRef)(null),J=(h,N)=>t?h:N,X=n?.models.find(h=>h.id===I)??n?.models.find(h=>h.id===n.prefs?.recent[0])??n?.models[0],G=n?.connected,V=n?.pending,Z=n?.models.filter(h=>(h.name+" "+h.id).toLowerCase().includes(x.trim().toLowerCase()))??[];n?.prefs&&ne(Z,[...n.prefs.favorites,...n.prefs.recent]);let fe=C||n?.error;async function H(...h){let[N,O=!1,L="",U=""]=h;if(O&&p.current)return;q.current?.abort();let M=new AbortController;q.current=M,p.current=!0;let j=++D.current;O||m({type:"begin",op:N});let P=null;try{if(N==="cancel"&&(A.current?.close(),A.current=null),["login","add","reconnect"].includes(N)){if(P=window.open("about:blank","_blank"),!P)throw Error("POPUP");P.opener=null,A.current=P}let E=await F(N,M.signal,n?.accountId,N==="test"?X?.id:L,U,i||N==="accounts");if(E.switched){let he=E.switched;for(let ee=0;ee<12;ee++){if(M.signal.aborted)return;try{let z=await F("status",M.signal,"","","",!0);if(z.accountId===he){E=z;break}}catch{}await new Promise(z=>setTimeout(z,250))}if(E.switched)throw Error("SESSION_CHANGED")}if(j!==D.current){P?.close();return}l.current=0,P&&(E.url&&new URL(E.url).origin==="https://auth.openai.com"?P.location.replace(E.url):P.close()),delete E.url,m({type:"result",op:N,data:E,quiet:O})}catch(E){P?.close(),j===D.current&&(l.current++,m({type:"failed",error:B(E)}))}finally{j===D.current&&(q.current=null,m({type:"end"}),p.current=!1)}}return(0,S.useEffect)(()=>(c&&H("status"),()=>{D.current++,q.current?.abort(),p.current=!1}),[c]),(0,S.useEffect)(()=>{if(u||!c)return;let h=!1,N;function O(){if(h||document.hidden)return;let M=l.current?Math.min(12e4,5e3*2**Math.min(5,l.current-1)):V?1500:G?Math.max(5e3,Math.min(6e4,(n?.expires??1/0)-Date.now()-12e4)):3e4;N=setTimeout(L,M)}async function L(){h||document.hidden||(clearTimeout(N),await H("status",!0),O())}function U(){clearTimeout(N),!document.hidden&&!p.current&&L()}return O(),document.addEventListener("visibilitychange",U),()=>{h=!0,clearTimeout(N),document.removeEventListener("visibilitychange",U)}},[V,u,c,G,n?.expires,n?.accountId,i,C]),(0,S.useEffect)(()=>{let h=n?.accountId,N=n?.revision;if(!c||!G||V||u||!h||N===void 0)return;let O=new AbortController,L=!1;async function U(){if(!(document.hidden||L||p.current)){L=!0;try{let j=await F("revision",O.signal,h);!O.signal.aborted&&j!==N&&await H("local",!0)}catch{}finally{L=!1}}}let M=setInterval(U,2e3);return document.addEventListener("visibilitychange",U),()=>{O.abort(),clearInterval(M),document.removeEventListener("visibilitychange",U)}},[c,G,V,u,n?.accountId,n?.revision,i]),{t:J,managing:i,manage:d,state:n,ko:t,language:a,disabled:!!u,active:G,pending:V,busy:u,run:H,expanded:c,expand:o,notice:k,errorCode:fe,query:x,filter:T,list:Z,selected:X,choose:w,tell:_,report:f}}var r=require("react/jsx-runtime");function ce({account:e,t,ko:a,disabled:c,state:o}){let[n,f]=(0,R.useState)(7),[u,C]=(0,R.useState)(!1),[k,I]=(0,R.useState)(),[x,i]=(0,R.useState)(!1),[m,d]=(0,R.useState)(!1),T=(0,R.useRef)(null),w=l=>l.toLocaleString(a?"ko-KR":"en-US");async function _(l=!1){T.current?.abort();let A=new AbortController;T.current=A,i(!0),d(!1);try{let J=await F(l?"clear-usage":"usage",A.signal,e,String(n));A.signal.aborted||I(J)}catch{A.signal.aborted||(I(void 0),d(!0))}finally{A.signal.aborted||i(!1)}}(0,R.useEffect)(()=>{if(!u)return;_();let l=setInterval(()=>{!document.hidden&&!T.current?.signal.aborted&&!D.current&&_()},6e4);return()=>{clearInterval(l),T.current?.abort()}},[u,n,o?.verified]);let D=(0,R.useRef)(!1),p=k?.totals,q=Math.max(1,...k?.daily.map(l=>l.total)??[]);return(0,r.jsxs)("details",{className:"cg-card cg-usage",onToggle:l=>C(l.currentTarget.open),children:[(0,r.jsx)("summary",{children:t("\uB85C\uCEEC \uC0AC\uC6A9\uB7C9","Local usage")}),(0,r.jsxs)("div",{className:"cg-row",children:[(0,r.jsx)("div",{className:"cg-lang",children:[1,7,30].map(l=>(0,r.jsx)("button",{disabled:x,"aria-pressed":l===n,onClick:()=>{l!==n&&(I(void 0),f(l))},children:l===1?t("\uC624\uB298","Today"):t(l+"\uC77C",l+" days")},l))}),(0,r.jsx)("button",{className:"cg-link",disabled:x||c,onClick:()=>{_()},children:t("\uC0AC\uC6A9\uB7C9 \uC0C8\uB85C\uACE0\uCE68","Refresh usage")})]}),(0,r.jsx)("p",{className:"cg-muted",children:t("\uC774 \uAE30\uAE30\uC758 \uD604\uC7AC \uACC4\uC815\uC5D0\uC11C \uD50C\uB7EC\uADF8\uC778\uC774 \uBCF4\uB0B8 \uC694\uCCAD\uB9CC \uC9D1\uACC4\uD574\uC694. \uAD6C\uB3C5 \uC794\uC5EC\uB7C9\uC740 \uD45C\uC2DC\uB418\uC9C0 \uC54A\uC544\uC694.","Only plugin requests for this registration on this device. Plan balance is unavailable.")}),m&&(0,r.jsx)("p",{role:"alert",children:t("\uC0AC\uC6A9\uB7C9\uC744 \uC77D\uC9C0 \uBABB\uD588\uC5B4\uC694. \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Usage unavailable. Please retry.")}),x&&!k&&(0,r.jsx)("p",{role:"status",children:t("\uBD88\uB7EC\uC624\uB294 \uC911\u2026","Loading\u2026")}),k&&p&&(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)("small",{children:[k.from," \u2013 ",k.through," UTC"]}),p.requests===0?(0,r.jsx)("p",{children:t("\uC774 \uAE30\uAC04\uC758 \uC694\uCCAD\uC774 \uC5C6\uC5B4\uC694.","No requests in this period.")}):(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)("div",{className:"cg-metrics",children:[[t("\uCD1D \uD1A0\uD070","Total tokens"),w(p.total)],[t("\uC694\uCCAD","Requests"),w(p.requests)],[t("\uC785\uB825 \uCE90\uC2DC \uBE44\uC728","Cached input"),p.input+p.cached?Math.round(100*p.cached/(p.input+p.cached))+"%":"\u2014"],[t("\uD3C9\uADE0 \uC18C\uC694 \uC2DC\uAC04","Avg duration"),(p.elapsed/p.requests/1e3).toFixed(2)+" s"]].map(([l,A])=>(0,r.jsxs)("div",{children:[(0,r.jsx)("small",{children:l}),(0,r.jsx)("b",{children:A})]},l))}),p.reported<p.requests&&(0,r.jsx)("p",{role:"status",children:t(`${p.requests-p.reported}\uAC74\uC740 \uD1A0\uD070 \uC815\uBCF4\uAC00 \uC5C6\uC5B4 \uD569\uACC4\uC5D0\uC11C \uC81C\uC678\uD588\uC5B4\uC694.`,`Token counts unavailable for ${p.requests-p.reported} requests.`)}),(0,r.jsxs)("p",{children:[t("\uC77C\uBC18 \uC785\uB825","Uncached input")," ",w(p.input)," \xB7"," ",t("\uCE90\uC2DC \uC785\uB825","Cached input tokens")," ",w(p.cached)," \xB7"," ",t("\uCD9C\uB825","Output")," ",w(p.output)," (",t("\uCD94\uB860 \uD3EC\uD568","includes reasoning")," ",w(p.reasoning),")"]}),(0,r.jsxs)("p",{className:"cg-muted",children:[t("\uC644\uB8CC","Completed")," ",p.completed," \xB7 ",t("\uC2E4\uD328","Failed")," ",p.failed," \xB7 ",t("\uCDE8\uC18C","Cancelled")," ",p.cancelled," \xB7"," ",t("\uC694\uCCAD \uC81C\uD55C","Rate limited")," ",p.limited]}),n>1&&(0,r.jsxs)("details",{children:[(0,r.jsx)("summary",{children:t("\uC77C\uBCC4 \uD1A0\uD070","Daily tokens")}),(0,r.jsx)("div",{className:"cg-days",children:k.daily.map(l=>(0,r.jsxs)("div",{children:[(0,r.jsx)("span",{children:l.day.slice(5)}),(0,r.jsx)("progress",{max:q,value:l.total,"aria-label":l.day}),(0,r.jsx)("span",{children:w(l.total)})]},l.day))})]}),(0,r.jsx)("strong",{children:t("\uBAA8\uB378\uBCC4 \uC0AC\uC6A9\uB7C9","By model")}),k.models.map(l=>(0,r.jsxs)("div",{className:"cg-row",children:[(0,r.jsx)("span",{children:l.model}),(0,r.jsxs)("b",{children:[t(w(l.requests)+"\uAC74",w(l.requests)+" req")," ","\xB7 ",w(l.total)," ",t("\uD1A0\uD070","tokens")]})]},l.model))]}),(0,r.jsxs)("div",{className:"cg-row",children:[(0,r.jsx)("small",{children:t("\uCD5C\uB300 30\uC77C \uBCF4\uAD00","30-day history")}),(0,r.jsx)("button",{className:"cg-link",disabled:x||c,onClick:async()=>{if(confirm(t("\uC774 \uACC4\uC815\uC758 \uBAA8\uB4E0 \uAE30\uAC04 \uB85C\uCEEC \uC0AC\uC6A9\uB7C9\uC744 \uC0AD\uC81C\uD560\uAE4C\uC694?","Clear all local usage history for this registration?"))){D.current=!0;try{await _(!0)}finally{D.current=!1}}},children:t("\uC0AC\uC6A9\uB7C9 \uAE30\uB85D \uC0AD\uC81C","Clear history")})]})]})]})}var W=require("react"),g=require("react/jsx-runtime");function se({t:e,state:t,managing:a,manage:c,run:o,disabled:n,pending:f}){let[u,C]=(0,W.useState)(""),[k,I]=(0,W.useState)(""),[x,i]=(0,W.useState)(""),m=n||f;return t?(0,g.jsxs)("div",{className:"cg-card cg-dashboard",children:[(0,g.jsxs)("div",{className:"cg-row",children:[(0,g.jsx)("strong",{children:e("\uD504\uB85C\uD544 \uACC4\uC815","Profile accounts")}),(0,g.jsx)("button",{"aria-expanded":a,disabled:m,onClick:()=>a?c(!1):o("accounts"),children:a?e("\uBAA9\uB85D \uB2EB\uAE30","Hide accounts"):e("\uACC4\uC815 \uCD94\uAC00 \uBC0F \uC804\uD658","Add or switch accounts")})]}),a&&(0,g.jsxs)(g.Fragment,{children:[(0,g.jsx)("p",{className:"cg-muted",children:e("\uC804\uD658\uD558\uBA74 \uC774 \uD504\uB85C\uD544\uC758 \uAE30\uBCF8 \uACC4\uC815\uC774 \uBC14\uB00C\uC5B4\uC694. \uB2E4\uB978 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uC5D0\uC11C\uB294 \uC0C8 \uCC44\uD305\uC744 \uC2DC\uC791\uD558\uC138\uC694.","Switching saves this profile\u2019s default. Start a new chat when changing workspaces.")}),t.accounts?.map(d=>{let T=d.id===t.accountId;return(0,g.jsxs)("div",{className:"cg-entry","data-current":T,children:[(0,g.jsxs)("div",{className:"cg-row",children:[(0,g.jsx)("b",{children:d.alias||d.id}),T&&(0,g.jsx)("span",{className:"cg-recent",children:e("\uC0AC\uC6A9 \uC911","Active")})]}),(0,g.jsx)("div",{className:"cg-muted",children:[d.alias&&d.id,d.account,d.business&&"Business",!d.connected&&e("\uB85C\uADF8\uC778 \uD544\uC694","Sign-in required")].filter(Boolean).join(" \xB7 ")}),k===d.id?(0,g.jsxs)("form",{className:"cg-actions",onSubmit:w=>{w.preventDefault(),o("rename",!1,d.id,x),I("")},children:[(0,g.jsx)("input",{"aria-label":e("\uBCC4\uCE6D","Alias"),maxLength:48,value:x,onChange:w=>i(w.target.value)}),(0,g.jsx)("button",{disabled:m,children:e("\uC800\uC7A5","Save")}),(0,g.jsx)("button",{type:"button",onClick:()=>I(""),children:e("\uCDE8\uC18C","Cancel")})]}):(0,g.jsxs)("div",{className:"cg-actions",children:[!T&&(d.connected?(0,g.jsx)("button",{className:"cg-main",disabled:m,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uD504\uB85C\uD544 \uAE30\uBCF8\uAC12\uC73C\uB85C \uC124\uC815\uD560\uAE4C\uC694? \uAE30\uC874 \uB300\uD654\uC5D0\uB294 \uB2E4\uB978 \uACC4\uC815\uC758 \uB0B4\uC6A9\uC774 \uD3EC\uD568\uB420 \uC218 \uC788\uC5B4\uC694.","Switch this profile to this account? Existing chats may contain another account\u2019s data.")+`
`+d.id)&&o("switch",!1,d.id)},children:e("\uC804\uD658","Switch")}):(0,g.jsx)("button",{disabled:m,onClick:()=>o("reconnect",!1,d.id),children:e("\uB2E4\uC2DC \uB85C\uADF8\uC778","Sign in again")})),(0,g.jsx)("button",{disabled:m,onClick:()=>{i(d.alias),I(d.id)},children:e("\uBCC4\uCE6D \uD3B8\uC9D1","Edit alias")}),!T&&(0,g.jsx)("button",{disabled:m,className:"cg-link",onClick:()=>{confirm(e("\uC774 \uB4F1\uB85D\uC744 \uC0AD\uC81C\uD558\uBA74 \uACF5\uC720 \uC911\uC778 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uB429\uB2C8\uB2E4.","Removing this registration signs out every profile sharing it.")+`
`+d.id)&&o("remove",!1,d.id)},children:e("\uC0AD\uC81C","Remove")})]})]},d.id)}),(0,g.jsxs)("form",{className:"cg-actions",onSubmit:d=>{d.preventDefault(),o("add",!1,u)},children:[(0,g.jsx)("input",{value:u,pattern:"[a-z][a-z0-9\\-]{0,47}",required:!0,maxLength:48,onChange:d=>C(d.target.value),"aria-label":e("\uC0C8 \uACC4\uC815 ID","New account ID"),placeholder:e("\uC0C8 \uACC4\uC815 ID (\uC608: personal)","New ID (e.g. personal)")}),(0,g.jsx)("button",{disabled:m||!u||u===t.accountId,children:e("\uACC4\uC815 \uCD94\uAC00","Add account")})]}),(0,g.jsx)("p",{className:"cg-muted",children:e("\uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uACE0 \uC601\uBB38 \uC18C\uBB38\uC790\xB7\uC22B\uC790\xB7\uD558\uC774\uD508\uB9CC \uC0AC\uC6A9\uD558\uC138\uC694. \uB85C\uADF8\uC778\uD574\uB3C4 \uC790\uB3D9 \uC804\uD658\uB418\uC9C0 \uC54A\uC544\uC694.","Use lowercase letters, numbers and hyphens, starting with a letter. Adding an account keeps the current one active.")})]})]}):null}var y=require("react/jsx-runtime");function re({t:e,state:t,ko:a,pending:c,active:o,errorCode:n,disabled:f,run:u}){let C=c?e("\uC2B9\uC778 \uB300\uAE30 \uC911","Awaiting approval"):o?e("\uC5F0\uACB0\uB428","Connected"):t?e("\uC5F0\uACB0 \uC548 \uB428","Disconnected"):n?e("\uD655\uC778 \uBD88\uAC00","Unavailable"):e("\uD655\uC778 \uC911","Checking");return(0,y.jsxs)("div",{className:"cg-card",children:[(0,y.jsxs)("div",{className:"cg-row",children:[(0,y.jsxs)("span",{className:"cg-status","data-tone":c?"waiting":o?"on":"off",children:[(0,y.jsx)("i",{}),C]}),(0,y.jsx)("button",{className:"cg-link",disabled:f,onClick:()=>u("status"),children:e("\uC0C1\uD0DC \uD655\uC778","Refresh status")})]}),t?.accountId&&(0,y.jsxs)("div",{className:"cg-muted",children:[e("\uACC4\uC815 ID","Account ID")," \xB7 ",(0,y.jsx)("b",{children:t.accountId})]}),o&&t?(0,y.jsxs)(y.Fragment,{children:[(0,y.jsx)("div",{className:"cg-account",children:t.prefs?.alias||t.account||e("ChatGPT \uACC4\uC815","ChatGPT account")}),(0,y.jsxs)("div",{className:"cg-muted",children:[t.business?"ChatGPT Business":e("\uD50C\uB79C \uC0AC\uC6A9 \uC2B9\uC778\uB428","Plan access granted")," ","\xB7 ",e("\uC790\uB3D9 \uAC31\uC2E0","Auto-refresh")]}),t.expires&&(0,y.jsxs)("div",{className:"cg-muted",children:[e("\uD1A0\uD070 \uB9CC\uB8CC","Token expires")," ",new Date(t.expires).toLocaleString(a?"ko-KR":"en-US")]})]}):(0,y.jsx)("p",{children:c?e("\uC0C8 \uD0ED\uC5D0\uC11C \uB85C\uADF8\uC778\uD558\uACE0 \uC0AC\uC6A9\uD560 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.","Complete sign-in and select your workspace in the new tab."):e("ChatGPT \uD50C\uB79C\uC73C\uB85C \uD558\uB124\uC2A4\uC5D0\uC11C GPT\uB97C \uC0AC\uC6A9\uD558\uC138\uC694. \uC694\uCCAD\uC740 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD558\uBA70 ChatGPT \uC124\uC815\uC5D0\uC11C \uAD00\uB9AC\uD560 \uC218 \uC788\uC5B4\uC694.","Use your ChatGPT plan in Harness. Requests use your allowance or credits. Manage access in ChatGPT settings.")}),t?.adding&&(0,y.jsxs)("p",{children:[e("\uC2B9\uC778 \uB300\uAE30 \uC911\uC778 \uACC4\uC815","Waiting for consent for")," \xB7 ",t.adding]}),(0,y.jsxs)("div",{className:"cg-actions",children:[c?(0,y.jsx)("button",{onClick:()=>u("cancel"),disabled:f,children:e("\uB85C\uADF8\uC778 \uCDE8\uC18C","Cancel sign-in")}):o?(0,y.jsx)("button",{disabled:f,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uACF5\uC720\uD558\uB294 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uD560\uAE4C\uC694?","Sign out of this account in all profiles that use it?"))&&u("logout")},children:e("\uB85C\uADF8\uC544\uC6C3","Sign out")}):(0,y.jsx)("button",{disabled:f||!t,className:"cg-main",onClick:()=>u("login"),children:e("ChatGPT\uB85C \uACC4\uC18D\uD558\uAE30","Continue with ChatGPT")}),(o||t?.registered)&&!c&&(0,y.jsx)("button",{disabled:f,className:"cg-link",onClick:()=>{confirm(e("\uC800\uC7A5\uD55C \uACC4\uC815 \uC5F0\uACB0\uC744 \uC9C0\uC6B8\uAE4C\uC694? \uB2E4\uC74C \uB85C\uADF8\uC778\uC5D0\uC11C \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uB2E4\uC2DC \uC120\uD0DD\uD560 \uC218 \uC788\uC5B4\uC694.","Forget this registration and sign out? You can select another workspace next time."))&&u("forget")},children:e("\uACC4\uC815 \uC5F0\uACB0 \uCD08\uAE30\uD654","Forget account")})]})]})}var s=require("react/jsx-runtime");function le({t:e,state:t,ko:a,active:c,disabled:o,run:n,query:f,filter:u,list:C,selected:k,choose:I,tell:x}){return t?(0,s.jsxs)(s.Fragment,{children:[" ",c&&(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)("div",{className:"cg-row",children:[(0,s.jsxs)("strong",{children:[e("\uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378","Available models")," \xB7"," ",t.models.length]}),(0,s.jsx)("button",{disabled:o,onClick:()=>n("sync"),children:e("\uB3D9\uAE30\uD654","Sync models")})]}),t.updated&&(0,s.jsxs)("div",{className:"cg-muted",children:[e("\uCD5C\uADFC \uB3D9\uAE30\uD654","Last synced")," ",new Date(t.updated).toLocaleString(a?"ko-KR":"en-US")]}),t.models.length>0?(0,s.jsxs)(s.Fragment,{children:[(0,s.jsx)("input",{value:f,type:"search","aria-label":e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),placeholder:e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),onChange:i=>u(i.target.value)}),(0,s.jsx)("p",{className:"cg-muted",children:e("\uC990\uACA8\uCC3E\uAE30\uC640 \uCD5C\uADFC \uBAA8\uB378\uC744 \uBA3C\uC800 \uD45C\uC2DC\uD574\uC694. \uBAA8\uB378 \uC774\uB984\uC744 \uB204\uB974\uBA74 \uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uB300\uC0C1\uC73C\uB85C \uC120\uD0DD\uB3FC\uC694.","Favorites and recent models appear first. Select a name to use it for testing.")}),(0,s.jsxs)("div",{className:"cg-list",children:[C.map(i=>(0,s.jsxs)("div",{children:[(0,s.jsxs)("div",{className:"cg-row",children:[(0,s.jsx)("button",{disabled:o,className:"cg-model",onClick:()=>{I(i.id),x(""),n("recent",!1,i.id)},children:(0,s.jsx)("b",{children:i.name})}),t.prefs?.recent.includes(i.id)&&(0,s.jsx)("small",{className:"cg-recent",children:e("\uCD5C\uADFC","Recent")}),(0,s.jsx)("button",{className:"cg-star",disabled:o,"aria-pressed":!!t.prefs?.favorites.includes(i.id),"aria-label":e("\uC990\uACA8\uCC3E\uAE30","Favorite")+" "+i.name,onClick:()=>n(t.prefs?.favorites.includes(i.id)?"unfavorite":"favorite",!1,i.id),children:t.prefs?.favorites.includes(i.id)?"\u2605":"\u2606"})]}),(0,s.jsx)("div",{className:"cg-muted",children:[i.id,i.image?e("\uC774\uBBF8\uC9C0 \uC9C0\uC6D0","Images"):e("\uD14D\uC2A4\uD2B8 \uC804\uC6A9","Text only"),i.context?e(i.context.toLocaleString()+" \uD1A0\uD070",i.context.toLocaleString()+" tokens"):null,i.efforts.join(" / ")].filter(Boolean).join(" \xB7 ")}),(i.limit||i.efforts.length>0)&&(0,s.jsxs)("details",{className:"cg-tune",children:[(0,s.jsxs)("summary",{children:[e("\uBAA8\uB378 \uC124\uC815","Model settings"),i.cap||i.effort?" \xB7 "+e("\uC0AC\uC6A9\uC790 \uC9C0\uC815","Custom"):""]}),(0,s.jsxs)("form",{onSubmit:m=>{m.preventDefault();let d=new FormData(m.currentTarget);n("configure",!1,i.id,JSON.stringify({context:d.get("cap")?Number(d.get("cap")):void 0,effort:d.get("effort")||void 0}))},children:[i.limit&&(0,s.jsxs)("label",{children:[e("\uCEE8\uD14D\uC2A4\uD2B8 \uD55C\uB3C4","Context limit"),(0,s.jsx)("input",{name:"cap",type:"number",min:"1",max:i.limit,placeholder:String(i.limit),defaultValue:i.cap,disabled:o})]}),i.efforts.length>0&&(0,s.jsxs)("label",{children:[e("\uAE30\uBCF8 \uCD94\uB860 \uC218\uC900","Reasoning effort"),(0,s.jsxs)("select",{name:"effort",defaultValue:i.effort??"",disabled:o,children:[(0,s.jsxs)("option",{value:"",children:[e("\uBAA8\uB378 \uAE30\uBCF8\uAC12","Model default")," ",i.defaultEffort]}),i.efforts.map(m=>(0,s.jsx)("option",{value:m,children:m},m))]})]}),(0,s.jsx)("button",{type:"submit",disabled:o,children:e("\uC801\uC6A9","Apply")}),(0,s.jsx)("button",{type:"button",disabled:o,onClick:m=>{m.currentTarget.form?.reset(),n("configure",!1,i.id,"{}")},children:e("\uCD08\uAE30\uD654","Reset")})]},JSON.stringify([t.accountId,i]))]})]},i.id)),!C.length&&(0,s.jsx)("p",{children:e("\uAC80\uC0C9 \uACB0\uACFC\uAC00 \uC5C6\uC5B4\uC694.","No matching models.")})]}),(0,s.jsx)("strong",{children:e("\uBAA8\uB378 \uC751\uB2F5 \uD14C\uC2A4\uD2B8","Connection test")}),(0,s.jsx)("p",{className:"cg-muted",children:e("\uC694\uCCAD 1\uD68C\uAC00 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD574\uC694. \uAE30\uBCF8 \uBAA8\uB378\uC740 \uC720\uC9C0\uB3FC\uC694.","One short request uses plan allowance or credits. Your chat model stays unchanged.")}),(0,s.jsxs)("div",{className:"cg-actions",children:[(0,s.jsx)("select",{"aria-label":e("\uD14C\uC2A4\uD2B8 \uBAA8\uB378","Test model"),disabled:o,value:k?.id,onChange:i=>{I(i.target.value),x("")},children:t.models.map(i=>(0,s.jsx)("option",{value:i.id,children:i.name},i.id))}),(0,s.jsx)("button",{disabled:o,className:"cg-main",onClick:()=>{confirm(e("\uC120\uD0DD\uD55C \uBAA8\uB378\uC5D0 \uD14C\uC2A4\uD2B8 \uC694\uCCAD\uC744 \uD55C \uBC88 \uBCF4\uB0BC\uAE4C\uC694?","Send one test request to the selected model?"))&&n("test")},children:e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8","Test response")})]})]}):(0,s.jsx)("p",{children:e("\uC0AC\uC6A9\uD560 \uC218 \uC788\uB294 \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C \uAD8C\uD55C\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.","No models available. Check your plan access.")})]})]}):null}var de=require("react");var Y={name:"@0disoft/dsh-chatgpt-connect",version:"0.16.0",type:"module",engines:{node:">=22.18",dsh:"0.2.2-rc.5 || 0.3.0-alpha.1"},scripts:{test:"node --test test/*.test.ts",check:"tsc --noEmit && node scripts/matrix.mjs",upgrades:"node scripts/upgrades.mjs","release:check":"node scripts/release.mjs","test:keyring":"node --test test/account.test.ts test/registry.test.ts","inspect:dsh":"node src/inspect.ts",build:"tsc -p tsconfig.build.json && node scripts/client.mjs",bundle:"npm run build && npm pack --ignore-scripts",smoke:"npm run bundle && node scripts/smoke.mjs",verify:"npm run check && npm test && npm run inspect:dsh && npm run smoke",auth:"node src/plugin/cli.ts",models:"node src/plugin/cli.ts models","test:web":"npm run bundle && node scripts/browser.mjs",lifecycle:"node scripts/lifecycle.mjs","verify:release":"npm run verify && npm run lifecycle && node scripts/browser.mjs",doctor:"node src/plugin/cli.ts doctor","test:model":"node src/plugin/cli.ts test",benchmark:"npm run build && node --expose-gc scripts/benchmark.mjs"},devDependencies:{"@deepseek-ai/dsh-authorization":"0.2.2-rc.5","@deepseek-ai/dsh-credentials":"0.2.2-rc.5","@deepseek-ai/dsh-llm":"0.2.2-rc.5","@types/node":"^24.19.5","@types/react":"^18.3.32",esbuild:"^0.28.2","playwright-core":"^1.66.0",prettier:"^3.10.2",typescript:"^7.0.2"},main:"./dist/index.js",files:["dist/*.js","cordis.patch.yml"],dsh:{bundle:{patch:"./cordis.patch.yml"},client:{platform:"web",inject:["@deepseek-ai/dsh-client-ui-settings","@deepseek-ai/dsh-client-ui-settings-models"]}},peerDependencies:{"@deepseek-ai/dsh-llm":"0.2.2-rc.5 || 0.3.0-alpha.1"},peerDependenciesMeta:{"@deepseek-ai/dsh-llm":{optional:!0}},dependencies:{"@napi-rs/keyring":"2.1.2","eventsource-parser":"4.1.3",jose:"6.3.1"},bin:{"dsh-chatgpt-connect":"./dist/cli.js"},exports:{".":"./dist/index.js","./client":"./dist/client.js","./package.json":"./package.json"},description:"Connect a ChatGPT account to DeepSeek Harness with browser sign-in, model discovery and streamed tool calls.",license:"MIT",author:"0disoft",repository:{type:"git",url:"git+https://github.com/0disoft/dsh-chatgpt-connect.git"},homepage:"https://github.com/0disoft/dsh-chatgpt-connect#readme",bugs:{url:"https://github.com/0disoft/dsh-chatgpt-connect/issues"},publishConfig:{access:"public",tag:"latest"},keywords:["dsh","deepseek-harness","chatgpt"]};var v=require("react/jsx-runtime");function pe({t:e,errorCode:t,ko:a,notice:c,busy:o}){let n=t&&B(Error(t));return(0,v.jsx)("div",{"aria-live":"polite",children:n?(0,v.jsxs)("p",{className:"cg-alert",children:[(0,v.jsx)("b",{children:n})," \xB7 ",K[n][a?0:1]]}):c?(0,v.jsx)("p",{className:"cg-good",children:c==="verified"?e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uD1B5\uACFC","Response verified"):e("\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD588\uC5B4\uC694.","Models synced.")}):o?(0,v.jsx)("p",{children:e("\uCC98\uB9AC \uC911\u2026","Working\u2026")}):null})}function ue({t:e,ko:t,disabled:a,run:c,pending:o,report:n}){let[f,u]=(0,de.useState)(""),C={installation:e("\uD50C\uB7EC\uADF8\uC778 \uC124\uCE58","Plugin installation"),compatibility:e("\uD558\uB124\uC2A4 \uC5F0\uB3D9","Harness integration"),provider:e("\uBAA8\uB378 \uACF5\uAE09\uC790 \uB4F1\uB85D","Provider registration"),keyring:e("\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1","OS keyring"),login:e("ChatGPT \uB85C\uADF8\uC778","ChatGPT sign-in"),models:e("\uBAA8\uB378 \uBAA9\uB85D","Model catalog")},k={ok:e("\uC815\uC0C1","Passed"),failed:e("\uD655\uC778 \uD544\uC694","Failed"),skipped:e("\uAC74\uB108\uB700","Skipped"),unknown:e("\uBBF8\uD655\uC778","Unknown"),configured:e("\uC124\uC815\uB428","Configured")};async function I(){try{await navigator.clipboard.writeText(JSON.stringify({version:Y.version,...n},null,2)),u("ok")}catch{u("failed")}}return(0,v.jsxs)("div",{className:"cg-card",children:[(0,v.jsxs)("div",{className:"cg-row",children:[(0,v.jsx)("strong",{children:e("\uC5F0\uACB0 \uC9C4\uB2E8","Diagnostics")}),(0,v.jsx)("button",{disabled:a||o,onClick:()=>{u(""),c("doctor")},children:e("\uC9C4\uB2E8 \uC2E4\uD589","Run diagnostics")})]}),(0,v.jsx)("p",{className:"cg-muted",children:e("\uCD94\uB860 \uC694\uCCAD \uC5C6\uC774 \uC5F0\uACB0 \uC0C1\uD0DC\uC640 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD655\uC778\uD574\uC694.","Checks connectivity and model discovery without inference.")}),n&&(0,v.jsxs)("div",{"aria-live":"polite",children:[n.harness&&(0,v.jsxs)("small",{children:["DSH LLM ",n.harness.version," \xB7"," ",{verified:e("\uAC80\uC99D \uC644\uB8CC","Verified"),experimental:e("\uC2E4\uD5D8 \uC9C0\uC6D0","Experimental"),unverified:e("\uBBF8\uAC80\uC99D","Unverified"),unsupported:e("\uBBF8\uC9C0\uC6D0","Unsupported")}[n.harness.status]]}),Object.keys(C).map(x=>(0,v.jsxs)("div",{className:"cg-row cg-check",children:[(0,v.jsx)("span",{children:C[x]}),(0,v.jsxs)("span",{className:n.checks[x]==="ok"?"cg-good":n.checks[x]==="failed"?"cg-alert":"cg-muted",children:[k[n.checks[x]],x==="models"&&n.count!==void 0?" \xB7 "+n.count:""]})]},x)),n.error&&(0,v.jsxs)("p",{className:"cg-alert",children:[(0,v.jsx)("b",{children:n.error})," \xB7 ",K[n.error][t?0:1]]}),(0,v.jsxs)("div",{className:"cg-actions",children:[(0,v.jsx)("button",{onClick:I,children:e("\uC9C4\uB2E8 \uACB0\uACFC \uBCF5\uC0AC","Copy diagnostics")}),(0,v.jsx)("span",{role:"status",children:f==="ok"?e("\uBCF5\uC0AC\uD588\uC5B4\uC694.","Copied."):f==="failed"?e("\uD074\uB9BD\uBCF4\uB4DC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check clipboard permission."):null})]})]})]})}var ge=`.cgpc {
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
`;var b=require("react/jsx-runtime"),Te=["slots"];function Ae(e){function t(a,c,o={}){e.slots.inject(a,()=>e.slots.register({name:a,id:"chatgpt-connect",...o},c))}t("settings.section",me,{label:()=>"ChatGPT",order:15}),t("settings.section.icon",Ee),t("settings.models.footer",()=>(0,b.jsx)(me,{compact:!0}))}function Ee({size:e=18}){return(0,b.jsx)("svg",{"aria-hidden":"true",width:e,height:e,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",children:(0,b.jsx)("path",{d:"M8 13a5 5 0 0 0 7.6.6l4-4a5 5 0 0 0-7-7l-2.2 2.2M16 11a5 5 0 0 0-7.6-.6l-4 4a5 5 0 0 0 7 7l2.2-2.2"})})}function me({compact:e=!1}){let t=ae(e),{t:a,ko:c,expanded:o,expand:n,disabled:f,language:u}=t;return(0,b.jsxs)("section",{className:"cgpc",lang:c?"ko":"en","data-compact":e,children:[(0,b.jsx)("style",{children:ge}),(0,b.jsxs)("div",{className:"cg-row",children:[(0,b.jsxs)("strong",{children:["ChatGPT Connect"," ",(0,b.jsxs)("small",{className:"cg-muted",children:["v",Y.version]})]}),e?(0,b.jsx)("button",{className:"cg-link",disabled:f,"aria-expanded":o,onClick:()=>n(!o),children:o?a("\uC811\uAE30","Collapse"):a("\uACC4\uC815 \uAD00\uB9AC","Manage account")}):(0,b.jsx)("div",{className:"cg-lang",children:["\uD55C\uAD6D\uC5B4","EN"].map((C,k)=>(0,b.jsx)("button",{"aria-pressed":c===(k===0),onClick:()=>{u(k===0);try{localStorage.setItem($,k===0?"ko":"en")}catch{}},children:C},C))})]}),o&&(0,b.jsxs)(b.Fragment,{children:[!t.active&&t.state&&!t.pending&&(0,b.jsxs)("div",{className:"cg-steps",children:[(0,b.jsx)("strong",{children:a("ChatGPT \uC5F0\uACB0 \uC2DC\uC791","Connect your ChatGPT account")}),(0,b.jsx)("p",{children:a("1. \uB85C\uADF8\uC778\uD558\uACE0 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC120\uD0DD \u2192 2. \uBAA8\uB378 \uB3D9\uAE30\uD654 \u2192 3. \uCC44\uD305\uC5D0\uC11C ChatGPT Connect \uBAA8\uB378 \uC120\uD0DD","1. Sign in and select a workspace \u2192 2. Sync models \u2192 3. Choose a ChatGPT Connect model in chat")})]}),(0,b.jsx)(re,{...t}),(0,b.jsx)(se,{...t},t.state?.accountId),(0,b.jsx)(pe,{...t}),t.active&&t.state?.accountId&&(0,b.jsx)(ce,{account:t.state.accountId,...t},"usage:"+t.state.accountId),(0,b.jsx)(le,{...t}),(0,b.jsx)(ue,{...t})]})]})}
;return module.exports}});
