window.__ModuleLoader__.load({id:"@0disoft/dsh-chatgpt-connect",factory:require=>{var module={exports:{}};var exports=module.exports;
"use strict";var oe=Object.defineProperty;var Me=Object.getOwnPropertyDescriptor;var Ue=Object.getOwnPropertyNames;var Pe=Object.prototype.hasOwnProperty;var _e=(e,t)=>{for(var a in t)oe(e,a,{get:t[a],enumerable:!0})},qe=(e,t,a,o)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Ue(t))!Pe.call(e,s)&&s!==a&&oe(e,s,{get:()=>t[s],enumerable:!(o=Me(t,s))||o.enumerable});return e};var Ve=e=>qe(oe({},"__esModule",{value:!0}),e);var Ke={};_e(Ke,{apply:()=>We,inject:()=>Be});module.exports=Ve(Ke);var V=require("react");function de(e){let t=["requests","completed","failed","limited","cancelled","reported","input","cached","output","reasoning","total","elapsed"],a=["avgMs","textMs","textSamples","tps","speedSamples","cachePct","failurePct"],o=[["group","from_utc","through_utc","model",...t,...a],...e.daily.map(n=>["day",n.day,n.day,"",...t.map(r=>n[r]),...a.map(()=>"")]),...e.models.map(n=>["model",e.from,e.through,n.model,...t.map(r=>n[r]),...a.map(r=>n[r])])];function s(n){let r=String(n??"");return'"'+(/^\s*[=+@-]|^[\t\r\n]/.test(r)?"'"+r:r).replaceAll('"','""')+'"'}return o.map(n=>n.map(s).join(",")).join(`\r
`)+`\r
`}var se={nameLength:48,count:32},Fe={status:"none",doctor:"none",accounts:"none",login:"none",cancel:"none",logout:"none",forget:"none",sync:"none",local:"none",revision:"none",add:"account",reconnect:"account",remove:"account",switch:"account",rename:"account",test:"model",configure:"model",preset:"model","delete-preset":"model",budget:"period",favorite:"model",unfavorite:"model",recent:"model",usage:"period","clear-usage":"period"};function pe(e,t,a="",o="",s=!1){let n=Fe[e]==="model";return{"x-chatgpt-connect":"1","x-connect-action":e,"x-connect-account":t,"x-connect-model":n?encodeURIComponent(a):"","x-connect-target":n?"":a,...e==="configure"?{"x-connect-options":o}:{"x-connect-label":encodeURIComponent(o)},"x-connect-list":s?"1":"0"}}function ue(e,t){let a=new Map([...new Set(t)].map((o,s)=>[o,s]));return e.sort((o,s)=>(a.get(o.id)??1/0)-(a.get(s.id)??1/0))}function ge(e,t,a,o,s){let n=new Map(t?.models.map(l=>[l.model,l])),r=e.filter(l=>{if(a&&!l.image||o>0&&(l.context??0)<o)return!1;let p=n.get(l.id);return s==="errors"?p&&p.failed+p.limited>0:s==="clean"?p&&p.requests>p.cancelled&&!p.failed&&!p.limited:s==="fast"?p&&p.textSamples>=3:s==="speed"?p&&p.speedSamples>=3:!0});return s==="fast"&&r.sort((l,p)=>n.get(l.id).textMs-n.get(p.id).textMs),s==="speed"&&r.sort((l,p)=>n.get(p.id).tps-n.get(l.id).tps),r}var $=["dayTokens","dayRequests","weekTokens","weekRequests"];var m=require("react/jsx-runtime");function ie(e){return{dayTokens:e("\uC624\uB298 \uD1A0\uD070","Daily tokens budget"),dayRequests:e("\uC624\uB298 \uC694\uCCAD","Daily requests"),weekTokens:e("\uCD5C\uADFC 7\uC77C \uD1A0\uD070","7-day tokens"),weekRequests:e("\uCD5C\uADFC 7\uC77C \uC694\uCCAD","7-day requests")}}function me({data:e,t,disabled:a,save:o}){let s=ie(t);return(0,m.jsxs)(m.Fragment,{children:[$.map(n=>{let r=e.limits[n];return r?(0,m.jsxs)("div",{className:"cg-row",children:[(0,m.jsx)("span",{children:s[n]}),(0,m.jsx)("progress",{"aria-label":s[n],max:r,value:e.used[n]}),(0,m.jsxs)("b",{children:[e.used[n].toLocaleString()," / ",r.toLocaleString()]})]},n):null}),(0,m.jsxs)("details",{className:"cg-tune",children:[(0,m.jsx)("summary",{children:t("\uB85C\uCEEC \uC608\uC0B0 \uC124\uC815","Local budgets")}),(0,m.jsx)("p",{className:"cg-muted",children:t("UTC \uAE30\uC900 \uC624\uB298\uACFC \uC624\uB298\uC744 \uD3EC\uD568\uD55C \uCD5C\uADFC 7\uC77C\uC758 \uACBD\uACE0 \uAE30\uC900\uC774\uC5D0\uC694. \uBE48\uCE78\uC740 \uACBD\uACE0\uB97C \uB055\uB2C8\uB2E4. \uC694\uCCAD\uC740 \uACC4\uC18D \uD5C8\uC6A9\uB3FC\uC694.","Warnings only, for today and the last 7 UTC days including today. Leave blank to disable. Requests remain available.")}),(0,m.jsxs)("form",{onSubmit:n=>{n.preventDefault();let r=new FormData(n.currentTarget),l={};for(let p of $)r.get(p)&&(l[p]=Number(r.get(p)));o(l)},children:[$.map(n=>(0,m.jsxs)("label",{children:[s[n],(0,m.jsx)("input",{type:"number",min:1,max:Number.MAX_SAFE_INTEGER,name:n,defaultValue:e.limits[n],disabled:a})]},n)),(0,m.jsx)("button",{disabled:a,children:t("\uC608\uC0B0 \uC800\uC7A5","Save budgets")})]},JSON.stringify(e.limits))]}),(0,m.jsx)("div",{className:"cg-row",children:["CSV","JSON"].map(n=>(0,m.jsx)("button",{className:"cg-link",onClick:()=>{let r=document.createElement("a"),l=URL.createObjectURL(new Blob([n==="CSV"?de(e):JSON.stringify(e,null,2)],{type:n==="CSV"?"text/csv;charset=utf-8":"application/json"}));r.download="usage-"+e.from+"-"+e.through+"."+n.toLowerCase(),r.href=l,r.click(),setTimeout(()=>URL.revokeObjectURL(l),1e3)},children:t(n+" \uB0B4\uBCF4\uB0B4\uAE30","Export "+n)},n))})]})}function fe({data:e,t}){let a=o=>o===null?"\u2014":o+"%";return(0,m.jsxs)(m.Fragment,{children:[(0,m.jsx)("strong",{children:t("\uBAA8\uB378\uBCC4 \uBE44\uAD50","Compare models")}),(0,m.jsx)("p",{className:"cg-muted",children:t("\uCCAB \uD14D\uC2A4\uD2B8\uC640 \uC18D\uB3C4\uB294 \uD45C\uBCF8\uC774 \uAC01\uAC01 3\uAC74 \uC774\uC0C1\uC77C \uB54C \uD45C\uC2DC\uD574\uC694. \uC18D\uB3C4\uB294 \uCCAB \uD14D\uC2A4\uD2B8 \uC774\uD6C4 \uC2DC\uAC04\uACFC \uCD94\uB860 \uD3EC\uD568 \uCD9C\uB825 \uD1A0\uD070\uC73C\uB85C \uACC4\uC0B0\uD55C \uCD94\uC815\uCE58\uC608\uC694.","First text and speed require 3 samples each. Speed estimates use time after first text and output tokens including reasoning.")}),e.models.map(o=>(0,m.jsxs)("div",{className:"cg-compare",children:[(0,m.jsxs)("div",{className:"cg-row",children:[(0,m.jsx)("strong",{children:o.model}),(0,m.jsxs)("b",{children:[o.requests," ",t("\uAC74","req")," \xB7 ",o.total.toLocaleString()," ",t("\uD1A0\uD070","tokens")]})]}),(0,m.jsxs)("small",{children:[t("\uD3C9\uADE0","Avg")," ",o.avgMs," ms \xB7 ",t("\uCCAB \uD14D\uC2A4\uD2B8","First text")," ",o.textSamples>=3?o.textMs+" ms":"\u2014"," (n=",o.textSamples,") \xB7"," ",o.speedSamples>=3?o.tps:"\u2014"," tok/s (n=",o.speedSamples,")"]}),(0,m.jsxs)("small",{children:[t("\uCE90\uC2DC","Cache")," ",a(o.cachePct)," \xB7 ",t("\uC2E4\uD328","Failed")," ",a(o.failurePct)," \xB7 ",t("\uC81C\uD55C","Limited")," ",o.limited]})]},o.model))]})}var he={busy:"",error:"",notice:"",chosen:"",query:"",managing:!1};function be(e,t){switch(t.type){case"begin":return{...e,busy:t.op,report:void 0,notice:""};case"end":return{...e,busy:""};case"failed":return{...e,error:t.error,retrySeconds:t.retrySeconds};case"manage":return{...e,managing:t.value};case"chosen":case"query":case"notice":return{...e,[t.type]:t.value};case"result":{let{op:a,quiet:o,data:s}=t;if(a==="doctor")return{...e,report:s.report,error:""};if(s.adding&&e.state&&(a==="add"||a==="reconnect"))return{...e,state:{...e.state,pending:!0,adding:s.adding,error:void 0},error:""};let n=s.accountId!==e.state?.accountId||s.connected!==e.state?.connected||a==="logout"||a==="forget",r=o&&!n&&!s.error&&["REVOCATION_UNCONFIRMED","MISMATCH"].includes(e.error);return{...e,state:s,retrySeconds:s.retrySeconds,managing:e.managing||a==="accounts",report:o&&!n?e.report:void 0,chosen:n?"":e.chosen,query:n?"":e.query,notice:s.verified?"verified":a==="sync"&&!s.error?"synced":n?"":e.notice,error:s.revoked===!1?"REVOCATION_UNCONFIRMED":s.verified===!1?"MISMATCH":r?e.error:""}}}}var T=require("react");var Z={INVALID_BACKUP:["\uBC31\uC5C5 \uBC84\uC804\uACFC \uD30C\uC77C \uB0B4\uC6A9\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the backup format and schema version."],BACKUP_IO:["\uBC31\uC5C5 \uACBD\uB85C\uC640 \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694. \uAE30\uC874 \uD30C\uC77C\uC740 \uB36E\uC5B4\uC4F0\uC9C0 \uC54A\uC544\uC694.","Check the backup path and permissions. Existing files are never overwritten."],UPDATE_INVALID:["\uB9B4\uB9AC\uC2A4\uC640 \uB9C8\uCF13 \uC815\uBCF4\uB97C \uD655\uC778\uD560 \uC218 \uC5C6\uC5B4\uC694.","Release and market metadata could not be verified."],UPDATE_UNAVAILABLE:["\uC5C5\uB370\uC774\uD2B8 \uC815\uBCF4\uB97C \uAC00\uC838\uC624\uC9C0 \uBABB\uD588\uC5B4\uC694.","Release information unavailable. Retry later."],DATABASE_VERSION:["\uC0C8 \uBC84\uC804\uC5D0\uC11C \uB9CC\uB4E0 \uC124\uC815\uC774\uC5D0\uC694. \uD50C\uB7EC\uADF8\uC778\uC744 \uC5C5\uB370\uC774\uD2B8\uD558\uC138\uC694.","Update the plugin to read this newer settings database."],ACCOUNT_REMOVED:["\uC0AD\uC81C\uB41C \uACC4\uC815\uC774\uC5D0\uC694. account use <id>\uB85C \uB2E4\uC2DC \uC120\uD0DD\uD558\uAC70\uB098 account reset\uC73C\uB85C \uD504\uB85C\uD544 \uAE30\uBCF8\uAC12\uC744 \uD655\uC778\uD558\uC138\uC694.","Account removed. Select with account use <id> or return to the profile with account reset."],KEYRING_SIZE:["\uC778\uC99D \uC815\uBCF4\uAC00 \uD0A4\uB9C1 \uC800\uC7A5 \uD55C\uB3C4\uB97C \uCD08\uACFC\uD588\uC5B4\uC694.","The registration exceeds keyring storage limits."],BROWSER_FAILED:["\uBE0C\uB77C\uC6B0\uC800\uB97C \uC5F4\uC9C0 \uBABB\uD588\uC5B4\uC694. \uC2E4\uD589 \uC635\uC158 \uC5C6\uC774 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Cannot launch the browser. Retry login without a browser flag."],INVALID_MODEL_OPTIONS:["\uBAA8\uB378\uC758 \uCEE8\uD14D\uC2A4\uD2B8 \uD55C\uB3C4\uC640 \uC9C0\uC6D0 \uCD94\uB860 \uC218\uC900\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the model context limit and supported reasoning levels."],TASK_ACTIVE:["\uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC774 \uB05D\uB09C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Wait for active tasks to finish and try again."],SWITCH_UNAVAILABLE:["\uD504\uB85C\uD544 \uC124\uC815 \uD3B8\uC9D1\uAE30\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC5B4\uC694.","The profile editor is unavailable."],INVALID_ALIAS:["\uBCC4\uCE6D\uC740 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Use a label of up to 48 characters."],ACCOUNT_EXISTS:["\uC774\uBBF8 \uB4F1\uB85D\uB41C ID\uC608\uC694. \uBAA9\uB85D\uC5D0\uC11C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","This ID is registered. Sign in again from the list."],INVALID_ACCOUNT:["\uACC4\uC815 ID\uC640 \uD504\uB85C\uD544 \uC124\uC815\uC744 \uD655\uC778\uD558\uC138\uC694. \uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uB294 \uC601\uBB38 \uC18C\uBB38\uC790, \uC22B\uC790, \uD558\uC774\uD508\uC744 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Check the profile and account ID. Start with a lowercase letter and use up to 48 lowercase letters, digits or hyphens."],INVALID_MODE:["\uD558\uB124\uC2A4\uC758 \uD50C\uB7EC\uADF8\uC778 \uBAA8\uB4DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check the plugin mode in this profile."],LOGIN_TIMEOUT:["\uC2B9\uC778 \uC2DC\uAC04\uC774 \uC9C0\uB098\uC11C \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD574\uC57C \uD574\uC694.","Sign-in timed out. Start again."],LOGIN_CANCELLED:["\uB85C\uADF8\uC778\uC774 \uCDE8\uC18C\uB410\uC5B4\uC694. \uD544\uC694\uD560 \uB54C \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Sign-in cancelled. Start again when ready."],ALREADY_CONNECTED:["\uC774\uBBF8 \uC5F0\uACB0\uB410\uC5B4\uC694. \uC0C1\uD0DC\uB97C \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Already connected. Refresh status."],CONSENT_INCOMPLETE:["\uC2B9\uC778\uC774 \uC644\uB8CC\uB418\uC9C0 \uC54A\uC558\uC5B4\uC694. \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC120\uD0DD\uACFC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Finish consent for the intended workspace."],SESSION_CHANGED:["\uACC4\uC815 \uC0C1\uD0DC\uAC00 \uBCC0\uACBD\uB410\uC5B4\uC694. \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Account changed. Refresh status."],SESSION_BUSY:["\uB2E4\uB978 \uC791\uC5C5\uC774 \uC138\uC158\uC744 \uC0AC\uC6A9 \uC911\uC774\uC5D0\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Session in use. Wait and retry."],LOGIN_REQUIRED:["ChatGPT\uC5D0 \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in to ChatGPT."],ACCOUNT_MISMATCH:["\uB4F1\uB85D\uB41C \uACC4\uC815\uC73C\uB85C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in with the previously registered account."],INVALID_CLIENT:["\uB4F1\uB85D\uC774 \uC720\uD6A8\uD558\uC9C0 \uC54A\uC544\uC694. \uACC4\uC815 \uC5F0\uACB0\uC744 \uCD08\uAE30\uD654\uD55C \uB4A4 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid registration. Forget the account and sign in again."],EXCHANGE_FAILED:["\uC778\uC99D \uCF54\uB4DC \uAD50\uD658 \uC2E4\uD328. \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD558\uC138\uC694.","Code exchange failed. Restart sign-in."],REFRESH_FAILED:["\uC138\uC158 \uAC31\uC2E0 \uC2E4\uD328. \uB124\uD2B8\uC6CC\uD06C \uD655\uC778 \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Refresh failed. Check connectivity and retry."],REVOCATION_UNCONFIRMED:["ChatGPT \uC124\uC815\uC5D0\uC11C \uC571 \uC5F0\uACB0 \uD574\uC81C\uB97C \uD655\uC778\uD558\uC138\uC694.","Check revocation in ChatGPT settings."],TOKEN_INVALID:["\uC778\uC99D \uC751\uB2F5\uC774 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC544\uC694. \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid token response. Sign in again."],PLAN_NOT_GRANTED:["\uACC4\uC815\uC758 \uD50C\uB79C \uC0AC\uC6A9 \uAD8C\uD55C\uACFC \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC815\uCC45\uC744 \uD655\uC778\uD558\uC138\uC694.","Check plan permission and workspace policy."],IDENTITY:["\uACC4\uC815 \uAC80\uC99D \uC2E4\uD328. \uC2DC\uC2A4\uD15C \uC2DC\uAC01\uACFC \uB85C\uADF8\uC778 \uACC4\uC815\uC744 \uD655\uC778\uD558\uC138\uC694.","Identity check failed. Check the system clock and account."],VAULT_INVALID:["\uC800\uC7A5\uB41C \uB4F1\uB85D \uC815\uBCF4\uB97C \uC77D\uC744 \uC218 \uC5C6\uC5B4\uC694. \uD0A4\uB9C1\uACFC \uD30C\uC77C \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check keyring data and directory permissions."],HOST_ID:["\uD638\uC2A4\uD2B8 ID \uD30C\uC77C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the host ID file."],KEYRING:["\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1\uC744 \uC7A0\uAE08 \uD574\uC81C\uD558\uACE0 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Unlock the OS keyring and retry."],TRANSPORT:["\uB124\uD2B8\uC6CC\uD06C \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Check network connectivity."],TIMEOUT:["\uC694\uCCAD \uC2DC\uAC04\uC774 \uCD08\uACFC\uB410\uC5B4\uC694. \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Request timed out. Check connectivity."],AUTH:["\uC778\uC99D \uC0C1\uD0DC\uC640 \uACC4\uC815 \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check sign-in and account permissions."],RATE_LIMIT:["\uC0AC\uC6A9 \uD55C\uB3C4\uB97C \uD655\uC778\uD558\uACE0 \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Check usage limits and retry later."],SERVER:["\uBAA8\uB378 \uC11C\uBE44\uC2A4\uAC00 \uC77C\uC2DC\uC801\uC73C\uB85C \uC751\uB2F5\uD558\uC9C0 \uC54A\uC544\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Service unavailable. Retry later."],INVALID_CATALOG:["\uBAA8\uB378 \uBAA9\uB85D \uD615\uC2DD\uC774 \uB2EC\uB77C\uC84C\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uC5C5\uB370\uC774\uD2B8\uB97C \uD655\uC778\uD558\uC138\uC694.","Invalid catalog. Check plugin updates."],NO_MODELS:["\uD45C\uC2DC \uAC00\uB2A5\uD55C \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C\uC744 \uD655\uC778\uD558\uC138\uC694.","No visible models. Check plan access."],UNKNOWN_MODEL:["\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD55C \uB4A4 \uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378\uC744 \uC120\uD0DD\uD558\uC138\uC694.","Sync models and choose an available ID."],SIGN_IN:["\uACC4\uC815\uACFC \uC2B9\uC778 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uACE0 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Check consent and retry sign-in."],STALE:["\uC774\uC804 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD45C\uC2DC\uD558\uACE0 \uC788\uC5B4\uC694. \uB2E4\uC2DC \uB3D9\uAE30\uD654\uD558\uC138\uC694.","Showing cached models. Sync again."],MISMATCH:["\uD14C\uC2A4\uD2B8 \uC751\uB2F5\uC774 \uC77C\uCE58\uD558\uC9C0 \uC54A\uC544\uC694. \uC120\uD0DD\uD55C \uBAA8\uB378\uC744 \uD655\uC778\uD558\uC138\uC694.","Unexpected test response. Check the selected model."],STREAM_CLOSED:["\uC751\uB2F5\uC774 \uC911\uB2E8\uB410\uC5B4\uC694. \uC7AC\uC2DC\uB3C4 \uC804\uC5D0 \uC2E4\uD589 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Stream ended early. Review results before retrying."],MALFORMED_RESPONSE:["\uC751\uB2F5 \uD615\uC2DD\uC744 \uD655\uC778\uD560 \uC218 \uC5C6\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uBC84\uC804\uC744 \uD655\uC778\uD558\uC138\uC694.","Malformed response. Check plugin compatibility."],UNAVAILABLE:["\uD558\uB124\uC2A4\uC758 \uACC4\uC815 \uBAA8\uB4DC\uC640 \uC124\uCE58 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check Harness installation and account mode."],POPUP:["\uD31D\uC5C5\uC744 \uD5C8\uC6A9\uD55C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Allow pop-ups and retry."],INVALID_REQUEST:["\uC694\uCCAD \uC635\uC158\uACFC \uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC744 \uD655\uC778\uD558\uC138\uC694.","Check request options and active operations."],CONTENT_REFUSED:["\uBAA8\uB378\uC774 \uC751\uB2F5\uC744 \uAC70\uC808\uD588\uC5B4\uC694. \uC694\uCCAD\uC744 \uD655\uC778\uD558\uC138\uC694.","The model declined. Review the request."],EMPTY_RESPONSE:["\uD45C\uC2DC\uD560 \uC751\uB2F5\uC774 \uC5C6\uC5B4\uC694. \uBAA8\uB378 \uC9C0\uC6D0 \uBC94\uC704\uB97C \uD655\uC778\uD558\uC138\uC694.","No output. Check model capabilities."],INVALID_RESPONSE:["\uBAA8\uB378 \uC751\uB2F5 \uC2E4\uD328. \uC791\uC5C5 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Model response failed. Review the result."],UNSUPPORTED_CONTENT:["\uC9C0\uC6D0\uD558\uB294 \uC785\uB825 \uD615\uC2DD\uC744 \uD655\uC778\uD558\uC138\uC694.","Check supported input formats."],UNKNOWN:["\uC5F0\uACB0 \uC9C4\uB2E8\uC744 \uC2E4\uD589\uD558\uACE0 \uD558\uB124\uC2A4 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Run diagnostics and check Harness."]};function ee(e,t="UNKNOWN"){if(e instanceof Error){if(e.name==="TimeoutError")return"TIMEOUT";for(let a of["code"in e?e.code:void 0,e.message])if(typeof a=="string"&&Object.hasOwn(Z,a))return a}return t}async function K(e,t,a="",o="",s="",n=!1){let r=await fetch("./chatgpt-connect/settings",{method:"POST",signal:t,headers:pe(e,a,o,s,n),cache:"no-store",redirect:"error"});if(r.status===404||!r.headers.get("content-type")?.includes("application/json"))throw Error("UNAVAILABLE");let l=await r.json();if(!r.ok)throw Object.assign(Error(l.error||"HOST"),{retrySeconds:l.retrySeconds});return l}var ae="dsh-chatgpt-connect.language";function Ge(){try{let e=localStorage.getItem(ae);if(e)return e==="ko"}catch{}return navigator.language.startsWith("ko")}function ye(e){let[t,a]=(0,T.useState)(Ge),[o,s]=(0,T.useState)(!e),[{state:n,report:r,busy:l,error:p,retrySeconds:C,notice:w,chosen:k,query:L,managing:S},d]=(0,T.useReducer)(be,he),O=b=>d({type:"manage",value:b}),R=b=>d({type:"query",value:b}),P=b=>d({type:"chosen",value:b}),g=b=>d({type:"notice",value:b}),D=(0,T.useRef)(0),i=(0,T.useRef)(!1),h=(0,T.useRef)(null),A=(0,T.useRef)(0),M=(0,T.useRef)(null),B=(b,N)=>t?b:N,Y=n?.models.find(b=>b.id===k)??n?.models.find(b=>b.id===n.prefs?.recent[0])??n?.models[0],j=n?.connected,W=n?.pending,re=n?.models.filter(b=>(b.name+" "+b.id).toLowerCase().includes(L.trim().toLowerCase()))??[];n?.prefs&&ue(re,[...n.prefs.favorites,...n.prefs.recent]);let Re=p||n?.error;async function J(...b){let[N,U=!1,_="",F=""]=b;if(U&&i.current)return;h.current?.abort();let G=new AbortController;h.current=G,i.current=!0;let z=++D.current;U||d({type:"begin",op:N});let q=null;try{if(N==="cancel"&&(M.current?.close(),M.current=null),["login","add","reconnect"].includes(N)){if(q=window.open("about:blank","_blank"),!q)throw Error("POPUP");q.opener=null,M.current=q}let I=await K(N,G.signal,n?.accountId,N==="test"?Y?.id:_,F,S||N==="accounts");if(I.switched){let H=I.switched;for(let le=0;le<12;le++){if(G.signal.aborted)return;try{let Q=await K("status",G.signal,"","","",!0);if(Q.accountId===H){I=Q;break}}catch{}await new Promise(Q=>setTimeout(Q,250))}if(I.switched)throw Error("SESSION_CHANGED")}if(z!==D.current){q?.close();return}A.current=0,q&&(I.url&&new URL(I.url).origin==="https://auth.openai.com"?q.location.replace(I.url):q.close()),delete I.url,d({type:"result",op:N,data:I,quiet:U}),N==="configure"&&!I.error&&P(_)}catch(I){if(q?.close(),z===D.current){A.current++;let H=I instanceof Error&&"retrySeconds"in I?I.retrySeconds:void 0;d({type:"failed",error:ee(I),retrySeconds:typeof H=="number"&&Number.isSafeInteger(H)&&H>0?H:void 0})}}finally{z===D.current&&(h.current=null,d({type:"end"}),i.current=!1)}}(0,T.useEffect)(()=>(o&&J("status"),()=>{D.current++,h.current?.abort(),i.current=!1}),[o]),(0,T.useEffect)(()=>{if(l||!o)return;let b=!1,N;function U(){if(b||document.hidden)return;let G=A.current?Math.min(12e4,5e3*2**Math.min(5,A.current-1)):W?1500:j?Math.max(5e3,Math.min(6e4,(n?.expires??1/0)-Date.now()-12e4)):3e4;N=setTimeout(_,G)}async function _(){b||document.hidden||(clearTimeout(N),await J("status",!0),U())}function F(){clearTimeout(N),!document.hidden&&!i.current&&_()}return U(),document.addEventListener("visibilitychange",F),()=>{b=!0,clearTimeout(N),document.removeEventListener("visibilitychange",F)}},[W,l,o,j,n?.expires,n?.accountId,S,p]),(0,T.useEffect)(()=>{let b=n?.accountId,N=n?.revision;if(!o||!j||W||l||!b||N===void 0)return;let U=new AbortController,_=!1;async function F(){if(!(document.hidden||_||i.current)){_=!0;try{let z=await K("revision",U.signal,b);!U.signal.aborted&&z!==N&&await J("local",!0)}catch{}finally{_=!1}}}let G=setInterval(F,2e3);return document.addEventListener("visibilitychange",F),()=>{U.abort(),clearInterval(G),document.removeEventListener("visibilitychange",F)}},[o,j,W,l,n?.accountId,n?.revision,S]);let Oe=!!l,[ce,Le]=(0,T.useState)(),De=j&&ce?.account===n?.accountId?ce?.data:void 0;return{t:B,usage:De,setStats:Le,managing:S,manage:O,state:n,ko:t,language:a,disabled:Oe,active:j,pending:W,busy:l,run:J,expanded:o,expand:s,notice:w,errorCode:Re,retrySeconds:C,query:L,filter:R,list:re,selected:Y,choose:P,tell:g,report:r}}var u=require("react/jsx-runtime");function ve({account:e,usage:t,setStats:a,t:o,ko:s,disabled:n,state:r}){let[l,p]=(0,V.useState)(7),[C,w]=(0,V.useState)(!1),[k,L]=(0,V.useState)(!1),S=(0,V.useRef)(null),d=i=>i.toLocaleString(s?"ko-KR":"en-US"),O=i=>a({account:e,data:i});async function R(i=!1,h){S.current?.abort();let A=new AbortController;S.current=A,w(!0),L(!1);try{let M=await K(i?"clear-usage":h?"budget":"usage",A.signal,e,String(l),h?JSON.stringify(h):"");A.signal.aborted||O(M)}catch{A.signal.aborted||(O(void 0),L(!0))}finally{A.signal.aborted||w(!1)}}(0,V.useEffect)(()=>{R();let i=setInterval(()=>{!document.hidden&&!S.current?.signal.aborted&&!P.current&&R()},6e4);return()=>{clearInterval(i),S.current?.abort()}},[l,r?.verified,r?.revision]);let P=(0,V.useRef)(!1),g=t?.totals,D=Math.max(1,...t?.daily.map(i=>i.total)??[]);return(0,u.jsxs)(u.Fragment,{children:[!!t?.alerts.length&&(0,u.jsxs)("p",{className:"cg-alert",role:"status",children:[o("\uB85C\uCEEC \uC608\uC0B0 \uB3C4\uB2EC","Local budget reached")," \xB7"," ",t.alerts.map(i=>ie(o)[i]).join(", ")]}),(0,u.jsxs)("details",{className:"cg-card cg-usage",children:[(0,u.jsx)("summary",{children:o("\uB85C\uCEEC \uC0AC\uC6A9\uB7C9","Local usage")}),(0,u.jsxs)("div",{className:"cg-row",children:[(0,u.jsx)("div",{className:"cg-lang",children:[1,7,30].map(i=>(0,u.jsx)("button",{disabled:C,"aria-pressed":i===l,onClick:()=>{i!==l&&(O(void 0),p(i))},children:i===1?o("\uC624\uB298","Today"):o(i+"\uC77C",i+" days")},i))}),(0,u.jsx)("button",{className:"cg-link",disabled:C||n,onClick:()=>{R()},children:o("\uC0AC\uC6A9\uB7C9 \uC0C8\uB85C\uACE0\uCE68","Refresh usage")})]}),(0,u.jsx)("p",{className:"cg-muted",children:o("\uC774 \uAE30\uAE30\uC758 \uD604\uC7AC \uACC4\uC815\uC5D0\uC11C \uD50C\uB7EC\uADF8\uC778\uC774 \uBCF4\uB0B8 \uC694\uCCAD\uB9CC \uC9D1\uACC4\uD574\uC694. \uAD6C\uB3C5 \uC794\uC5EC\uB7C9\uC740 \uD45C\uC2DC\uB418\uC9C0 \uC54A\uC544\uC694.","Only plugin requests for this registration on this device. Plan balance is unavailable.")}),k&&(0,u.jsx)("p",{role:"alert",children:o("\uC0AC\uC6A9\uB7C9\uC744 \uC77D\uC9C0 \uBABB\uD588\uC5B4\uC694. \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Usage unavailable. Please retry.")}),C&&!t&&(0,u.jsx)("p",{role:"status",children:o("\uBD88\uB7EC\uC624\uB294 \uC911\u2026","Loading\u2026")}),t&&g&&(0,u.jsxs)(u.Fragment,{children:[(0,u.jsxs)("small",{children:[t.from," \u2013 ",t.through," UTC"]}),(0,u.jsx)(me,{t:o,data:t,disabled:C||n,save:i=>{R(!1,i)}}),g.requests===0?(0,u.jsx)("p",{children:o("\uC774 \uAE30\uAC04\uC758 \uC694\uCCAD\uC774 \uC5C6\uC5B4\uC694.","No requests in this period.")}):(0,u.jsxs)(u.Fragment,{children:[t.interruptions.length>0&&(0,u.jsxs)("p",{className:"cg-muted",children:[o("\uC2E4\uD328 \uB2E8\uACC4","Failed requests by stage")," \xB7"," ",t.interruptions.map(({stage:i,count:h})=>({headers:o("\uC751\uB2F5 \uD5E4\uB354","Headers"),first:o("\uCCAB \uC774\uBCA4\uD2B8","First event"),idle:o("\uC2A4\uD2B8\uB9AC\uBC0D","Streaming"),total:o("\uC804\uCCB4 \uC2DC\uAC04 \uCD08\uACFC","Total timeout")})[i]+" "+d(h)).join(" \xB7 ")]}),(0,u.jsx)("div",{className:"cg-metrics",children:[[o("\uCD1D \uD1A0\uD070","Total tokens"),d(g.total)],[o("\uC694\uCCAD","Requests"),d(g.requests)],[o("\uC785\uB825 \uCE90\uC2DC \uBE44\uC728","Cached input"),g.input+g.cached?Math.round(100*g.cached/(g.input+g.cached))+"%":"\u2014"],[o("\uD3C9\uADE0 \uC18C\uC694 \uC2DC\uAC04","Avg duration"),(g.elapsed/g.requests/1e3).toFixed(2)+" s"],...[["firstMs",o("\uD3C9\uADE0 \uCCAB \uC774\uBCA4\uD2B8","Avg first event")],["textMs",o("\uD3C9\uADE0 \uCCAB \uD14D\uC2A4\uD2B8","Avg first text")],["generationMs",o("\uCCAB \uD14D\uC2A4\uD2B8 \uC774\uD6C4 \uD3C9\uADE0","Avg after first text")]].flatMap(([i,h])=>t.timing[i]===null?[]:[[h,d(t.timing[i])+" ms"]])].map(([i,h])=>(0,u.jsxs)("div",{children:[(0,u.jsx)("small",{children:i}),(0,u.jsx)("b",{children:h})]},i))}),g.reported<g.requests&&(0,u.jsx)("p",{role:"status",children:o(`${g.requests-g.reported}\uAC74\uC740 \uD1A0\uD070 \uC815\uBCF4\uAC00 \uC5C6\uC5B4 \uD569\uACC4\uC5D0\uC11C \uC81C\uC678\uD588\uC5B4\uC694.`,`Token counts unavailable for ${g.requests-g.reported} requests.`)}),(0,u.jsxs)("p",{children:[o("\uC77C\uBC18 \uC785\uB825","Uncached input")," ",d(g.input)," \xB7"," ",o("\uCE90\uC2DC \uC785\uB825","Cached input tokens")," ",d(g.cached)," \xB7"," ",o("\uCD9C\uB825","Output")," ",d(g.output)," (",o("\uCD94\uB860 \uD3EC\uD568","includes reasoning")," ",d(g.reasoning),")"]}),(0,u.jsxs)("p",{className:"cg-muted",children:[o("\uC644\uB8CC","Completed")," ",g.completed," \xB7 ",o("\uC2E4\uD328","Failed")," ",g.failed," \xB7 ",o("\uCDE8\uC18C","Cancelled")," ",g.cancelled," \xB7"," ",o("\uC694\uCCAD \uC81C\uD55C","Rate limited")," ",g.limited]}),l>1&&(0,u.jsxs)("details",{children:[(0,u.jsx)("summary",{children:o("\uC77C\uBCC4 \uD1A0\uD070","Daily tokens")}),(0,u.jsx)("div",{className:"cg-days",children:t.daily.map(i=>(0,u.jsxs)("div",{children:[(0,u.jsx)("span",{children:i.day.slice(5)}),(0,u.jsx)("progress",{max:D,value:i.total,"aria-label":i.day}),(0,u.jsx)("span",{children:d(i.total)})]},i.day))})]}),(0,u.jsx)(fe,{data:t,t:o})]}),(0,u.jsxs)("div",{className:"cg-row",children:[(0,u.jsx)("small",{children:o("\uCD5C\uB300 30\uC77C \uBCF4\uAD00","30-day history")}),(0,u.jsx)("button",{className:"cg-link",disabled:C||n,onClick:async()=>{if(confirm(o("\uC774 \uACC4\uC815\uC758 \uBAA8\uB4E0 \uAE30\uAC04 \uB85C\uCEEC \uC0AC\uC6A9\uB7C9\uC744 \uC0AD\uC81C\uD560\uAE4C\uC694?","Clear all local usage history for this registration?"))){P.current=!0;try{await R(!0)}finally{P.current=!1}}},children:o("\uC0AC\uC6A9\uB7C9 \uAE30\uB85D \uC0AD\uC81C","Clear history")})]})]})]})]})}var te=require("react"),f=require("react/jsx-runtime");function xe({t:e,state:t,managing:a,manage:o,run:s,disabled:n,pending:r}){let[l,p]=(0,te.useState)(""),[C,w]=(0,te.useState)(""),[k,L]=(0,te.useState)(""),S=n||r;return t?(0,f.jsxs)("div",{className:"cg-card cg-dashboard",children:[(0,f.jsxs)("div",{className:"cg-row",children:[(0,f.jsx)("strong",{children:e("\uD504\uB85C\uD544 \uACC4\uC815","Profile accounts")}),(0,f.jsx)("button",{"aria-expanded":a,disabled:S,onClick:()=>a?o(!1):s("accounts"),children:a?e("\uBAA9\uB85D \uB2EB\uAE30","Hide accounts"):e("\uACC4\uC815 \uCD94\uAC00 \uBC0F \uC804\uD658","Add or switch accounts")})]}),a&&(0,f.jsxs)(f.Fragment,{children:[(0,f.jsx)("p",{className:"cg-muted",children:e("\uC804\uD658\uD558\uBA74 \uC774 \uD504\uB85C\uD544\uC758 \uAE30\uBCF8 \uACC4\uC815\uC774 \uBC14\uB00C\uC5B4\uC694. \uB2E4\uB978 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uC5D0\uC11C\uB294 \uC0C8 \uCC44\uD305\uC744 \uC2DC\uC791\uD558\uC138\uC694.","Switching saves this profile\u2019s default. Start a new chat when changing workspaces.")}),t.accounts?.map(d=>{let O=d.id===t.accountId;return(0,f.jsxs)("div",{className:"cg-entry","data-current":O,children:[(0,f.jsxs)("div",{className:"cg-row",children:[(0,f.jsx)("b",{children:d.alias||d.id}),O&&(0,f.jsx)("span",{className:"cg-recent",children:e("\uC0AC\uC6A9 \uC911","Active")})]}),(0,f.jsx)("div",{className:"cg-muted",children:[d.alias&&d.id,d.account,d.business&&"Business",!d.connected&&e("\uB85C\uADF8\uC778 \uD544\uC694","Sign-in required")].filter(Boolean).join(" \xB7 ")}),C===d.id?(0,f.jsxs)("form",{className:"cg-actions",onSubmit:R=>{R.preventDefault(),s("rename",!1,d.id,k),w("")},children:[(0,f.jsx)("input",{"aria-label":e("\uBCC4\uCE6D","Alias"),maxLength:48,value:k,onChange:R=>L(R.target.value)}),(0,f.jsx)("button",{disabled:S,children:e("\uC800\uC7A5","Save")}),(0,f.jsx)("button",{type:"button",onClick:()=>w(""),children:e("\uCDE8\uC18C","Cancel")})]}):(0,f.jsxs)("div",{className:"cg-actions",children:[!O&&(d.connected?(0,f.jsx)("button",{className:"cg-main",disabled:S,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uD504\uB85C\uD544 \uAE30\uBCF8\uAC12\uC73C\uB85C \uC124\uC815\uD560\uAE4C\uC694? \uAE30\uC874 \uB300\uD654\uC5D0\uB294 \uB2E4\uB978 \uACC4\uC815\uC758 \uB0B4\uC6A9\uC774 \uD3EC\uD568\uB420 \uC218 \uC788\uC5B4\uC694.","Switch this profile to this account? Existing chats may contain another account\u2019s data.")+`
`+d.id)&&s("switch",!1,d.id)},children:e("\uC804\uD658","Switch")}):(0,f.jsx)("button",{disabled:S,onClick:()=>s("reconnect",!1,d.id),children:e("\uB2E4\uC2DC \uB85C\uADF8\uC778","Sign in again")})),(0,f.jsx)("button",{disabled:S,onClick:()=>{L(d.alias),w(d.id)},children:e("\uBCC4\uCE6D \uD3B8\uC9D1","Edit alias")}),!O&&(0,f.jsx)("button",{disabled:S,className:"cg-link",onClick:()=>{confirm(e("\uC774 \uB4F1\uB85D\uC744 \uC0AD\uC81C\uD558\uBA74 \uACF5\uC720 \uC911\uC778 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uB429\uB2C8\uB2E4.","Removing this registration signs out every profile sharing it.")+`
`+d.id)&&s("remove",!1,d.id)},children:e("\uC0AD\uC81C","Remove")})]})]},d.id)}),(0,f.jsxs)("form",{className:"cg-actions",onSubmit:d=>{d.preventDefault(),s("add",!1,l)},children:[(0,f.jsx)("input",{value:l,pattern:"[a-z][a-z0-9\\-]{0,47}",required:!0,maxLength:48,onChange:d=>p(d.target.value),"aria-label":e("\uC0C8 \uACC4\uC815 ID","New account ID"),placeholder:e("\uC0C8 \uACC4\uC815 ID (\uC608: personal)","New ID (e.g. personal)")}),(0,f.jsx)("button",{disabled:S||!l||l===t.accountId,children:e("\uACC4\uC815 \uCD94\uAC00","Add account")})]}),(0,f.jsx)("p",{className:"cg-muted",children:e("\uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uACE0 \uC601\uBB38 \uC18C\uBB38\uC790\xB7\uC22B\uC790\xB7\uD558\uC774\uD508\uB9CC \uC0AC\uC6A9\uD558\uC138\uC694. \uB85C\uADF8\uC778\uD574\uB3C4 \uC790\uB3D9 \uC804\uD658\uB418\uC9C0 \uC54A\uC544\uC694.","Use lowercase letters, numbers and hyphens, starting with a letter. Adding an account keeps the current one active.")})]})]}):null}var x=require("react/jsx-runtime");function Ce({t:e,state:t,ko:a,pending:o,active:s,errorCode:n,disabled:r,run:l}){let p=o?e("\uC2B9\uC778 \uB300\uAE30 \uC911","Awaiting approval"):s?e("\uC5F0\uACB0\uB428","Connected"):t?e("\uC5F0\uACB0 \uC548 \uB428","Disconnected"):n?e("\uD655\uC778 \uBD88\uAC00","Unavailable"):e("\uD655\uC778 \uC911","Checking");return(0,x.jsxs)("div",{className:"cg-card",children:[(0,x.jsxs)("div",{className:"cg-row",children:[(0,x.jsxs)("span",{className:"cg-status","data-tone":o?"waiting":s?"on":"off",children:[(0,x.jsx)("i",{}),p]}),(0,x.jsx)("button",{className:"cg-link",disabled:r,onClick:()=>l("status"),children:e("\uC0C1\uD0DC \uD655\uC778","Refresh status")})]}),t?.accountId&&(0,x.jsxs)("div",{className:"cg-muted",children:[e("\uACC4\uC815 ID","Account ID")," \xB7 ",(0,x.jsx)("b",{children:t.accountId})]}),s&&t?(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)("div",{className:"cg-account",children:t.prefs?.alias||t.account||e("ChatGPT \uACC4\uC815","ChatGPT account")}),(0,x.jsxs)("div",{className:"cg-muted",children:[t.business?"ChatGPT Business":e("\uD50C\uB79C \uC0AC\uC6A9 \uC2B9\uC778\uB428","Plan access granted")," ","\xB7 ",e("\uC790\uB3D9 \uAC31\uC2E0","Auto-refresh")]}),t.expires&&(0,x.jsxs)("div",{className:"cg-muted",children:[e("\uD1A0\uD070 \uB9CC\uB8CC","Token expires")," ",new Date(t.expires).toLocaleString(a?"ko-KR":"en-US")]})]}):(0,x.jsx)("p",{children:o?e("\uC0C8 \uD0ED\uC5D0\uC11C \uB85C\uADF8\uC778\uD558\uACE0 \uC0AC\uC6A9\uD560 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.","Complete sign-in and select your workspace in the new tab."):e("ChatGPT \uD50C\uB79C\uC73C\uB85C \uD558\uB124\uC2A4\uC5D0\uC11C GPT\uB97C \uC0AC\uC6A9\uD558\uC138\uC694. \uC694\uCCAD\uC740 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD558\uBA70 ChatGPT \uC124\uC815\uC5D0\uC11C \uAD00\uB9AC\uD560 \uC218 \uC788\uC5B4\uC694.","Use your ChatGPT plan in Harness. Requests use your allowance or credits. Manage access in ChatGPT settings.")}),t?.adding&&(0,x.jsxs)("p",{children:[e("\uC2B9\uC778 \uB300\uAE30 \uC911\uC778 \uACC4\uC815","Waiting for consent for")," \xB7 ",t.adding]}),(0,x.jsxs)("div",{className:"cg-actions",children:[o?(0,x.jsx)("button",{onClick:()=>l("cancel"),disabled:r,children:e("\uB85C\uADF8\uC778 \uCDE8\uC18C","Cancel sign-in")}):s?(0,x.jsx)("button",{disabled:r,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uACF5\uC720\uD558\uB294 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uD560\uAE4C\uC694?","Sign out of this account in all profiles that use it?"))&&l("logout")},children:e("\uB85C\uADF8\uC544\uC6C3","Sign out")}):(0,x.jsx)("button",{disabled:r||!t,className:"cg-main",onClick:()=>l("login"),children:e("ChatGPT\uB85C \uACC4\uC18D\uD558\uAE30","Continue with ChatGPT")}),(s||t?.registered)&&!o&&(0,x.jsx)("button",{disabled:r,className:"cg-link",onClick:()=>{confirm(e("\uC800\uC7A5\uD55C \uACC4\uC815 \uC5F0\uACB0\uC744 \uC9C0\uC6B8\uAE4C\uC694? \uB2E4\uC74C \uB85C\uADF8\uC778\uC5D0\uC11C \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uB2E4\uC2DC \uC120\uD0DD\uD560 \uC218 \uC788\uC5B4\uC694.","Forget this registration and sign out? You can select another workspace next time."))&&l("forget")},children:e("\uACC4\uC815 \uC5F0\uACB0 \uCD08\uAE30\uD654","Forget account")})]})]})}var ne=require("react");var E=require("react/jsx-runtime");function Se({changes:e,t}){if(!e)return null;let a=o=>[o.context?.toLocaleString()??"\u2014",o.efforts.join("/")||"\u2014",o.defaultEffort??"\u2014",o.image?t("\uC774\uBBF8\uC9C0","Images"):t("\uD14D\uC2A4\uD2B8","Text")].join(" \xB7 ");return(0,E.jsxs)("details",{className:"cg-tune",children:[(0,E.jsxs)("summary",{children:[t("\uCD5C\uADFC \uBAA8\uB378 \uBCC0\uACBD","Latest catalog changes")," \xB7 +",e.added.length," / \u2212",e.removed.length," / \u0394",e.changed.length]}),e.added.length>0&&(0,E.jsxs)("p",{children:[t("\uCD94\uAC00","Added")," \xB7 ",e.added.join(", ")]}),e.removed.length>0&&(0,E.jsxs)("p",{children:[t("\uC81C\uC678","Removed")," \xB7 ",e.removed.join(", ")]}),e.changed.length>0&&(0,E.jsx)("small",{children:t("\uCEE8\uD14D\uC2A4\uD2B8 \xB7 \uCD94\uB860 \uC218\uC900 \xB7 \uAE30\uBCF8\uAC12 \xB7 \uC785\uB825","Context \xB7 Efforts \xB7 Default \xB7 Input")}),e.changed.map(({before:o,after:s})=>(0,E.jsxs)("div",{className:"cg-compare",children:[(0,E.jsx)("b",{children:s.id}),(0,E.jsxs)("small",{children:[a(o)," \u2192 ",a(s)]})]},s.id))]})}function Ee({state:e,run:t,t:a,disabled:o}){return e.presets?.length?(0,E.jsxs)("details",{className:"cg-tune",children:[(0,E.jsxs)("summary",{children:[a("\uC791\uC5C5 \uD504\uB9AC\uC14B","Task presets")," \xB7 ",e.presets.length]}),(0,E.jsx)("p",{className:"cg-muted",children:a("\uC801\uC6A9\uD558\uBA74 \uD574\uB2F9 \uBAA8\uB378\uC758 \uAE30\uBCF8 \uC124\uC815\uACFC \uD14C\uC2A4\uD2B8 \uB300\uC0C1\uC774 \uBC14\uB01D\uB2C8\uB2E4. \uCC44\uD305\uC5D0\uC11C\uB294 \uBAA8\uB378\uC744 \uC9C1\uC811 \uC120\uD0DD\uD558\uC138\uC694.","Applying changes model defaults and the test selection. Select the model in chat yourself.")}),e.presets.map(({name:s,model:n,context:r,effort:l})=>{let p=e.models.find(w=>w.id===n),C=p&&(!r||p.limit&&r<=p.limit)&&(!l||p.efforts.includes(l));return(0,E.jsxs)("div",{className:"cg-compare",children:[(0,E.jsx)("b",{children:s}),(0,E.jsxs)("small",{children:[n," \xB7 ",l??a("\uAE30\uBCF8 \uCD94\uB860","Default effort")," \xB7"," ",r?.toLocaleString()??a("\uAE30\uBCF8 \uCEE8\uD14D\uC2A4\uD2B8","Default context")]}),!C&&(0,E.jsx)("small",{children:a("\uD604\uC7AC \uBAA8\uB378 \uBAA9\uB85D\uC5D0\uC11C \uC9C0\uC6D0\uD558\uC9C0 \uC54A\uB294 \uC124\uC815\uC785\uB2C8\uB2E4.","Unavailable in the current catalog.")}),(0,E.jsxs)("div",{className:"cg-actions",children:[(0,E.jsx)("button",{disabled:o||!C,onClick:()=>{t("configure",!1,n,JSON.stringify({context:r,effort:l}))},children:a("\uD504\uB9AC\uC14B \uC801\uC6A9","Apply preset")}),(0,E.jsx)("button",{disabled:o,onClick:()=>{confirm(a("\uD504\uB9AC\uC14B\uC744 \uC0AD\uC81C\uD560\uAE4C\uC694?","Delete preset?"))&&t("delete-preset",!1,n,s)},children:a("\uC0AD\uC81C","Delete preset")})]})]},s)})]}):null}var c=require("react/jsx-runtime");function Ne({t:e,state:t,ko:a,active:o,disabled:s,run:n,query:r,filter:l,list:p,usage:C,selected:w,choose:k,tell:L}){let[S,d]=(0,ne.useState)(!1),[O,R]=(0,ne.useState)(""),[P,g]=(0,ne.useState)("");if(!t)return null;let D=ge(p,C,S,Number(O),P);return(0,c.jsxs)(c.Fragment,{children:[" ",o&&(0,c.jsxs)(c.Fragment,{children:[(0,c.jsxs)("div",{className:"cg-row",children:[(0,c.jsxs)("strong",{children:[e("\uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378","Available models")," \xB7"," ",t.models.length]}),(0,c.jsx)("button",{disabled:s,onClick:()=>n("sync"),children:e("\uB3D9\uAE30\uD654","Sync models")})]}),t.updated&&(0,c.jsxs)("div",{className:"cg-muted",children:[e("\uCD5C\uADFC \uB3D9\uAE30\uD654","Last synced")," ",new Date(t.updated).toLocaleString(a?"ko-KR":"en-US")]}),(0,c.jsx)(Se,{changes:t.changes,t:e}),(0,c.jsx)(Ee,{state:t,run:n,t:e,disabled:s}),t.models.length>0?(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)("input",{value:r,type:"search","aria-label":e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),placeholder:e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),onChange:i=>l(i.target.value)}),(0,c.jsx)("p",{className:"cg-muted",children:e("\uC990\uACA8\uCC3E\uAE30\uC640 \uCD5C\uADFC \uBAA8\uB378\uC744 \uBA3C\uC800 \uD45C\uC2DC\uD574\uC694. \uBAA8\uB378 \uC774\uB984\uC744 \uB204\uB974\uBA74 \uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uB300\uC0C1\uC73C\uB85C \uC120\uD0DD\uB3FC\uC694.","Favorites and recent models appear first. Select a name to use it for testing.")}),(0,c.jsxs)("details",{className:"cg-tune",children:[(0,c.jsxs)("summary",{children:[e("\uBAA8\uB378 \uD544\uD130","Model filters")," \xB7 ",D.length,"/",t.models.length]}),(0,c.jsxs)("form",{onSubmit:i=>i.preventDefault(),children:[(0,c.jsx)("button",{type:"button","aria-pressed":S,onClick:()=>d(!S),children:e("\uC774\uBBF8\uC9C0 \uC9C0\uC6D0\uB9CC","Images only")}),(0,c.jsxs)("label",{children:[e("\uCD5C\uC18C \uCEE8\uD14D\uC2A4\uD2B8","Minimum context"),(0,c.jsx)("input",{type:"number",min:0,value:O,onChange:i=>R(i.target.value)})]}),(0,c.jsxs)("label",{children:[e("\uAD00\uCE21 \uD1B5\uACC4","Observed results")," ",C?.days,e("\uC77C"," days"),(0,c.jsxs)("select",{value:P,onChange:i=>g(i.target.value),children:[(0,c.jsx)("option",{value:"",children:e("\uC804\uCCB4","All")}),(0,c.jsx)("option",{value:"errors",children:e("\uC2E4\uD328 \uB610\uB294 \uC694\uCCAD \uC81C\uD55C","Errors or limits")}),(0,c.jsx)("option",{value:"clean",children:e("\uC624\uB958 \uC5C6\uB294 \uBAA8\uB378","No observed errors")}),(0,c.jsxs)("option",{value:"fast",children:[e("\uCCAB \uD14D\uC2A4\uD2B8 \uBE60\uB978 \uC21C","First text, fastest")," (n \u2265 3)"]}),(0,c.jsxs)("option",{value:"speed",children:[e("\uC0DD\uC131 \uC18D\uB3C4 \uB192\uC740 \uC21C","Highest tok/s")," (n \u2265 3)"]})]})]}),(0,c.jsx)("button",{type:"button",onClick:()=>{d(!1),R(""),g("")},children:e("\uD544\uD130 \uD574\uC81C","Clear filters")})]}),(0,c.jsx)("small",{children:e("\uB85C\uCEEC \uC0AC\uC6A9\uB7C9\uC5D0\uC11C \uC120\uD0DD\uD55C \uAE30\uAC04\uC758 \uAE30\uB85D\uC744 \uC0AC\uC6A9\uD574\uC694.","Uses the period selected in Local usage.")})]}),(0,c.jsxs)("div",{className:"cg-list",children:[D.map(i=>(0,c.jsxs)("div",{children:[(0,c.jsxs)("div",{className:"cg-row",children:[(0,c.jsx)("button",{disabled:s,className:"cg-model",onClick:()=>{k(i.id),L(""),n("recent",!1,i.id)},children:(0,c.jsx)("b",{children:i.name})}),t.prefs?.recent.includes(i.id)&&(0,c.jsx)("small",{className:"cg-recent",children:e("\uCD5C\uADFC","Recent")}),(0,c.jsx)("button",{className:"cg-star",disabled:s,"aria-pressed":!!t.prefs?.favorites.includes(i.id),"aria-label":e("\uC990\uACA8\uCC3E\uAE30","Favorite")+" "+i.name,onClick:()=>n(t.prefs?.favorites.includes(i.id)?"unfavorite":"favorite",!1,i.id),children:t.prefs?.favorites.includes(i.id)?"\u2605":"\u2606"})]}),(0,c.jsx)("div",{className:"cg-muted",children:[i.id,i.image?e("\uC774\uBBF8\uC9C0 \uC9C0\uC6D0","Images"):e("\uD14D\uC2A4\uD2B8 \uC804\uC6A9","Text only"),i.context?e(i.context.toLocaleString()+" \uD1A0\uD070",i.context.toLocaleString()+" tokens"):null,i.efforts.join(" / ")].filter(Boolean).join(" \xB7 ")}),(0,c.jsxs)("details",{className:"cg-tune",children:[(0,c.jsxs)("summary",{children:[e("\uBAA8\uB378 \uC124\uC815","Model settings"),i.cap||i.effort?" \xB7 "+e("\uC0AC\uC6A9\uC790 \uC9C0\uC815","Custom"):""]}),(0,c.jsxs)("form",{onSubmit:h=>{h.preventDefault();let A=new FormData(h.currentTarget),M=h.nativeEvent.submitter?.getAttribute("name")==="save",B=String(A.get("name")??"").trim();if(M&&!B){h.currentTarget.querySelector('input[name="name"]')?.focus();return}M&&t.presets?.some(Y=>Y.name===B)&&!confirm(e("\uAC19\uC740 \uC774\uB984\uC758 \uD504\uB9AC\uC14B\uC744 \uB36E\uC5B4\uC4F8\uAE4C\uC694?","Replace this preset?"))||n(M?"preset":"configure",!1,i.id,JSON.stringify({name:M?B:void 0,context:A.get("cap")?Number(A.get("cap")):void 0,effort:A.get("effort")||void 0}))},children:[i.limit&&(0,c.jsxs)("label",{children:[e("\uCEE8\uD14D\uC2A4\uD2B8 \uD55C\uB3C4","Context limit"),(0,c.jsx)("input",{name:"cap",type:"number",min:"1",max:i.limit,placeholder:String(i.limit),defaultValue:i.cap,disabled:s})]}),i.efforts.length>0&&(0,c.jsxs)("label",{children:[e("\uAE30\uBCF8 \uCD94\uB860 \uC218\uC900","Reasoning effort"),(0,c.jsxs)("select",{name:"effort",defaultValue:i.effort??"",disabled:s,children:[(0,c.jsxs)("option",{value:"",children:[e("\uBAA8\uB378 \uAE30\uBCF8\uAC12","Model default")," ",i.defaultEffort]}),i.efforts.map(h=>(0,c.jsx)("option",{value:h,children:h},h))]})]}),(0,c.jsx)("button",{type:"submit",disabled:s,children:e("\uC801\uC6A9","Apply")}),(0,c.jsx)("button",{type:"button",disabled:s,onClick:h=>{h.currentTarget.form?.reset(),n("configure",!1,i.id,"{}")},children:e("\uCD08\uAE30\uD654","Reset")}),(0,c.jsxs)("label",{children:[e("\uD504\uB9AC\uC14B \uC774\uB984","Preset name"),(0,c.jsx)("input",{name:"name",maxLength:se.nameLength,disabled:s})]}),(0,c.jsx)("button",{disabled:s,name:"save",type:"submit",children:e("\uD504\uB9AC\uC14B \uC800\uC7A5","Save preset")})]},JSON.stringify([t.accountId,i]))]})]},i.id)),!D.length&&(0,c.jsx)("p",{children:e("\uAC80\uC0C9 \uACB0\uACFC\uAC00 \uC5C6\uC5B4\uC694.","No matching models.")})]}),(0,c.jsx)("strong",{children:e("\uBAA8\uB378 \uC751\uB2F5 \uD14C\uC2A4\uD2B8","Connection test")}),(0,c.jsx)("p",{className:"cg-muted",children:e("\uC694\uCCAD 1\uD68C\uAC00 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD574\uC694. \uAE30\uBCF8 \uBAA8\uB378\uC740 \uC720\uC9C0\uB3FC\uC694.","One short request uses plan allowance or credits. Your chat model stays unchanged.")}),(0,c.jsxs)("div",{className:"cg-actions",children:[(0,c.jsx)("select",{"aria-label":e("\uD14C\uC2A4\uD2B8 \uBAA8\uB378","Test model"),disabled:s,value:w?.id,onChange:i=>{k(i.target.value),L("")},children:t.models.map(i=>(0,c.jsx)("option",{value:i.id,children:i.name},i.id))}),(0,c.jsx)("button",{disabled:s,className:"cg-main",onClick:()=>{confirm(e("\uC120\uD0DD\uD55C \uBAA8\uB378\uC5D0 \uD14C\uC2A4\uD2B8 \uC694\uCCAD\uC744 \uD55C \uBC88 \uBCF4\uB0BC\uAE4C\uC694?","Send one test request to the selected model?"))&&n("test")},children:e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8","Test response")})]})]}):(0,c.jsx)("p",{children:e("\uC0AC\uC6A9\uD560 \uC218 \uC788\uB294 \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C \uAD8C\uD55C\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.","No models available. Check your plan access.")})]})]})}var ke=require("react");var X={name:"@0disoft/dsh-chatgpt-connect",version:"0.19.0",type:"module",engines:{node:">=22.18",dsh:"0.2.2-rc.5 || 0.3.0-alpha.1"},scripts:{test:"node --test test/*.test.ts",check:"tsc --noEmit && node scripts/matrix.mjs",upgrades:"node scripts/upgrades.mjs","release:check":"node scripts/release.mjs","test:keyring":"node --test test/account.test.ts test/registry.test.ts","inspect:dsh":"node src/inspect.ts",build:"tsc -p tsconfig.build.json && node scripts/client.mjs",bundle:"npm run build && npm pack --ignore-scripts",smoke:"npm run bundle && node scripts/smoke.mjs",verify:"npm run check && npm test && npm run inspect:dsh && npm run smoke",auth:"node src/plugin/cli.ts",models:"node src/plugin/cli.ts models","test:web":"npm run bundle && node scripts/browser.mjs",lifecycle:"node scripts/lifecycle.mjs","verify:release":"npm run verify && npm run lifecycle && node scripts/browser.mjs",doctor:"node src/plugin/cli.ts doctor","test:model":"node src/plugin/cli.ts test",benchmark:"npm run build && node --expose-gc scripts/benchmark.mjs"},devDependencies:{"@deepseek-ai/dsh-authorization":"0.2.2-rc.5","@deepseek-ai/dsh-credentials":"0.2.2-rc.5","@deepseek-ai/dsh-llm":"0.2.2-rc.5","@types/node":"^24.19.5","@types/react":"^18.3.32",esbuild:"^0.28.2","playwright-core":"^1.66.0",prettier:"^3.10.2",typescript:"^7.0.2"},main:"./dist/index.js",icon:"./icon.svg",files:["icon.svg","dist/*.js","cordis.patch.yml"],dsh:{bundle:{patch:"./cordis.patch.yml"},client:{platform:"web",inject:["@deepseek-ai/dsh-client-ui-settings","@deepseek-ai/dsh-client-ui-settings-models"]}},peerDependencies:{"@deepseek-ai/dsh-llm":"0.2.2-rc.5 || 0.3.0-alpha.1"},peerDependenciesMeta:{"@deepseek-ai/dsh-llm":{optional:!0}},dependencies:{"@napi-rs/keyring":"2.1.2","eventsource-parser":"4.1.3",jose:"6.3.1"},bin:{"dsh-chatgpt-connect":"./dist/cli.js"},exports:{".":"./dist/index.js","./client":"./dist/client.js","./package.json":"./package.json"},description:"Connect a ChatGPT account to DeepSeek Harness with browser sign-in, model discovery and streamed tool calls.",license:"MIT",author:"0disoft",repository:{type:"git",url:"git+https://github.com/0disoft/dsh-chatgpt-connect.git"},homepage:"https://github.com/0disoft/dsh-chatgpt-connect#readme",bugs:{url:"https://github.com/0disoft/dsh-chatgpt-connect/issues"},publishConfig:{access:"public",tag:"latest"},keywords:["dsh","deepseek-harness","chatgpt"]};var v=require("react/jsx-runtime");function Te({t:e,retrySeconds:t,errorCode:a,ko:o,notice:s,busy:n}){let r=a&&ee(Error(a));return(0,v.jsx)("div",{"aria-live":"polite",children:r?(0,v.jsxs)("p",{className:"cg-alert",children:[(0,v.jsx)("b",{children:r})," \xB7 ",Z[r][o?0:1],t&&(r==="RATE_LIMIT"||r==="SERVER")?e(" \uAD8C\uC7A5 \uB300\uAE30 \uC2DC\uAC04 "+t+"\uCD08"," Suggested wait "+t+" s"):null]}):s?(0,v.jsx)("p",{className:"cg-good",children:s==="verified"?e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uD1B5\uACFC","Response verified"):e("\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD588\uC5B4\uC694.","Models synced.")}):n?(0,v.jsx)("p",{children:e("\uCC98\uB9AC \uC911\u2026","Working\u2026")}):null})}function Ae({t:e,ko:t,disabled:a,run:o,pending:s,report:n}){let[r,l]=(0,ke.useState)(""),p={installation:e("\uD50C\uB7EC\uADF8\uC778 \uC124\uCE58","Plugin installation"),compatibility:e("\uD558\uB124\uC2A4 \uC5F0\uB3D9","Harness integration"),provider:e("\uBAA8\uB378 \uACF5\uAE09\uC790 \uB4F1\uB85D","Provider registration"),keyring:e("\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1","OS keyring"),login:e("ChatGPT \uB85C\uADF8\uC778","ChatGPT sign-in"),models:e("\uBAA8\uB378 \uBAA9\uB85D","Model catalog")},C={ok:e("\uC815\uC0C1","Passed"),failed:e("\uD655\uC778 \uD544\uC694","Failed"),skipped:e("\uAC74\uB108\uB700","Skipped"),unknown:e("\uBBF8\uD655\uC778","Unknown"),configured:e("\uC124\uC815\uB428","Configured")};async function w(){try{await navigator.clipboard.writeText(JSON.stringify({version:X.version,...n},null,2)),l("ok")}catch{l("failed")}}return(0,v.jsxs)("div",{className:"cg-card",children:[(0,v.jsxs)("div",{className:"cg-row",children:[(0,v.jsx)("strong",{children:e("\uC5F0\uACB0 \uC9C4\uB2E8","Diagnostics")}),(0,v.jsx)("button",{disabled:a||s,onClick:()=>{l(""),o("doctor")},children:e("\uC9C4\uB2E8 \uC2E4\uD589","Run diagnostics")})]}),(0,v.jsx)("p",{className:"cg-muted",children:e("\uCD94\uB860 \uC694\uCCAD \uC5C6\uC774 \uC5F0\uACB0 \uC0C1\uD0DC\uC640 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD655\uC778\uD574\uC694.","Checks connectivity and model discovery without inference.")}),n&&(0,v.jsxs)("div",{"aria-live":"polite",children:[n.environment&&(0,v.jsx)("div",{children:(0,v.jsxs)("small",{children:["ChatGPT Connect ",X.version," \xB7 ",n.environment.os," ",n.environment.arch," \xB7 Node ",n.environment.node]})}),n.harness&&(0,v.jsxs)("small",{children:["DSH LLM ",n.harness.version," \xB7"," ",{verified:e("\uAC80\uC99D \uC644\uB8CC","Verified"),experimental:e("\uC2E4\uD5D8 \uC9C0\uC6D0","Experimental"),unverified:e("\uBBF8\uAC80\uC99D","Unverified"),unsupported:e("\uBBF8\uC9C0\uC6D0","Unsupported")}[n.harness.status]]}),Object.keys(p).map(k=>(0,v.jsxs)("div",{className:"cg-row cg-check",children:[(0,v.jsx)("span",{children:p[k]}),(0,v.jsxs)("span",{className:n.checks[k]==="ok"?"cg-good":n.checks[k]==="failed"?"cg-alert":"cg-muted",children:[C[n.checks[k]],k==="models"&&n.count!==void 0?" \xB7 "+n.count:""]})]},k)),n.error&&(0,v.jsxs)("p",{className:"cg-alert",children:[(0,v.jsx)("b",{children:n.error})," \xB7 ",Z[n.error][t?0:1]]}),(0,v.jsxs)("div",{className:"cg-actions",children:[(0,v.jsx)("button",{onClick:w,children:e("\uC9C4\uB2E8 \uACB0\uACFC \uBCF5\uC0AC","Copy diagnostics")}),(0,v.jsx)("span",{role:"status",children:r==="ok"?e("\uBCF5\uC0AC\uD588\uC5B4\uC694.","Copied."):r==="failed"?e("\uD074\uB9BD\uBCF4\uB4DC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check clipboard permission."):null})]})]})]})}var Ie=`.cgpc {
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
`;var y=require("react/jsx-runtime"),Be=["slots"];function We(e){function t(a,o,s={}){e.slots.inject(a,()=>e.slots.register({name:a,id:"chatgpt-connect",...s},o))}t("settings.section",we,{label:()=>"ChatGPT",order:15}),t("settings.section.icon",ze),t("settings.models.footer",()=>(0,y.jsx)(we,{compact:!0}))}function ze({size:e=18}){return(0,y.jsx)("svg",{"aria-hidden":"true",width:e,height:e,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",children:(0,y.jsx)("path",{d:"M8 13a5 5 0 0 0 7.6.6l4-4a5 5 0 0 0-7-7l-2.2 2.2M16 11a5 5 0 0 0-7.6-.6l-4 4a5 5 0 0 0 7 7l2.2-2.2"})})}function we({compact:e=!1}){let t=ye(e),{t:a,ko:o,expanded:s,expand:n,disabled:r,language:l}=t;return(0,y.jsxs)("section",{className:"cgpc",lang:o?"ko":"en","data-compact":e,children:[(0,y.jsx)("style",{children:Ie}),(0,y.jsxs)("div",{className:"cg-row",children:[(0,y.jsxs)("strong",{children:["ChatGPT Connect"," ",(0,y.jsxs)("small",{className:"cg-muted",children:["v",X.version]})]}),e?(0,y.jsx)("button",{className:"cg-link",disabled:r,"aria-expanded":s,onClick:()=>n(!s),children:s?a("\uC811\uAE30","Collapse"):a("\uACC4\uC815 \uAD00\uB9AC","Manage account")}):(0,y.jsx)("div",{className:"cg-lang",children:["\uD55C\uAD6D\uC5B4","EN"].map((p,C)=>(0,y.jsx)("button",{"aria-pressed":o===(C===0),onClick:()=>{l(C===0);try{localStorage.setItem(ae,C===0?"ko":"en")}catch{}},children:p},p))})]}),s&&(0,y.jsxs)(y.Fragment,{children:[!t.active&&t.state&&!t.pending&&(0,y.jsxs)("div",{className:"cg-steps",children:[(0,y.jsx)("strong",{children:a("ChatGPT \uC5F0\uACB0 \uC2DC\uC791","Connect your ChatGPT account")}),(0,y.jsx)("p",{children:a("1. \uB85C\uADF8\uC778\uD558\uACE0 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC120\uD0DD \u2192 2. \uBAA8\uB378 \uB3D9\uAE30\uD654 \u2192 3. \uCC44\uD305\uC5D0\uC11C ChatGPT Connect \uBAA8\uB378 \uC120\uD0DD","1. Sign in and select a workspace \u2192 2. Sync models \u2192 3. Choose a ChatGPT Connect model in chat")})]}),(0,y.jsx)(Ce,{...t}),(0,y.jsx)(xe,{...t},t.state?.accountId),(0,y.jsx)(Te,{...t}),t.active&&t.state?.accountId&&(0,y.jsx)(ve,{account:t.state.accountId,...t},"usage:"+t.state.accountId),(0,y.jsx)(Ne,{...t},"models:"+t.state?.accountId),(0,y.jsx)(Ae,{...t})]})]})}
;return module.exports}});
