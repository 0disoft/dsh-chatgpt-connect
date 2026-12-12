window.__ModuleLoader__.load({id:"@0disoft/dsh-chatgpt-connect",factory:require=>{var module={exports:{}};var exports=module.exports;
"use strict";var te=Object.defineProperty;var Pe=Object.getOwnPropertyDescriptor;var _e=Object.getOwnPropertyNames;var qe=Object.prototype.hasOwnProperty;var Ve=(e,t)=>{for(var a in t)te(e,a,{get:t[a],enumerable:!0})},Ge=(e,t,a,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of _e(t))!qe.call(e,i)&&i!==a&&te(e,i,{get:()=>t[i],enumerable:!(n=Pe(t,i))||n.enumerable});return e};var Fe=e=>Ge(te({},"__esModule",{value:!0}),e);var Ye={};Ve(Ye,{apply:()=>ze,inject:()=>Ke});module.exports=Fe(Ye);var q=require("react/jsx-runtime");function ae({t:e,state:t,report:a,pending:n,disabled:i,notice:o,errorCode:s}){let c=a?.checks,d=!!t?.connected&&!!t.models.length&&t.error!=="STALE",h=c&&[c.installation,c.compatibility,c.provider,c.keyring],A=h?.includes("failed"),T=A||!t||s==="KEYRING"||s==="UNAVAILABLE",[M,E]=T?["doctor",e("\uC9C4\uB2E8\uC73C\uB85C \uC774\uB3D9","Review diagnostics")]:t.connected?d?["test",e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8\uB85C \uC774\uB3D9","Go to response test")]:["sync",e("\uBAA8\uB378 \uB3D9\uAE30\uD654\uB85C \uC774\uB3D9","Go to model sync")]:["login",e("\uB85C\uADF8\uC778\uC73C\uB85C \uC774\uB3D9","Go to sign-in")],p=d&&!T&&!n&&!a?.error;return(0,q.jsxs)("details",{className:"cg-steps",open:!p,children:[(0,q.jsx)("summary",{children:p?e("\uCC44\uD305\uC5D0\uC11C chatgpt-connect \uBAA8\uB378\uC744 \uC120\uD0DD\uD558\uC138\uC694","Choose a chatgpt-connect model in chat"):e("ChatGPT \uC5F0\uACB0 \uAC00\uC774\uB4DC","ChatGPT setup")}),(0,q.jsx)("p",{children:e("\uAE30\uBCF8 openai-codex\uC640 \uB85C\uADF8\uC778 \uC124\uC815\uC774 \uB2EC\uB77C\uC694. \uCC44\uD305\uC5D0\uC11C\uB294 chatgpt-connect \uACBD\uB85C\uB97C \uC0AC\uC6A9\uD558\uC138\uC694.","Use chatgpt-connect in chat. The built-in openai-codex route has separate credentials.")}),(0,q.jsxs)("ol",{children:[(0,q.jsxs)("li",{children:[e("\uD558\uB124\uC2A4 \xB7 \uACF5\uAE09\uC790 \xB7 \uD0A4\uB9C1","Harness \xB7 provider \xB7 keyring")," \u2014"," ",A?e("\uC9C4\uB2E8 \uACB0\uACFC \uD655\uC778 \uD544\uC694","Review failed checks"):h?.every(v=>v==="ok")?e("\uC9C4\uB2E8 \uD1B5\uACFC","Checks passed"):e("\uC9C4\uB2E8\uC5D0\uC11C \uD655\uC778 \uAC00\uB2A5","Run diagnostics to verify")]}),(0,q.jsxs)("li",{children:[e("\uACC4\uC815 \uC2B9\uC778","Account consent")," \u2014"," ",n?e("\uBE0C\uB77C\uC6B0\uC800 \uD655\uC778 \uC911","Waiting for browser"):t?.connected?e("\uC644\uB8CC","Approved"):e("\uB85C\uADF8\uC778 \uD544\uC694","Sign in required")]}),(0,q.jsxs)("li",{children:[e("\uBAA8\uB378 \uD0D0\uC0C9","Model discovery")," \u2014 ",t?.models.length??0,t?.error==="STALE"&&e(" (\uC774\uC804 \uBAA9\uB85D)"," (cached)")]}),(0,q.jsxs)("li",{children:[e("\uC751\uB2F5 \uD655\uC778","Response check")," \u2014"," ",o==="verified"?e("\uD1B5\uACFC","Passed"):e("\uC120\uD0DD \uC0AC\uD56D \xB7 \uD50C\uB79C \uC694\uCCAD 1\uD68C \uC0AC\uC6A9","Optional \xB7 uses one plan request")]})]}),!n&&(0,q.jsx)("button",{type:"button",disabled:i,onClick:v=>{let w=v.currentTarget.closest(".cgpc")?.querySelector(`button[data-step="${M}"]`);w?.focus(),w?.scrollIntoView({block:"center"})},children:E})]},String(p))}var V=require("react");function ce(e){let t=["requests","completed","failed","limited","cancelled","reported","input","cached","output","reasoning","total","elapsed"],a=["avgMs","textMs","textSamples","tps","speedSamples","cachePct","failurePct"],n=[["group","from_utc","through_utc","model",...t,...a],...e.daily.map(o=>["day",o.day,o.day,"",...t.map(s=>o[s]),...a.map(()=>"")]),...e.models.map(o=>["model",e.from,e.through,o.model,...t.map(s=>o[s]),...a.map(s=>o[s])])];function i(o){let s=String(o??"");return'"'+(/^\s*[=+@-]|^[\t\r\n]/.test(s)?"'"+s:s).replaceAll('"','""')+'"'}return n.map(o=>o.map(i).join(",")).join(`\r
`)+`\r
`}var ne={nameLength:48,count:32},je={status:"none",doctor:"none",accounts:"none",login:"none",cancel:"none",logout:"none",forget:"none",sync:"none",local:"none",revision:"none",add:"account",reconnect:"account",remove:"account",switch:"account",rename:"account",test:"model",configure:"model",preset:"model","delete-preset":"model",budget:"period",favorite:"model",unfavorite:"model",recent:"model",usage:"period","clear-usage":"period"};function le(e,t,a="",n="",i=!1,o){let s=je[e]==="model";return{"x-chatgpt-connect":"1","x-connect-action":e,...o===void 0?{}:{"x-connect-since":String(o)},"x-connect-account":t,"x-connect-model":s?encodeURIComponent(a):"","x-connect-target":s?"":a,...e==="configure"?{"x-connect-options":n}:{"x-connect-label":encodeURIComponent(n)},"x-connect-list":i?"1":"0"}}function de(e,t){let a=new Map([...new Set(t)].map((n,i)=>[n,i]));return e.sort((n,i)=>(a.get(n.id)??1/0)-(a.get(i.id)??1/0))}function pe(e,t,a,n,i){let o=new Map(t?.models.map(c=>[c.model,c])),s=e.filter(c=>{if(a&&!c.image||n>0&&(c.context??0)<n)return!1;let d=o.get(c.id);return i==="errors"?d&&d.failed+d.limited>0:i==="clean"?d&&d.requests>d.cancelled&&!d.failed&&!d.limited:i==="fast"?d&&d.textSamples>=3:i==="speed"?d&&d.speedSamples>=3:!0});return i==="fast"&&s.sort((c,d)=>o.get(c.id).textMs-o.get(d.id).textMs),i==="speed"&&s.sort((c,d)=>o.get(d.id).tps-o.get(c.id).tps),s}var J=["dayTokens","dayRequests","weekTokens","weekRequests"];var f=require("react/jsx-runtime");function oe(e){return{dayTokens:e("\uC624\uB298 \uD1A0\uD070","Daily tokens budget"),dayRequests:e("\uC624\uB298 \uC694\uCCAD","Daily requests"),weekTokens:e("\uCD5C\uADFC 7\uC77C \uD1A0\uD070","7-day tokens"),weekRequests:e("\uCD5C\uADFC 7\uC77C \uC694\uCCAD","7-day requests")}}function ue({data:e,t,disabled:a,save:n}){let i=oe(t);return(0,f.jsxs)(f.Fragment,{children:[J.map(o=>{let s=e.limits[o];return s?(0,f.jsxs)("div",{className:"cg-row",children:[(0,f.jsx)("span",{children:i[o]}),(0,f.jsx)("progress",{"aria-label":i[o],max:s,value:e.used[o]}),(0,f.jsxs)("b",{children:[e.used[o].toLocaleString()," / ",s.toLocaleString()]})]},o):null}),(0,f.jsxs)("details",{className:"cg-tune",children:[(0,f.jsx)("summary",{children:t("\uB85C\uCEEC \uC608\uC0B0 \uC124\uC815","Local budgets")}),(0,f.jsx)("p",{className:"cg-muted",children:t("UTC \uAE30\uC900 \uC624\uB298\uACFC \uC624\uB298\uC744 \uD3EC\uD568\uD55C \uCD5C\uADFC 7\uC77C\uC758 \uACBD\uACE0 \uAE30\uC900\uC774\uC5D0\uC694. \uBE48\uCE78\uC740 \uACBD\uACE0\uB97C \uB055\uB2C8\uB2E4. \uC694\uCCAD\uC740 \uACC4\uC18D \uD5C8\uC6A9\uB3FC\uC694.","Warnings only, for today and the last 7 UTC days including today. Leave blank to disable. Requests remain available.")}),(0,f.jsxs)("form",{onSubmit:o=>{o.preventDefault();let s=new FormData(o.currentTarget),c={};for(let d of J)s.get(d)&&(c[d]=Number(s.get(d)));n(c)},children:[J.map(o=>(0,f.jsxs)("label",{children:[i[o],(0,f.jsx)("input",{type:"number",min:1,max:Number.MAX_SAFE_INTEGER,name:o,defaultValue:e.limits[o],disabled:a})]},o)),(0,f.jsx)("button",{disabled:a,children:t("\uC608\uC0B0 \uC800\uC7A5","Save budgets")})]},JSON.stringify(e.limits))]}),(0,f.jsx)("div",{className:"cg-row",children:["CSV","JSON"].map(o=>(0,f.jsx)("button",{className:"cg-link",onClick:()=>{let s=document.createElement("a"),c=URL.createObjectURL(new Blob([o==="CSV"?ce(e):JSON.stringify(e,null,2)],{type:o==="CSV"?"text/csv;charset=utf-8":"application/json"}));s.download="usage-"+e.from+"-"+e.through+"."+o.toLowerCase(),s.href=c,s.click(),setTimeout(()=>URL.revokeObjectURL(c),1e3)},children:t(o+" \uB0B4\uBCF4\uB0B4\uAE30","Export "+o)},o))})]})}function ge({data:e,t}){let a=n=>n===null?"\u2014":n+"%";return(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)("strong",{children:t("\uBAA8\uB378\uBCC4 \uBE44\uAD50","Compare models")}),(0,f.jsx)("p",{className:"cg-muted",children:t("\uCCAB \uD14D\uC2A4\uD2B8\uC640 \uC18D\uB3C4\uB294 \uD45C\uBCF8\uC774 \uAC01\uAC01 3\uAC74 \uC774\uC0C1\uC77C \uB54C \uD45C\uC2DC\uD574\uC694. \uC18D\uB3C4\uB294 \uCCAB \uD14D\uC2A4\uD2B8 \uC774\uD6C4 \uC2DC\uAC04\uACFC \uCD94\uB860 \uD3EC\uD568 \uCD9C\uB825 \uD1A0\uD070\uC73C\uB85C \uACC4\uC0B0\uD55C \uCD94\uC815\uCE58\uC608\uC694.","First text and speed require 3 samples each. Speed estimates use time after first text and output tokens including reasoning.")}),e.models.map(n=>(0,f.jsxs)("div",{className:"cg-compare",children:[(0,f.jsxs)("div",{className:"cg-row",children:[(0,f.jsx)("strong",{children:n.model}),(0,f.jsxs)("b",{children:[n.requests," ",t("\uAC74","req")," \xB7 ",n.total.toLocaleString()," ",t("\uD1A0\uD070","tokens")]})]}),(0,f.jsxs)("small",{children:[t("\uD3C9\uADE0","Avg")," ",n.avgMs," ms \xB7 ",t("\uCCAB \uD14D\uC2A4\uD2B8","First text")," ",n.textSamples>=3?n.textMs+" ms":"\u2014"," (n=",n.textSamples,") \xB7"," ",n.speedSamples>=3?n.tps:"\u2014"," tok/s (n=",n.speedSamples,")"]}),(0,f.jsxs)("small",{children:[t("\uCE90\uC2DC","Cache")," ",a(n.cachePct)," \xB7 ",t("\uC2E4\uD328","Failed")," ",a(n.failurePct)," \xB7 ",t("\uC81C\uD55C","Limited")," ",n.limited]})]},n.model))]})}function me(){let e;return{get busy(){return!!e},start(t){if(!(e&&(t||!e.quiet)))return e?.controller.abort(),e={controller:new AbortController,quiet:t},e.controller.signal},finish(t){return t!==e?.controller.signal?!1:(e=void 0,!0)},dispose(){e?.controller.abort(),e=void 0}}}async function fe(e,t,a,n=12e3){let i=AbortSignal.any([t,AbortSignal.timeout(n)]);for(;!i.aborted;){try{let o=await a(i);if(!i.aborted&&o.accountId===e)return o}catch(o){if(!i.aborted&&(!(o instanceof Error)||!["UNAVAILABLE","SESSION_CHANGED"].includes(o.message))&&!(o instanceof TypeError))throw o}if(i.aborted)break;await new Promise(o=>{function s(){clearTimeout(c),i.removeEventListener("abort",s),o()}let c=setTimeout(s,250);i.addEventListener("abort",s,{once:!0})})}throw t.throwIfAborted(),Error("SESSION_CHANGED")}var be={busy:"",error:"",notice:"",chosen:"",query:"",managing:!1};function he(e,t){switch(t.type){case"begin":return{...e,busy:t.op,report:void 0,notice:""};case"end":return{...e,busy:""};case"failed":return{...e,error:t.error,retrySeconds:t.retrySeconds};case"manage":return{...e,managing:t.value};case"chosen":case"query":case"notice":return{...e,[t.type]:t.value};case"result":{let{op:a,quiet:n,data:i}=t;if(a==="doctor")return{...e,report:i.report,error:""};if(i.adding&&e.state&&(a==="add"||a==="reconnect"))return{...e,state:{...e.state,pending:!0,adding:i.adding,error:void 0},error:""};let o=i.accountId!==e.state?.accountId||i.connected!==e.state?.connected||a==="logout"||a==="forget",s=n&&!o&&!i.error&&["REVOCATION_UNCONFIRMED","MISMATCH"].includes(e.error);return{...e,state:i,retrySeconds:i.retrySeconds,managing:e.managing||a==="accounts",report:n&&!o?e.report:void 0,chosen:o?"":e.chosen,query:o?"":e.query,notice:i.verified?"verified":a==="sync"&&!i.error?"synced":o?"":e.notice,error:i.revoked===!1?"REVOCATION_UNCONFIRMED":i.verified===!1?"MISMATCH":s?e.error:""}}}}var R=require("react");var Q={INVALID_BACKUP:["\uBC31\uC5C5 \uBC84\uC804\uACFC \uD30C\uC77C \uB0B4\uC6A9\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the backup format and schema version."],BACKUP_IO:["\uBC31\uC5C5 \uACBD\uB85C\uC640 \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694. \uAE30\uC874 \uD30C\uC77C\uC740 \uB36E\uC5B4\uC4F0\uC9C0 \uC54A\uC544\uC694.","Check the backup path and permissions. Existing files are never overwritten."],UPDATE_INVALID:["\uB9B4\uB9AC\uC2A4\uC640 \uB9C8\uCF13 \uC815\uBCF4\uB97C \uD655\uC778\uD560 \uC218 \uC5C6\uC5B4\uC694.","Release and market metadata could not be verified."],UPDATE_UNAVAILABLE:["\uC5C5\uB370\uC774\uD2B8 \uC815\uBCF4\uB97C \uAC00\uC838\uC624\uC9C0 \uBABB\uD588\uC5B4\uC694.","Release information unavailable. Retry later."],DATABASE_VERSION:["\uC0C8 \uBC84\uC804\uC5D0\uC11C \uB9CC\uB4E0 \uC124\uC815\uC774\uC5D0\uC694. \uD50C\uB7EC\uADF8\uC778\uC744 \uC5C5\uB370\uC774\uD2B8\uD558\uC138\uC694.","Update the plugin to read this newer settings database."],ACCOUNT_REMOVED:["\uC0AD\uC81C\uB41C \uACC4\uC815\uC774\uC5D0\uC694. account use <id>\uB85C \uB2E4\uC2DC \uC120\uD0DD\uD558\uAC70\uB098 account reset\uC73C\uB85C \uD504\uB85C\uD544 \uAE30\uBCF8\uAC12\uC744 \uD655\uC778\uD558\uC138\uC694.","Account removed. Select with account use <id> or return to the profile with account reset."],KEYRING_SIZE:["\uC778\uC99D \uC815\uBCF4\uAC00 \uD0A4\uB9C1 \uC800\uC7A5 \uD55C\uB3C4\uB97C \uCD08\uACFC\uD588\uC5B4\uC694.","The registration exceeds keyring storage limits."],BROWSER_FAILED:["\uBE0C\uB77C\uC6B0\uC800\uB97C \uC5F4\uC9C0 \uBABB\uD588\uC5B4\uC694. \uC2E4\uD589 \uC635\uC158 \uC5C6\uC774 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Cannot launch the browser. Retry login without a browser flag."],INVALID_MODEL_OPTIONS:["\uBAA8\uB378\uC758 \uCEE8\uD14D\uC2A4\uD2B8 \uD55C\uB3C4\uC640 \uC9C0\uC6D0 \uCD94\uB860 \uC218\uC900\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the model context limit and supported reasoning levels."],TASK_ACTIVE:["\uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC774 \uB05D\uB09C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Wait for active tasks to finish and try again."],SWITCH_UNAVAILABLE:["\uD504\uB85C\uD544 \uC124\uC815 \uD3B8\uC9D1\uAE30\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC5B4\uC694.","The profile editor is unavailable."],INVALID_ALIAS:["\uBCC4\uCE6D\uC740 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Use a label of up to 48 characters."],ACCOUNT_EXISTS:["\uC774\uBBF8 \uB4F1\uB85D\uB41C ID\uC608\uC694. \uBAA9\uB85D\uC5D0\uC11C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","This ID is registered. Sign in again from the list."],INVALID_ACCOUNT:["\uACC4\uC815 ID\uC640 \uD504\uB85C\uD544 \uC124\uC815\uC744 \uD655\uC778\uD558\uC138\uC694. \uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uB294 \uC601\uBB38 \uC18C\uBB38\uC790, \uC22B\uC790, \uD558\uC774\uD508\uC744 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Check the profile and account ID. Start with a lowercase letter and use up to 48 lowercase letters, digits or hyphens."],INVALID_MODE:["\uD558\uB124\uC2A4\uC758 \uD50C\uB7EC\uADF8\uC778 \uBAA8\uB4DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check the plugin mode in this profile."],LOGIN_TIMEOUT:["\uC2B9\uC778 \uC2DC\uAC04\uC774 \uC9C0\uB098\uC11C \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD574\uC57C \uD574\uC694.","Sign-in timed out. Start again."],LOGIN_CANCELLED:["\uB85C\uADF8\uC778\uC774 \uCDE8\uC18C\uB410\uC5B4\uC694. \uD544\uC694\uD560 \uB54C \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Sign-in cancelled. Start again when ready."],ALREADY_CONNECTED:["\uC774\uBBF8 \uC5F0\uACB0\uB410\uC5B4\uC694. \uC0C1\uD0DC\uB97C \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Already connected. Refresh status."],CONSENT_INCOMPLETE:["\uC2B9\uC778\uC774 \uC644\uB8CC\uB418\uC9C0 \uC54A\uC558\uC5B4\uC694. \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC120\uD0DD\uACFC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Finish consent for the intended workspace."],SESSION_CHANGED:["\uACC4\uC815 \uC0C1\uD0DC\uAC00 \uBCC0\uACBD\uB410\uC5B4\uC694. \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Account changed. Refresh status."],SESSION_BUSY:["\uB2E4\uB978 \uC791\uC5C5\uC774 \uC138\uC158\uC744 \uC0AC\uC6A9 \uC911\uC774\uC5D0\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Session in use. Wait and retry."],LOGIN_REQUIRED:["ChatGPT\uC5D0 \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in to ChatGPT."],ACCOUNT_MISMATCH:["\uB4F1\uB85D\uB41C \uACC4\uC815\uC73C\uB85C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in with the previously registered account."],INVALID_CLIENT:["\uB4F1\uB85D\uC774 \uC720\uD6A8\uD558\uC9C0 \uC54A\uC544\uC694. \uACC4\uC815 \uC5F0\uACB0\uC744 \uCD08\uAE30\uD654\uD55C \uB4A4 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid registration. Forget the account and sign in again."],EXCHANGE_FAILED:["\uC778\uC99D \uCF54\uB4DC \uAD50\uD658 \uC2E4\uD328. \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD558\uC138\uC694.","Code exchange failed. Restart sign-in."],REFRESH_FAILED:["\uC138\uC158 \uAC31\uC2E0 \uC2E4\uD328. \uB124\uD2B8\uC6CC\uD06C \uD655\uC778 \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Refresh failed. Check connectivity and retry."],REVOCATION_UNCONFIRMED:["ChatGPT \uC124\uC815\uC5D0\uC11C \uC571 \uC5F0\uACB0 \uD574\uC81C\uB97C \uD655\uC778\uD558\uC138\uC694.","Check revocation in ChatGPT settings."],TOKEN_INVALID:["\uC778\uC99D \uC751\uB2F5\uC774 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC544\uC694. \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid token response. Sign in again."],PLAN_NOT_GRANTED:["\uACC4\uC815\uC758 \uD50C\uB79C \uC0AC\uC6A9 \uAD8C\uD55C\uACFC \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC815\uCC45\uC744 \uD655\uC778\uD558\uC138\uC694.","Check plan permission and workspace policy."],IDENTITY:["\uACC4\uC815 \uAC80\uC99D \uC2E4\uD328. \uC2DC\uC2A4\uD15C \uC2DC\uAC01\uACFC \uB85C\uADF8\uC778 \uACC4\uC815\uC744 \uD655\uC778\uD558\uC138\uC694.","Identity check failed. Check the system clock and account."],VAULT_INVALID:["\uC800\uC7A5\uB41C \uB4F1\uB85D \uC815\uBCF4\uB97C \uC77D\uC744 \uC218 \uC5C6\uC5B4\uC694. \uD0A4\uB9C1\uACFC \uD30C\uC77C \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check keyring data and directory permissions."],HOST_ID:["\uD638\uC2A4\uD2B8 ID \uD30C\uC77C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the host ID file."],KEYRING:["\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1\uC744 \uC7A0\uAE08 \uD574\uC81C\uD558\uACE0 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Unlock the OS keyring and retry."],TRANSPORT:["\uB124\uD2B8\uC6CC\uD06C \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Check network connectivity."],TIMEOUT:["\uC694\uCCAD \uC2DC\uAC04\uC774 \uCD08\uACFC\uB410\uC5B4\uC694. \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Request timed out. Check connectivity."],AUTH:["\uC778\uC99D \uC0C1\uD0DC\uC640 \uACC4\uC815 \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check sign-in and account permissions."],RATE_LIMIT:["\uC0AC\uC6A9 \uD55C\uB3C4\uB97C \uD655\uC778\uD558\uACE0 \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Check usage limits and retry later."],SERVER:["\uBAA8\uB378 \uC11C\uBE44\uC2A4\uAC00 \uC77C\uC2DC\uC801\uC73C\uB85C \uC751\uB2F5\uD558\uC9C0 \uC54A\uC544\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Service unavailable. Retry later."],INVALID_CATALOG:["\uBAA8\uB378 \uBAA9\uB85D \uD615\uC2DD\uC774 \uB2EC\uB77C\uC84C\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uC5C5\uB370\uC774\uD2B8\uB97C \uD655\uC778\uD558\uC138\uC694.","Invalid catalog. Check plugin updates."],NO_MODELS:["\uD45C\uC2DC \uAC00\uB2A5\uD55C \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C\uC744 \uD655\uC778\uD558\uC138\uC694.","No visible models. Check plan access."],UNKNOWN_MODEL:["\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD55C \uB4A4 \uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378\uC744 \uC120\uD0DD\uD558\uC138\uC694.","Sync models and choose an available ID."],SIGN_IN:["\uACC4\uC815\uACFC \uC2B9\uC778 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uACE0 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Check consent and retry sign-in."],STALE:["\uC774\uC804 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD45C\uC2DC\uD558\uACE0 \uC788\uC5B4\uC694. \uB2E4\uC2DC \uB3D9\uAE30\uD654\uD558\uC138\uC694.","Showing cached models. Sync again."],MISMATCH:["\uD14C\uC2A4\uD2B8 \uC751\uB2F5\uC774 \uC77C\uCE58\uD558\uC9C0 \uC54A\uC544\uC694. \uC120\uD0DD\uD55C \uBAA8\uB378\uC744 \uD655\uC778\uD558\uC138\uC694.","Unexpected test response. Check the selected model."],STREAM_CLOSED:["\uC751\uB2F5\uC774 \uC911\uB2E8\uB410\uC5B4\uC694. \uC7AC\uC2DC\uB3C4 \uC804\uC5D0 \uC2E4\uD589 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Stream ended early. Review results before retrying."],MALFORMED_RESPONSE:["\uC751\uB2F5 \uD615\uC2DD\uC744 \uD655\uC778\uD560 \uC218 \uC5C6\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uBC84\uC804\uC744 \uD655\uC778\uD558\uC138\uC694.","Malformed response. Check plugin compatibility."],UNAVAILABLE:["\uD558\uB124\uC2A4\uC758 \uACC4\uC815 \uBAA8\uB4DC\uC640 \uC124\uCE58 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check Harness installation and account mode."],POPUP:["\uD31D\uC5C5\uC744 \uD5C8\uC6A9\uD55C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Allow pop-ups and retry."],INVALID_REQUEST:["\uC694\uCCAD \uC635\uC158\uACFC \uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC744 \uD655\uC778\uD558\uC138\uC694.","Check request options and active operations."],CONTENT_REFUSED:["\uBAA8\uB378\uC774 \uC751\uB2F5\uC744 \uAC70\uC808\uD588\uC5B4\uC694. \uC694\uCCAD\uC744 \uD655\uC778\uD558\uC138\uC694.","The model declined. Review the request."],EMPTY_RESPONSE:["\uD45C\uC2DC\uD560 \uC751\uB2F5\uC774 \uC5C6\uC5B4\uC694. \uBAA8\uB378 \uC9C0\uC6D0 \uBC94\uC704\uB97C \uD655\uC778\uD558\uC138\uC694.","No output. Check model capabilities."],INVALID_RESPONSE:["\uBAA8\uB378 \uC751\uB2F5 \uC2E4\uD328. \uC791\uC5C5 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Model response failed. Review the result."],UNSUPPORTED_CONTENT:["\uC9C0\uC6D0\uD558\uB294 \uC785\uB825 \uD615\uC2DD\uC744 \uD655\uC778\uD558\uC138\uC694.","Check supported input formats."],UNKNOWN:["\uC5F0\uACB0 \uC9C4\uB2E8\uC744 \uC2E4\uD589\uD558\uACE0 \uD558\uB124\uC2A4 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Run diagnostics and check Harness."]};function $(e,t="UNKNOWN"){if(e instanceof Error){if(e.name==="TimeoutError")return"TIMEOUT";for(let a of["code"in e?e.code:void 0,e.message])if(typeof a=="string"&&Object.hasOwn(Q,a))return a}return t}async function z(e,t,a="",n="",i="",o=!1,s){let c=await fetch("./chatgpt-connect/settings",{method:"POST",signal:t,headers:le(e,a,n,i,o,s),cache:"no-store",redirect:"error"});if(c.status===404||!c.headers.get("content-type")?.includes("application/json"))throw Error("UNAVAILABLE");let d=await c.json();if(!c.ok)throw Object.assign(Error(d.error||"HOST"),{retrySeconds:d.retrySeconds});return d}var ie="dsh-chatgpt-connect.language";function He(){try{let e=localStorage.getItem(ie);if(e)return e==="ko"}catch{}return navigator.language.startsWith("ko")}function ye(e){let t="dsh-chatgpt-connect.accounts."+(e?"footer":"panel"),[a,n]=(0,R.useState)(He),[i,o]=(0,R.useState)(!e),[{state:s,report:c,busy:d,error:h,retrySeconds:A,notice:T,chosen:M,query:E,managing:p},v]=(0,R.useReducer)(he,be,m=>{try{return{...m,managing:sessionStorage.getItem(t)==="open"}}catch{return m}});(0,R.useEffect)(()=>{try{p?sessionStorage.setItem(t,"open"):sessionStorage.removeItem(t)}catch{}},[p,t]);let w=m=>v({type:"manage",value:m}),G=m=>v({type:"query",value:m}),g=m=>v({type:"chosen",value:m}),B=m=>v({type:"notice",value:m}),[r]=(0,R.useState)(me),y=(0,R.useRef)(0),L=(0,R.useRef)(null),F=(m,k)=>a?m:k,W=s?.models.find(m=>m.id===M)??s?.models.find(m=>m.id===s.prefs?.recent[0])??s?.models[0],j=s?.connected,K=s?.pending,se=s?.models.filter(m=>(m.name+" "+m.id).toLowerCase().includes(E.trim().toLowerCase()))??[];s?.prefs&&de(se,[...s.prefs.favorites,...s.prefs.recent]);let Re=h||s?.error;async function Y(...m){let[k,P=!1,O="",H=""]=m,_=r.start(P);if(!_)return;P||v({type:"begin",op:k});let D=null;try{if(k==="cancel"&&(L.current?.close(),L.current=null),["login","add","reconnect"].includes(k)){if(D=window.open("about:blank","_blank"),!D)throw Error("POPUP");D.opener=null,L.current=D}let I=await z(k,_,s?.accountId,k==="test"?W?.id:O,H,p||k==="accounts");if(I.switched&&(I=await fe(I.switched,_,U=>z("status",U,"","","",!0))),_.aborted){D?.close();return}y.current=0,D&&(I.url&&new URL(I.url).origin==="https://auth.openai.com"?D.location.replace(I.url):D.close()),delete I.url,v({type:"result",op:k,data:I,quiet:P}),k==="configure"&&!I.error&&g(O)}catch(I){if(D?.close(),!_.aborted){y.current++;let U=I instanceof Error&&"retrySeconds"in I?I.retrySeconds:void 0;v({type:"failed",error:$(I),retrySeconds:typeof U=="number"&&Number.isSafeInteger(U)&&U>0?U:void 0})}}finally{r.finish(_)&&!P&&v({type:"end"})}}(0,R.useEffect)(()=>(i&&Y("status"),()=>{r.dispose()}),[i]),(0,R.useEffect)(()=>{if(d||!i)return;let m=!1,k;function P(){if(m||document.hidden)return;let _=y.current?Math.min(12e4,5e3*2**Math.min(5,y.current-1)):K?1500:j?Math.max(5e3,Math.min(6e4,(s?.expires??1/0)-Date.now()-12e4)):3e4;k=setTimeout(O,_)}async function O(){m||document.hidden||(clearTimeout(k),await Y("status",!0),P())}function H(){clearTimeout(k),!document.hidden&&!r.busy&&O()}return P(),document.addEventListener("visibilitychange",H),()=>{m=!0,clearTimeout(k),document.removeEventListener("visibilitychange",H)}},[K,d,i,j,s?.expires,s?.accountId,p,h]),(0,R.useEffect)(()=>{let m=s?.accountId,k=s?.revision;if(!i||!j||K||d||!m||k===void 0)return;let P,O,H=!1;function _(U){!H&&!document.hidden&&(P=setTimeout(D,U))}async function D(){if(H||document.hidden||O)return;if(r.busy)return _(2e3);let U=O=new AbortController,Me=performance.now();try{let Ue=await z("revision",U.signal,m,"","",!1,k);!U.signal.aborted&&!r.busy&&Ue!==k&&await Y("local",!0)}catch{}finally{O===U&&(O=void 0,_(Math.max(0,2e3-(performance.now()-Me))))}}function I(){clearTimeout(P),O?.abort(),O=void 0,document.hidden||D()}return D(),document.addEventListener("visibilitychange",I),()=>{H=!0,document.removeEventListener("visibilitychange",I),clearTimeout(P),O?.abort()}},[i,j,K,d,s?.accountId,s?.revision,p]);let Le=!!d,[re,Oe]=(0,R.useState)(),De=j&&re?.account===s?.accountId?re?.data:void 0;return{t:F,usage:De,setStats:Oe,managing:p,manage:w,state:s,ko:a,language:n,disabled:Le,active:j,pending:K,busy:d,run:Y,expanded:i,expand:o,notice:T,errorCode:Re,retrySeconds:A,query:E,filter:G,list:se,selected:W,choose:g,tell:B,report:c}}var u=require("react/jsx-runtime");function ve({account:e,usage:t,setStats:a,t:n,ko:i,disabled:o,state:s}){let[c,d]=(0,V.useState)(7),[h,A]=(0,V.useState)(!1),[T,M]=(0,V.useState)(!1),E=(0,V.useRef)(null),p=r=>r.toLocaleString(i?"ko-KR":"en-US"),v=r=>a({account:e,data:r});async function w(r=!1,y){E.current?.abort();let L=new AbortController;E.current=L,A(!0),M(!1);try{let F=await z(r?"clear-usage":y?"budget":"usage",L.signal,e,String(c),y?JSON.stringify(y):"");L.signal.aborted||v(F)}catch{L.signal.aborted||(v(void 0),M(!0))}finally{L.signal.aborted||A(!1)}}(0,V.useEffect)(()=>{w();let r=setInterval(()=>{!document.hidden&&!E.current?.signal.aborted&&!G.current&&w()},6e4);return()=>{clearInterval(r),E.current?.abort()}},[c,s?.verified,s?.revision]);let G=(0,V.useRef)(!1),g=t?.totals,B=Math.max(1,...t?.daily.map(r=>r.total)??[]);return(0,u.jsxs)(u.Fragment,{children:[!!t?.alerts.length&&(0,u.jsxs)("p",{className:"cg-alert",role:"status",children:[n("\uB85C\uCEEC \uC608\uC0B0 \uB3C4\uB2EC","Local budget reached")," \xB7"," ",t.alerts.map(r=>oe(n)[r]).join(", ")]}),(0,u.jsxs)("details",{className:"cg-card cg-usage",children:[(0,u.jsx)("summary",{children:n("\uB85C\uCEEC \uC0AC\uC6A9\uB7C9","Local usage")}),(0,u.jsxs)("div",{className:"cg-row",children:[(0,u.jsx)("div",{className:"cg-lang",children:[1,7,30].map(r=>(0,u.jsx)("button",{disabled:h,"aria-pressed":r===c,onClick:()=>{r!==c&&(v(void 0),d(r))},children:r===1?n("\uC624\uB298","Today"):n(r+"\uC77C",r+" days")},r))}),(0,u.jsx)("button",{className:"cg-link",disabled:h||o,onClick:()=>{w()},children:n("\uC0AC\uC6A9\uB7C9 \uC0C8\uB85C\uACE0\uCE68","Refresh usage")})]}),(0,u.jsx)("p",{className:"cg-muted",children:n("\uC774 \uAE30\uAE30\uC758 \uD604\uC7AC \uACC4\uC815\uC5D0\uC11C \uD50C\uB7EC\uADF8\uC778\uC774 \uBCF4\uB0B8 \uC694\uCCAD\uB9CC \uC9D1\uACC4\uD574\uC694. \uAD6C\uB3C5 \uC794\uC5EC\uB7C9\uC740 \uD45C\uC2DC\uB418\uC9C0 \uC54A\uC544\uC694.","Only plugin requests for this registration on this device. Plan balance is unavailable.")}),T&&(0,u.jsx)("p",{role:"alert",children:n("\uC0AC\uC6A9\uB7C9\uC744 \uC77D\uC9C0 \uBABB\uD588\uC5B4\uC694. \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Usage unavailable. Please retry.")}),h&&!t&&(0,u.jsx)("p",{role:"status",children:n("\uBD88\uB7EC\uC624\uB294 \uC911\u2026","Loading\u2026")}),t&&g&&(0,u.jsxs)(u.Fragment,{children:[(0,u.jsxs)("small",{children:[t.from," \u2013 ",t.through," UTC"]}),(0,u.jsx)(ue,{t:n,data:t,disabled:h||o,save:r=>{w(!1,r)}}),g.requests===0?(0,u.jsx)("p",{children:n("\uC774 \uAE30\uAC04\uC758 \uC694\uCCAD\uC774 \uC5C6\uC5B4\uC694.","No requests in this period.")}):(0,u.jsxs)(u.Fragment,{children:[t.interruptions.length>0&&(0,u.jsxs)("p",{className:"cg-muted",children:[n("\uC2E4\uD328 \uB2E8\uACC4","Failed requests by stage")," \xB7"," ",t.interruptions.map(({stage:r,count:y})=>({headers:n("\uC751\uB2F5 \uD5E4\uB354","Headers"),first:n("\uCCAB \uC774\uBCA4\uD2B8","First event"),idle:n("\uC2A4\uD2B8\uB9AC\uBC0D","Streaming"),total:n("\uC804\uCCB4 \uC2DC\uAC04 \uCD08\uACFC","Total timeout")})[r]+" "+p(y)).join(" \xB7 ")]}),(0,u.jsx)("div",{className:"cg-metrics",children:[[n("\uCD1D \uD1A0\uD070","Total tokens"),p(g.total)],[n("\uC694\uCCAD","Requests"),p(g.requests)],[n("\uC785\uB825 \uCE90\uC2DC \uBE44\uC728","Cached input"),g.input+g.cached?Math.round(100*g.cached/(g.input+g.cached))+"%":"\u2014"],[n("\uD3C9\uADE0 \uC18C\uC694 \uC2DC\uAC04","Avg duration"),(g.elapsed/g.requests/1e3).toFixed(2)+" s"],...[["firstMs",n("\uD3C9\uADE0 \uCCAB \uC774\uBCA4\uD2B8","Avg first event")],["textMs",n("\uD3C9\uADE0 \uCCAB \uD14D\uC2A4\uD2B8","Avg first text")],["generationMs",n("\uCCAB \uD14D\uC2A4\uD2B8 \uC774\uD6C4 \uD3C9\uADE0","Avg after first text")]].flatMap(([r,y])=>t.timing[r]===null?[]:[[y,p(t.timing[r])+" ms"]])].map(([r,y])=>(0,u.jsxs)("div",{children:[(0,u.jsx)("small",{children:r}),(0,u.jsx)("b",{children:y})]},r))}),g.reported<g.requests&&(0,u.jsx)("p",{role:"status",children:n(`${g.requests-g.reported}\uAC74\uC740 \uD1A0\uD070 \uC815\uBCF4\uAC00 \uC5C6\uC5B4 \uD569\uACC4\uC5D0\uC11C \uC81C\uC678\uD588\uC5B4\uC694.`,`Token counts unavailable for ${g.requests-g.reported} requests.`)}),(0,u.jsxs)("p",{children:[n("\uC77C\uBC18 \uC785\uB825","Uncached input")," ",p(g.input)," \xB7"," ",n("\uCE90\uC2DC \uC785\uB825","Cached input tokens")," ",p(g.cached)," \xB7"," ",n("\uCD9C\uB825","Output")," ",p(g.output)," (",n("\uCD94\uB860 \uD3EC\uD568","includes reasoning")," ",p(g.reasoning),")"]}),(0,u.jsxs)("p",{className:"cg-muted",children:[n("\uC644\uB8CC","Completed")," ",g.completed," \xB7 ",n("\uC2E4\uD328","Failed")," ",g.failed," \xB7 ",n("\uCDE8\uC18C","Cancelled")," ",g.cancelled," \xB7"," ",n("\uC694\uCCAD \uC81C\uD55C","Rate limited")," ",g.limited]}),c>1&&(0,u.jsxs)("details",{children:[(0,u.jsx)("summary",{children:n("\uC77C\uBCC4 \uD1A0\uD070","Daily tokens")}),(0,u.jsx)("div",{className:"cg-days",children:t.daily.map(r=>(0,u.jsxs)("div",{children:[(0,u.jsx)("span",{children:r.day.slice(5)}),(0,u.jsx)("progress",{max:B,value:r.total,"aria-label":r.day}),(0,u.jsx)("span",{children:p(r.total)})]},r.day))})]}),(0,u.jsx)(ge,{data:t,t:n})]}),(0,u.jsxs)("div",{className:"cg-row",children:[(0,u.jsx)("small",{children:n("\uCD5C\uB300 30\uC77C \uBCF4\uAD00","30-day history")}),(0,u.jsx)("button",{className:"cg-link",disabled:h||o,onClick:async()=>{if(confirm(n("\uC774 \uACC4\uC815\uC758 \uBAA8\uB4E0 \uAE30\uAC04 \uB85C\uCEEC \uC0AC\uC6A9\uB7C9\uC744 \uC0AD\uC81C\uD560\uAE4C\uC694?","Clear all local usage history for this registration?"))){G.current=!0;try{await w(!0)}finally{G.current=!1}}},children:n("\uC0AC\uC6A9\uB7C9 \uAE30\uB85D \uC0AD\uC81C","Clear history")})]})]})]})]})}var Z=require("react"),b=require("react/jsx-runtime");function xe({t:e,state:t,managing:a,manage:n,run:i,disabled:o,pending:s}){let[c,d]=(0,Z.useState)(""),[h,A]=(0,Z.useState)(""),[T,M]=(0,Z.useState)(""),E=o||s;return t?(0,b.jsxs)("div",{className:"cg-card cg-dashboard",children:[(0,b.jsxs)("div",{className:"cg-row",children:[(0,b.jsx)("strong",{children:e("\uD504\uB85C\uD544 \uACC4\uC815","Profile accounts")}),(0,b.jsx)("button",{"aria-expanded":a,disabled:E,onClick:()=>a?n(!1):i("accounts"),children:a?e("\uBAA9\uB85D \uB2EB\uAE30","Hide accounts"):e("\uACC4\uC815 \uCD94\uAC00 \uBC0F \uC804\uD658","Add or switch accounts")})]}),a&&(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("p",{className:"cg-muted",children:e("\uC804\uD658\uD558\uBA74 \uC774 \uD504\uB85C\uD544\uC758 \uAE30\uBCF8 \uACC4\uC815\uC774 \uBC14\uB00C\uC5B4\uC694. \uB2E4\uB978 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uC5D0\uC11C\uB294 \uC0C8 \uCC44\uD305\uC744 \uC2DC\uC791\uD558\uC138\uC694.","Switching saves this profile\u2019s default. Start a new chat when changing workspaces.")}),t.accounts?.map(p=>{let v=p.id===t.accountId;return(0,b.jsxs)("div",{className:"cg-entry","data-current":v,children:[(0,b.jsxs)("div",{className:"cg-row",children:[(0,b.jsx)("b",{children:p.alias||p.id}),v&&(0,b.jsx)("span",{className:"cg-recent",children:e("\uC0AC\uC6A9 \uC911","Active")})]}),(0,b.jsx)("div",{className:"cg-muted",children:[p.alias&&p.id,p.account,p.business&&"Business",!p.connected&&e("\uB85C\uADF8\uC778 \uD544\uC694","Sign-in required")].filter(Boolean).join(" \xB7 ")}),h===p.id?(0,b.jsxs)("form",{className:"cg-actions",onSubmit:w=>{w.preventDefault(),i("rename",!1,p.id,T),A("")},children:[(0,b.jsx)("input",{"aria-label":e("\uBCC4\uCE6D","Alias"),maxLength:48,value:T,onChange:w=>M(w.target.value)}),(0,b.jsx)("button",{disabled:E,children:e("\uC800\uC7A5","Save")}),(0,b.jsx)("button",{type:"button",onClick:()=>A(""),children:e("\uCDE8\uC18C","Cancel")})]}):(0,b.jsxs)("div",{className:"cg-actions",children:[!v&&(p.connected?(0,b.jsx)("button",{className:"cg-main",disabled:E,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uD504\uB85C\uD544 \uAE30\uBCF8\uAC12\uC73C\uB85C \uC124\uC815\uD560\uAE4C\uC694? \uAE30\uC874 \uB300\uD654\uC5D0\uB294 \uB2E4\uB978 \uACC4\uC815\uC758 \uB0B4\uC6A9\uC774 \uD3EC\uD568\uB420 \uC218 \uC788\uC5B4\uC694.","Switch this profile to this account? Existing chats may contain another account\u2019s data.")+`
`+p.id)&&i("switch",!1,p.id)},children:e("\uC804\uD658","Switch")}):(0,b.jsx)("button",{disabled:E,onClick:()=>i("reconnect",!1,p.id),children:e("\uB2E4\uC2DC \uB85C\uADF8\uC778","Sign in again")})),(0,b.jsx)("button",{disabled:E,onClick:()=>{M(p.alias),A(p.id)},children:e("\uBCC4\uCE6D \uD3B8\uC9D1","Edit alias")}),!v&&(0,b.jsx)("button",{disabled:E,className:"cg-link",onClick:()=>{confirm(e("\uC774 \uB4F1\uB85D\uC744 \uC0AD\uC81C\uD558\uBA74 \uACF5\uC720 \uC911\uC778 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uB429\uB2C8\uB2E4.","Removing this registration signs out every profile sharing it.")+`
`+p.id)&&i("remove",!1,p.id)},children:e("\uC0AD\uC81C","Remove")})]})]},p.id)}),(0,b.jsxs)("form",{className:"cg-actions",onSubmit:p=>{p.preventDefault(),i("add",!1,c)},children:[(0,b.jsx)("input",{value:c,pattern:"[a-z][a-z0-9\\-]{0,47}",required:!0,maxLength:48,onChange:p=>d(p.target.value),"aria-label":e("\uC0C8 \uACC4\uC815 ID","New account ID"),placeholder:e("\uC0C8 \uACC4\uC815 ID (\uC608: personal)","New ID (e.g. personal)")}),(0,b.jsx)("button",{disabled:E||!c||c===t.accountId,children:e("\uACC4\uC815 \uCD94\uAC00","Add account")})]}),(0,b.jsx)("p",{className:"cg-muted",children:e("\uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uACE0 \uC601\uBB38 \uC18C\uBB38\uC790\xB7\uC22B\uC790\xB7\uD558\uC774\uD508\uB9CC \uC0AC\uC6A9\uD558\uC138\uC694. \uB85C\uADF8\uC778\uD574\uB3C4 \uC790\uB3D9 \uC804\uD658\uB418\uC9C0 \uC54A\uC544\uC694.","Use lowercase letters, numbers and hyphens, starting with a letter. Adding an account keeps the current one active.")})]})]}):null}var C=require("react/jsx-runtime");function Se({t:e,state:t,ko:a,pending:n,active:i,errorCode:o,disabled:s,run:c}){let d=n?e("\uC2B9\uC778 \uB300\uAE30 \uC911","Awaiting approval"):i?e("\uC5F0\uACB0\uB428","Connected"):t?e("\uC5F0\uACB0 \uC548 \uB428","Disconnected"):o?e("\uD655\uC778 \uBD88\uAC00","Unavailable"):e("\uD655\uC778 \uC911","Checking");return(0,C.jsxs)("div",{className:"cg-card",children:[(0,C.jsxs)("div",{className:"cg-row",children:[(0,C.jsxs)("span",{className:"cg-status","data-tone":n?"waiting":i?"on":"off",children:[(0,C.jsx)("i",{}),d]}),(0,C.jsx)("button",{className:"cg-link",disabled:s,onClick:()=>c("status"),children:e("\uC0C1\uD0DC \uD655\uC778","Refresh status")})]}),t?.accountId&&(0,C.jsxs)("div",{className:"cg-muted",children:[e("\uACC4\uC815 ID","Account ID")," \xB7 ",(0,C.jsx)("b",{children:t.accountId})]}),i&&t?(0,C.jsxs)(C.Fragment,{children:[(0,C.jsx)("div",{className:"cg-account",children:t.prefs?.alias||t.account||e("ChatGPT \uACC4\uC815","ChatGPT account")}),(0,C.jsxs)("div",{className:"cg-muted",children:[t.business?"ChatGPT Business":e("\uD50C\uB79C \uC0AC\uC6A9 \uC2B9\uC778\uB428","Plan access granted")," ","\xB7 ",e("\uC790\uB3D9 \uAC31\uC2E0","Auto-refresh")]}),t.expires&&(0,C.jsxs)("div",{className:"cg-muted",children:[e("\uD1A0\uD070 \uB9CC\uB8CC","Token expires")," ",new Date(t.expires).toLocaleString(a?"ko-KR":"en-US")]})]}):(0,C.jsx)("p",{children:n?e("\uC0C8 \uD0ED\uC5D0\uC11C \uB85C\uADF8\uC778\uD558\uACE0 \uC0AC\uC6A9\uD560 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.","Complete sign-in and select your workspace in the new tab."):e("ChatGPT \uD50C\uB79C\uC73C\uB85C \uD558\uB124\uC2A4\uC5D0\uC11C GPT\uB97C \uC0AC\uC6A9\uD558\uC138\uC694. \uC694\uCCAD\uC740 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD558\uBA70 ChatGPT \uC124\uC815\uC5D0\uC11C \uAD00\uB9AC\uD560 \uC218 \uC788\uC5B4\uC694.","Use your ChatGPT plan in Harness. Requests use your allowance or credits. Manage access in ChatGPT settings.")}),t?.adding&&(0,C.jsxs)("p",{children:[e("\uC2B9\uC778 \uB300\uAE30 \uC911\uC778 \uACC4\uC815","Waiting for consent for")," \xB7 ",t.adding]}),(0,C.jsxs)("div",{className:"cg-actions",children:[n?(0,C.jsx)("button",{onClick:()=>c("cancel"),disabled:s,children:e("\uB85C\uADF8\uC778 \uCDE8\uC18C","Cancel sign-in")}):i?(0,C.jsx)("button",{disabled:s,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uACF5\uC720\uD558\uB294 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uD560\uAE4C\uC694?","Sign out of this account in all profiles that use it?"))&&c("logout")},children:e("\uB85C\uADF8\uC544\uC6C3","Sign out")}):(0,C.jsx)("button",{"data-step":"login",disabled:s||!t,className:"cg-main",onClick:()=>c("login"),children:e("ChatGPT\uB85C \uACC4\uC18D\uD558\uAE30","Continue with ChatGPT")}),(i||t?.registered)&&!n&&(0,C.jsx)("button",{disabled:s,className:"cg-link",onClick:()=>{confirm(e("\uC800\uC7A5\uD55C \uACC4\uC815 \uC5F0\uACB0\uC744 \uC9C0\uC6B8\uAE4C\uC694? \uB2E4\uC74C \uB85C\uADF8\uC778\uC5D0\uC11C \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uB2E4\uC2DC \uC120\uD0DD\uD560 \uC218 \uC788\uC5B4\uC694.","Forget this registration and sign out? You can select another workspace next time."))&&c("forget")},children:e("\uACC4\uC815 \uC5F0\uACB0 \uCD08\uAE30\uD654","Forget account")})]})]})}var ee=require("react");var N=require("react/jsx-runtime");function Ce({changes:e,t}){if(!e)return null;let a=n=>[n.context?.toLocaleString()??"\u2014",n.efforts.join("/")||"\u2014",n.defaultEffort??"\u2014",n.image?t("\uC774\uBBF8\uC9C0","Images"):t("\uD14D\uC2A4\uD2B8","Text")].join(" \xB7 ");return(0,N.jsxs)("details",{className:"cg-tune",children:[(0,N.jsxs)("summary",{children:[t("\uCD5C\uADFC \uBAA8\uB378 \uBCC0\uACBD","Latest catalog changes")," \xB7 +",e.added.length," / \u2212",e.removed.length," / \u0394",e.changed.length]}),e.added.length>0&&(0,N.jsxs)("p",{children:[t("\uCD94\uAC00","Added")," \xB7 ",e.added.join(", ")]}),e.removed.length>0&&(0,N.jsxs)("p",{children:[t("\uC81C\uC678","Removed")," \xB7 ",e.removed.join(", ")]}),e.changed.length>0&&(0,N.jsx)("small",{children:t("\uCEE8\uD14D\uC2A4\uD2B8 \xB7 \uCD94\uB860 \uC218\uC900 \xB7 \uAE30\uBCF8\uAC12 \xB7 \uC785\uB825","Context \xB7 Efforts \xB7 Default \xB7 Input")}),e.changed.map(({before:n,after:i})=>(0,N.jsxs)("div",{className:"cg-compare",children:[(0,N.jsx)("b",{children:i.id}),(0,N.jsxs)("small",{children:[a(n)," \u2192 ",a(i)]})]},i.id))]})}function Ee({state:e,run:t,t:a,disabled:n}){return e.presets?.length?(0,N.jsxs)("details",{className:"cg-tune",children:[(0,N.jsxs)("summary",{children:[a("\uC791\uC5C5 \uD504\uB9AC\uC14B","Task presets")," \xB7 ",e.presets.length]}),(0,N.jsx)("p",{className:"cg-muted",children:a("\uC801\uC6A9\uD558\uBA74 \uD574\uB2F9 \uBAA8\uB378\uC758 \uAE30\uBCF8 \uC124\uC815\uACFC \uD14C\uC2A4\uD2B8 \uB300\uC0C1\uC774 \uBC14\uB01D\uB2C8\uB2E4. \uCC44\uD305\uC5D0\uC11C\uB294 \uBAA8\uB378\uC744 \uC9C1\uC811 \uC120\uD0DD\uD558\uC138\uC694.","Applying changes model defaults and the test selection. Select the model in chat yourself.")}),e.presets.map(({name:i,model:o,context:s,effort:c})=>{let d=e.models.find(A=>A.id===o),h=d&&(!s||d.limit&&s<=d.limit)&&(!c||d.efforts.includes(c));return(0,N.jsxs)("div",{className:"cg-compare",children:[(0,N.jsx)("b",{children:i}),(0,N.jsxs)("small",{children:[o," \xB7 ",c??a("\uAE30\uBCF8 \uCD94\uB860","Default effort")," \xB7"," ",s?.toLocaleString()??a("\uAE30\uBCF8 \uCEE8\uD14D\uC2A4\uD2B8","Default context")]}),!h&&(0,N.jsx)("small",{children:a("\uD604\uC7AC \uBAA8\uB378 \uBAA9\uB85D\uC5D0\uC11C \uC9C0\uC6D0\uD558\uC9C0 \uC54A\uB294 \uC124\uC815\uC785\uB2C8\uB2E4.","Unavailable in the current catalog.")}),(0,N.jsxs)("div",{className:"cg-actions",children:[(0,N.jsx)("button",{disabled:n||!h,onClick:()=>{t("configure",!1,o,JSON.stringify({context:s,effort:c}))},children:a("\uD504\uB9AC\uC14B \uC801\uC6A9","Apply preset")}),(0,N.jsx)("button",{disabled:n,onClick:()=>{confirm(a("\uD504\uB9AC\uC14B\uC744 \uC0AD\uC81C\uD560\uAE4C\uC694?","Delete preset?"))&&t("delete-preset",!1,o,i)},children:a("\uC0AD\uC81C","Delete preset")})]})]},i)})]}):null}var l=require("react/jsx-runtime");function Ne({t:e,state:t,ko:a,active:n,disabled:i,run:o,query:s,filter:c,list:d,usage:h,selected:A,choose:T,tell:M}){let[E,p]=(0,ee.useState)(!1),[v,w]=(0,ee.useState)(""),[G,g]=(0,ee.useState)("");if(!t)return null;let B=pe(d,h,E,Number(v),G);return(0,l.jsxs)(l.Fragment,{children:[" ",n&&(0,l.jsxs)(l.Fragment,{children:[(0,l.jsxs)("div",{className:"cg-row",children:[(0,l.jsxs)("strong",{children:[e("\uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378","Available models")," \xB7"," ",t.models.length]}),(0,l.jsx)("button",{disabled:i,"data-step":"sync",onClick:()=>o("sync"),children:e("\uB3D9\uAE30\uD654","Sync models")})]}),t.updated&&(0,l.jsxs)("div",{className:"cg-muted",children:[e("\uCD5C\uADFC \uB3D9\uAE30\uD654","Last synced")," ",new Date(t.updated).toLocaleString(a?"ko-KR":"en-US")]}),(0,l.jsx)(Ce,{changes:t.changes,t:e}),(0,l.jsx)(Ee,{state:t,run:o,t:e,disabled:i}),t.models.length>0?(0,l.jsxs)(l.Fragment,{children:[(0,l.jsx)("input",{value:s,type:"search","aria-label":e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),placeholder:e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),onChange:r=>c(r.target.value)}),(0,l.jsx)("p",{className:"cg-muted",children:e("\uC990\uACA8\uCC3E\uAE30\uC640 \uCD5C\uADFC \uBAA8\uB378\uC744 \uBA3C\uC800 \uD45C\uC2DC\uD574\uC694. \uBAA8\uB378 \uC774\uB984\uC744 \uB204\uB974\uBA74 \uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uB300\uC0C1\uC73C\uB85C \uC120\uD0DD\uB3FC\uC694.","Favorites and recent models appear first. Select a name to use it for testing.")}),(0,l.jsxs)("details",{className:"cg-tune",children:[(0,l.jsxs)("summary",{children:[e("\uBAA8\uB378 \uD544\uD130","Model filters")," \xB7 ",B.length,"/",t.models.length]}),(0,l.jsxs)("form",{onSubmit:r=>r.preventDefault(),children:[(0,l.jsx)("button",{type:"button","aria-pressed":E,onClick:()=>p(!E),children:e("\uC774\uBBF8\uC9C0 \uC9C0\uC6D0\uB9CC","Images only")}),(0,l.jsxs)("label",{children:[e("\uCD5C\uC18C \uCEE8\uD14D\uC2A4\uD2B8","Minimum context"),(0,l.jsx)("input",{type:"number",min:0,value:v,onChange:r=>w(r.target.value)})]}),(0,l.jsxs)("label",{children:[e("\uAD00\uCE21 \uD1B5\uACC4","Observed results")," ",h?.days,e("\uC77C"," days"),(0,l.jsxs)("select",{value:G,onChange:r=>g(r.target.value),children:[(0,l.jsx)("option",{value:"",children:e("\uC804\uCCB4","All")}),(0,l.jsx)("option",{value:"errors",children:e("\uC2E4\uD328 \uB610\uB294 \uC694\uCCAD \uC81C\uD55C","Errors or limits")}),(0,l.jsx)("option",{value:"clean",children:e("\uC624\uB958 \uC5C6\uB294 \uBAA8\uB378","No observed errors")}),(0,l.jsxs)("option",{value:"fast",children:[e("\uCCAB \uD14D\uC2A4\uD2B8 \uBE60\uB978 \uC21C","First text, fastest")," (n \u2265 3)"]}),(0,l.jsxs)("option",{value:"speed",children:[e("\uC0DD\uC131 \uC18D\uB3C4 \uB192\uC740 \uC21C","Highest tok/s")," (n \u2265 3)"]})]})]}),(0,l.jsx)("button",{type:"button",onClick:()=>{p(!1),w(""),g("")},children:e("\uD544\uD130 \uD574\uC81C","Clear filters")})]}),(0,l.jsx)("small",{children:e("\uB85C\uCEEC \uC0AC\uC6A9\uB7C9\uC5D0\uC11C \uC120\uD0DD\uD55C \uAE30\uAC04\uC758 \uAE30\uB85D\uC744 \uC0AC\uC6A9\uD574\uC694.","Uses the period selected in Local usage.")})]}),(0,l.jsxs)("div",{className:"cg-list",children:[B.map(r=>(0,l.jsxs)("div",{children:[(0,l.jsxs)("div",{className:"cg-row",children:[(0,l.jsx)("button",{disabled:i,className:"cg-model",onClick:()=>{T(r.id),M(""),o("recent",!1,r.id)},children:(0,l.jsx)("b",{children:r.name})}),t.prefs?.recent.includes(r.id)&&(0,l.jsx)("small",{className:"cg-recent",children:e("\uCD5C\uADFC","Recent")}),(0,l.jsx)("button",{className:"cg-star",disabled:i,"aria-pressed":!!t.prefs?.favorites.includes(r.id),"aria-label":e("\uC990\uACA8\uCC3E\uAE30","Favorite")+" "+r.name,onClick:()=>o(t.prefs?.favorites.includes(r.id)?"unfavorite":"favorite",!1,r.id),children:t.prefs?.favorites.includes(r.id)?"\u2605":"\u2606"})]}),(0,l.jsx)("div",{className:"cg-muted",children:[r.id,r.image?e("\uC774\uBBF8\uC9C0 \uC9C0\uC6D0","Images"):e("\uD14D\uC2A4\uD2B8 \uC804\uC6A9","Text only"),r.context?e(r.context.toLocaleString()+" \uD1A0\uD070",r.context.toLocaleString()+" tokens"):null,r.efforts.join(" / ")].filter(Boolean).join(" \xB7 ")}),(0,l.jsxs)("details",{className:"cg-tune",children:[(0,l.jsxs)("summary",{children:[e("\uBAA8\uB378 \uC124\uC815","Model settings"),r.cap||r.effort?" \xB7 "+e("\uC0AC\uC6A9\uC790 \uC9C0\uC815","Custom"):""]}),(0,l.jsxs)("form",{onSubmit:y=>{y.preventDefault();let L=new FormData(y.currentTarget),F=y.nativeEvent.submitter?.getAttribute("name")==="save",W=String(L.get("name")??"").trim();if(F&&!W){y.currentTarget.querySelector('input[name="name"]')?.focus();return}F&&t.presets?.some(j=>j.name===W)&&!confirm(e("\uAC19\uC740 \uC774\uB984\uC758 \uD504\uB9AC\uC14B\uC744 \uB36E\uC5B4\uC4F8\uAE4C\uC694?","Replace this preset?"))||o(F?"preset":"configure",!1,r.id,JSON.stringify({name:F?W:void 0,context:L.get("cap")?Number(L.get("cap")):void 0,effort:L.get("effort")||void 0}))},children:[r.limit&&(0,l.jsxs)("label",{children:[e("\uCEE8\uD14D\uC2A4\uD2B8 \uD55C\uB3C4","Context limit"),(0,l.jsx)("input",{name:"cap",type:"number",min:"1",max:r.limit,placeholder:String(r.limit),defaultValue:r.cap,disabled:i})]}),r.efforts.length>0&&(0,l.jsxs)("label",{children:[e("\uAE30\uBCF8 \uCD94\uB860 \uC218\uC900","Reasoning effort"),(0,l.jsxs)("select",{name:"effort",defaultValue:r.effort??"",disabled:i,children:[(0,l.jsxs)("option",{value:"",children:[e("\uBAA8\uB378 \uAE30\uBCF8\uAC12","Model default")," ",r.defaultEffort]}),r.efforts.map(y=>(0,l.jsx)("option",{value:y,children:y},y))]})]}),(0,l.jsx)("button",{type:"submit",disabled:i,children:e("\uC801\uC6A9","Apply")}),(0,l.jsx)("button",{type:"button",disabled:i,onClick:y=>{y.currentTarget.form?.reset(),o("configure",!1,r.id,"{}")},children:e("\uCD08\uAE30\uD654","Reset")}),(0,l.jsxs)("label",{children:[e("\uD504\uB9AC\uC14B \uC774\uB984","Preset name"),(0,l.jsx)("input",{name:"name",maxLength:ne.nameLength,disabled:i})]}),(0,l.jsx)("button",{disabled:i,name:"save",type:"submit",children:e("\uD504\uB9AC\uC14B \uC800\uC7A5","Save preset")})]},JSON.stringify([t.accountId,r]))]})]},r.id)),!B.length&&(0,l.jsx)("p",{children:e("\uAC80\uC0C9 \uACB0\uACFC\uAC00 \uC5C6\uC5B4\uC694.","No matching models.")})]}),(0,l.jsx)("strong",{children:e("\uBAA8\uB378 \uC751\uB2F5 \uD14C\uC2A4\uD2B8","Connection test")}),(0,l.jsx)("p",{className:"cg-muted",children:e("\uC694\uCCAD 1\uD68C\uAC00 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD574\uC694. \uAE30\uBCF8 \uBAA8\uB378\uC740 \uC720\uC9C0\uB3FC\uC694.","One short request uses plan allowance or credits. Your chat model stays unchanged.")}),(0,l.jsxs)("div",{className:"cg-actions",children:[(0,l.jsx)("select",{"aria-label":e("\uD14C\uC2A4\uD2B8 \uBAA8\uB378","Test model"),disabled:i,value:A?.id,onChange:r=>{T(r.target.value),M("")},children:t.models.map(r=>(0,l.jsx)("option",{value:r.id,children:r.name},r.id))}),(0,l.jsx)("button",{disabled:i,"data-step":"test",className:"cg-main",onClick:()=>{confirm(e("\uC120\uD0DD\uD55C \uBAA8\uB378\uC5D0 \uD14C\uC2A4\uD2B8 \uC694\uCCAD\uC744 \uD55C \uBC88 \uBCF4\uB0BC\uAE4C\uC694?","Send one test request to the selected model?"))&&o("test")},children:e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8","Test response")})]})]}):(0,l.jsx)("p",{children:e("\uC0AC\uC6A9\uD560 \uC218 \uC788\uB294 \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C \uAD8C\uD55C\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.","No models available. Check your plan access.")})]})]})}var Te=require("react");var X={name:"@0disoft/dsh-chatgpt-connect",version:"0.21.0",type:"module",engines:{node:">=22.18",dsh:"0.2.2-rc.5 || 0.3.0-alpha.1"},scripts:{test:"node --test test/*.test.ts",check:"tsc --noEmit && node scripts/matrix.mjs",upgrades:"node scripts/upgrades.mjs","release:check":"node scripts/release.mjs","test:keyring":"node --test test/account.test.ts test/registry.test.ts","inspect:dsh":"node src/inspect.ts",build:"tsc -p tsconfig.build.json && node scripts/client.mjs",bundle:"npm run build && npm pack --ignore-scripts",smoke:"npm run bundle && node scripts/smoke.mjs",verify:"npm run check && npm test && npm run inspect:dsh && npm run smoke",auth:"node src/plugin/cli.ts",models:"node src/plugin/cli.ts models","test:web":"npm run bundle && node scripts/browser.mjs",lifecycle:"node scripts/lifecycle.mjs","verify:release":"npm run verify && npm run lifecycle && npm run verify:browser","verify:browser":"node scripts/browser.mjs && node scripts/browser.mjs",doctor:"node src/plugin/cli.ts doctor","test:model":"node src/plugin/cli.ts test",benchmark:"npm run build && node --expose-gc scripts/benchmark.mjs"},devDependencies:{"@deepseek-ai/dsh-authorization":"0.2.2-rc.5","@deepseek-ai/dsh-credentials":"0.2.2-rc.5","@deepseek-ai/dsh-llm":"0.2.2-rc.5","@types/node":"^24.19.5","@types/react":"^18.3.32",esbuild:"^0.28.2","playwright-core":"^1.66.0",prettier:"^3.10.2",typescript:"^7.0.2"},main:"./dist/index.js",icon:"./icon.svg",files:["icon.svg","dist/*.js","cordis.patch.yml"],dsh:{bundle:{patch:"./cordis.patch.yml"},client:{platform:"web",inject:["@deepseek-ai/dsh-client-ui-settings","@deepseek-ai/dsh-client-ui-settings-models"]}},peerDependencies:{"@deepseek-ai/dsh-llm":"0.2.2-rc.5 || 0.3.0-alpha.1"},peerDependenciesMeta:{"@deepseek-ai/dsh-llm":{optional:!0}},dependencies:{"@napi-rs/keyring":"2.1.2","eventsource-parser":"4.1.3",jose:"6.3.1"},bin:{"dsh-chatgpt-connect":"./dist/cli.js"},exports:{".":"./dist/index.js","./client":"./dist/client.js","./package.json":"./package.json"},description:"Connect a ChatGPT account to DeepSeek Harness with browser sign-in, model discovery and streamed tool calls.",license:"MIT",author:"0disoft",repository:{type:"git",url:"git+https://github.com/0disoft/dsh-chatgpt-connect.git"},homepage:"https://github.com/0disoft/dsh-chatgpt-connect#readme",bugs:{url:"https://github.com/0disoft/dsh-chatgpt-connect/issues"},publishConfig:{access:"public",tag:"latest"},keywords:["dsh","deepseek-harness","chatgpt"]};var x=require("react/jsx-runtime");function ke({t:e,retrySeconds:t,errorCode:a,ko:n,notice:i,busy:o}){let s=a&&$(Error(a));return(0,x.jsx)("div",{"aria-live":"polite",children:s?(0,x.jsxs)("p",{className:"cg-alert",children:[(0,x.jsx)("b",{children:s})," \xB7 ",Q[s][n?0:1],t&&(s==="RATE_LIMIT"||s==="SERVER")?e(" \uAD8C\uC7A5 \uB300\uAE30 \uC2DC\uAC04 "+t+"\uCD08"," Suggested wait "+t+" s"):null]}):i?(0,x.jsx)("p",{className:"cg-good",children:i==="verified"?e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uD1B5\uACFC","Response verified"):e("\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD588\uC5B4\uC694.","Models synced.")}):o?(0,x.jsx)("p",{children:e("\uCC98\uB9AC \uC911\u2026","Working\u2026")}):null})}function Ae({t:e,ko:t,disabled:a,run:n,pending:i,report:o}){let[s,c]=(0,Te.useState)(""),d={installation:e("\uD50C\uB7EC\uADF8\uC778 \uC124\uCE58","Plugin installation"),compatibility:e("\uD558\uB124\uC2A4 \uC5F0\uB3D9","Harness integration"),provider:e("\uBAA8\uB378 \uACF5\uAE09\uC790 \uB4F1\uB85D","Provider registration"),keyring:e("\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1","OS keyring"),login:e("ChatGPT \uB85C\uADF8\uC778","ChatGPT sign-in"),models:e("\uBAA8\uB378 \uBAA9\uB85D","Model catalog")},h={ok:e("\uC815\uC0C1","Passed"),failed:e("\uD655\uC778 \uD544\uC694","Failed"),skipped:e("\uAC74\uB108\uB700","Skipped"),unknown:e("\uBBF8\uD655\uC778","Unknown"),configured:e("\uC124\uC815\uB428","Configured")};async function A(){try{await navigator.clipboard.writeText(JSON.stringify({version:X.version,...o},null,2)),c("ok")}catch{c("failed")}}return(0,x.jsxs)("div",{className:"cg-card",children:[(0,x.jsxs)("div",{className:"cg-row",children:[(0,x.jsx)("strong",{children:e("\uC5F0\uACB0 \uC9C4\uB2E8","Diagnostics")}),(0,x.jsx)("button",{"data-step":"doctor",disabled:a||i,onClick:()=>{c(""),n("doctor")},children:e("\uC9C4\uB2E8 \uC2E4\uD589","Run diagnostics")})]}),(0,x.jsx)("p",{className:"cg-muted",children:e("\uCD94\uB860 \uC694\uCCAD \uC5C6\uC774 \uC5F0\uACB0 \uC0C1\uD0DC\uC640 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD655\uC778\uD574\uC694.","Checks connectivity and model discovery without inference.")}),o&&(0,x.jsxs)("div",{"aria-live":"polite",children:[o.environment&&(0,x.jsx)("div",{children:(0,x.jsxs)("small",{children:["ChatGPT Connect ",X.version," \xB7 ",o.environment.os," ",o.environment.arch," \xB7 Node ",o.environment.node]})}),o.harness&&(0,x.jsxs)("small",{children:["DSH LLM ",o.harness.version," \xB7"," ",{verified:e("\uAC80\uC99D \uC644\uB8CC","Verified"),experimental:e("\uC2E4\uD5D8 \uC9C0\uC6D0","Experimental"),unverified:e("\uBBF8\uAC80\uC99D","Unverified"),unsupported:e("\uBBF8\uC9C0\uC6D0","Unsupported")}[o.harness.status]]}),Object.keys(d).map(T=>(0,x.jsxs)("div",{className:"cg-row cg-check",children:[(0,x.jsx)("span",{children:d[T]}),(0,x.jsxs)("span",{className:o.checks[T]==="ok"?"cg-good":o.checks[T]==="failed"?"cg-alert":"cg-muted",children:[h[o.checks[T]],T==="models"&&o.count!==void 0?" \xB7 "+o.count:""]})]},T)),o.error&&(0,x.jsxs)("p",{className:"cg-alert",children:[(0,x.jsx)("b",{children:o.error})," \xB7 ",Q[o.error][t?0:1]]}),(0,x.jsxs)("div",{className:"cg-actions",children:[(0,x.jsx)("button",{onClick:A,children:e("\uC9C4\uB2E8 \uACB0\uACFC \uBCF5\uC0AC","Copy diagnostics")}),(0,x.jsx)("span",{role:"status",children:s==="ok"?e("\uBCF5\uC0AC\uD588\uC5B4\uC694.","Copied."):s==="failed"?e("\uD074\uB9BD\uBCF4\uB4DC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check clipboard permission."):null})]})]})]})}var we=`.cgpc {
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
.cgpc .cg-compare {
  display: grid;
  gap: 5px;
  border-top: 1px solid #8884;
  padding: 10px 0;
  overflow-wrap: anywhere;
}
.cgpc .cg-usage progress {
  max-width: 100%;
}
.cgpc .cg-tune select {
  max-width: 100%;
}
.cgpc .cg-steps summary {
  cursor: pointer;
  font-weight: 600;
}
.cgpc .cg-steps ol {
  padding-inline-start: 22px;
  margin: 8px 0;
  line-height: 1.8;
}
.cgpc button[data-step]:focus {
  outline: 2px solid #6599ee;
  outline-offset: 3px;
}
`;var S=require("react/jsx-runtime"),Ke=["slots"];function ze(e){function t(a,n,i={}){e.slots.inject(a,()=>e.slots.register({name:a,id:"chatgpt-connect",...i},n))}t("settings.section",Ie,{label:()=>"ChatGPT",order:15}),t("settings.section.icon",Xe),t("settings.models.footer",()=>(0,S.jsx)(Ie,{compact:!0}))}function Xe({size:e=18}){return(0,S.jsx)("svg",{"aria-hidden":"true",width:e,height:e,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",children:(0,S.jsx)("path",{d:"M8 13a5 5 0 0 0 7.6.6l4-4a5 5 0 0 0-7-7l-2.2 2.2M16 11a5 5 0 0 0-7.6-.6l-4 4a5 5 0 0 0 7 7l2.2-2.2"})})}function Ie({compact:e=!1}){let t=ye(e),{t:a,ko:n,expanded:i,expand:o,disabled:s,language:c}=t;return(0,S.jsxs)("section",{className:"cgpc",lang:n?"ko":"en","data-compact":e,children:[(0,S.jsx)("style",{children:we}),(0,S.jsxs)("div",{className:"cg-row",children:[(0,S.jsxs)("strong",{children:["ChatGPT Connect"," ",(0,S.jsxs)("small",{className:"cg-muted",children:["v",X.version]})]}),e?(0,S.jsx)("button",{className:"cg-link",disabled:s,"aria-expanded":i,onClick:()=>o(!i),children:i?a("\uC811\uAE30","Collapse"):a("\uACC4\uC815 \uAD00\uB9AC","Manage account")}):(0,S.jsx)("div",{className:"cg-lang",children:["\uD55C\uAD6D\uC5B4","EN"].map((d,h)=>(0,S.jsx)("button",{"aria-pressed":n===(h===0),onClick:()=>{c(h===0);try{localStorage.setItem(ie,h===0?"ko":"en")}catch{}},children:d},d))})]}),i&&(0,S.jsxs)(S.Fragment,{children:[!e&&(0,S.jsx)(ae,{...t}),(0,S.jsx)(Se,{...t}),(0,S.jsx)(xe,{...t},t.state?.accountId),(0,S.jsx)(ke,{...t}),t.active&&t.state?.accountId&&(0,S.jsx)(ve,{account:t.state.accountId,...t},"usage:"+t.state.accountId),(0,S.jsx)(Ne,{...t},"models:"+t.state?.accountId),(0,S.jsx)(Ae,{...t})]})]})}
;return module.exports}});
