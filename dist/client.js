window.__ModuleLoader__.load({id:"@0disoft/dsh-chatgpt-connect",factory:require=>{var module={exports:{}};var exports=module.exports;
"use strict";var re=Object.defineProperty;var He=Object.getOwnPropertyDescriptor;var Be=Object.getOwnPropertyNames;var We=Object.prototype.hasOwnProperty;var Ke=(e,t)=>{for(var s in t)re(e,s,{get:t[s],enumerable:!0})},Xe=(e,t,s,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of Be(t))!We.call(e,o)&&o!==s&&re(e,o,{get:()=>t[o],enumerable:!(n=He(t,o))||n.enumerable});return e};var ze=e=>Xe(re({},"__esModule",{value:!0}),e);var it={};Ke(it,{apply:()=>nt,inject:()=>tt});module.exports=ze(it);var q=require("react/jsx-runtime");function ge({t:e,state:t,report:s,pending:n,disabled:o,selected:i,errorCode:r}){let l=s?.checks,p=!!t?.connected&&!!t.models.length&&t.error!=="STALE",m=l&&[l.installation,l.compatibility,l.provider,l.keyring],S=m?.includes("failed"),T=S||!t||r==="KEYRING"||r==="UNAVAILABLE",[L,C]=T?["doctor",e("\uC9C4\uB2E8\uC73C\uB85C \uC774\uB3D9","Review diagnostics")]:t.connected?p?["test",e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8\uB85C \uC774\uB3D9","Go to response test")]:["sync",e("\uBAA8\uB378 \uB3D9\uAE30\uD654\uB85C \uC774\uB3D9","Go to model sync")]:["login",e("\uB85C\uADF8\uC778\uC73C\uB85C \uC774\uB3D9","Go to sign-in")],d=p&&!T&&!n&&!s?.error;return(0,q.jsxs)("details",{className:"cg-steps",open:!d,children:[(0,q.jsx)("summary",{children:d?e("\uCC44\uD305\uC5D0\uC11C chatgpt-connect \uBAA8\uB378\uC744 \uC120\uD0DD\uD558\uC138\uC694","Choose a chatgpt-connect model in chat"):e("ChatGPT \uC5F0\uACB0 \uAC00\uC774\uB4DC","ChatGPT setup")}),(0,q.jsx)("p",{children:e("\uAE30\uBCF8 openai-codex\uC640 \uB85C\uADF8\uC778 \uC124\uC815\uC774 \uB2EC\uB77C\uC694. \uCC44\uD305\uC5D0\uC11C\uB294 chatgpt-connect \uACBD\uB85C\uB97C \uC0AC\uC6A9\uD558\uC138\uC694.","Use chatgpt-connect in chat. The built-in openai-codex route has separate credentials.")}),(0,q.jsxs)("ol",{children:[(0,q.jsxs)("li",{children:[e("\uD558\uB124\uC2A4 \xB7 \uACF5\uAE09\uC790 \xB7 \uD0A4\uB9C1","Harness \xB7 provider \xB7 keyring")," \u2014"," ",S?e("\uC9C4\uB2E8 \uACB0\uACFC \uD655\uC778 \uD544\uC694","Review failed checks"):m?.every(b=>b==="ok")?e("\uC9C4\uB2E8 \uD1B5\uACFC","Checks passed"):e("\uC9C4\uB2E8\uC5D0\uC11C \uD655\uC778 \uAC00\uB2A5","Run diagnostics to verify")]}),(0,q.jsxs)("li",{children:[e("\uACC4\uC815 \uC2B9\uC778","Account consent")," \u2014"," ",n?e("\uBE0C\uB77C\uC6B0\uC800 \uD655\uC778 \uC911","Waiting for browser"):t?.connected?e("\uC644\uB8CC","Approved"):e("\uB85C\uADF8\uC778 \uD544\uC694","Sign in required")]}),(0,q.jsxs)("li",{children:[e("\uBAA8\uB378 \uD0D0\uC0C9","Model discovery")," \u2014 ",t?.models.length??0,t?.error==="STALE"&&e(" (\uC774\uC804 \uBAA9\uB85D)"," (cached)")]}),(0,q.jsxs)("li",{children:[e("\uC751\uB2F5 \uD655\uC778","Response check")," \u2014"," ",i?.checks?.text?.passed?e("\uD1B5\uACFC","Passed"):e("\uC120\uD0DD \uC0AC\uD56D \xB7 \uD50C\uB79C \uC694\uCCAD 1\uD68C \uC0AC\uC6A9","Optional \xB7 uses one plan request")]})]}),!n&&(0,q.jsx)("button",{type:"button",disabled:o,onClick:b=>{let w=b.currentTarget.closest(".cgpc")?.querySelector(`button[data-step="${L}"]`);w?.focus(),w?.scrollIntoView({block:"center"})},children:C})]},String(d))}var H=require("react");function me(e){let t=["requests","completed","failed","limited","cancelled","reported","input","cached","output","reasoning","total","elapsed"],s=["avgMs","textMs","textSamples","tps","speedSamples","cachePct","failurePct"],n=[["group","from_utc","through_utc","model",...t,...s],...e.daily.map(i=>["day",i.day,i.day,"",...t.map(r=>i[r]),...s.map(()=>"")]),...e.models.map(i=>["model",e.from,e.through,i.model,...t.map(r=>i[r]),...s.map(r=>i[r])])];function o(i){let r=String(i??"");return'"'+(/^\s*[=+@-]|^[\t\r\n]/.test(r)?"'"+r:r).replaceAll('"','""')+'"'}return n.map(i=>i.map(o).join(",")).join(`\r
`)+`\r
`}var j={nameLength:48,descriptionLength:160,count:32},Ye={status:"none",doctor:"none",accounts:"none",login:"none",cancel:"none",logout:"none",forget:"none",sync:"none",local:"none",revision:"none",add:"account",reconnect:"account",remove:"account",switch:"account",rename:"account",test:"model","test-tool":"model","edit-preset":"model",configure:"model",repair:"model",preset:"model","delete-preset":"model",budget:"period",favorite:"model",unfavorite:"model",recent:"model",usage:"period","clear-usage":"period"};function fe(e,t,s="",n="",o=!1,i){let r=Ye[e]==="model";return{"x-chatgpt-connect":"1","x-connect-action":e,...i===void 0?{}:{"x-connect-since":String(i)},"x-connect-account":t,"x-connect-model":r?encodeURIComponent(s):"","x-connect-target":r?"":s,...e==="configure"?{"x-connect-options":n}:{"x-connect-label":encodeURIComponent(n)},"x-connect-list":o?"1":"0"}}function be(e,t){let s=new Map([...new Set(t)].map((n,o)=>[n,o]));return e.sort((n,o)=>(s.get(n.id)??1/0)-(s.get(o.id)??1/0))}function he(e,t,s,n,o){let i=new Map(t?.models.map(l=>[l.model,l])),r=e.filter(l=>{if(s&&!l.image||n>0&&(l.context??0)<n)return!1;let p=i.get(l.id);return o==="errors"?p&&p.failed+p.limited>0:o==="clean"?p&&p.requests>p.cancelled&&!p.failed&&!p.limited:o==="fast"?p&&p.textSamples>=3:o==="speed"?p&&p.speedSamples>=3:!0});return o==="fast"&&r.sort((l,p)=>i.get(l.id).textMs-i.get(p.id).textMs),o==="speed"&&r.sort((l,p)=>i.get(p.id).tps-i.get(l.id).tps),r}function z(e,t){let s=!e,n=t.context!==void 0&&(!e?.limit||t.context>e.limit),o=t.effort!==void 0&&!e?.efforts.includes(t.effort);return{missing:s,contextConflict:n,effortConflict:o,valid:!s&&!n&&!o,options:{context:n?void 0:t.context,effort:o?void 0:t.effort}}}var ee=["dayTokens","dayRequests","weekTokens","weekRequests"];var v=require("react/jsx-runtime");function ae(e){return{dayTokens:e("\uC624\uB298 \uD1A0\uD070","Daily tokens budget"),dayRequests:e("\uC624\uB298 \uC694\uCCAD","Daily requests"),weekTokens:e("\uCD5C\uADFC 7\uC77C \uD1A0\uD070","7-day tokens"),weekRequests:e("\uCD5C\uADFC 7\uC77C \uC694\uCCAD","7-day requests")}}function ye({data:e,t,disabled:s,save:n}){let o=ae(t);return(0,v.jsxs)(v.Fragment,{children:[ee.map(i=>{let r=e.limits[i];return r?(0,v.jsxs)("div",{className:"cg-row",children:[(0,v.jsx)("span",{children:o[i]}),(0,v.jsx)("progress",{"aria-label":o[i],max:r,value:e.used[i]}),(0,v.jsxs)("b",{children:[e.used[i].toLocaleString()," / ",r.toLocaleString()]})]},i):null}),(0,v.jsxs)("details",{className:"cg-tune",children:[(0,v.jsx)("summary",{children:t("\uB85C\uCEEC \uC608\uC0B0 \uC124\uC815","Local budgets")}),(0,v.jsx)("p",{className:"cg-muted",children:t("UTC \uAE30\uC900 \uC624\uB298\uACFC \uC624\uB298\uC744 \uD3EC\uD568\uD55C \uCD5C\uADFC 7\uC77C\uC758 \uACBD\uACE0 \uAE30\uC900\uC774\uC5D0\uC694. \uBE48\uCE78\uC740 \uACBD\uACE0\uB97C \uB055\uB2C8\uB2E4. \uC694\uCCAD\uC740 \uACC4\uC18D \uD5C8\uC6A9\uB3FC\uC694.","Warnings only, for today and the last 7 UTC days including today. Leave blank to disable. Requests remain available.")}),(0,v.jsxs)("form",{onSubmit:i=>{i.preventDefault();let r=new FormData(i.currentTarget),l={};for(let p of ee)r.get(p)&&(l[p]=Number(r.get(p)));n(l)},children:[ee.map(i=>(0,v.jsxs)("label",{children:[o[i],(0,v.jsx)("input",{type:"number",min:1,max:Number.MAX_SAFE_INTEGER,name:i,defaultValue:e.limits[i],disabled:s})]},i)),(0,v.jsx)("button",{disabled:s,children:t("\uC608\uC0B0 \uC800\uC7A5","Save budgets")})]},JSON.stringify(e.limits))]}),(0,v.jsx)("div",{className:"cg-row",children:["CSV","JSON"].map(i=>(0,v.jsx)("button",{className:"cg-link",onClick:()=>{let r=document.createElement("a"),l=URL.createObjectURL(new Blob([i==="CSV"?me(e):JSON.stringify(e,null,2)],{type:i==="CSV"?"text/csv;charset=utf-8":"application/json"}));r.download="usage-"+e.from+"-"+e.through+"."+i.toLowerCase(),r.href=l,r.click(),setTimeout(()=>URL.revokeObjectURL(l),1e3)},children:t(i+" \uB0B4\uBCF4\uB0B4\uAE30","Export "+i)},i))})]})}function ve({data:e,t}){let s=n=>n===null?"\u2014":n+"%";return(0,v.jsxs)(v.Fragment,{children:[(0,v.jsx)("strong",{children:t("\uBAA8\uB378\uBCC4 \uBE44\uAD50","Compare models")}),(0,v.jsx)("p",{className:"cg-muted",children:t("\uCCAB \uD14D\uC2A4\uD2B8\uC640 \uC18D\uB3C4\uB294 \uD45C\uBCF8\uC774 \uAC01\uAC01 3\uAC74 \uC774\uC0C1\uC77C \uB54C \uD45C\uC2DC\uD574\uC694. \uC18D\uB3C4\uB294 \uCCAB \uD14D\uC2A4\uD2B8 \uC774\uD6C4 \uC2DC\uAC04\uACFC \uCD94\uB860 \uD3EC\uD568 \uCD9C\uB825 \uD1A0\uD070\uC73C\uB85C \uACC4\uC0B0\uD55C \uCD94\uC815\uCE58\uC608\uC694.","First text and speed require 3 samples each. Speed estimates use time after first text and output tokens including reasoning.")}),e.models.map(n=>(0,v.jsxs)("div",{className:"cg-compare",children:[(0,v.jsxs)("div",{className:"cg-row",children:[(0,v.jsx)("strong",{children:n.model}),(0,v.jsxs)("b",{children:[n.requests," ",t("\uAC74","req")," \xB7 ",n.total.toLocaleString()," ",t("\uD1A0\uD070","tokens")]})]}),(0,v.jsxs)("small",{children:[t("\uD3C9\uADE0","Avg")," ",n.avgMs," ms \xB7 ",t("\uCCAB \uD14D\uC2A4\uD2B8","First text")," ",n.textSamples>=3?n.textMs+" ms":"\u2014"," (n=",n.textSamples,") \xB7"," ",n.speedSamples>=3?n.tps:"\u2014"," tok/s (n=",n.speedSamples,")"]}),(0,v.jsxs)("small",{children:[t("\uCE90\uC2DC","Cache")," ",s(n.cachePct)," \xB7 ",t("\uC2E4\uD328","Failed")," ",s(n.failurePct)," \xB7 ",t("\uC81C\uD55C","Limited")," ",n.limited]})]},n.model))]})}function xe(){let e;return{get busy(){return!!e},start(t){if(!(e&&(t||!e.quiet)))return e?.controller.abort(),e={controller:new AbortController,quiet:t},e.controller.signal},finish(t){return t!==e?.controller.signal?!1:(e=void 0,!0)},dispose(){e?.controller.abort(),e=void 0}}}async function Se(e,t,s,n=12e3){let o=AbortSignal.any([t,AbortSignal.timeout(n)]);for(;!o.aborted;){try{let i=await s(o);if(!o.aborted&&i.accountId===e)return i}catch(i){if(!o.aborted&&(!(i instanceof Error)||!["UNAVAILABLE","SESSION_CHANGED"].includes(i.message))&&!(i instanceof TypeError))throw i}if(o.aborted)break;await new Promise(i=>{function r(){clearTimeout(l),o.removeEventListener("abort",r),i()}let l=setTimeout(r,250);o.addEventListener("abort",r,{once:!0})})}throw t.throwIfAborted(),Error("SESSION_CHANGED")}var Ee={busy:"",error:"",notice:"",chosen:"",query:"",managing:!1};function Ce(e,t){switch(t.type){case"begin":return{...e,busy:t.op,report:void 0,notice:""};case"end":return{...e,busy:""};case"failed":return{...e,error:t.error,retrySeconds:t.retrySeconds};case"manage":return{...e,managing:t.value};case"chosen":case"query":case"notice":return{...e,[t.type]:t.value};case"result":{let{op:s,quiet:n,data:o}=t;if(s==="doctor")return{...e,report:o.report,error:""};if(o.adding&&e.state&&(s==="add"||s==="reconnect"))return{...e,state:{...e.state,pending:!0,adding:o.adding,error:void 0},error:""};let i=o.accountId!==e.state?.accountId||o.connected!==e.state?.connected||s==="logout"||s==="forget",r=e.notice==="verified"?"text":e.notice==="tool-verified"?"tool":void 0,l=r&&!o.models.some(m=>m.checks?.[r]?.passed&&m.checks[r]?.at===e.state?.checkedAt),p=n&&!i&&!o.error&&["REVOCATION_UNCONFIRMED","MISMATCH"].includes(e.error);return{...e,state:i||o.checkedAt!==void 0?o:{...o,checkedAt:e.state?.checkedAt},retrySeconds:o.retrySeconds,managing:e.managing||s==="accounts",report:n&&!i?e.report:void 0,chosen:i?"":e.chosen,query:i?"":e.query,notice:o.verified?s==="test-tool"?"tool-verified":"verified":s==="sync"&&!o.error?"synced":i||l?"":e.notice,error:o.revoked===!1?"REVOCATION_UNCONFIRMED":o.verified===!1?"MISMATCH":p?e.error:""}}}}var D=require("react");var te={INVALID_BACKUP:["\uBC31\uC5C5 \uBC84\uC804\uACFC \uD30C\uC77C \uB0B4\uC6A9\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the backup format and schema version."],BACKUP_IO:["\uBC31\uC5C5 \uACBD\uB85C\uC640 \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694. \uAE30\uC874 \uD30C\uC77C\uC740 \uB36E\uC5B4\uC4F0\uC9C0 \uC54A\uC544\uC694.","Check the backup path and permissions. Existing files are never overwritten."],UPDATE_INVALID:["\uB9B4\uB9AC\uC2A4\uC640 \uB9C8\uCF13 \uC815\uBCF4\uB97C \uD655\uC778\uD560 \uC218 \uC5C6\uC5B4\uC694.","Release and market metadata could not be verified."],UPDATE_UNAVAILABLE:["\uC5C5\uB370\uC774\uD2B8 \uC815\uBCF4\uB97C \uAC00\uC838\uC624\uC9C0 \uBABB\uD588\uC5B4\uC694.","Release information unavailable. Retry later."],DATABASE_VERSION:["\uC0C8 \uBC84\uC804\uC5D0\uC11C \uB9CC\uB4E0 \uC124\uC815\uC774\uC5D0\uC694. \uD50C\uB7EC\uADF8\uC778\uC744 \uC5C5\uB370\uC774\uD2B8\uD558\uC138\uC694.","Update the plugin to read this newer settings database."],ACCOUNT_REMOVED:["\uC0AD\uC81C\uB41C \uACC4\uC815\uC774\uC5D0\uC694. account use <id>\uB85C \uB2E4\uC2DC \uC120\uD0DD\uD558\uAC70\uB098 account reset\uC73C\uB85C \uD504\uB85C\uD544 \uAE30\uBCF8\uAC12\uC744 \uD655\uC778\uD558\uC138\uC694.","Account removed. Select with account use <id> or return to the profile with account reset."],KEYRING_SIZE:["\uC778\uC99D \uC815\uBCF4\uAC00 \uD0A4\uB9C1 \uC800\uC7A5 \uD55C\uB3C4\uB97C \uCD08\uACFC\uD588\uC5B4\uC694.","The registration exceeds keyring storage limits."],BROWSER_FAILED:["\uBE0C\uB77C\uC6B0\uC800\uB97C \uC5F4\uC9C0 \uBABB\uD588\uC5B4\uC694. \uC2E4\uD589 \uC635\uC158 \uC5C6\uC774 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Cannot launch the browser. Retry login without a browser flag."],PRESET_EXISTS:["\uAC19\uC740 \uC774\uB984\uC758 \uD504\uB9AC\uC14B\uC774 \uC788\uC5B4\uC694. \uB2E4\uB978 \uC774\uB984\uC744 \uC785\uB825\uD558\uC138\uC694.","A preset with that name already exists. Choose a different name."],INVALID_MODEL_OPTIONS:["\uBAA8\uB378\uC758 \uCEE8\uD14D\uC2A4\uD2B8 \uD55C\uB3C4\uC640 \uC9C0\uC6D0 \uCD94\uB860 \uC218\uC900\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the model context limit and supported reasoning levels."],TASK_ACTIVE:["\uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC774 \uB05D\uB09C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Wait for active tasks to finish and try again."],SWITCH_UNAVAILABLE:["\uD504\uB85C\uD544 \uC124\uC815 \uD3B8\uC9D1\uAE30\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC5B4\uC694.","The profile editor is unavailable."],INVALID_ALIAS:["\uBCC4\uCE6D\uC740 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Use a label of up to 48 characters."],ACCOUNT_EXISTS:["\uC774\uBBF8 \uB4F1\uB85D\uB41C ID\uC608\uC694. \uBAA9\uB85D\uC5D0\uC11C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","This ID is registered. Sign in again from the list."],INVALID_ACCOUNT:["\uACC4\uC815 ID\uC640 \uD504\uB85C\uD544 \uC124\uC815\uC744 \uD655\uC778\uD558\uC138\uC694. \uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uB294 \uC601\uBB38 \uC18C\uBB38\uC790, \uC22B\uC790, \uD558\uC774\uD508\uC744 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Check the profile and account ID. Start with a lowercase letter and use up to 48 lowercase letters, digits or hyphens."],INVALID_MODE:["\uD558\uB124\uC2A4\uC758 \uD50C\uB7EC\uADF8\uC778 \uBAA8\uB4DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check the plugin mode in this profile."],LOGIN_TIMEOUT:["\uC2B9\uC778 \uC2DC\uAC04\uC774 \uC9C0\uB098\uC11C \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD574\uC57C \uD574\uC694.","Sign-in timed out. Start again."],LOGIN_CANCELLED:["\uB85C\uADF8\uC778\uC774 \uCDE8\uC18C\uB410\uC5B4\uC694. \uD544\uC694\uD560 \uB54C \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Sign-in cancelled. Start again when ready."],ALREADY_CONNECTED:["\uC774\uBBF8 \uC5F0\uACB0\uB410\uC5B4\uC694. \uC0C1\uD0DC\uB97C \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Already connected. Refresh status."],CONSENT_INCOMPLETE:["\uC2B9\uC778\uC774 \uC644\uB8CC\uB418\uC9C0 \uC54A\uC558\uC5B4\uC694. \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC120\uD0DD\uACFC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Finish consent for the intended workspace."],SESSION_CHANGED:["\uACC4\uC815 \uC0C1\uD0DC\uAC00 \uBCC0\uACBD\uB410\uC5B4\uC694. \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Account changed. Refresh status."],SESSION_BUSY:["\uB2E4\uB978 \uC791\uC5C5\uC774 \uC138\uC158\uC744 \uC0AC\uC6A9 \uC911\uC774\uC5D0\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Session in use. Wait and retry."],LOGIN_REQUIRED:["ChatGPT\uC5D0 \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in to ChatGPT."],ACCOUNT_MISMATCH:["\uB4F1\uB85D\uB41C \uACC4\uC815\uC73C\uB85C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in with the previously registered account."],INVALID_CLIENT:["\uB4F1\uB85D\uC774 \uC720\uD6A8\uD558\uC9C0 \uC54A\uC544\uC694. \uACC4\uC815 \uC5F0\uACB0\uC744 \uCD08\uAE30\uD654\uD55C \uB4A4 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid registration. Forget the account and sign in again."],EXCHANGE_FAILED:["\uC778\uC99D \uCF54\uB4DC \uAD50\uD658 \uC2E4\uD328. \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD558\uC138\uC694.","Code exchange failed. Restart sign-in."],REFRESH_FAILED:["\uC138\uC158 \uAC31\uC2E0 \uC2E4\uD328. \uB124\uD2B8\uC6CC\uD06C \uD655\uC778 \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Refresh failed. Check connectivity and retry."],REVOCATION_UNCONFIRMED:["ChatGPT \uC124\uC815\uC5D0\uC11C \uC571 \uC5F0\uACB0 \uD574\uC81C\uB97C \uD655\uC778\uD558\uC138\uC694.","Check revocation in ChatGPT settings."],TOKEN_INVALID:["\uC778\uC99D \uC751\uB2F5\uC774 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC544\uC694. \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid token response. Sign in again."],PLAN_NOT_GRANTED:["\uACC4\uC815\uC758 \uD50C\uB79C \uC0AC\uC6A9 \uAD8C\uD55C\uACFC \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC815\uCC45\uC744 \uD655\uC778\uD558\uC138\uC694.","Check plan permission and workspace policy."],IDENTITY:["\uACC4\uC815 \uAC80\uC99D \uC2E4\uD328. \uC2DC\uC2A4\uD15C \uC2DC\uAC01\uACFC \uB85C\uADF8\uC778 \uACC4\uC815\uC744 \uD655\uC778\uD558\uC138\uC694.","Identity check failed. Check the system clock and account."],VAULT_INVALID:["\uC800\uC7A5\uB41C \uB4F1\uB85D \uC815\uBCF4\uB97C \uC77D\uC744 \uC218 \uC5C6\uC5B4\uC694. \uD0A4\uB9C1\uACFC \uD30C\uC77C \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check keyring data and directory permissions."],HOST_ID:["\uD638\uC2A4\uD2B8 ID \uD30C\uC77C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the host ID file."],KEYRING:["\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1\uC744 \uC7A0\uAE08 \uD574\uC81C\uD558\uACE0 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Unlock the OS keyring and retry."],TRANSPORT:["\uB124\uD2B8\uC6CC\uD06C \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Check network connectivity."],TIMEOUT:["\uC694\uCCAD \uC2DC\uAC04\uC774 \uCD08\uACFC\uB410\uC5B4\uC694. \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Request timed out. Check connectivity."],AUTH:["\uC778\uC99D \uC0C1\uD0DC\uC640 \uACC4\uC815 \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check sign-in and account permissions."],RATE_LIMIT:["\uC0AC\uC6A9 \uD55C\uB3C4\uB97C \uD655\uC778\uD558\uACE0 \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Check usage limits and retry later."],SERVER:["\uBAA8\uB378 \uC11C\uBE44\uC2A4\uAC00 \uC77C\uC2DC\uC801\uC73C\uB85C \uC751\uB2F5\uD558\uC9C0 \uC54A\uC544\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Service unavailable. Retry later."],INVALID_CATALOG:["\uBAA8\uB378 \uBAA9\uB85D \uD615\uC2DD\uC774 \uB2EC\uB77C\uC84C\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uC5C5\uB370\uC774\uD2B8\uB97C \uD655\uC778\uD558\uC138\uC694.","Invalid catalog. Check plugin updates."],NO_MODELS:["\uD45C\uC2DC \uAC00\uB2A5\uD55C \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C\uC744 \uD655\uC778\uD558\uC138\uC694.","No visible models. Check plan access."],UNKNOWN_MODEL:["\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD55C \uB4A4 \uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378\uC744 \uC120\uD0DD\uD558\uC138\uC694.","Sync models and choose an available ID."],SIGN_IN:["\uACC4\uC815\uACFC \uC2B9\uC778 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uACE0 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Check consent and retry sign-in."],STALE:["\uC774\uC804 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD45C\uC2DC\uD558\uACE0 \uC788\uC5B4\uC694. \uB2E4\uC2DC \uB3D9\uAE30\uD654\uD558\uC138\uC694.","Showing cached models. Sync again."],MISMATCH:["\uD14C\uC2A4\uD2B8 \uC751\uB2F5\uC774 \uC77C\uCE58\uD558\uC9C0 \uC54A\uC544\uC694. \uC120\uD0DD\uD55C \uBAA8\uB378\uC744 \uD655\uC778\uD558\uC138\uC694.","Unexpected test response. Check the selected model."],STREAM_CLOSED:["\uC751\uB2F5\uC774 \uC911\uB2E8\uB410\uC5B4\uC694. \uC7AC\uC2DC\uB3C4 \uC804\uC5D0 \uC2E4\uD589 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Stream ended early. Review results before retrying."],MALFORMED_RESPONSE:["\uC751\uB2F5 \uD615\uC2DD\uC744 \uD655\uC778\uD560 \uC218 \uC5C6\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uBC84\uC804\uC744 \uD655\uC778\uD558\uC138\uC694.","Malformed response. Check plugin compatibility."],UNAVAILABLE:["\uD558\uB124\uC2A4\uC758 \uACC4\uC815 \uBAA8\uB4DC\uC640 \uC124\uCE58 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check Harness installation and account mode."],POPUP:["\uD31D\uC5C5\uC744 \uD5C8\uC6A9\uD55C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Allow pop-ups and retry."],INVALID_REQUEST:["\uC694\uCCAD \uC635\uC158\uACFC \uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC744 \uD655\uC778\uD558\uC138\uC694.","Check request options and active operations."],CONTENT_REFUSED:["\uBAA8\uB378\uC774 \uC751\uB2F5\uC744 \uAC70\uC808\uD588\uC5B4\uC694. \uC694\uCCAD\uC744 \uD655\uC778\uD558\uC138\uC694.","The model declined. Review the request."],EMPTY_RESPONSE:["\uD45C\uC2DC\uD560 \uC751\uB2F5\uC774 \uC5C6\uC5B4\uC694. \uBAA8\uB378 \uC9C0\uC6D0 \uBC94\uC704\uB97C \uD655\uC778\uD558\uC138\uC694.","No output. Check model capabilities."],INVALID_RESPONSE:["\uBAA8\uB378 \uC751\uB2F5 \uC2E4\uD328. \uC791\uC5C5 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Model response failed. Review the result."],UNSUPPORTED_CONTENT:["\uC9C0\uC6D0\uD558\uB294 \uC785\uB825 \uD615\uC2DD\uC744 \uD655\uC778\uD558\uC138\uC694.","Check supported input formats."],UNKNOWN:["\uC5F0\uACB0 \uC9C4\uB2E8\uC744 \uC2E4\uD589\uD558\uACE0 \uD558\uB124\uC2A4 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Run diagnostics and check Harness."]};function ne(e,t="UNKNOWN"){if(e instanceof Error){if(e.name==="TimeoutError")return"TIMEOUT";for(let s of["code"in e?e.code:void 0,e.message])if(typeof s=="string"&&Object.hasOwn(te,s))return s}return t}async function Q(e,t,s="",n="",o="",i=!1,r){let l=await fetch("./chatgpt-connect/settings",{method:"POST",signal:t,headers:fe(e,s,n,o,i,r),cache:"no-store",redirect:"error"});if(l.status===404||!l.headers.get("content-type")?.includes("application/json"))throw Error("UNAVAILABLE");let p=await l.json();if(!l.ok)throw Object.assign(Error(p.error||"HOST"),{retrySeconds:p.retrySeconds});return p}var ce="dsh-chatgpt-connect.language";function Je(){try{let e=localStorage.getItem(ce);if(e)return e==="ko"}catch{}return navigator.language.startsWith("ko")}function Ne(e){let t="dsh-chatgpt-connect.accounts."+(e?"footer":"panel"),[s,n]=(0,D.useState)(Je),[o,i]=(0,D.useState)(!e),[{state:r,report:l,busy:p,error:m,retrySeconds:S,notice:T,chosen:L,query:C,managing:d},b]=(0,D.useReducer)(Ce,Ee,y=>{try{return{...y,managing:sessionStorage.getItem(t)==="open"}}catch{return y}});(0,D.useEffect)(()=>{try{d?sessionStorage.setItem(t,"open"):sessionStorage.removeItem(t)}catch{}},[d,t]);let w=y=>b({type:"manage",value:y}),F=y=>b({type:"query",value:y}),f=y=>b({type:"chosen",value:y}),X=y=>b({type:"notice",value:y}),[a]=(0,D.useState)(xe),E=(0,D.useRef)(0),O=(0,D.useRef)(null),G=(y,I)=>s?y:I,Y=r?.models.find(y=>y.id===L)??r?.models.find(y=>y.id===r.prefs?.recent[0])??r?.models[0],B=r?.connected,J=r?.pending,pe=r?.models.filter(y=>(y.name+" "+y.id).toLowerCase().includes(C.trim().toLowerCase()))??[];r?.prefs&&be(pe,[...r.prefs.favorites,...r.prefs.recent]);let _e=m||r?.error;async function Z(...y){let[I,_=!1,P="",W=""]=y,V=a.start(_);if(!V)return;_||b({type:"begin",op:I});let M=null;try{if(I==="cancel"&&(O.current?.close(),O.current=null),["login","add","reconnect"].includes(I)){if(M=window.open("about:blank","_blank"),!M)throw Error("POPUP");M.opener=null,O.current=M}let R=await Q(I,V,r?.accountId,I==="test"||I==="test-tool"?Y?.id:P,W,d||I==="accounts");if(R.switched&&(R=await Se(R.switched,V,U=>Q("status",U,"","","",!0))),V.aborted){M?.close();return}return E.current=0,M&&(R.url&&new URL(R.url).origin==="https://auth.openai.com"?M.location.replace(R.url):M.close()),delete R.url,b({type:"result",op:I,data:R,quiet:_}),I==="configure"&&!R.error&&f(P),!0}catch(R){if(M?.close(),!V.aborted){E.current++;let U=R instanceof Error&&"retrySeconds"in R?R.retrySeconds:void 0;b({type:"failed",error:ne(R),retrySeconds:typeof U=="number"&&Number.isSafeInteger(U)&&U>0?U:void 0})}}finally{a.finish(V)&&!_&&b({type:"end"})}}(0,D.useEffect)(()=>(o&&Z("status"),()=>{a.dispose()}),[o]),(0,D.useEffect)(()=>{if(p||!o)return;let y=!1,I;function _(){if(y||document.hidden)return;let V=E.current?Math.min(12e4,5e3*2**Math.min(5,E.current-1)):J?1500:B?Math.max(5e3,Math.min(6e4,(r?.expires??1/0)-Date.now()-12e4)):3e4;I=setTimeout(P,V)}async function P(){y||document.hidden||(clearTimeout(I),await Z("status",!0),_())}function W(){clearTimeout(I),!document.hidden&&!a.busy&&P()}return _(),document.addEventListener("visibilitychange",W),()=>{y=!0,clearTimeout(I),document.removeEventListener("visibilitychange",W)}},[J,p,o,B,r?.expires,r?.accountId,d,m]),(0,D.useEffect)(()=>{let y=r?.accountId,I=r?.revision;if(!o||!B||J||p||!y||I===void 0)return;let _,P,W=!1;function V(U){!W&&!document.hidden&&(_=setTimeout(M,U))}async function M(){if(W||document.hidden||P)return;if(a.busy)return V(2e3);let U=P=new AbortController,Ge=performance.now();try{let je=await Q("revision",U.signal,y,"","",!1,I);!U.signal.aborted&&!a.busy&&je!==I&&await Z("local",!0)}catch{}finally{P===U&&(P=void 0,V(Math.max(0,2e3-(performance.now()-Ge))))}}function R(){clearTimeout(_),P?.abort(),P=void 0,document.hidden||M()}return M(),document.addEventListener("visibilitychange",R),()=>{W=!0,document.removeEventListener("visibilitychange",R),clearTimeout(_),P?.abort()}},[o,B,J,p,r?.accountId,r?.revision,d]);let Ve=!!p,[ue,qe]=(0,D.useState)(),Fe=B&&ue?.account===r?.accountId?ue?.data:void 0;return{t:G,usage:Fe,setStats:qe,managing:d,manage:w,state:r,ko:s,language:n,disabled:Ve,active:B,pending:J,busy:p,run:Z,expanded:o,expand:i,notice:T,errorCode:_e,retrySeconds:S,query:C,filter:F,list:pe,selected:Y,choose:f,tell:X,report:l}}var u=require("react/jsx-runtime");function Te({account:e,usage:t,setStats:s,t:n,ko:o,disabled:i,state:r}){let[l,p]=(0,H.useState)(7),[m,S]=(0,H.useState)(!1),[T,L]=(0,H.useState)(!1),C=(0,H.useRef)(null),d=a=>a.toLocaleString(o?"ko-KR":"en-US"),b=a=>s({account:e,data:a});async function w(a=!1,E){C.current?.abort();let O=new AbortController;C.current=O,S(!0),L(!1);try{let G=await Q(a?"clear-usage":E?"budget":"usage",O.signal,e,String(l),E?JSON.stringify(E):"");O.signal.aborted||b(G)}catch{O.signal.aborted||(b(void 0),L(!0))}finally{O.signal.aborted||S(!1)}}(0,H.useEffect)(()=>{w();let a=setInterval(()=>{!document.hidden&&!C.current?.signal.aborted&&!F.current&&w()},6e4);return()=>{clearInterval(a),C.current?.abort()}},[l,r?.checkedAt,r?.revision]);let F=(0,H.useRef)(!1),f=t?.totals,X=Math.max(1,...t?.daily.map(a=>a.total)??[]);return(0,u.jsxs)(u.Fragment,{children:[!!t?.alerts.length&&(0,u.jsxs)("p",{className:"cg-alert",role:"status",children:[n("\uB85C\uCEEC \uC608\uC0B0 \uB3C4\uB2EC","Local budget reached")," \xB7"," ",t.alerts.map(a=>ae(n)[a]).join(", ")]}),(0,u.jsxs)("details",{className:"cg-card cg-usage",children:[(0,u.jsx)("summary",{children:n("\uB85C\uCEEC \uC0AC\uC6A9\uB7C9","Local usage")}),(0,u.jsxs)("div",{className:"cg-row",children:[(0,u.jsx)("div",{className:"cg-lang",children:[1,7,30].map(a=>(0,u.jsx)("button",{disabled:m,"aria-pressed":a===l,onClick:()=>{a!==l&&(b(void 0),p(a))},children:a===1?n("\uC624\uB298","Today"):n(a+"\uC77C",a+" days")},a))}),(0,u.jsx)("button",{className:"cg-link",disabled:m||i,onClick:()=>{w()},children:n("\uC0AC\uC6A9\uB7C9 \uC0C8\uB85C\uACE0\uCE68","Refresh usage")})]}),(0,u.jsx)("p",{className:"cg-muted",children:n("\uC774 \uAE30\uAE30\uC758 \uD604\uC7AC \uACC4\uC815\uC5D0\uC11C \uD50C\uB7EC\uADF8\uC778\uC774 \uBCF4\uB0B8 \uC694\uCCAD\uB9CC \uC9D1\uACC4\uD574\uC694. \uAD6C\uB3C5 \uC794\uC5EC\uB7C9\uC740 \uD45C\uC2DC\uB418\uC9C0 \uC54A\uC544\uC694.","Only plugin requests for this registration on this device. Plan balance is unavailable.")}),T&&(0,u.jsx)("p",{role:"alert",children:n("\uC0AC\uC6A9\uB7C9\uC744 \uC77D\uC9C0 \uBABB\uD588\uC5B4\uC694. \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Usage unavailable. Please retry.")}),m&&!t&&(0,u.jsx)("p",{role:"status",children:n("\uBD88\uB7EC\uC624\uB294 \uC911\u2026","Loading\u2026")}),t&&f&&(0,u.jsxs)(u.Fragment,{children:[(0,u.jsxs)("small",{children:[t.from," \u2013 ",t.through," UTC"]}),(0,u.jsx)(ye,{t:n,data:t,disabled:m||i,save:a=>{w(!1,a)}}),f.requests===0?(0,u.jsx)("p",{children:n("\uC774 \uAE30\uAC04\uC758 \uC694\uCCAD\uC774 \uC5C6\uC5B4\uC694.","No requests in this period.")}):(0,u.jsxs)(u.Fragment,{children:[t.interruptions.length>0&&(0,u.jsxs)("p",{className:"cg-muted",children:[n("\uC2E4\uD328 \uB2E8\uACC4","Failed requests by stage")," \xB7"," ",t.interruptions.map(({stage:a,count:E})=>({headers:n("\uC751\uB2F5 \uD5E4\uB354","Headers"),first:n("\uCCAB \uC774\uBCA4\uD2B8","First event"),idle:n("\uC2A4\uD2B8\uB9AC\uBC0D","Streaming"),total:n("\uC804\uCCB4 \uC2DC\uAC04 \uCD08\uACFC","Total timeout")})[a]+" "+d(E)).join(" \xB7 ")]}),(0,u.jsx)("div",{className:"cg-metrics",children:[[n("\uCD1D \uD1A0\uD070","Total tokens"),d(f.total)],[n("\uC694\uCCAD","Requests"),d(f.requests)],[n("\uC785\uB825 \uCE90\uC2DC \uBE44\uC728","Cached input"),f.input+f.cached?Math.round(100*f.cached/(f.input+f.cached))+"%":"\u2014"],[n("\uD3C9\uADE0 \uC18C\uC694 \uC2DC\uAC04","Avg duration"),(f.elapsed/f.requests/1e3).toFixed(2)+" s"],...[["firstMs",n("\uD3C9\uADE0 \uCCAB \uC774\uBCA4\uD2B8","Avg first event")],["textMs",n("\uD3C9\uADE0 \uCCAB \uD14D\uC2A4\uD2B8","Avg first text")],["generationMs",n("\uCCAB \uD14D\uC2A4\uD2B8 \uC774\uD6C4 \uD3C9\uADE0","Avg after first text")]].flatMap(([a,E])=>t.timing[a]===null?[]:[[E,d(t.timing[a])+" ms"]])].map(([a,E])=>(0,u.jsxs)("div",{children:[(0,u.jsx)("small",{children:a}),(0,u.jsx)("b",{children:E})]},a))}),f.reported<f.requests&&(0,u.jsx)("p",{role:"status",children:n(`${f.requests-f.reported}\uAC74\uC740 \uD1A0\uD070 \uC815\uBCF4\uAC00 \uC5C6\uC5B4 \uD569\uACC4\uC5D0\uC11C \uC81C\uC678\uD588\uC5B4\uC694.`,`Token counts unavailable for ${f.requests-f.reported} requests.`)}),(0,u.jsxs)("p",{children:[n("\uC77C\uBC18 \uC785\uB825","Uncached input")," ",d(f.input)," \xB7"," ",n("\uCE90\uC2DC \uC785\uB825","Cached input tokens")," ",d(f.cached)," \xB7"," ",n("\uCD9C\uB825","Output")," ",d(f.output)," (",n("\uCD94\uB860 \uD3EC\uD568","includes reasoning")," ",d(f.reasoning),")"]}),(0,u.jsxs)("p",{className:"cg-muted",children:[n("\uC644\uB8CC","Completed")," ",f.completed," \xB7 ",n("\uC2E4\uD328","Failed")," ",f.failed," \xB7 ",n("\uCDE8\uC18C","Cancelled")," ",f.cancelled," \xB7"," ",n("\uC694\uCCAD \uC81C\uD55C","Rate limited")," ",f.limited]}),l>1&&(0,u.jsxs)("details",{children:[(0,u.jsx)("summary",{children:n("\uC77C\uBCC4 \uD1A0\uD070","Daily tokens")}),(0,u.jsx)("div",{className:"cg-days",children:t.daily.map(a=>(0,u.jsxs)("div",{children:[(0,u.jsx)("span",{children:a.day.slice(5)}),(0,u.jsx)("progress",{max:X,value:a.total,"aria-label":a.day}),(0,u.jsx)("span",{children:d(a.total)})]},a.day))})]}),(0,u.jsx)(ve,{data:t,t:n})]}),(0,u.jsxs)("div",{className:"cg-row",children:[(0,u.jsx)("small",{children:n("\uCD5C\uB300 30\uC77C \uBCF4\uAD00","30-day history")}),(0,u.jsx)("button",{className:"cg-link",disabled:m||i,onClick:async()=>{if(confirm(n("\uC774 \uACC4\uC815\uC758 \uBAA8\uB4E0 \uAE30\uAC04 \uB85C\uCEEC \uC0AC\uC6A9\uB7C9\uC744 \uC0AD\uC81C\uD560\uAE4C\uC694?","Clear all local usage history for this registration?"))){F.current=!0;try{await w(!0)}finally{F.current=!1}}},children:n("\uC0AC\uC6A9\uB7C9 \uAE30\uB85D \uC0AD\uC81C","Clear history")})]})]})]})]})}var oe=require("react"),x=require("react/jsx-runtime");function ke({t:e,state:t,managing:s,manage:n,run:o,disabled:i,pending:r}){let[l,p]=(0,oe.useState)(""),[m,S]=(0,oe.useState)(""),[T,L]=(0,oe.useState)(""),C=i||r;return t?(0,x.jsxs)("div",{className:"cg-card cg-dashboard",children:[(0,x.jsxs)("div",{className:"cg-row",children:[(0,x.jsx)("strong",{children:e("\uD504\uB85C\uD544 \uACC4\uC815","Profile accounts")}),(0,x.jsx)("button",{"aria-expanded":s,disabled:C,onClick:()=>s?n(!1):o("accounts"),children:s?e("\uBAA9\uB85D \uB2EB\uAE30","Hide accounts"):e("\uACC4\uC815 \uCD94\uAC00 \uBC0F \uC804\uD658","Add or switch accounts")})]}),s&&(0,x.jsxs)(x.Fragment,{children:[(0,x.jsx)("p",{className:"cg-muted",children:e("\uC804\uD658\uD558\uBA74 \uC774 \uD504\uB85C\uD544\uC758 \uAE30\uBCF8 \uACC4\uC815\uC774 \uBC14\uB00C\uC5B4\uC694. \uB2E4\uB978 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uC5D0\uC11C\uB294 \uC0C8 \uCC44\uD305\uC744 \uC2DC\uC791\uD558\uC138\uC694.","Switching saves this profile\u2019s default. Start a new chat when changing workspaces.")}),t.accounts?.map(d=>{let b=d.id===t.accountId;return(0,x.jsxs)("div",{className:"cg-entry","data-current":b,children:[(0,x.jsxs)("div",{className:"cg-row",children:[(0,x.jsx)("b",{children:d.alias||d.id}),b&&(0,x.jsx)("span",{className:"cg-recent",children:e("\uC0AC\uC6A9 \uC911","Active")})]}),(0,x.jsx)("div",{className:"cg-muted",children:[d.alias&&d.id,d.account,d.business&&"Business",!d.connected&&e("\uB85C\uADF8\uC778 \uD544\uC694","Sign-in required")].filter(Boolean).join(" \xB7 ")}),m===d.id?(0,x.jsxs)("form",{className:"cg-actions",onSubmit:w=>{w.preventDefault(),o("rename",!1,d.id,T),S("")},children:[(0,x.jsx)("input",{"aria-label":e("\uBCC4\uCE6D","Alias"),maxLength:48,value:T,onChange:w=>L(w.target.value)}),(0,x.jsx)("button",{disabled:C,children:e("\uC800\uC7A5","Save")}),(0,x.jsx)("button",{type:"button",onClick:()=>S(""),children:e("\uCDE8\uC18C","Cancel")})]}):(0,x.jsxs)("div",{className:"cg-actions",children:[!b&&(d.connected?(0,x.jsx)("button",{className:"cg-main",disabled:C,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uD504\uB85C\uD544 \uAE30\uBCF8\uAC12\uC73C\uB85C \uC124\uC815\uD560\uAE4C\uC694? \uAE30\uC874 \uB300\uD654\uC5D0\uB294 \uB2E4\uB978 \uACC4\uC815\uC758 \uB0B4\uC6A9\uC774 \uD3EC\uD568\uB420 \uC218 \uC788\uC5B4\uC694.","Switch this profile to this account? Existing chats may contain another account\u2019s data.")+`
`+d.id)&&o("switch",!1,d.id)},children:e("\uC804\uD658","Switch")}):(0,x.jsx)("button",{disabled:C,onClick:()=>o("reconnect",!1,d.id),children:e("\uB2E4\uC2DC \uB85C\uADF8\uC778","Sign in again")})),(0,x.jsx)("button",{disabled:C,onClick:()=>{L(d.alias),S(d.id)},children:e("\uBCC4\uCE6D \uD3B8\uC9D1","Edit alias")}),!b&&(0,x.jsx)("button",{disabled:C,className:"cg-link",onClick:()=>{confirm(e("\uC774 \uB4F1\uB85D\uC744 \uC0AD\uC81C\uD558\uBA74 \uACF5\uC720 \uC911\uC778 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uB429\uB2C8\uB2E4.","Removing this registration signs out every profile sharing it.")+`
`+d.id)&&o("remove",!1,d.id)},children:e("\uC0AD\uC81C","Remove")})]})]},d.id)}),(0,x.jsxs)("form",{className:"cg-actions",onSubmit:d=>{d.preventDefault(),o("add",!1,l)},children:[(0,x.jsx)("input",{value:l,pattern:"[a-z][a-z0-9\\-]{0,47}",required:!0,maxLength:48,onChange:d=>p(d.target.value),"aria-label":e("\uC0C8 \uACC4\uC815 ID","New account ID"),placeholder:e("\uC0C8 \uACC4\uC815 ID (\uC608: personal)","New ID (e.g. personal)")}),(0,x.jsx)("button",{disabled:C||!l||l===t.accountId,children:e("\uACC4\uC815 \uCD94\uAC00","Add account")})]}),(0,x.jsx)("p",{className:"cg-muted",children:e("\uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uACE0 \uC601\uBB38 \uC18C\uBB38\uC790\xB7\uC22B\uC790\xB7\uD558\uC774\uD508\uB9CC \uC0AC\uC6A9\uD558\uC138\uC694. \uB85C\uADF8\uC778\uD574\uB3C4 \uC790\uB3D9 \uC804\uD658\uB418\uC9C0 \uC54A\uC544\uC694.","Use lowercase letters, numbers and hyphens, starting with a letter. Adding an account keeps the current one active.")})]})]}):null}var A=require("react/jsx-runtime");function Ae({t:e,state:t,ko:s,pending:n,active:o,errorCode:i,disabled:r,run:l}){let p=n?e("\uC2B9\uC778 \uB300\uAE30 \uC911","Awaiting approval"):o?e("\uC5F0\uACB0\uB428","Connected"):t?e("\uC5F0\uACB0 \uC548 \uB428","Disconnected"):i?e("\uD655\uC778 \uBD88\uAC00","Unavailable"):e("\uD655\uC778 \uC911","Checking");return(0,A.jsxs)("div",{className:"cg-card",children:[(0,A.jsxs)("div",{className:"cg-row",children:[(0,A.jsxs)("span",{className:"cg-status","data-tone":n?"waiting":o?"on":"off",children:[(0,A.jsx)("i",{}),p]}),(0,A.jsx)("button",{className:"cg-link",disabled:r,onClick:()=>l("status"),children:e("\uC0C1\uD0DC \uD655\uC778","Refresh status")})]}),t?.accountId&&(0,A.jsxs)("div",{className:"cg-muted",children:[e("\uACC4\uC815 ID","Account ID")," \xB7 ",(0,A.jsx)("b",{children:t.accountId})]}),o&&t?(0,A.jsxs)(A.Fragment,{children:[(0,A.jsx)("div",{className:"cg-account",children:t.prefs?.alias||t.account||e("ChatGPT \uACC4\uC815","ChatGPT account")}),(0,A.jsxs)("div",{className:"cg-muted",children:[t.business?"ChatGPT Business":e("\uD50C\uB79C \uC0AC\uC6A9 \uC2B9\uC778\uB428","Plan access granted")," ","\xB7 ",e("\uC790\uB3D9 \uAC31\uC2E0","Auto-refresh")]}),t.expires&&(0,A.jsxs)("div",{className:"cg-muted",children:[e("\uD1A0\uD070 \uB9CC\uB8CC","Token expires")," ",new Date(t.expires).toLocaleString(s?"ko-KR":"en-US")]})]}):(0,A.jsx)("p",{children:n?e("\uC0C8 \uD0ED\uC5D0\uC11C \uB85C\uADF8\uC778\uD558\uACE0 \uC0AC\uC6A9\uD560 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.","Complete sign-in and select your workspace in the new tab."):e("ChatGPT \uD50C\uB79C\uC73C\uB85C \uD558\uB124\uC2A4\uC5D0\uC11C GPT\uB97C \uC0AC\uC6A9\uD558\uC138\uC694. \uC694\uCCAD\uC740 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD558\uBA70 ChatGPT \uC124\uC815\uC5D0\uC11C \uAD00\uB9AC\uD560 \uC218 \uC788\uC5B4\uC694.","Use your ChatGPT plan in Harness. Requests use your allowance or credits. Manage access in ChatGPT settings.")}),t?.adding&&(0,A.jsxs)("p",{children:[e("\uC2B9\uC778 \uB300\uAE30 \uC911\uC778 \uACC4\uC815","Waiting for consent for")," \xB7 ",t.adding]}),(0,A.jsxs)("div",{className:"cg-actions",children:[n?(0,A.jsx)("button",{onClick:()=>l("cancel"),disabled:r,children:e("\uB85C\uADF8\uC778 \uCDE8\uC18C","Cancel sign-in")}):o?(0,A.jsx)("button",{disabled:r,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uACF5\uC720\uD558\uB294 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uD560\uAE4C\uC694?","Sign out of this account in all profiles that use it?"))&&l("logout")},children:e("\uB85C\uADF8\uC544\uC6C3","Sign out")}):(0,A.jsx)("button",{"data-step":"login",disabled:r||!t,className:"cg-main",onClick:()=>l("login"),children:e("ChatGPT\uB85C \uACC4\uC18D\uD558\uAE30","Continue with ChatGPT")}),(o||t?.registered)&&!n&&(0,A.jsx)("button",{disabled:r,className:"cg-link",onClick:()=>{confirm(e("\uC800\uC7A5\uD55C \uACC4\uC815 \uC5F0\uACB0\uC744 \uC9C0\uC6B8\uAE4C\uC694? \uB2E4\uC74C \uB85C\uADF8\uC778\uC5D0\uC11C \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uB2E4\uC2DC \uC120\uD0DD\uD560 \uC218 \uC788\uC5B4\uC694.","Forget this registration and sign out? You can select another workspace next time."))&&l("forget")},children:e("\uACC4\uC815 \uC5F0\uACB0 \uCD08\uAE30\uD654","Forget account")})]})]})}var se=require("react");var de=require("react");var h=require("react/jsx-runtime");function we({changes:e,t}){if(!e)return null;let s=n=>[n.context?.toLocaleString()??"\u2014",n.efforts.join("/")||"\u2014",n.defaultEffort??"\u2014",n.image?t("\uC774\uBBF8\uC9C0","Images"):t("\uD14D\uC2A4\uD2B8","Text")].join(" \xB7 ");return(0,h.jsxs)("details",{className:"cg-tune",children:[(0,h.jsxs)("summary",{children:[t("\uCD5C\uADFC \uBAA8\uB378 \uBCC0\uACBD","Latest catalog changes")," \xB7 +",e.added.length," / \u2212",e.removed.length," / \u0394",e.changed.length]}),e.added.length>0&&(0,h.jsxs)("p",{children:[t("\uCD94\uAC00","Added")," \xB7 ",e.added.join(", ")]}),e.removed.length>0&&(0,h.jsxs)("p",{children:[t("\uC81C\uC678","Removed")," \xB7 ",e.removed.join(", ")]}),e.changed.length>0&&(0,h.jsx)("small",{children:t("\uCEE8\uD14D\uC2A4\uD2B8 \xB7 \uCD94\uB860 \uC218\uC900 \xB7 \uAE30\uBCF8\uAC12 \xB7 \uC785\uB825","Context \xB7 Efforts \xB7 Default \xB7 Input")}),e.changed.map(({before:n,after:o})=>(0,h.jsxs)("div",{className:"cg-compare",children:[(0,h.jsx)("b",{children:o.id}),(0,h.jsxs)("small",{children:[s(n)," \u2192 ",s(o)]})]},o.id))]})}function K(e,t){return[e.context?.toLocaleString()??t("\uAE30\uBCF8 \uCEE8\uD14D\uC2A4\uD2B8","Default context"),e.effort??t("\uAE30\uBCF8 \uCD94\uB860","Default effort")].join(" \xB7 ")}function le({model:e,t,ko:s,detailed:n=!1}){return(0,h.jsxs)("div",{className:n?"cg-card cg-probes":"cg-probes",children:[n&&(0,h.jsxs)(h.Fragment,{children:[(0,h.jsx)("strong",{children:e.name}),(0,h.jsxs)("small",{children:[t("\uCE74\uD0C8\uB85C\uADF8","Catalog")," \xB7"," ",e.image?t("\uD14D\uC2A4\uD2B8 + \uC774\uBBF8\uC9C0","Text + images"):t("\uD14D\uC2A4\uD2B8","Text")," ","\xB7 ",e.efforts.join(" / ")||"\u2014"]}),(0,h.jsxs)("small",{children:[t("\uC11C\uBC84 \uAE30\uBCF8\uAC12","Server defaults")," \xB7"," ",K({context:e.limit,effort:e.defaultEffort},t)]}),(0,h.jsxs)("small",{children:[t("\uC801\uC6A9\uAC12","Effective settings")," \xB7"," ",K({context:e.context,effort:e.effort??e.defaultEffort},t)]}),(0,h.jsx)("small",{className:"cg-muted",children:t("\uD604\uC7AC \uD504\uB85C\uD544\uC5D0\uC11C \uC644\uB8CC\uB41C \uCD5C\uADFC \uAC80\uC0AC \xB7 \uBAA8\uB378 \uC0AC\uC591\uC774\uB098 \uC801\uC6A9\uAC12\uC774 \uBC14\uB00C\uBA74 \uCD08\uAE30\uD654\uB429\uB2C8\uB2E4.","Last completed checks in this profile. Changes to capabilities or effective settings clear these results.")})]}),(0,h.jsx)("div",{className:"cg-row",children:["text","tool"].map(o=>{let i=e.checks?.[o];return(0,h.jsxs)("small",{className:i?i.passed?"cg-good":"cg-alert":"cg-unchecked",children:[o==="text"?t("\uC751\uB2F5","Response"):t("\uB3C4\uAD6C","Tool")," \xB7"," ",i?i.passed?t("\uD1B5\uACFC","Passed"):t("\uBD88\uC77C\uCE58","Mismatch"):t("\uBBF8\uAC80\uC0AC","Not tested"),i&&n&&" \xB7 "+new Date(i.at).toLocaleString(s?"ko-KR":"en-US")]},o)})})]})}function ie({model:e,saved:t,t:s}){let n=z(e,t);return n.valid?null:(0,h.jsx)("small",{className:"cg-alert",children:n.missing?s("\uBAA8\uB378\uC774 \uBAA9\uB85D\uC5D0 \uC5C6\uC2B5\uB2C8\uB2E4.","Model unavailable."):[n.contextConflict&&s("\uCEE8\uD14D\uC2A4\uD2B8 \uD55C\uB3C4 \uBCC0\uACBD","Context limit changed")+" ("+t.context+" \u2192 "+(e?.limit??"\u2014")+")",n.effortConflict&&s("\uC9C0\uC6D0\uD558\uC9C0 \uC54A\uB294 \uCD94\uB860 \uC218\uC900","Unsupported effort")+": "+t.effort].filter(Boolean).join(" \xB7 ")})}function Ie({state:e,t,run:s,disabled:n}){return e.incompatible?.length?(0,h.jsxs)("details",{className:"cg-tune",children:[(0,h.jsxs)("summary",{className:"cg-alert",children:[t("\uAC80\uD1A0\uD560 \uBAA8\uB378 \uC124\uC815","Review saved settings")," \xB7"," ",e.incompatible.length]}),e.incompatible.map(o=>{let i=e.models.find(l=>l.id===o.model),r=z(i,o);return(0,h.jsxs)("div",{className:"cg-compare",children:[(0,h.jsx)("strong",{children:o.model}),(0,h.jsx)(ie,{model:i,saved:o,t}),(0,h.jsxs)("small",{children:[K(o,t)," \u2192"," ",i?K(r.options,t):t("\uC124\uC815 \uC0AD\uC81C","Remove settings")]}),(0,h.jsx)("button",{disabled:n||e.error==="STALE",onClick:()=>{confirm(t("\uD638\uD658\uB418\uC9C0 \uC54A\uB294 \uC800\uC7A5\uAC12\uC744 \uC0AD\uC81C\uD560\uAE4C\uC694?","Remove incompatible saved values?"))&&s("repair",!1,o.model)},children:t("\uD638\uD658\uB418\uB294 \uAC12\uB9CC \uC720\uC9C0","Keep compatible settings")})]},o.model)})]}):null}var g=require("react/jsx-runtime");function Qe({preset:e,state:t,t:s,run:n,disabled:o}){let[i,r]=(0,de.useState)(),[l,p]=(0,de.useState)(e.model),m=t.models.find(d=>d.id===e.model),S=t.models.find(d=>d.id===l),T=z(S,e),L=z(m,e).valid,C=d=>{p(e.model),r(d)};return(0,g.jsxs)("div",{className:"cg-compare",children:[(0,g.jsx)("b",{children:e.name}),e.description&&(0,g.jsx)("small",{children:e.description}),(0,g.jsxs)("small",{children:[e.model," \xB7 ",K(e,s)]}),(0,g.jsx)(ie,{model:m,saved:e,t:s}),m&&L&&(0,g.jsxs)("small",{className:"cg-muted",children:[s("\uD604\uC7AC \u2192 \uC801\uC6A9 \uD6C4","Current \u2192 after apply")," \xB7"," ",K({context:m.cap,effort:m.effort},s)," \u2192"," ",K(e,s)]}),(0,g.jsxs)("div",{className:"cg-actions",children:[(0,g.jsx)("button",{disabled:o||!L,onClick:()=>{n("configure",!1,e.model,JSON.stringify({context:e.context,effort:e.effort}))},children:s("\uD504\uB9AC\uC14B \uC801\uC6A9","Apply preset")}),(0,g.jsx)("button",{disabled:o,onClick:()=>C("edit"),children:s("\uD3B8\uC9D1","Edit preset")}),(0,g.jsx)("button",{disabled:o||t.presets?.length===j.count,onClick:()=>C("copy"),children:s("\uBCF5\uC81C","Duplicate preset")}),(0,g.jsx)("button",{disabled:o,onClick:()=>{confirm(s("\uD504\uB9AC\uC14B\uC744 \uC0AD\uC81C\uD560\uAE4C\uC694?","Delete preset?"))&&n("delete-preset",!1,e.model,e.name)},children:s("\uC0AD\uC81C","Delete preset")})]}),i&&(0,g.jsxs)("form",{onSubmit:d=>{if(d.preventDefault(),!S)return;let b=new FormData(d.currentTarget),w=String(b.get("name")).trim();w&&(!T.valid&&!confirm(s("\uC9C0\uC6D0\uD558\uC9C0 \uC54A\uB294 \uC635\uC158\uC740 \uAE30\uBCF8\uAC12\uC73C\uB85C \uBC14\uB01D\uB2C8\uB2E4. \uC800\uC7A5\uD560\uAE4C\uC694?","Unsupported options will use defaults. Save?"))||n("edit-preset",!1,S.id,JSON.stringify({source:e.name,copy:i==="copy",name:w,description:String(b.get("description")).trim()||void 0,context:b.get("cap")?Number(b.get("cap")):void 0,effort:b.get("effort")||void 0})).then(F=>{F&&r(void 0)}))},children:[(0,g.jsxs)("label",{children:[s("\uC800\uC7A5\uD560 \uC774\uB984","Save as"),(0,g.jsx)("input",{name:"name",required:!0,pattern:".*\\S.*",maxLength:j.nameLength,defaultValue:i==="copy"?"":e.name})]}),(0,g.jsxs)("label",{className:"cg-description",children:[s("\uC791\uC5C5 \uC124\uBA85","Task description"),(0,g.jsx)("input",{name:"description",maxLength:j.descriptionLength,defaultValue:e.description})]}),(0,g.jsxs)("label",{children:[s("\uB300\uC0C1 \uBAA8\uB378","Target model"),(0,g.jsxs)("select",{value:l,onChange:d=>p(d.target.value),children:[!m&&(0,g.jsx)("option",{disabled:!0,value:e.model,children:e.model}),t.models.map(d=>(0,g.jsx)("option",{value:d.id,children:d.name},d.id))]})]}),S?.limit&&(0,g.jsxs)("label",{children:[s("\uC800\uC7A5\uD560 \uD55C\uB3C4","Preset limit"),(0,g.jsx)("input",{type:"number",name:"cap",min:1,max:S.limit,defaultValue:T.options.context,placeholder:String(S.limit)},l)]}),!!S?.efforts.length&&(0,g.jsxs)("label",{children:[s("\uC800\uC7A5\uD560 \uCD94\uB860 \uC218\uC900","Preset effort"),(0,g.jsxs)("select",{name:"effort",defaultValue:T.options.effort??"",children:[(0,g.jsx)("option",{value:"",children:s("\uAE30\uBCF8\uAC12","Default")}),S.efforts.map(d=>(0,g.jsx)("option",{children:d},d))]},l)]}),l!==e.model&&(0,g.jsx)(ie,{model:S,saved:e,t:s}),(0,g.jsx)("button",{disabled:o||!S,type:"submit",children:i==="copy"?s("\uC0AC\uBCF8 \uC800\uC7A5","Save copy"):s("\uBCC0\uACBD \uC800\uC7A5","Save changes")}),(0,g.jsx)("button",{type:"button",disabled:o,onClick:()=>r(void 0),children:s("\uB2EB\uAE30","Close")})]},i)]})}function Re(e){let{state:t,t:s}=e;if(!t.presets?.length)return null;let n=t.presets.filter(o=>!z(t.models.find(i=>i.id===o.model),o).valid).length;return(0,g.jsxs)("details",{className:"cg-tune",children:[(0,g.jsxs)("summary",{children:[s("\uC791\uC5C5 \uD504\uB9AC\uC14B","Task presets")," \xB7 ",t.presets.length,"/",j.count,n>0&&" \xB7 "+s("\uAC80\uD1A0 \uD544\uC694 ","Review ")+n]}),(0,g.jsx)("p",{className:"cg-muted",children:s("\uC801\uC6A9\uD558\uBA74 \uBAA8\uB378 \uAE30\uBCF8 \uC124\uC815\uACFC \uD14C\uC2A4\uD2B8 \uB300\uC0C1\uC774 \uBC14\uB01D\uB2C8\uB2E4. \uCC44\uD305\uC5D0\uC11C\uB294 \uBAA8\uB378\uC744 \uC9C1\uC811 \uC120\uD0DD\uD558\uC138\uC694.","Applying changes model defaults and the test selection. Select the model in chat yourself.")}),t.presets.map(o=>(0,g.jsx)(Qe,{preset:o,...e},JSON.stringify(o)))]})}var c=require("react/jsx-runtime");function Le({t:e,state:t,ko:s,active:n,disabled:o,run:i,query:r,filter:l,list:p,usage:m,selected:S,choose:T,tell:L}){let[C,d]=(0,se.useState)(!1),[b,w]=(0,se.useState)(""),[F,f]=(0,se.useState)("");if(!t)return null;let X=he(p,m,C,Number(b),F);return(0,c.jsxs)(c.Fragment,{children:[" ",n&&(0,c.jsxs)(c.Fragment,{children:[(0,c.jsxs)("div",{className:"cg-row",children:[(0,c.jsxs)("strong",{children:[e("\uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378","Available models")," \xB7"," ",t.models.length]}),(0,c.jsx)("button",{disabled:o,"data-step":"sync",onClick:()=>i("sync"),children:e("\uB3D9\uAE30\uD654","Sync models")})]}),t.updated&&(0,c.jsxs)("div",{className:"cg-muted",children:[e("\uCD5C\uADFC \uB3D9\uAE30\uD654","Last synced")," ",new Date(t.updated).toLocaleString(s?"ko-KR":"en-US")]}),(0,c.jsx)(we,{changes:t.changes,t:e}),(0,c.jsx)(Ie,{state:t,run:i,t:e,disabled:o}),(0,c.jsx)(Re,{state:t,run:i,t:e,disabled:o}),t.models.length>0?(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)("input",{value:r,type:"search","aria-label":e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),placeholder:e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),onChange:a=>l(a.target.value)}),(0,c.jsx)("p",{className:"cg-muted",children:e("\uC990\uACA8\uCC3E\uAE30\uC640 \uCD5C\uADFC \uBAA8\uB378\uC744 \uBA3C\uC800 \uD45C\uC2DC\uD574\uC694. \uBAA8\uB378 \uC774\uB984\uC744 \uB204\uB974\uBA74 \uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uB300\uC0C1\uC73C\uB85C \uC120\uD0DD\uB3FC\uC694.","Favorites and recent models appear first. Select a name to use it for testing.")}),(0,c.jsxs)("details",{className:"cg-tune",children:[(0,c.jsxs)("summary",{children:[e("\uBAA8\uB378 \uD544\uD130","Model filters")," \xB7 ",X.length,"/",t.models.length]}),(0,c.jsxs)("form",{onSubmit:a=>a.preventDefault(),children:[(0,c.jsx)("button",{type:"button","aria-pressed":C,onClick:()=>d(!C),children:e("\uC774\uBBF8\uC9C0 \uC9C0\uC6D0\uB9CC","Images only")}),(0,c.jsxs)("label",{children:[e("\uCD5C\uC18C \uCEE8\uD14D\uC2A4\uD2B8","Minimum context"),(0,c.jsx)("input",{type:"number",min:0,value:b,onChange:a=>w(a.target.value)})]}),(0,c.jsxs)("label",{children:[e("\uAD00\uCE21 \uD1B5\uACC4","Observed results")," ",m?.days,e("\uC77C"," days"),(0,c.jsxs)("select",{value:F,onChange:a=>f(a.target.value),children:[(0,c.jsx)("option",{value:"",children:e("\uC804\uCCB4","All")}),(0,c.jsx)("option",{value:"errors",children:e("\uC2E4\uD328 \uB610\uB294 \uC694\uCCAD \uC81C\uD55C","Errors or limits")}),(0,c.jsx)("option",{value:"clean",children:e("\uC624\uB958 \uC5C6\uB294 \uBAA8\uB378","No observed errors")}),(0,c.jsxs)("option",{value:"fast",children:[e("\uCCAB \uD14D\uC2A4\uD2B8 \uBE60\uB978 \uC21C","First text, fastest")," (n \u2265 3)"]}),(0,c.jsxs)("option",{value:"speed",children:[e("\uC0DD\uC131 \uC18D\uB3C4 \uB192\uC740 \uC21C","Highest tok/s")," (n \u2265 3)"]})]})]}),(0,c.jsx)("button",{type:"button",onClick:()=>{d(!1),w(""),f("")},children:e("\uD544\uD130 \uD574\uC81C","Clear filters")})]}),(0,c.jsx)("small",{children:e("\uB85C\uCEEC \uC0AC\uC6A9\uB7C9\uC5D0\uC11C \uC120\uD0DD\uD55C \uAE30\uAC04\uC758 \uAE30\uB85D\uC744 \uC0AC\uC6A9\uD574\uC694.","Uses the period selected in Local usage.")})]}),(0,c.jsxs)("div",{className:"cg-list",children:[X.map(a=>(0,c.jsxs)("div",{children:[(0,c.jsxs)("div",{className:"cg-row",children:[(0,c.jsx)("button",{disabled:o,className:"cg-model",onClick:()=>{T(a.id),L(""),i("recent",!1,a.id)},children:(0,c.jsx)("b",{children:a.name})}),t.prefs?.recent.includes(a.id)&&(0,c.jsx)("small",{className:"cg-recent",children:e("\uCD5C\uADFC","Recent")}),(0,c.jsx)("button",{className:"cg-star",disabled:o,"aria-pressed":!!t.prefs?.favorites.includes(a.id),"aria-label":e("\uC990\uACA8\uCC3E\uAE30","Favorite")+" "+a.name,onClick:()=>i(t.prefs?.favorites.includes(a.id)?"unfavorite":"favorite",!1,a.id),children:t.prefs?.favorites.includes(a.id)?"\u2605":"\u2606"})]}),(0,c.jsx)("div",{className:"cg-muted",children:[a.id,a.image?e("\uC774\uBBF8\uC9C0 \uC9C0\uC6D0","Images"):e("\uD14D\uC2A4\uD2B8 \uC804\uC6A9","Text only"),a.context?e(a.context.toLocaleString()+" \uD1A0\uD070",a.context.toLocaleString()+" tokens"):null,a.efforts.join(" / ")].filter(Boolean).join(" \xB7 ")}),(0,c.jsx)(le,{model:a,t:e,ko:s}),(0,c.jsxs)("details",{className:"cg-tune",children:[(0,c.jsxs)("summary",{children:[e("\uBAA8\uB378 \uC124\uC815","Model settings"),a.cap||a.effort?" \xB7 "+e("\uC0AC\uC6A9\uC790 \uC9C0\uC815","Custom"):""]}),(0,c.jsxs)("form",{onSubmit:E=>{E.preventDefault();let O=new FormData(E.currentTarget),G=E.nativeEvent.submitter?.getAttribute("name")==="save",Y=String(O.get("name")??"").trim();if(G&&!Y){E.currentTarget.querySelector('input[name="name"]')?.focus();return}G&&t.presets?.some(B=>B.name===Y)&&!confirm(e("\uAC19\uC740 \uC774\uB984\uC758 \uD504\uB9AC\uC14B\uC744 \uB36E\uC5B4\uC4F8\uAE4C\uC694?","Replace this preset?"))||i(G?"preset":"configure",!1,a.id,JSON.stringify({name:G?Y:void 0,description:G&&String(O.get("description")??"").trim()||void 0,context:O.get("cap")?Number(O.get("cap")):void 0,effort:O.get("effort")||void 0}))},children:[a.limit&&(0,c.jsxs)("label",{children:[e("\uCEE8\uD14D\uC2A4\uD2B8 \uD55C\uB3C4","Context limit"),(0,c.jsx)("input",{name:"cap",type:"number",min:"1",max:a.limit,placeholder:String(a.limit),defaultValue:a.cap,disabled:o})]}),a.efforts.length>0&&(0,c.jsxs)("label",{children:[e("\uAE30\uBCF8 \uCD94\uB860 \uC218\uC900","Reasoning effort"),(0,c.jsxs)("select",{name:"effort",defaultValue:a.effort??"",disabled:o,children:[(0,c.jsxs)("option",{value:"",children:[e("\uBAA8\uB378 \uAE30\uBCF8\uAC12","Model default")," ",a.defaultEffort]}),a.efforts.map(E=>(0,c.jsx)("option",{value:E,children:E},E))]})]}),(0,c.jsx)("button",{type:"submit",disabled:o,children:e("\uC801\uC6A9","Apply")}),(0,c.jsx)("button",{type:"button",disabled:o,onClick:E=>{E.currentTarget.form?.reset(),i("configure",!1,a.id,"{}")},children:e("\uCD08\uAE30\uD654","Reset")}),(0,c.jsxs)("label",{children:[e("\uD504\uB9AC\uC14B \uC774\uB984","Preset name"),(0,c.jsx)("input",{name:"name",maxLength:j.nameLength,disabled:o})]}),(0,c.jsxs)("label",{className:"cg-description",children:[e("\uC124\uBA85 \xB7 \uC791\uC5C5 \uBAA9\uC801","Description or purpose"),(0,c.jsx)("input",{name:"description",maxLength:j.descriptionLength,disabled:o})]}),(0,c.jsx)("button",{disabled:o,name:"save",type:"submit",children:e("\uD504\uB9AC\uC14B \uC800\uC7A5","Save preset")})]},JSON.stringify([t.accountId,a.id,a.limit,a.cap,a.effort,a.efforts]))]})]},a.id)),!X.length&&(0,c.jsx)("p",{children:e("\uAC80\uC0C9 \uACB0\uACFC\uAC00 \uC5C6\uC5B4\uC694.","No matching models.")})]}),(0,c.jsx)($e,{t:e,ko:s,selected:S,disabled:o,state:t,choose:T,tell:L,run:i})]}):(0,c.jsx)("p",{children:e("\uC0AC\uC6A9\uD560 \uC218 \uC788\uB294 \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C \uAD8C\uD55C\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.","No models available. Check your plan access.")})]})]})}function $e({t:e,ko:t,selected:s,disabled:n,state:o,choose:i,tell:r,run:l}){return(0,c.jsxs)(c.Fragment,{children:[(0,c.jsx)("strong",{children:e("\uBAA8\uB378 \uC751\uB2F5 \uD14C\uC2A4\uD2B8","Connection test")}),(0,c.jsx)("p",{className:"cg-muted",children:e("\uC751\uB2F5 \uAC80\uC0AC\uB294 1\uD68C, \uB3C4\uAD6C \uAC80\uC0AC\uB294 \uCD5C\uB300 2\uD68C \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD574\uC694. \uBAA8\uB378\uC774 \uC81C\uC548\uD55C \uCF54\uB4DC\uB294 \uC2E4\uD589\uD558\uC9C0 \uC54A\uC544\uC694.","Response checks use one plan request. Tool checks use up to two. No model-provided code runs.")}),(0,c.jsxs)("div",{className:"cg-actions",children:[(0,c.jsx)("select",{"aria-label":e("\uD14C\uC2A4\uD2B8 \uBAA8\uB378","Test model"),disabled:n,value:s?.id,onChange:p=>{i(p.target.value),r("")},children:o.models.map(p=>(0,c.jsx)("option",{value:p.id,children:p.name},p.id))}),(0,c.jsx)("button",{disabled:n,"data-step":"test",className:"cg-main",onClick:()=>{confirm(e("\uC120\uD0DD\uD55C \uBAA8\uB378\uC5D0 \uD14C\uC2A4\uD2B8 \uC694\uCCAD\uC744 \uD55C \uBC88 \uBCF4\uB0BC\uAE4C\uC694?","Send one test request to the selected model?"))&&l("test")},children:e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8","Test response")}),(0,c.jsx)("button",{disabled:n||!s,onClick:()=>{confirm(e("\uB3C4\uAD6C \uD638\uCD9C\uACFC \uACB0\uACFC \uC804\uB2EC\uC744 \uAC80\uC0AC\uD560\uAE4C\uC694? \uD50C\uB79C \uC694\uCCAD\uC744 \uCD5C\uB300 2\uD68C \uC0AC\uC6A9\uD569\uB2C8\uB2E4.","Check tool calling and result delivery? Uses up to two plan requests."))&&l("test-tool")},children:e("\uB3C4\uAD6C \uD638\uCD9C \uAC80\uC0AC","Test tool call")})]}),s&&(0,c.jsx)(le,{model:s,t:e,ko:t,detailed:!0})]})}var Oe=require("react");var $={name:"@0disoft/dsh-chatgpt-connect",version:"0.22.0",type:"module",engines:{node:">=22.18",dsh:"0.2.2-rc.5 || 0.3.0-alpha.1"},scripts:{test:"node --test test/*.test.ts",check:"tsc --noEmit && node scripts/matrix.mjs",upgrades:"node scripts/upgrades.mjs","release:check":"node scripts/release.mjs","test:keyring":"node --test test/account.test.ts test/registry.test.ts","inspect:dsh":"node src/inspect.ts",build:"tsc -p tsconfig.build.json && node scripts/client.mjs",bundle:"npm run build && npm pack --ignore-scripts",smoke:"npm run bundle && node scripts/smoke.mjs",verify:"npm run check && npm test && npm run inspect:dsh && npm run smoke",auth:"node src/plugin/cli.ts",models:"node src/plugin/cli.ts models","test:web":"npm run bundle && node scripts/browser.mjs",lifecycle:"node scripts/lifecycle.mjs","verify:release":"npm run verify && npm run lifecycle && npm run verify:browser","verify:browser":"node scripts/browser.mjs && node scripts/browser.mjs",doctor:"node src/plugin/cli.ts doctor","test:model":"node src/plugin/cli.ts test",benchmark:"npm run build && node --expose-gc scripts/benchmark.mjs"},devDependencies:{"@deepseek-ai/dsh-authorization":"0.2.2-rc.5","@deepseek-ai/dsh-credentials":"0.2.2-rc.5","@deepseek-ai/dsh-llm":"0.2.2-rc.5","@types/node":"^24.19.5","@types/react":"^18.3.32",esbuild:"^0.28.2","playwright-core":"^1.66.0",prettier:"^3.10.2",typescript:"^7.0.2"},main:"./dist/index.js",icon:"./icon.svg",files:["icon.svg","dist/*.js","cordis.patch.yml"],dsh:{bundle:{patch:"./cordis.patch.yml"},client:{platform:"web",inject:["@deepseek-ai/dsh-client-ui-settings","@deepseek-ai/dsh-client-ui-settings-models"]}},peerDependencies:{"@deepseek-ai/dsh-llm":"0.2.2-rc.5 || 0.3.0-alpha.1"},peerDependenciesMeta:{"@deepseek-ai/dsh-llm":{optional:!0}},dependencies:{"@napi-rs/keyring":"2.1.2","eventsource-parser":"4.1.3",jose:"6.3.1"},bin:{"dsh-chatgpt-connect":"./dist/cli.js"},exports:{".":"./dist/index.js","./client":"./dist/client.js","./package.json":"./package.json"},description:"Connect a ChatGPT account to DeepSeek Harness with browser sign-in, model discovery and streamed tool calls.",license:"MIT",author:"0disoft",repository:{type:"git",url:"git+https://github.com/0disoft/dsh-chatgpt-connect.git"},homepage:"https://github.com/0disoft/dsh-chatgpt-connect#readme",bugs:{url:"https://github.com/0disoft/dsh-chatgpt-connect/issues"},publishConfig:{access:"public",tag:"latest"},keywords:["dsh","deepseek-harness","chatgpt"]};var N=require("react/jsx-runtime");function De({t:e,retrySeconds:t,errorCode:s,ko:n,notice:o,busy:i}){let r=s&&ne(Error(s));return(0,N.jsx)("div",{"aria-live":"polite",children:r?(0,N.jsxs)("p",{className:"cg-alert",children:[(0,N.jsx)("b",{children:r})," \xB7 ",te[r][n?0:1],t&&(r==="RATE_LIMIT"||r==="SERVER")?e(" \uAD8C\uC7A5 \uB300\uAE30 \uC2DC\uAC04 "+t+"\uCD08"," Suggested wait "+t+" s"):null]}):o?(0,N.jsx)("p",{className:"cg-good",children:o==="tool-verified"?e("\uB3C4\uAD6C \uD638\uCD9C \uAC80\uC0AC \uD1B5\uACFC","Tool round trip verified"):o==="verified"?e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uD1B5\uACFC","Response verified"):e("\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD588\uC5B4\uC694.","Models synced.")}):i?(0,N.jsx)("p",{children:e("\uCC98\uB9AC \uC911\u2026","Working\u2026")}):null})}function Pe({t:e,ko:t,disabled:s,run:n,pending:o,report:i}){let[r,l]=(0,Oe.useState)(""),p={installation:e("\uD50C\uB7EC\uADF8\uC778 \uC124\uCE58","Plugin installation"),compatibility:e("\uD558\uB124\uC2A4 \uC5F0\uB3D9","Harness integration"),provider:e("\uBAA8\uB378 \uACF5\uAE09\uC790 \uB4F1\uB85D","Provider registration"),keyring:e("\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1","OS keyring"),login:e("ChatGPT \uB85C\uADF8\uC778","ChatGPT sign-in"),models:e("\uBAA8\uB378 \uBAA9\uB85D","Model catalog")},m={ok:e("\uC815\uC0C1","Passed"),failed:e("\uD655\uC778 \uD544\uC694","Failed"),skipped:e("\uAC74\uB108\uB700","Skipped"),unknown:e("\uBBF8\uD655\uC778","Unknown"),configured:e("\uC124\uC815\uB428","Configured")};async function S(){try{await navigator.clipboard.writeText(JSON.stringify({version:$.version,...i},null,2)),l("ok")}catch{l("failed")}}return(0,N.jsxs)("div",{className:"cg-card",children:[(0,N.jsxs)("div",{className:"cg-row",children:[(0,N.jsx)("strong",{children:e("\uC5F0\uACB0 \uC9C4\uB2E8","Diagnostics")}),(0,N.jsx)("button",{"data-step":"doctor",disabled:s||o,onClick:()=>{l(""),n("doctor")},children:e("\uC9C4\uB2E8 \uC2E4\uD589","Run diagnostics")})]}),(0,N.jsx)("p",{className:"cg-muted",children:e("\uCD94\uB860 \uC694\uCCAD \uC5C6\uC774 \uC5F0\uACB0 \uC0C1\uD0DC\uC640 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD655\uC778\uD574\uC694.","Checks connectivity and model discovery without inference.")}),i&&(0,N.jsxs)("div",{"aria-live":"polite",children:[i.environment&&(0,N.jsx)("div",{children:(0,N.jsxs)("small",{children:["ChatGPT Connect ",$.version," \xB7 ",i.environment.os," ",i.environment.arch," \xB7 Node ",i.environment.node]})}),i.harness&&(0,N.jsxs)("small",{children:["DSH LLM ",i.harness.version," \xB7"," ",{verified:e("\uAC80\uC99D \uC644\uB8CC","Verified"),experimental:e("\uC2E4\uD5D8 \uC9C0\uC6D0","Experimental"),unverified:e("\uBBF8\uAC80\uC99D","Unverified"),unsupported:e("\uBBF8\uC9C0\uC6D0","Unsupported")}[i.harness.status]]}),Object.keys(p).map(T=>(0,N.jsxs)("div",{className:"cg-row cg-check",children:[(0,N.jsx)("span",{children:p[T]}),(0,N.jsxs)("span",{className:i.checks[T]==="ok"?"cg-good":i.checks[T]==="failed"?"cg-alert":"cg-muted",children:[m[i.checks[T]],T==="models"&&i.count!==void 0?" \xB7 "+i.count:""]})]},T)),i.error&&(0,N.jsxs)("p",{className:"cg-alert",children:[(0,N.jsx)("b",{children:i.error})," \xB7 ",te[i.error][t?0:1]]}),(0,N.jsxs)("div",{className:"cg-actions",children:[(0,N.jsx)("button",{onClick:S,children:e("\uC9C4\uB2E8 \uACB0\uACFC \uBCF5\uC0AC","Copy diagnostics")}),(0,N.jsx)("span",{role:"status",children:r==="ok"?e("\uBCF5\uC0AC\uD588\uC5B4\uC694.","Copied."):r==="failed"?e("\uD074\uB9BD\uBCF4\uB4DC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check clipboard permission."):null})]})]})]})}var Me=`.cgpc {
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
.cgpc .cg-probes {
  display: grid;
  gap: 5px;
  margin-top: 5px;
}
.cgpc .cg-tune .cg-description {
  flex: 1 1 180px;
}
.cgpc .cg-tune label {
  min-width: 0;
  max-width: 100%;
}
.cgpc .cg-tune .cg-description input {
  width: 100%;
  box-sizing: border-box;
}
`;var k=require("react/jsx-runtime"),tt=["slots"];function nt(e){function t(s,n,o={}){e.slots.inject(s,()=>e.slots.register({name:s,id:"chatgpt-connect",...o},n))}t("settings.section",Ue,{label:()=>"ChatGPT",order:15}),t("settings.section.icon",ot),t("settings.models.footer",()=>(0,k.jsx)(Ue,{compact:!0}))}function ot({size:e=18}){return(0,k.jsx)("svg",{"aria-hidden":"true",width:e,height:e,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",children:(0,k.jsx)("path",{d:"M8 13a5 5 0 0 0 7.6.6l4-4a5 5 0 0 0-7-7l-2.2 2.2M16 11a5 5 0 0 0-7.6-.6l-4 4a5 5 0 0 0 7 7l2.2-2.2"})})}function Ue({compact:e=!1}){let t=Ne(e),{t:s,ko:n,expanded:o,expand:i,disabled:r,language:l}=t;return(0,k.jsxs)("section",{className:"cgpc",lang:n?"ko":"en","data-compact":e,children:[(0,k.jsx)("style",{children:Me}),(0,k.jsxs)("div",{className:"cg-row",children:[(0,k.jsxs)("strong",{children:["ChatGPT Connect"," ",(0,k.jsxs)("small",{className:"cg-muted",children:["v",$.version]})]}),e?(0,k.jsx)("button",{className:"cg-link",disabled:r,"aria-expanded":o,onClick:()=>i(!o),children:o?s("\uC811\uAE30","Collapse"):s("\uACC4\uC815 \uAD00\uB9AC","Manage account")}):(0,k.jsx)("div",{className:"cg-lang",children:["\uD55C\uAD6D\uC5B4","EN"].map((p,m)=>(0,k.jsx)("button",{"aria-pressed":n===(m===0),onClick:()=>{l(m===0);try{localStorage.setItem(ce,m===0?"ko":"en")}catch{}},children:p},p))})]}),o&&(0,k.jsxs)(k.Fragment,{children:[!e&&(0,k.jsx)(ge,{...t}),(0,k.jsx)(Ae,{...t}),(0,k.jsx)(ke,{...t},t.state?.accountId),(0,k.jsx)(De,{...t}),t.active&&t.state?.accountId&&(0,k.jsx)(Te,{account:t.state.accountId,...t},"usage:"+t.state.accountId),(0,k.jsx)(Le,{...t},"models:"+t.state?.accountId),(0,k.jsx)(Pe,{...t})]})]})}
;return module.exports}});
