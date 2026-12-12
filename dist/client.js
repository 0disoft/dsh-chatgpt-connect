window.__ModuleLoader__.load({id:"@0disoft/dsh-chatgpt-connect",factory:require=>{var module={exports:{}};var exports=module.exports;
"use strict";var $=Object.defineProperty;var ye=Object.getOwnPropertyDescriptor;var ve=Object.getOwnPropertyNames;var xe=Object.prototype.hasOwnProperty;var ke=(e,t)=>{for(var i in t)$(e,i,{get:t[i],enumerable:!0})},Ce=(e,t,i,s)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of ve(t))!xe.call(e,o)&&o!==i&&$(e,o,{get:()=>t[o],enumerable:!(s=ye(t,o))||s.enumerable});return e};var Ne=e=>Ce($({},"__esModule",{value:!0}),e);var Oe={};ke(Oe,{apply:()=>Ee,inject:()=>Te});module.exports=Ne(Oe);var R=require("react");var Se={status:"none",doctor:"none",accounts:"none",login:"none",cancel:"none",logout:"none",forget:"none",sync:"none",local:"none",revision:"none",add:"account",reconnect:"account",remove:"account",switch:"account",rename:"account",test:"model",configure:"model",favorite:"model",unfavorite:"model",recent:"model",usage:"period","clear-usage":"period"};function ne(e,t,i="",s="",o=!1){let n=Se[e]==="model";return{"x-chatgpt-connect":"1","x-connect-action":e,"x-connect-account":t,"x-connect-model":n?encodeURIComponent(i):"","x-connect-target":n?"":i,...e==="configure"?{"x-connect-options":s}:{"x-connect-label":encodeURIComponent(s)},"x-connect-list":o?"1":"0"}}function oe(e,t){let i=new Map([...new Set(t)].map((s,o)=>[s,o]));return e.sort((s,o)=>(i.get(s.id)??1/0)-(i.get(o.id)??1/0))}var ie={busy:"",error:"",notice:"",chosen:"",query:"",managing:!1};function ae(e,t){switch(t.type){case"begin":return{...e,busy:t.op,report:void 0,notice:""};case"end":return{...e,busy:""};case"failed":return{...e,error:t.error,retrySeconds:t.retrySeconds};case"manage":return{...e,managing:t.value};case"chosen":case"query":case"notice":return{...e,[t.type]:t.value};case"result":{let{op:i,quiet:s,data:o}=t;if(i==="doctor")return{...e,report:o.report,error:""};if(o.adding&&e.state&&(i==="add"||i==="reconnect"))return{...e,state:{...e.state,pending:!0,adding:o.adding,error:void 0},error:""};let n=o.accountId!==e.state?.accountId||o.connected!==e.state?.connected||i==="logout"||i==="forget",p=s&&!n&&!o.error&&["REVOCATION_UNCONFIRMED","MISMATCH"].includes(e.error);return{...e,state:o,retrySeconds:o.retrySeconds,managing:e.managing||i==="accounts",report:s&&!n?e.report:void 0,chosen:n?"":e.chosen,query:n?"":e.query,notice:o.verified?"verified":i==="sync"&&!o.error?"synced":n?"":e.notice,error:o.revoked===!1?"REVOCATION_UNCONFIRMED":o.verified===!1?"MISMATCH":p?e.error:""}}}}var I=require("react");var W={DATABASE_VERSION:["\uC0C8 \uBC84\uC804\uC5D0\uC11C \uB9CC\uB4E0 \uC124\uC815\uC774\uC5D0\uC694. \uD50C\uB7EC\uADF8\uC778\uC744 \uC5C5\uB370\uC774\uD2B8\uD558\uC138\uC694.","Update the plugin to read this newer settings database."],ACCOUNT_REMOVED:["\uC0AD\uC81C\uB41C \uACC4\uC815\uC774\uC5D0\uC694. account use <id>\uB85C \uB2E4\uC2DC \uC120\uD0DD\uD558\uAC70\uB098 account reset\uC73C\uB85C \uD504\uB85C\uD544 \uAE30\uBCF8\uAC12\uC744 \uD655\uC778\uD558\uC138\uC694.","Account removed. Select with account use <id> or return to the profile with account reset."],KEYRING_SIZE:["\uC778\uC99D \uC815\uBCF4\uAC00 \uD0A4\uB9C1 \uC800\uC7A5 \uD55C\uB3C4\uB97C \uCD08\uACFC\uD588\uC5B4\uC694.","The registration exceeds keyring storage limits."],BROWSER_FAILED:["\uBE0C\uB77C\uC6B0\uC800\uB97C \uC5F4\uC9C0 \uBABB\uD588\uC5B4\uC694. \uC2E4\uD589 \uC635\uC158 \uC5C6\uC774 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Cannot launch the browser. Retry login without a browser flag."],INVALID_MODEL_OPTIONS:["\uBAA8\uB378\uC758 \uCEE8\uD14D\uC2A4\uD2B8 \uD55C\uB3C4\uC640 \uC9C0\uC6D0 \uCD94\uB860 \uC218\uC900\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the model context limit and supported reasoning levels."],TASK_ACTIVE:["\uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC774 \uB05D\uB09C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Wait for active tasks to finish and try again."],SWITCH_UNAVAILABLE:["\uD504\uB85C\uD544 \uC124\uC815 \uD3B8\uC9D1\uAE30\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC5B4\uC694.","The profile editor is unavailable."],INVALID_ALIAS:["\uBCC4\uCE6D\uC740 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Use a label of up to 48 characters."],ACCOUNT_EXISTS:["\uC774\uBBF8 \uB4F1\uB85D\uB41C ID\uC608\uC694. \uBAA9\uB85D\uC5D0\uC11C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","This ID is registered. Sign in again from the list."],INVALID_ACCOUNT:["\uACC4\uC815 ID\uC640 \uD504\uB85C\uD544 \uC124\uC815\uC744 \uD655\uC778\uD558\uC138\uC694. \uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uB294 \uC601\uBB38 \uC18C\uBB38\uC790, \uC22B\uC790, \uD558\uC774\uD508\uC744 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Check the profile and account ID. Start with a lowercase letter and use up to 48 lowercase letters, digits or hyphens."],INVALID_MODE:["\uD558\uB124\uC2A4\uC758 \uD50C\uB7EC\uADF8\uC778 \uBAA8\uB4DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check the plugin mode in this profile."],LOGIN_TIMEOUT:["\uC2B9\uC778 \uC2DC\uAC04\uC774 \uC9C0\uB098\uC11C \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD574\uC57C \uD574\uC694.","Sign-in timed out. Start again."],LOGIN_CANCELLED:["\uB85C\uADF8\uC778\uC774 \uCDE8\uC18C\uB410\uC5B4\uC694. \uD544\uC694\uD560 \uB54C \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Sign-in cancelled. Start again when ready."],ALREADY_CONNECTED:["\uC774\uBBF8 \uC5F0\uACB0\uB410\uC5B4\uC694. \uC0C1\uD0DC\uB97C \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Already connected. Refresh status."],CONSENT_INCOMPLETE:["\uC2B9\uC778\uC774 \uC644\uB8CC\uB418\uC9C0 \uC54A\uC558\uC5B4\uC694. \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC120\uD0DD\uACFC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Finish consent for the intended workspace."],SESSION_CHANGED:["\uACC4\uC815 \uC0C1\uD0DC\uAC00 \uBCC0\uACBD\uB410\uC5B4\uC694. \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Account changed. Refresh status."],SESSION_BUSY:["\uB2E4\uB978 \uC791\uC5C5\uC774 \uC138\uC158\uC744 \uC0AC\uC6A9 \uC911\uC774\uC5D0\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Session in use. Wait and retry."],LOGIN_REQUIRED:["ChatGPT\uC5D0 \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in to ChatGPT."],ACCOUNT_MISMATCH:["\uB4F1\uB85D\uB41C \uACC4\uC815\uC73C\uB85C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in with the previously registered account."],INVALID_CLIENT:["\uB4F1\uB85D\uC774 \uC720\uD6A8\uD558\uC9C0 \uC54A\uC544\uC694. \uACC4\uC815 \uC5F0\uACB0\uC744 \uCD08\uAE30\uD654\uD55C \uB4A4 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid registration. Forget the account and sign in again."],EXCHANGE_FAILED:["\uC778\uC99D \uCF54\uB4DC \uAD50\uD658 \uC2E4\uD328. \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD558\uC138\uC694.","Code exchange failed. Restart sign-in."],REFRESH_FAILED:["\uC138\uC158 \uAC31\uC2E0 \uC2E4\uD328. \uB124\uD2B8\uC6CC\uD06C \uD655\uC778 \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Refresh failed. Check connectivity and retry."],REVOCATION_UNCONFIRMED:["ChatGPT \uC124\uC815\uC5D0\uC11C \uC571 \uC5F0\uACB0 \uD574\uC81C\uB97C \uD655\uC778\uD558\uC138\uC694.","Check revocation in ChatGPT settings."],TOKEN_INVALID:["\uC778\uC99D \uC751\uB2F5\uC774 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC544\uC694. \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid token response. Sign in again."],PLAN_NOT_GRANTED:["\uACC4\uC815\uC758 \uD50C\uB79C \uC0AC\uC6A9 \uAD8C\uD55C\uACFC \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC815\uCC45\uC744 \uD655\uC778\uD558\uC138\uC694.","Check plan permission and workspace policy."],IDENTITY:["\uACC4\uC815 \uAC80\uC99D \uC2E4\uD328. \uC2DC\uC2A4\uD15C \uC2DC\uAC01\uACFC \uB85C\uADF8\uC778 \uACC4\uC815\uC744 \uD655\uC778\uD558\uC138\uC694.","Identity check failed. Check the system clock and account."],VAULT_INVALID:["\uC800\uC7A5\uB41C \uB4F1\uB85D \uC815\uBCF4\uB97C \uC77D\uC744 \uC218 \uC5C6\uC5B4\uC694. \uD0A4\uB9C1\uACFC \uD30C\uC77C \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check keyring data and directory permissions."],HOST_ID:["\uD638\uC2A4\uD2B8 ID \uD30C\uC77C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the host ID file."],KEYRING:["\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1\uC744 \uC7A0\uAE08 \uD574\uC81C\uD558\uACE0 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Unlock the OS keyring and retry."],TRANSPORT:["\uB124\uD2B8\uC6CC\uD06C \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Check network connectivity."],TIMEOUT:["\uC694\uCCAD \uC2DC\uAC04\uC774 \uCD08\uACFC\uB410\uC5B4\uC694. \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Request timed out. Check connectivity."],AUTH:["\uC778\uC99D \uC0C1\uD0DC\uC640 \uACC4\uC815 \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check sign-in and account permissions."],RATE_LIMIT:["\uC0AC\uC6A9 \uD55C\uB3C4\uB97C \uD655\uC778\uD558\uACE0 \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Check usage limits and retry later."],SERVER:["\uBAA8\uB378 \uC11C\uBE44\uC2A4\uAC00 \uC77C\uC2DC\uC801\uC73C\uB85C \uC751\uB2F5\uD558\uC9C0 \uC54A\uC544\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Service unavailable. Retry later."],INVALID_CATALOG:["\uBAA8\uB378 \uBAA9\uB85D \uD615\uC2DD\uC774 \uB2EC\uB77C\uC84C\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uC5C5\uB370\uC774\uD2B8\uB97C \uD655\uC778\uD558\uC138\uC694.","Invalid catalog. Check plugin updates."],NO_MODELS:["\uD45C\uC2DC \uAC00\uB2A5\uD55C \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C\uC744 \uD655\uC778\uD558\uC138\uC694.","No visible models. Check plan access."],UNKNOWN_MODEL:["\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD55C \uB4A4 \uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378\uC744 \uC120\uD0DD\uD558\uC138\uC694.","Sync models and choose an available ID."],SIGN_IN:["\uACC4\uC815\uACFC \uC2B9\uC778 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uACE0 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Check consent and retry sign-in."],STALE:["\uC774\uC804 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD45C\uC2DC\uD558\uACE0 \uC788\uC5B4\uC694. \uB2E4\uC2DC \uB3D9\uAE30\uD654\uD558\uC138\uC694.","Showing cached models. Sync again."],MISMATCH:["\uD14C\uC2A4\uD2B8 \uC751\uB2F5\uC774 \uC77C\uCE58\uD558\uC9C0 \uC54A\uC544\uC694. \uC120\uD0DD\uD55C \uBAA8\uB378\uC744 \uD655\uC778\uD558\uC138\uC694.","Unexpected test response. Check the selected model."],STREAM_CLOSED:["\uC751\uB2F5\uC774 \uC911\uB2E8\uB410\uC5B4\uC694. \uC7AC\uC2DC\uB3C4 \uC804\uC5D0 \uC2E4\uD589 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Stream ended early. Review results before retrying."],MALFORMED_RESPONSE:["\uC751\uB2F5 \uD615\uC2DD\uC744 \uD655\uC778\uD560 \uC218 \uC5C6\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uBC84\uC804\uC744 \uD655\uC778\uD558\uC138\uC694.","Malformed response. Check plugin compatibility."],UNAVAILABLE:["\uD558\uB124\uC2A4\uC758 \uACC4\uC815 \uBAA8\uB4DC\uC640 \uC124\uCE58 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check Harness installation and account mode."],POPUP:["\uD31D\uC5C5\uC744 \uD5C8\uC6A9\uD55C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Allow pop-ups and retry."],INVALID_REQUEST:["\uC694\uCCAD \uC635\uC158\uACFC \uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC744 \uD655\uC778\uD558\uC138\uC694.","Check request options and active operations."],CONTENT_REFUSED:["\uBAA8\uB378\uC774 \uC751\uB2F5\uC744 \uAC70\uC808\uD588\uC5B4\uC694. \uC694\uCCAD\uC744 \uD655\uC778\uD558\uC138\uC694.","The model declined. Review the request."],EMPTY_RESPONSE:["\uD45C\uC2DC\uD560 \uC751\uB2F5\uC774 \uC5C6\uC5B4\uC694. \uBAA8\uB378 \uC9C0\uC6D0 \uBC94\uC704\uB97C \uD655\uC778\uD558\uC138\uC694.","No output. Check model capabilities."],INVALID_RESPONSE:["\uBAA8\uB378 \uC751\uB2F5 \uC2E4\uD328. \uC791\uC5C5 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Model response failed. Review the result."],UNSUPPORTED_CONTENT:["\uC9C0\uC6D0\uD558\uB294 \uC785\uB825 \uD615\uC2DD\uC744 \uD655\uC778\uD558\uC138\uC694.","Check supported input formats."],UNKNOWN:["\uC5F0\uACB0 \uC9C4\uB2E8\uC744 \uC2E4\uD589\uD558\uACE0 \uD558\uB124\uC2A4 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Run diagnostics and check Harness."]};function Y(e,t="UNKNOWN"){if(e instanceof Error){if(e.name==="TimeoutError")return"TIMEOUT";for(let i of["code"in e?e.code:void 0,e.message])if(typeof i=="string"&&Object.hasOwn(W,i))return i}return t}async function z(e,t,i="",s="",o="",n=!1){let p=await fetch("./chatgpt-connect/settings",{method:"POST",signal:t,headers:ne(e,i,s,o,n),cache:"no-store",redirect:"error"});if(p.status===404||!p.headers.get("content-type")?.includes("application/json"))throw Error("UNAVAILABLE");let u=await p.json();if(!p.ok)throw Object.assign(Error(u.error||"HOST"),{retrySeconds:u.retrySeconds});return u}var X="dsh-chatgpt-connect.language";function we(){try{let e=localStorage.getItem(X);if(e)return e==="ko"}catch{}return navigator.language.startsWith("ko")}function se(e){let[t,i]=(0,I.useState)(we),[s,o]=(0,I.useState)(!e),[{state:n,report:p,busy:u,error:N,retrySeconds:b,notice:A,chosen:k,query:a,managing:y},l]=(0,I.useReducer)(ae,ie),E=f=>l({type:"manage",value:f}),C=f=>l({type:"query",value:f}),_=f=>l({type:"chosen",value:f}),G=f=>l({type:"notice",value:f}),g=(0,I.useRef)(0),P=(0,I.useRef)(!1),c=(0,I.useRef)(null),w=(0,I.useRef)(0),V=(0,I.useRef)(null),he=(f,S)=>t?f:S,Z=n?.models.find(f=>f.id===k)??n?.models.find(f=>f.id===n.prefs?.recent[0])??n?.models[0],j=n?.connected,F=n?.pending,ee=n?.models.filter(f=>(f.name+" "+f.id).toLowerCase().includes(a.trim().toLowerCase()))??[];n?.prefs&&oe(ee,[...n.prefs.favorites,...n.prefs.recent]);let be=N||n?.error;async function K(...f){let[S,O=!1,L="",M=""]=f;if(O&&P.current)return;c.current?.abort();let U=new AbortController;c.current=U,P.current=!0;let H=++g.current;O||l({type:"begin",op:S});let D=null;try{if(S==="cancel"&&(V.current?.close(),V.current=null),["login","add","reconnect"].includes(S)){if(D=window.open("about:blank","_blank"),!D)throw Error("POPUP");D.opener=null,V.current=D}let T=await z(S,U.signal,n?.accountId,S==="test"?Z?.id:L,M,y||S==="accounts");if(T.switched){let q=T.switched;for(let te=0;te<12;te++){if(U.signal.aborted)return;try{let B=await z("status",U.signal,"","","",!0);if(B.accountId===q){T=B;break}}catch{}await new Promise(B=>setTimeout(B,250))}if(T.switched)throw Error("SESSION_CHANGED")}if(H!==g.current){D?.close();return}w.current=0,D&&(T.url&&new URL(T.url).origin==="https://auth.openai.com"?D.location.replace(T.url):D.close()),delete T.url,l({type:"result",op:S,data:T,quiet:O})}catch(T){if(D?.close(),H===g.current){w.current++;let q=T instanceof Error&&"retrySeconds"in T?T.retrySeconds:void 0;l({type:"failed",error:Y(T),retrySeconds:typeof q=="number"&&Number.isSafeInteger(q)&&q>0?q:void 0})}}finally{H===g.current&&(c.current=null,l({type:"end"}),P.current=!1)}}return(0,I.useEffect)(()=>(s&&K("status"),()=>{g.current++,c.current?.abort(),P.current=!1}),[s]),(0,I.useEffect)(()=>{if(u||!s)return;let f=!1,S;function O(){if(f||document.hidden)return;let U=w.current?Math.min(12e4,5e3*2**Math.min(5,w.current-1)):F?1500:j?Math.max(5e3,Math.min(6e4,(n?.expires??1/0)-Date.now()-12e4)):3e4;S=setTimeout(L,U)}async function L(){f||document.hidden||(clearTimeout(S),await K("status",!0),O())}function M(){clearTimeout(S),!document.hidden&&!P.current&&L()}return O(),document.addEventListener("visibilitychange",M),()=>{f=!0,clearTimeout(S),document.removeEventListener("visibilitychange",M)}},[F,u,s,j,n?.expires,n?.accountId,y,N]),(0,I.useEffect)(()=>{let f=n?.accountId,S=n?.revision;if(!s||!j||F||u||!f||S===void 0)return;let O=new AbortController,L=!1;async function M(){if(!(document.hidden||L||P.current)){L=!0;try{let H=await z("revision",O.signal,f);!O.signal.aborted&&H!==S&&await K("local",!0)}catch{}finally{L=!1}}}let U=setInterval(M,2e3);return document.addEventListener("visibilitychange",M),()=>{O.abort(),clearInterval(U),document.removeEventListener("visibilitychange",M)}},[s,j,F,u,n?.accountId,n?.revision,y]),{t:he,managing:y,manage:E,state:n,ko:t,language:i,disabled:!!u,active:j,pending:F,busy:u,run:K,expanded:s,expand:o,notice:A,errorCode:be,retrySeconds:b,query:a,filter:C,list:ee,selected:Z,choose:_,tell:G,report:p}}var d=require("react/jsx-runtime");function ce({account:e,t,ko:i,disabled:s,state:o}){let[n,p]=(0,R.useState)(7),[u,N]=(0,R.useState)(!1),[b,A]=(0,R.useState)(),[k,a]=(0,R.useState)(!1),[y,l]=(0,R.useState)(!1),E=(0,R.useRef)(null),C=c=>c.toLocaleString(i?"ko-KR":"en-US");async function _(c=!1){E.current?.abort();let w=new AbortController;E.current=w,a(!0),l(!1);try{let V=await z(c?"clear-usage":"usage",w.signal,e,String(n));w.signal.aborted||A(V)}catch{w.signal.aborted||(A(void 0),l(!0))}finally{w.signal.aborted||a(!1)}}(0,R.useEffect)(()=>{if(!u)return;_();let c=setInterval(()=>{!document.hidden&&!E.current?.signal.aborted&&!G.current&&_()},6e4);return()=>{clearInterval(c),E.current?.abort()}},[u,n,o?.verified]);let G=(0,R.useRef)(!1),g=b?.totals,P=Math.max(1,...b?.daily.map(c=>c.total)??[]);return(0,d.jsxs)("details",{className:"cg-card cg-usage",onToggle:c=>N(c.currentTarget.open),children:[(0,d.jsx)("summary",{children:t("\uB85C\uCEEC \uC0AC\uC6A9\uB7C9","Local usage")}),(0,d.jsxs)("div",{className:"cg-row",children:[(0,d.jsx)("div",{className:"cg-lang",children:[1,7,30].map(c=>(0,d.jsx)("button",{disabled:k,"aria-pressed":c===n,onClick:()=>{c!==n&&(A(void 0),p(c))},children:c===1?t("\uC624\uB298","Today"):t(c+"\uC77C",c+" days")},c))}),(0,d.jsx)("button",{className:"cg-link",disabled:k||s,onClick:()=>{_()},children:t("\uC0AC\uC6A9\uB7C9 \uC0C8\uB85C\uACE0\uCE68","Refresh usage")})]}),(0,d.jsx)("p",{className:"cg-muted",children:t("\uC774 \uAE30\uAE30\uC758 \uD604\uC7AC \uACC4\uC815\uC5D0\uC11C \uD50C\uB7EC\uADF8\uC778\uC774 \uBCF4\uB0B8 \uC694\uCCAD\uB9CC \uC9D1\uACC4\uD574\uC694. \uAD6C\uB3C5 \uC794\uC5EC\uB7C9\uC740 \uD45C\uC2DC\uB418\uC9C0 \uC54A\uC544\uC694.","Only plugin requests for this registration on this device. Plan balance is unavailable.")}),y&&(0,d.jsx)("p",{role:"alert",children:t("\uC0AC\uC6A9\uB7C9\uC744 \uC77D\uC9C0 \uBABB\uD588\uC5B4\uC694. \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Usage unavailable. Please retry.")}),k&&!b&&(0,d.jsx)("p",{role:"status",children:t("\uBD88\uB7EC\uC624\uB294 \uC911\u2026","Loading\u2026")}),b&&g&&(0,d.jsxs)(d.Fragment,{children:[(0,d.jsxs)("small",{children:[b.from," \u2013 ",b.through," UTC"]}),g.requests===0?(0,d.jsx)("p",{children:t("\uC774 \uAE30\uAC04\uC758 \uC694\uCCAD\uC774 \uC5C6\uC5B4\uC694.","No requests in this period.")}):(0,d.jsxs)(d.Fragment,{children:[b.interruptions.length>0&&(0,d.jsxs)("p",{className:"cg-muted",children:[t("\uC2E4\uD328 \uB2E8\uACC4","Failed requests by stage")," \xB7"," ",b.interruptions.map(({stage:c,count:w})=>({headers:t("\uC751\uB2F5 \uD5E4\uB354","Headers"),first:t("\uCCAB \uC774\uBCA4\uD2B8","First event"),idle:t("\uC2A4\uD2B8\uB9AC\uBC0D","Streaming"),total:t("\uC804\uCCB4 \uC2DC\uAC04 \uCD08\uACFC","Total timeout")})[c]+" "+C(w)).join(" \xB7 ")]}),(0,d.jsx)("div",{className:"cg-metrics",children:[[t("\uCD1D \uD1A0\uD070","Total tokens"),C(g.total)],[t("\uC694\uCCAD","Requests"),C(g.requests)],[t("\uC785\uB825 \uCE90\uC2DC \uBE44\uC728","Cached input"),g.input+g.cached?Math.round(100*g.cached/(g.input+g.cached))+"%":"\u2014"],[t("\uD3C9\uADE0 \uC18C\uC694 \uC2DC\uAC04","Avg duration"),(g.elapsed/g.requests/1e3).toFixed(2)+" s"],...[["firstMs",t("\uD3C9\uADE0 \uCCAB \uC774\uBCA4\uD2B8","Avg first event")],["textMs",t("\uD3C9\uADE0 \uCCAB \uD14D\uC2A4\uD2B8","Avg first text")],["generationMs",t("\uCCAB \uD14D\uC2A4\uD2B8 \uC774\uD6C4 \uD3C9\uADE0","Avg after first text")]].flatMap(([c,w])=>b.timing[c]===null?[]:[[w,C(b.timing[c])+" ms"]])].map(([c,w])=>(0,d.jsxs)("div",{children:[(0,d.jsx)("small",{children:c}),(0,d.jsx)("b",{children:w})]},c))}),g.reported<g.requests&&(0,d.jsx)("p",{role:"status",children:t(`${g.requests-g.reported}\uAC74\uC740 \uD1A0\uD070 \uC815\uBCF4\uAC00 \uC5C6\uC5B4 \uD569\uACC4\uC5D0\uC11C \uC81C\uC678\uD588\uC5B4\uC694.`,`Token counts unavailable for ${g.requests-g.reported} requests.`)}),(0,d.jsxs)("p",{children:[t("\uC77C\uBC18 \uC785\uB825","Uncached input")," ",C(g.input)," \xB7"," ",t("\uCE90\uC2DC \uC785\uB825","Cached input tokens")," ",C(g.cached)," \xB7"," ",t("\uCD9C\uB825","Output")," ",C(g.output)," (",t("\uCD94\uB860 \uD3EC\uD568","includes reasoning")," ",C(g.reasoning),")"]}),(0,d.jsxs)("p",{className:"cg-muted",children:[t("\uC644\uB8CC","Completed")," ",g.completed," \xB7 ",t("\uC2E4\uD328","Failed")," ",g.failed," \xB7 ",t("\uCDE8\uC18C","Cancelled")," ",g.cancelled," \xB7"," ",t("\uC694\uCCAD \uC81C\uD55C","Rate limited")," ",g.limited]}),n>1&&(0,d.jsxs)("details",{children:[(0,d.jsx)("summary",{children:t("\uC77C\uBCC4 \uD1A0\uD070","Daily tokens")}),(0,d.jsx)("div",{className:"cg-days",children:b.daily.map(c=>(0,d.jsxs)("div",{children:[(0,d.jsx)("span",{children:c.day.slice(5)}),(0,d.jsx)("progress",{max:P,value:c.total,"aria-label":c.day}),(0,d.jsx)("span",{children:C(c.total)})]},c.day))})]}),(0,d.jsx)("strong",{children:t("\uBAA8\uB378\uBCC4 \uC0AC\uC6A9\uB7C9","By model")}),b.models.map(c=>(0,d.jsxs)("div",{className:"cg-row",children:[(0,d.jsx)("span",{children:c.model}),(0,d.jsxs)("b",{children:[t(C(c.requests)+"\uAC74",C(c.requests)+" req")," ","\xB7 ",C(c.total)," ",t("\uD1A0\uD070","tokens")]})]},c.model))]}),(0,d.jsxs)("div",{className:"cg-row",children:[(0,d.jsx)("small",{children:t("\uCD5C\uB300 30\uC77C \uBCF4\uAD00","30-day history")}),(0,d.jsx)("button",{className:"cg-link",disabled:k||s,onClick:async()=>{if(confirm(t("\uC774 \uACC4\uC815\uC758 \uBAA8\uB4E0 \uAE30\uAC04 \uB85C\uCEEC \uC0AC\uC6A9\uB7C9\uC744 \uC0AD\uC81C\uD560\uAE4C\uC694?","Clear all local usage history for this registration?"))){G.current=!0;try{await _(!0)}finally{G.current=!1}}},children:t("\uC0AC\uC6A9\uB7C9 \uAE30\uB85D \uC0AD\uC81C","Clear history")})]})]})]})}var J=require("react"),m=require("react/jsx-runtime");function re({t:e,state:t,managing:i,manage:s,run:o,disabled:n,pending:p}){let[u,N]=(0,J.useState)(""),[b,A]=(0,J.useState)(""),[k,a]=(0,J.useState)(""),y=n||p;return t?(0,m.jsxs)("div",{className:"cg-card cg-dashboard",children:[(0,m.jsxs)("div",{className:"cg-row",children:[(0,m.jsx)("strong",{children:e("\uD504\uB85C\uD544 \uACC4\uC815","Profile accounts")}),(0,m.jsx)("button",{"aria-expanded":i,disabled:y,onClick:()=>i?s(!1):o("accounts"),children:i?e("\uBAA9\uB85D \uB2EB\uAE30","Hide accounts"):e("\uACC4\uC815 \uCD94\uAC00 \uBC0F \uC804\uD658","Add or switch accounts")})]}),i&&(0,m.jsxs)(m.Fragment,{children:[(0,m.jsx)("p",{className:"cg-muted",children:e("\uC804\uD658\uD558\uBA74 \uC774 \uD504\uB85C\uD544\uC758 \uAE30\uBCF8 \uACC4\uC815\uC774 \uBC14\uB00C\uC5B4\uC694. \uB2E4\uB978 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uC5D0\uC11C\uB294 \uC0C8 \uCC44\uD305\uC744 \uC2DC\uC791\uD558\uC138\uC694.","Switching saves this profile\u2019s default. Start a new chat when changing workspaces.")}),t.accounts?.map(l=>{let E=l.id===t.accountId;return(0,m.jsxs)("div",{className:"cg-entry","data-current":E,children:[(0,m.jsxs)("div",{className:"cg-row",children:[(0,m.jsx)("b",{children:l.alias||l.id}),E&&(0,m.jsx)("span",{className:"cg-recent",children:e("\uC0AC\uC6A9 \uC911","Active")})]}),(0,m.jsx)("div",{className:"cg-muted",children:[l.alias&&l.id,l.account,l.business&&"Business",!l.connected&&e("\uB85C\uADF8\uC778 \uD544\uC694","Sign-in required")].filter(Boolean).join(" \xB7 ")}),b===l.id?(0,m.jsxs)("form",{className:"cg-actions",onSubmit:C=>{C.preventDefault(),o("rename",!1,l.id,k),A("")},children:[(0,m.jsx)("input",{"aria-label":e("\uBCC4\uCE6D","Alias"),maxLength:48,value:k,onChange:C=>a(C.target.value)}),(0,m.jsx)("button",{disabled:y,children:e("\uC800\uC7A5","Save")}),(0,m.jsx)("button",{type:"button",onClick:()=>A(""),children:e("\uCDE8\uC18C","Cancel")})]}):(0,m.jsxs)("div",{className:"cg-actions",children:[!E&&(l.connected?(0,m.jsx)("button",{className:"cg-main",disabled:y,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uD504\uB85C\uD544 \uAE30\uBCF8\uAC12\uC73C\uB85C \uC124\uC815\uD560\uAE4C\uC694? \uAE30\uC874 \uB300\uD654\uC5D0\uB294 \uB2E4\uB978 \uACC4\uC815\uC758 \uB0B4\uC6A9\uC774 \uD3EC\uD568\uB420 \uC218 \uC788\uC5B4\uC694.","Switch this profile to this account? Existing chats may contain another account\u2019s data.")+`
`+l.id)&&o("switch",!1,l.id)},children:e("\uC804\uD658","Switch")}):(0,m.jsx)("button",{disabled:y,onClick:()=>o("reconnect",!1,l.id),children:e("\uB2E4\uC2DC \uB85C\uADF8\uC778","Sign in again")})),(0,m.jsx)("button",{disabled:y,onClick:()=>{a(l.alias),A(l.id)},children:e("\uBCC4\uCE6D \uD3B8\uC9D1","Edit alias")}),!E&&(0,m.jsx)("button",{disabled:y,className:"cg-link",onClick:()=>{confirm(e("\uC774 \uB4F1\uB85D\uC744 \uC0AD\uC81C\uD558\uBA74 \uACF5\uC720 \uC911\uC778 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uB429\uB2C8\uB2E4.","Removing this registration signs out every profile sharing it.")+`
`+l.id)&&o("remove",!1,l.id)},children:e("\uC0AD\uC81C","Remove")})]})]},l.id)}),(0,m.jsxs)("form",{className:"cg-actions",onSubmit:l=>{l.preventDefault(),o("add",!1,u)},children:[(0,m.jsx)("input",{value:u,pattern:"[a-z][a-z0-9\\-]{0,47}",required:!0,maxLength:48,onChange:l=>N(l.target.value),"aria-label":e("\uC0C8 \uACC4\uC815 ID","New account ID"),placeholder:e("\uC0C8 \uACC4\uC815 ID (\uC608: personal)","New ID (e.g. personal)")}),(0,m.jsx)("button",{disabled:y||!u||u===t.accountId,children:e("\uACC4\uC815 \uCD94\uAC00","Add account")})]}),(0,m.jsx)("p",{className:"cg-muted",children:e("\uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uACE0 \uC601\uBB38 \uC18C\uBB38\uC790\xB7\uC22B\uC790\xB7\uD558\uC774\uD508\uB9CC \uC0AC\uC6A9\uD558\uC138\uC694. \uB85C\uADF8\uC778\uD574\uB3C4 \uC790\uB3D9 \uC804\uD658\uB418\uC9C0 \uC54A\uC544\uC694.","Use lowercase letters, numbers and hyphens, starting with a letter. Adding an account keeps the current one active.")})]})]}):null}var v=require("react/jsx-runtime");function de({t:e,state:t,ko:i,pending:s,active:o,errorCode:n,disabled:p,run:u}){let N=s?e("\uC2B9\uC778 \uB300\uAE30 \uC911","Awaiting approval"):o?e("\uC5F0\uACB0\uB428","Connected"):t?e("\uC5F0\uACB0 \uC548 \uB428","Disconnected"):n?e("\uD655\uC778 \uBD88\uAC00","Unavailable"):e("\uD655\uC778 \uC911","Checking");return(0,v.jsxs)("div",{className:"cg-card",children:[(0,v.jsxs)("div",{className:"cg-row",children:[(0,v.jsxs)("span",{className:"cg-status","data-tone":s?"waiting":o?"on":"off",children:[(0,v.jsx)("i",{}),N]}),(0,v.jsx)("button",{className:"cg-link",disabled:p,onClick:()=>u("status"),children:e("\uC0C1\uD0DC \uD655\uC778","Refresh status")})]}),t?.accountId&&(0,v.jsxs)("div",{className:"cg-muted",children:[e("\uACC4\uC815 ID","Account ID")," \xB7 ",(0,v.jsx)("b",{children:t.accountId})]}),o&&t?(0,v.jsxs)(v.Fragment,{children:[(0,v.jsx)("div",{className:"cg-account",children:t.prefs?.alias||t.account||e("ChatGPT \uACC4\uC815","ChatGPT account")}),(0,v.jsxs)("div",{className:"cg-muted",children:[t.business?"ChatGPT Business":e("\uD50C\uB79C \uC0AC\uC6A9 \uC2B9\uC778\uB428","Plan access granted")," ","\xB7 ",e("\uC790\uB3D9 \uAC31\uC2E0","Auto-refresh")]}),t.expires&&(0,v.jsxs)("div",{className:"cg-muted",children:[e("\uD1A0\uD070 \uB9CC\uB8CC","Token expires")," ",new Date(t.expires).toLocaleString(i?"ko-KR":"en-US")]})]}):(0,v.jsx)("p",{children:s?e("\uC0C8 \uD0ED\uC5D0\uC11C \uB85C\uADF8\uC778\uD558\uACE0 \uC0AC\uC6A9\uD560 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.","Complete sign-in and select your workspace in the new tab."):e("ChatGPT \uD50C\uB79C\uC73C\uB85C \uD558\uB124\uC2A4\uC5D0\uC11C GPT\uB97C \uC0AC\uC6A9\uD558\uC138\uC694. \uC694\uCCAD\uC740 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD558\uBA70 ChatGPT \uC124\uC815\uC5D0\uC11C \uAD00\uB9AC\uD560 \uC218 \uC788\uC5B4\uC694.","Use your ChatGPT plan in Harness. Requests use your allowance or credits. Manage access in ChatGPT settings.")}),t?.adding&&(0,v.jsxs)("p",{children:[e("\uC2B9\uC778 \uB300\uAE30 \uC911\uC778 \uACC4\uC815","Waiting for consent for")," \xB7 ",t.adding]}),(0,v.jsxs)("div",{className:"cg-actions",children:[s?(0,v.jsx)("button",{onClick:()=>u("cancel"),disabled:p,children:e("\uB85C\uADF8\uC778 \uCDE8\uC18C","Cancel sign-in")}):o?(0,v.jsx)("button",{disabled:p,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uACF5\uC720\uD558\uB294 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uD560\uAE4C\uC694?","Sign out of this account in all profiles that use it?"))&&u("logout")},children:e("\uB85C\uADF8\uC544\uC6C3","Sign out")}):(0,v.jsx)("button",{disabled:p||!t,className:"cg-main",onClick:()=>u("login"),children:e("ChatGPT\uB85C \uACC4\uC18D\uD558\uAE30","Continue with ChatGPT")}),(o||t?.registered)&&!s&&(0,v.jsx)("button",{disabled:p,className:"cg-link",onClick:()=>{confirm(e("\uC800\uC7A5\uD55C \uACC4\uC815 \uC5F0\uACB0\uC744 \uC9C0\uC6B8\uAE4C\uC694? \uB2E4\uC74C \uB85C\uADF8\uC778\uC5D0\uC11C \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uB2E4\uC2DC \uC120\uD0DD\uD560 \uC218 \uC788\uC5B4\uC694.","Forget this registration and sign out? You can select another workspace next time."))&&u("forget")},children:e("\uACC4\uC815 \uC5F0\uACB0 \uCD08\uAE30\uD654","Forget account")})]})]})}var r=require("react/jsx-runtime");function le({t:e,state:t,ko:i,active:s,disabled:o,run:n,query:p,filter:u,list:N,selected:b,choose:A,tell:k}){return t?(0,r.jsxs)(r.Fragment,{children:[" ",s&&(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)("div",{className:"cg-row",children:[(0,r.jsxs)("strong",{children:[e("\uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378","Available models")," \xB7"," ",t.models.length]}),(0,r.jsx)("button",{disabled:o,onClick:()=>n("sync"),children:e("\uB3D9\uAE30\uD654","Sync models")})]}),t.updated&&(0,r.jsxs)("div",{className:"cg-muted",children:[e("\uCD5C\uADFC \uB3D9\uAE30\uD654","Last synced")," ",new Date(t.updated).toLocaleString(i?"ko-KR":"en-US")]}),t.models.length>0?(0,r.jsxs)(r.Fragment,{children:[(0,r.jsx)("input",{value:p,type:"search","aria-label":e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),placeholder:e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),onChange:a=>u(a.target.value)}),(0,r.jsx)("p",{className:"cg-muted",children:e("\uC990\uACA8\uCC3E\uAE30\uC640 \uCD5C\uADFC \uBAA8\uB378\uC744 \uBA3C\uC800 \uD45C\uC2DC\uD574\uC694. \uBAA8\uB378 \uC774\uB984\uC744 \uB204\uB974\uBA74 \uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uB300\uC0C1\uC73C\uB85C \uC120\uD0DD\uB3FC\uC694.","Favorites and recent models appear first. Select a name to use it for testing.")}),(0,r.jsxs)("div",{className:"cg-list",children:[N.map(a=>(0,r.jsxs)("div",{children:[(0,r.jsxs)("div",{className:"cg-row",children:[(0,r.jsx)("button",{disabled:o,className:"cg-model",onClick:()=>{A(a.id),k(""),n("recent",!1,a.id)},children:(0,r.jsx)("b",{children:a.name})}),t.prefs?.recent.includes(a.id)&&(0,r.jsx)("small",{className:"cg-recent",children:e("\uCD5C\uADFC","Recent")}),(0,r.jsx)("button",{className:"cg-star",disabled:o,"aria-pressed":!!t.prefs?.favorites.includes(a.id),"aria-label":e("\uC990\uACA8\uCC3E\uAE30","Favorite")+" "+a.name,onClick:()=>n(t.prefs?.favorites.includes(a.id)?"unfavorite":"favorite",!1,a.id),children:t.prefs?.favorites.includes(a.id)?"\u2605":"\u2606"})]}),(0,r.jsx)("div",{className:"cg-muted",children:[a.id,a.image?e("\uC774\uBBF8\uC9C0 \uC9C0\uC6D0","Images"):e("\uD14D\uC2A4\uD2B8 \uC804\uC6A9","Text only"),a.context?e(a.context.toLocaleString()+" \uD1A0\uD070",a.context.toLocaleString()+" tokens"):null,a.efforts.join(" / ")].filter(Boolean).join(" \xB7 ")}),(a.limit||a.efforts.length>0)&&(0,r.jsxs)("details",{className:"cg-tune",children:[(0,r.jsxs)("summary",{children:[e("\uBAA8\uB378 \uC124\uC815","Model settings"),a.cap||a.effort?" \xB7 "+e("\uC0AC\uC6A9\uC790 \uC9C0\uC815","Custom"):""]}),(0,r.jsxs)("form",{onSubmit:y=>{y.preventDefault();let l=new FormData(y.currentTarget);n("configure",!1,a.id,JSON.stringify({context:l.get("cap")?Number(l.get("cap")):void 0,effort:l.get("effort")||void 0}))},children:[a.limit&&(0,r.jsxs)("label",{children:[e("\uCEE8\uD14D\uC2A4\uD2B8 \uD55C\uB3C4","Context limit"),(0,r.jsx)("input",{name:"cap",type:"number",min:"1",max:a.limit,placeholder:String(a.limit),defaultValue:a.cap,disabled:o})]}),a.efforts.length>0&&(0,r.jsxs)("label",{children:[e("\uAE30\uBCF8 \uCD94\uB860 \uC218\uC900","Reasoning effort"),(0,r.jsxs)("select",{name:"effort",defaultValue:a.effort??"",disabled:o,children:[(0,r.jsxs)("option",{value:"",children:[e("\uBAA8\uB378 \uAE30\uBCF8\uAC12","Model default")," ",a.defaultEffort]}),a.efforts.map(y=>(0,r.jsx)("option",{value:y,children:y},y))]})]}),(0,r.jsx)("button",{type:"submit",disabled:o,children:e("\uC801\uC6A9","Apply")}),(0,r.jsx)("button",{type:"button",disabled:o,onClick:y=>{y.currentTarget.form?.reset(),n("configure",!1,a.id,"{}")},children:e("\uCD08\uAE30\uD654","Reset")})]},JSON.stringify([t.accountId,a]))]})]},a.id)),!N.length&&(0,r.jsx)("p",{children:e("\uAC80\uC0C9 \uACB0\uACFC\uAC00 \uC5C6\uC5B4\uC694.","No matching models.")})]}),(0,r.jsx)("strong",{children:e("\uBAA8\uB378 \uC751\uB2F5 \uD14C\uC2A4\uD2B8","Connection test")}),(0,r.jsx)("p",{className:"cg-muted",children:e("\uC694\uCCAD 1\uD68C\uAC00 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD574\uC694. \uAE30\uBCF8 \uBAA8\uB378\uC740 \uC720\uC9C0\uB3FC\uC694.","One short request uses plan allowance or credits. Your chat model stays unchanged.")}),(0,r.jsxs)("div",{className:"cg-actions",children:[(0,r.jsx)("select",{"aria-label":e("\uD14C\uC2A4\uD2B8 \uBAA8\uB378","Test model"),disabled:o,value:b?.id,onChange:a=>{A(a.target.value),k("")},children:t.models.map(a=>(0,r.jsx)("option",{value:a.id,children:a.name},a.id))}),(0,r.jsx)("button",{disabled:o,className:"cg-main",onClick:()=>{confirm(e("\uC120\uD0DD\uD55C \uBAA8\uB378\uC5D0 \uD14C\uC2A4\uD2B8 \uC694\uCCAD\uC744 \uD55C \uBC88 \uBCF4\uB0BC\uAE4C\uC694?","Send one test request to the selected model?"))&&n("test")},children:e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8","Test response")})]})]}):(0,r.jsx)("p",{children:e("\uC0AC\uC6A9\uD560 \uC218 \uC788\uB294 \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C \uAD8C\uD55C\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.","No models available. Check your plan access.")})]})]}):null}var ue=require("react");var Q={name:"@0disoft/dsh-chatgpt-connect",version:"0.17.0",type:"module",engines:{node:">=22.18",dsh:"0.2.2-rc.5 || 0.3.0-alpha.1"},scripts:{test:"node --test test/*.test.ts",check:"tsc --noEmit && node scripts/matrix.mjs",upgrades:"node scripts/upgrades.mjs","release:check":"node scripts/release.mjs","test:keyring":"node --test test/account.test.ts test/registry.test.ts","inspect:dsh":"node src/inspect.ts",build:"tsc -p tsconfig.build.json && node scripts/client.mjs",bundle:"npm run build && npm pack --ignore-scripts",smoke:"npm run bundle && node scripts/smoke.mjs",verify:"npm run check && npm test && npm run inspect:dsh && npm run smoke",auth:"node src/plugin/cli.ts",models:"node src/plugin/cli.ts models","test:web":"npm run bundle && node scripts/browser.mjs",lifecycle:"node scripts/lifecycle.mjs","verify:release":"npm run verify && npm run lifecycle && node scripts/browser.mjs",doctor:"node src/plugin/cli.ts doctor","test:model":"node src/plugin/cli.ts test",benchmark:"npm run build && node --expose-gc scripts/benchmark.mjs"},devDependencies:{"@deepseek-ai/dsh-authorization":"0.2.2-rc.5","@deepseek-ai/dsh-credentials":"0.2.2-rc.5","@deepseek-ai/dsh-llm":"0.2.2-rc.5","@types/node":"^24.19.5","@types/react":"^18.3.32",esbuild:"^0.28.2","playwright-core":"^1.66.0",prettier:"^3.10.2",typescript:"^7.0.2"},main:"./dist/index.js",files:["dist/*.js","cordis.patch.yml"],dsh:{bundle:{patch:"./cordis.patch.yml"},client:{platform:"web",inject:["@deepseek-ai/dsh-client-ui-settings","@deepseek-ai/dsh-client-ui-settings-models"]}},peerDependencies:{"@deepseek-ai/dsh-llm":"0.2.2-rc.5 || 0.3.0-alpha.1"},peerDependenciesMeta:{"@deepseek-ai/dsh-llm":{optional:!0}},dependencies:{"@napi-rs/keyring":"2.1.2","eventsource-parser":"4.1.3",jose:"6.3.1"},bin:{"dsh-chatgpt-connect":"./dist/cli.js"},exports:{".":"./dist/index.js","./client":"./dist/client.js","./package.json":"./package.json"},description:"Connect a ChatGPT account to DeepSeek Harness with browser sign-in, model discovery and streamed tool calls.",license:"MIT",author:"0disoft",repository:{type:"git",url:"git+https://github.com/0disoft/dsh-chatgpt-connect.git"},homepage:"https://github.com/0disoft/dsh-chatgpt-connect#readme",bugs:{url:"https://github.com/0disoft/dsh-chatgpt-connect/issues"},publishConfig:{access:"public",tag:"latest"},keywords:["dsh","deepseek-harness","chatgpt"]};var x=require("react/jsx-runtime");function pe({t:e,retrySeconds:t,errorCode:i,ko:s,notice:o,busy:n}){let p=i&&Y(Error(i));return(0,x.jsx)("div",{"aria-live":"polite",children:p?(0,x.jsxs)("p",{className:"cg-alert",children:[(0,x.jsx)("b",{children:p})," \xB7 ",W[p][s?0:1],t&&(p==="RATE_LIMIT"||p==="SERVER")?e(" \uAD8C\uC7A5 \uB300\uAE30 \uC2DC\uAC04 "+t+"\uCD08"," Suggested wait "+t+" s"):null]}):o?(0,x.jsx)("p",{className:"cg-good",children:o==="verified"?e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uD1B5\uACFC","Response verified"):e("\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD588\uC5B4\uC694.","Models synced.")}):n?(0,x.jsx)("p",{children:e("\uCC98\uB9AC \uC911\u2026","Working\u2026")}):null})}function ge({t:e,ko:t,disabled:i,run:s,pending:o,report:n}){let[p,u]=(0,ue.useState)(""),N={installation:e("\uD50C\uB7EC\uADF8\uC778 \uC124\uCE58","Plugin installation"),compatibility:e("\uD558\uB124\uC2A4 \uC5F0\uB3D9","Harness integration"),provider:e("\uBAA8\uB378 \uACF5\uAE09\uC790 \uB4F1\uB85D","Provider registration"),keyring:e("\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1","OS keyring"),login:e("ChatGPT \uB85C\uADF8\uC778","ChatGPT sign-in"),models:e("\uBAA8\uB378 \uBAA9\uB85D","Model catalog")},b={ok:e("\uC815\uC0C1","Passed"),failed:e("\uD655\uC778 \uD544\uC694","Failed"),skipped:e("\uAC74\uB108\uB700","Skipped"),unknown:e("\uBBF8\uD655\uC778","Unknown"),configured:e("\uC124\uC815\uB428","Configured")};async function A(){try{await navigator.clipboard.writeText(JSON.stringify({version:Q.version,...n},null,2)),u("ok")}catch{u("failed")}}return(0,x.jsxs)("div",{className:"cg-card",children:[(0,x.jsxs)("div",{className:"cg-row",children:[(0,x.jsx)("strong",{children:e("\uC5F0\uACB0 \uC9C4\uB2E8","Diagnostics")}),(0,x.jsx)("button",{disabled:i||o,onClick:()=>{u(""),s("doctor")},children:e("\uC9C4\uB2E8 \uC2E4\uD589","Run diagnostics")})]}),(0,x.jsx)("p",{className:"cg-muted",children:e("\uCD94\uB860 \uC694\uCCAD \uC5C6\uC774 \uC5F0\uACB0 \uC0C1\uD0DC\uC640 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD655\uC778\uD574\uC694.","Checks connectivity and model discovery without inference.")}),n&&(0,x.jsxs)("div",{"aria-live":"polite",children:[n.harness&&(0,x.jsxs)("small",{children:["DSH LLM ",n.harness.version," \xB7"," ",{verified:e("\uAC80\uC99D \uC644\uB8CC","Verified"),experimental:e("\uC2E4\uD5D8 \uC9C0\uC6D0","Experimental"),unverified:e("\uBBF8\uAC80\uC99D","Unverified"),unsupported:e("\uBBF8\uC9C0\uC6D0","Unsupported")}[n.harness.status]]}),Object.keys(N).map(k=>(0,x.jsxs)("div",{className:"cg-row cg-check",children:[(0,x.jsx)("span",{children:N[k]}),(0,x.jsxs)("span",{className:n.checks[k]==="ok"?"cg-good":n.checks[k]==="failed"?"cg-alert":"cg-muted",children:[b[n.checks[k]],k==="models"&&n.count!==void 0?" \xB7 "+n.count:""]})]},k)),n.error&&(0,x.jsxs)("p",{className:"cg-alert",children:[(0,x.jsx)("b",{children:n.error})," \xB7 ",W[n.error][t?0:1]]}),(0,x.jsxs)("div",{className:"cg-actions",children:[(0,x.jsx)("button",{onClick:A,children:e("\uC9C4\uB2E8 \uACB0\uACFC \uBCF5\uC0AC","Copy diagnostics")}),(0,x.jsx)("span",{role:"status",children:p==="ok"?e("\uBCF5\uC0AC\uD588\uC5B4\uC694.","Copied."):p==="failed"?e("\uD074\uB9BD\uBCF4\uB4DC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check clipboard permission."):null})]})]})]})}var me=`.cgpc {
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
`;var h=require("react/jsx-runtime"),Te=["slots"];function Ee(e){function t(i,s,o={}){e.slots.inject(i,()=>e.slots.register({name:i,id:"chatgpt-connect",...o},s))}t("settings.section",fe,{label:()=>"ChatGPT",order:15}),t("settings.section.icon",Re),t("settings.models.footer",()=>(0,h.jsx)(fe,{compact:!0}))}function Re({size:e=18}){return(0,h.jsx)("svg",{"aria-hidden":"true",width:e,height:e,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",children:(0,h.jsx)("path",{d:"M8 13a5 5 0 0 0 7.6.6l4-4a5 5 0 0 0-7-7l-2.2 2.2M16 11a5 5 0 0 0-7.6-.6l-4 4a5 5 0 0 0 7 7l2.2-2.2"})})}function fe({compact:e=!1}){let t=se(e),{t:i,ko:s,expanded:o,expand:n,disabled:p,language:u}=t;return(0,h.jsxs)("section",{className:"cgpc",lang:s?"ko":"en","data-compact":e,children:[(0,h.jsx)("style",{children:me}),(0,h.jsxs)("div",{className:"cg-row",children:[(0,h.jsxs)("strong",{children:["ChatGPT Connect"," ",(0,h.jsxs)("small",{className:"cg-muted",children:["v",Q.version]})]}),e?(0,h.jsx)("button",{className:"cg-link",disabled:p,"aria-expanded":o,onClick:()=>n(!o),children:o?i("\uC811\uAE30","Collapse"):i("\uACC4\uC815 \uAD00\uB9AC","Manage account")}):(0,h.jsx)("div",{className:"cg-lang",children:["\uD55C\uAD6D\uC5B4","EN"].map((N,b)=>(0,h.jsx)("button",{"aria-pressed":s===(b===0),onClick:()=>{u(b===0);try{localStorage.setItem(X,b===0?"ko":"en")}catch{}},children:N},N))})]}),o&&(0,h.jsxs)(h.Fragment,{children:[!t.active&&t.state&&!t.pending&&(0,h.jsxs)("div",{className:"cg-steps",children:[(0,h.jsx)("strong",{children:i("ChatGPT \uC5F0\uACB0 \uC2DC\uC791","Connect your ChatGPT account")}),(0,h.jsx)("p",{children:i("1. \uB85C\uADF8\uC778\uD558\uACE0 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC120\uD0DD \u2192 2. \uBAA8\uB378 \uB3D9\uAE30\uD654 \u2192 3. \uCC44\uD305\uC5D0\uC11C ChatGPT Connect \uBAA8\uB378 \uC120\uD0DD","1. Sign in and select a workspace \u2192 2. Sync models \u2192 3. Choose a ChatGPT Connect model in chat")})]}),(0,h.jsx)(de,{...t}),(0,h.jsx)(re,{...t},t.state?.accountId),(0,h.jsx)(pe,{...t}),t.active&&t.state?.accountId&&(0,h.jsx)(ce,{account:t.state.accountId,...t},"usage:"+t.state.accountId),(0,h.jsx)(le,{...t}),(0,h.jsx)(ge,{...t})]})]})}
;return module.exports}});
