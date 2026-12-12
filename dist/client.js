window.__ModuleLoader__.load({id:"@0disoft/dsh-chatgpt-connect",factory:require=>{var module={exports:{}};var exports=module.exports;
"use strict";var K=Object.defineProperty;var ge=Object.getOwnPropertyDescriptor;var me=Object.getOwnPropertyNames;var fe=Object.prototype.hasOwnProperty;var he=(e,t)=>{for(var i in t)K(e,i,{get:t[i],enumerable:!0})},be=(e,t,i,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let c of me(t))!fe.call(e,c)&&c!==i&&K(e,c,{get:()=>t[c],enumerable:!(n=ge(t,c))||n.enumerable});return e};var ve=e=>be(K({},"__esModule",{value:!0}),e);var Se={};he(Se,{apply:()=>Ne,inject:()=>xe});module.exports=ve(Se);var U=require("react"),p=require("react/jsx-runtime");function $({t:e,state:t,managing:i,manage:n,run:c,disabled:r,pending:f}){let[d,v]=(0,U.useState)(""),[x,k]=(0,U.useState)(""),[y,a]=(0,U.useState)(""),N=r||f;return t?(0,p.jsxs)("div",{className:"cg-card cg-dashboard",children:[(0,p.jsxs)("div",{className:"cg-row",children:[(0,p.jsx)("strong",{children:e("\uD504\uB85C\uD544 \uACC4\uC815","Profile accounts")}),(0,p.jsx)("button",{"aria-expanded":i,disabled:N,onClick:()=>i?n(!1):c("accounts"),children:i?e("\uBAA9\uB85D \uB2EB\uAE30","Hide accounts"):e("\uACC4\uC815 \uCD94\uAC00 \uBC0F \uC804\uD658","Add or switch accounts")})]}),i&&(0,p.jsxs)(p.Fragment,{children:[(0,p.jsx)("p",{className:"cg-muted",children:e("\uC804\uD658\uD558\uBA74 \uC774 \uD504\uB85C\uD544\uC758 \uAE30\uBCF8 \uACC4\uC815\uC774 \uBC14\uB00C\uC5B4\uC694. \uB2E4\uB978 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uC5D0\uC11C\uB294 \uC0C8 \uCC44\uD305\uC744 \uC2DC\uC791\uD558\uC138\uC694.","Switching saves this profile\u2019s default. Start a new chat when changing workspaces.")}),t.accounts?.map(l=>{let T=l.id===t.accountId;return(0,p.jsxs)("div",{className:"cg-entry","data-current":T,children:[(0,p.jsxs)("div",{className:"cg-row",children:[(0,p.jsx)("b",{children:l.alias||l.id}),T&&(0,p.jsx)("span",{className:"cg-recent",children:e("\uC0AC\uC6A9 \uC911","Active")})]}),(0,p.jsx)("div",{className:"cg-muted",children:[l.alias&&l.id,l.account,l.business&&"Business",!l.connected&&e("\uB85C\uADF8\uC778 \uD544\uC694","Sign-in required")].filter(Boolean).join(" \xB7 ")}),x===l.id?(0,p.jsxs)("form",{className:"cg-actions",onSubmit:S=>{S.preventDefault(),c("rename",!1,l.id,y),k("")},children:[(0,p.jsx)("input",{"aria-label":e("\uBCC4\uCE6D","Alias"),maxLength:48,value:y,onChange:S=>a(S.target.value)}),(0,p.jsx)("button",{disabled:N,children:e("\uC800\uC7A5","Save")}),(0,p.jsx)("button",{type:"button",onClick:()=>k(""),children:e("\uCDE8\uC18C","Cancel")})]}):(0,p.jsxs)("div",{className:"cg-actions",children:[!T&&(l.connected?(0,p.jsx)("button",{className:"cg-main",disabled:N,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uD504\uB85C\uD544 \uAE30\uBCF8\uAC12\uC73C\uB85C \uC124\uC815\uD560\uAE4C\uC694? \uAE30\uC874 \uB300\uD654\uC5D0\uB294 \uB2E4\uB978 \uACC4\uC815\uC758 \uB0B4\uC6A9\uC774 \uD3EC\uD568\uB420 \uC218 \uC788\uC5B4\uC694.","Switch this profile to this account? Existing chats may contain another account\u2019s data.")+`
`+l.id)&&c("switch",!1,l.id)},children:e("\uC804\uD658","Switch")}):(0,p.jsx)("button",{disabled:N,onClick:()=>c("reconnect",!1,l.id),children:e("\uB2E4\uC2DC \uB85C\uADF8\uC778","Sign in again")})),(0,p.jsx)("button",{disabled:N,onClick:()=>{a(l.alias),k(l.id)},children:e("\uBCC4\uCE6D \uD3B8\uC9D1","Edit alias")}),!T&&(0,p.jsx)("button",{disabled:N,className:"cg-link",onClick:()=>{confirm(e("\uC774 \uB4F1\uB85D\uC744 \uC0AD\uC81C\uD558\uBA74 \uACF5\uC720 \uC911\uC778 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uB429\uB2C8\uB2E4.","Removing this registration signs out every profile sharing it.")+`
`+l.id)&&c("remove",!1,l.id)},children:e("\uC0AD\uC81C","Remove")})]})]},l.id)}),(0,p.jsxs)("form",{className:"cg-actions",onSubmit:l=>{l.preventDefault(),c("add",!1,d)},children:[(0,p.jsx)("input",{value:d,pattern:"[a-z][a-z0-9\\-]{0,47}",required:!0,maxLength:48,onChange:l=>v(l.target.value),"aria-label":e("\uC0C8 \uACC4\uC815 ID","New account ID"),placeholder:e("\uC0C8 \uACC4\uC815 ID (\uC608: personal)","New ID (e.g. personal)")}),(0,p.jsx)("button",{disabled:N||!d||d===t.accountId,children:e("\uACC4\uC815 \uCD94\uAC00","Add account")})]}),(0,p.jsx)("p",{className:"cg-muted",children:e("\uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uACE0 \uC601\uBB38 \uC18C\uBB38\uC790\xB7\uC22B\uC790\xB7\uD558\uC774\uD508\uB9CC \uC0AC\uC6A9\uD558\uC138\uC694. \uB85C\uADF8\uC778\uD574\uB3C4 \uC790\uB3D9 \uC804\uD658\uB418\uC9C0 \uC54A\uC544\uC694.","Use lowercase letters, numbers and hyphens, starting with a letter. Adding an account keeps the current one active.")})]})]}):null}var b=require("react");var G={TASK_ACTIVE:["\uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC774 \uB05D\uB09C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Wait for active tasks to finish and try again."],SWITCH_UNAVAILABLE:["\uD504\uB85C\uD544 \uC124\uC815 \uD3B8\uC9D1\uAE30\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC5B4\uC694.","The profile editor is unavailable."],INVALID_ALIAS:["\uBCC4\uCE6D\uC740 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Use a label of up to 48 characters."],ACCOUNT_EXISTS:["\uC774\uBBF8 \uB4F1\uB85D\uB41C ID\uC608\uC694. \uBAA9\uB85D\uC5D0\uC11C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","This ID is registered. Sign in again from the list."],INVALID_ACCOUNT:["\uACC4\uC815 ID\uC640 \uD504\uB85C\uD544 \uC124\uC815\uC744 \uD655\uC778\uD558\uC138\uC694. \uC18C\uBB38\uC790\uB85C \uC2DC\uC791\uD558\uB294 \uC601\uBB38 \uC18C\uBB38\uC790, \uC22B\uC790, \uD558\uC774\uD508\uC744 48\uC790\uAE4C\uC9C0 \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694.","Check the profile and account ID. Start with a lowercase letter and use up to 48 lowercase letters, digits or hyphens."],INVALID_MODE:["\uD558\uB124\uC2A4\uC758 \uD50C\uB7EC\uADF8\uC778 \uBAA8\uB4DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check the plugin mode in this profile."],LOGIN_TIMEOUT:["\uC2B9\uC778 \uC2DC\uAC04\uC774 \uC9C0\uB098\uC11C \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD574\uC57C \uD574\uC694.","Sign-in timed out. Start again."],LOGIN_CANCELLED:["\uB85C\uADF8\uC778\uC774 \uCDE8\uC18C\uB410\uC5B4\uC694. \uD544\uC694\uD560 \uB54C \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Sign-in cancelled. Start again when ready."],ALREADY_CONNECTED:["\uC774\uBBF8 \uC5F0\uACB0\uB410\uC5B4\uC694. \uC0C1\uD0DC\uB97C \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Already connected. Refresh status."],CONSENT_INCOMPLETE:["\uC2B9\uC778\uC774 \uC644\uB8CC\uB418\uC9C0 \uC54A\uC558\uC5B4\uC694. \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC120\uD0DD\uACFC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Finish consent for the intended workspace."],SESSION_CHANGED:["\uACC4\uC815 \uC0C1\uD0DC\uAC00 \uBCC0\uACBD\uB410\uC5B4\uC694. \uC0C8\uB85C\uACE0\uCE68\uD558\uC138\uC694.","Account changed. Refresh status."],SESSION_BUSY:["\uB2E4\uB978 \uC791\uC5C5\uC774 \uC138\uC158\uC744 \uC0AC\uC6A9 \uC911\uC774\uC5D0\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Session in use. Wait and retry."],LOGIN_REQUIRED:["ChatGPT\uC5D0 \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in to ChatGPT."],ACCOUNT_MISMATCH:["\uB4F1\uB85D\uB41C \uACC4\uC815\uC73C\uB85C \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Sign in with the previously registered account."],INVALID_CLIENT:["\uB4F1\uB85D\uC774 \uC720\uD6A8\uD558\uC9C0 \uC54A\uC544\uC694. \uACC4\uC815 \uC5F0\uACB0\uC744 \uCD08\uAE30\uD654\uD55C \uB4A4 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid registration. Forget the account and sign in again."],EXCHANGE_FAILED:["\uC778\uC99D \uCF54\uB4DC \uAD50\uD658 \uC2E4\uD328. \uB85C\uADF8\uC778\uC744 \uB2E4\uC2DC \uC2DC\uC791\uD558\uC138\uC694.","Code exchange failed. Restart sign-in."],REFRESH_FAILED:["\uC138\uC158 \uAC31\uC2E0 \uC2E4\uD328. \uB124\uD2B8\uC6CC\uD06C \uD655\uC778 \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Refresh failed. Check connectivity and retry."],REVOCATION_UNCONFIRMED:["ChatGPT \uC124\uC815\uC5D0\uC11C \uC571 \uC5F0\uACB0 \uD574\uC81C\uB97C \uD655\uC778\uD558\uC138\uC694.","Check revocation in ChatGPT settings."],TOKEN_INVALID:["\uC778\uC99D \uC751\uB2F5\uC774 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC544\uC694. \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Invalid token response. Sign in again."],PLAN_NOT_GRANTED:["\uACC4\uC815\uC758 \uD50C\uB79C \uC0AC\uC6A9 \uAD8C\uD55C\uACFC \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC815\uCC45\uC744 \uD655\uC778\uD558\uC138\uC694.","Check plan permission and workspace policy."],IDENTITY:["\uACC4\uC815 \uAC80\uC99D \uC2E4\uD328. \uC2DC\uC2A4\uD15C \uC2DC\uAC01\uACFC \uB85C\uADF8\uC778 \uACC4\uC815\uC744 \uD655\uC778\uD558\uC138\uC694.","Identity check failed. Check the system clock and account."],VAULT_INVALID:["\uC800\uC7A5\uB41C \uB4F1\uB85D \uC815\uBCF4\uB97C \uC77D\uC744 \uC218 \uC5C6\uC5B4\uC694. \uD0A4\uB9C1\uACFC \uD30C\uC77C \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check keyring data and directory permissions."],HOST_ID:["\uD638\uC2A4\uD2B8 ID \uD30C\uC77C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check the host ID file."],KEYRING:["\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1\uC744 \uC7A0\uAE08 \uD574\uC81C\uD558\uACE0 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Unlock the OS keyring and retry."],TRANSPORT:["\uB124\uD2B8\uC6CC\uD06C \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Check network connectivity."],TIMEOUT:["\uC694\uCCAD \uC2DC\uAC04\uC774 \uCD08\uACFC\uB410\uC5B4\uC694. \uC5F0\uACB0\uC744 \uD655\uC778\uD558\uC138\uC694.","Request timed out. Check connectivity."],AUTH:["\uC778\uC99D \uC0C1\uD0DC\uC640 \uACC4\uC815 \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check sign-in and account permissions."],RATE_LIMIT:["\uC0AC\uC6A9 \uD55C\uB3C4\uB97C \uD655\uC778\uD558\uACE0 \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Check usage limits and retry later."],SERVER:["\uBAA8\uB378 \uC11C\uBE44\uC2A4\uAC00 \uC77C\uC2DC\uC801\uC73C\uB85C \uC751\uB2F5\uD558\uC9C0 \uC54A\uC544\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Service unavailable. Retry later."],INVALID_CATALOG:["\uBAA8\uB378 \uBAA9\uB85D \uD615\uC2DD\uC774 \uB2EC\uB77C\uC84C\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uC5C5\uB370\uC774\uD2B8\uB97C \uD655\uC778\uD558\uC138\uC694.","Invalid catalog. Check plugin updates."],NO_MODELS:["\uD45C\uC2DC \uAC00\uB2A5\uD55C \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C\uC744 \uD655\uC778\uD558\uC138\uC694.","No visible models. Check plan access."],UNKNOWN_MODEL:["\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD55C \uB4A4 \uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378\uC744 \uC120\uD0DD\uD558\uC138\uC694.","Sync models and choose an available ID."],SIGN_IN:["\uACC4\uC815\uACFC \uC2B9\uC778 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uACE0 \uB2E4\uC2DC \uB85C\uADF8\uC778\uD558\uC138\uC694.","Check consent and retry sign-in."],STALE:["\uC774\uC804 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD45C\uC2DC\uD558\uACE0 \uC788\uC5B4\uC694. \uB2E4\uC2DC \uB3D9\uAE30\uD654\uD558\uC138\uC694.","Showing cached models. Sync again."],MISMATCH:["\uD14C\uC2A4\uD2B8 \uC751\uB2F5\uC774 \uC77C\uCE58\uD558\uC9C0 \uC54A\uC544\uC694. \uC120\uD0DD\uD55C \uBAA8\uB378\uC744 \uD655\uC778\uD558\uC138\uC694.","Unexpected test response. Check the selected model."],STREAM_CLOSED:["\uC751\uB2F5\uC774 \uC911\uB2E8\uB410\uC5B4\uC694. \uC7AC\uC2DC\uB3C4 \uC804\uC5D0 \uC2E4\uD589 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Stream ended early. Review results before retrying."],MALFORMED_RESPONSE:["\uC751\uB2F5 \uD615\uC2DD\uC744 \uD655\uC778\uD560 \uC218 \uC5C6\uC5B4\uC694. \uD50C\uB7EC\uADF8\uC778 \uBC84\uC804\uC744 \uD655\uC778\uD558\uC138\uC694.","Malformed response. Check plugin compatibility."],UNAVAILABLE:["\uD558\uB124\uC2A4\uC758 \uACC4\uC815 \uBAA8\uB4DC\uC640 \uC124\uCE58 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Check Harness installation and account mode."],POPUP:["\uD31D\uC5C5\uC744 \uD5C8\uC6A9\uD55C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694.","Allow pop-ups and retry."],INVALID_REQUEST:["\uC694\uCCAD \uC635\uC158\uACFC \uC9C4\uD589 \uC911\uC778 \uC791\uC5C5\uC744 \uD655\uC778\uD558\uC138\uC694.","Check request options and active operations."],CONTENT_REFUSED:["\uBAA8\uB378\uC774 \uC751\uB2F5\uC744 \uAC70\uC808\uD588\uC5B4\uC694. \uC694\uCCAD\uC744 \uD655\uC778\uD558\uC138\uC694.","The model declined. Review the request."],EMPTY_RESPONSE:["\uD45C\uC2DC\uD560 \uC751\uB2F5\uC774 \uC5C6\uC5B4\uC694. \uBAA8\uB378 \uC9C0\uC6D0 \uBC94\uC704\uB97C \uD655\uC778\uD558\uC138\uC694.","No output. Check model capabilities."],INVALID_RESPONSE:["\uBAA8\uB378 \uC751\uB2F5 \uC2E4\uD328. \uC791\uC5C5 \uACB0\uACFC\uB97C \uD655\uC778\uD558\uC138\uC694.","Model response failed. Review the result."],UNSUPPORTED_CONTENT:["\uC9C0\uC6D0\uD558\uB294 \uC785\uB825 \uD615\uC2DD\uC744 \uD655\uC778\uD558\uC138\uC694.","Check supported input formats."],UNKNOWN:["\uC5F0\uACB0 \uC9C4\uB2E8\uC744 \uC2E4\uD589\uD558\uACE0 \uD558\uB124\uC2A4 \uC0C1\uD0DC\uB97C \uD655\uC778\uD558\uC138\uC694.","Run diagnostics and check Harness."]};function j(e,t="UNKNOWN"){if(e instanceof Error){if(e.name==="TimeoutError")return"TIMEOUT";for(let i of["code"in e?e.code:void 0,e.message])if(typeof i=="string"&&Object.hasOwn(G,i))return i}return t}async function ee(e,t="",i,n="",c="",r="",f=!1){let d=await fetch("./chatgpt-connect/settings",{method:"POST",signal:i,headers:{"x-chatgpt-connect":"1","x-connect-action":e,"x-connect-account":n,"x-connect-model":encodeURIComponent(t),"x-connect-target":c,"x-connect-label":encodeURIComponent(r),"x-connect-list":f?"1":"0"},cache:"no-store",redirect:"error"});if(d.status===404||!d.headers.get("content-type")?.includes("application/json"))throw Error("UNAVAILABLE");let v=await d.json();if(!d.ok)throw Error(v.error||"HOST");return v}var q="dsh-chatgpt-connect.language";function Ce(){try{let e=localStorage.getItem(q);if(e)return e==="ko"}catch{}return navigator.language.startsWith("ko")}function te(e){let[t,i]=(0,b.useState)(Ce),[n,c]=(0,b.useState)(),[r,f]=(0,b.useState)(),[d,v]=(0,b.useState)(""),[x,k]=(0,b.useState)(""),[y,a]=(0,b.useState)(""),[N,l]=(0,b.useState)(""),[T,S]=(0,b.useState)(""),[E,de]=(0,b.useState)(!e),[F,Y]=(0,b.useState)(!1),A=(0,b.useRef)(0),D=(0,b.useRef)(!1),P=(0,b.useRef)(null),L=(0,b.useRef)(0),H=(0,b.useRef)(null),le=(o,C)=>t?o:C,Q=n?.models.find(o=>o.id===N)??n?.models.find(o=>o.id===n.prefs?.recent[0])??n?.models[0],z=n?.connected,W=n?.pending,X=n?.models.filter(o=>(o.name+" "+o.id).toLowerCase().includes(T.trim().toLowerCase()))??[],J=o=>{if(n?.prefs?.favorites.includes(o))return-1;let C=n?.prefs?.recent.indexOf(o)??-1;return C<0?10:C};X.sort((o,C)=>J(o.id)-J(C.id));let pe=x||n?.error;async function B(o,C=!1,O="",M=""){if(C&&D.current)return;P.current?.abort();let I=new AbortController;P.current=I,D.current=!0;let R=++A.current;C||(f(void 0),v(o),a(""));let w=null;try{if(o==="cancel"&&(H.current?.close(),H.current=null),["login","add","reconnect"].includes(o)){if(w=window.open("about:blank","_blank"),!w)throw Error("POPUP");w.opener=null,H.current=w}let g=await ee(o,o==="test"?Q?.id:["favorite","unfavorite","recent"].includes(o)?O:"",I.signal,n?.accountId,["favorite","unfavorite","recent"].includes(o)?"":O,M,F||o==="accounts");if(g.switched){let ue=g.switched;for(let Z=0;Z<12;Z++){if(I.signal.aborted)return;try{let _=await ee("status","",I.signal,"","","",!0);if(_.accountId===ue){g=_;break}}catch{}await new Promise(_=>setTimeout(_,250))}if(g.switched)throw Error("SESSION_CHANGED")}if(R!==A.current){w?.close();return}if(L.current=0,w&&(g.url&&new URL(g.url).origin==="https://auth.openai.com"?w.location.replace(g.url):w.close()),delete g.url,o==="accounts"&&Y(!0),g.adding&&n&&(o==="add"||o==="reconnect")){c({...n,pending:!0,adding:g.adding,error:void 0}),k("");return}if(n&&g.accountId!==n.accountId&&o!=="doctor"&&(S(""),l(""),a(""),f(void 0)),o==="doctor"){f(g.report),k("");return}(!C||n?.connected!==g.connected)&&f(void 0),c(g),(!C||g.error||!["REVOCATION_UNCONFIRMED","MISMATCH"].includes(x))&&k(g.revoked===!1?"REVOCATION_UNCONFIRMED":g.verified===!1?"MISMATCH":""),C&&n?.connected!==g.connected&&(a(""),S(""),l(""),k("")),g.verified&&a("verified"),o==="sync"&&!g.error&&a("synced"),(o==="logout"||o==="forget")&&(S(""),l(""))}catch(g){w?.close(),R===A.current&&(L.current++,k(j(g)))}finally{R===A.current&&(P.current=null,v(""),D.current=!1)}}return(0,b.useEffect)(()=>(E&&B("status"),()=>{A.current++,P.current?.abort(),D.current=!1}),[E]),(0,b.useEffect)(()=>{if(d||!E)return;let o=!1,C;function O(){if(o||document.hidden)return;let R=L.current?Math.min(12e4,5e3*2**Math.min(5,L.current-1)):W?1500:z?Math.max(5e3,Math.min(6e4,(n?.expires??1/0)-Date.now()-12e4)):3e4;C=setTimeout(M,R)}async function M(){o||document.hidden||(clearTimeout(C),await B("status",!0),O())}function I(){clearTimeout(C),!document.hidden&&!D.current&&M()}return O(),document.addEventListener("visibilitychange",I),()=>{o=!0,clearTimeout(C),document.removeEventListener("visibilitychange",I)}},[W,d,E,z,n?.expires,n?.accountId,F,x]),{t:le,managing:F,manage:Y,state:n,ko:t,language:i,disabled:!!d,active:z,pending:W,busy:d,run:B,expanded:E,expand:de,notice:y,errorCode:pe,query:T,filter:S,list:X,selected:Q,choose:l,tell:a,report:r}}var m=require("react/jsx-runtime");function ne({t:e,state:t,ko:i,pending:n,active:c,errorCode:r,disabled:f,run:d}){let v=n?e("\uC2B9\uC778 \uB300\uAE30 \uC911","Awaiting approval"):c?e("\uC5F0\uACB0\uB428","Connected"):t?e("\uC5F0\uACB0 \uC548 \uB428","Disconnected"):r?e("\uD655\uC778 \uBD88\uAC00","Unavailable"):e("\uD655\uC778 \uC911","Checking");return(0,m.jsxs)("div",{className:"cg-card",children:[(0,m.jsxs)("div",{className:"cg-row",children:[(0,m.jsxs)("span",{className:"cg-status","data-tone":n?"waiting":c?"on":"off",children:[(0,m.jsx)("i",{}),v]}),(0,m.jsx)("button",{className:"cg-link",disabled:f,onClick:()=>d("status"),children:e("\uC0C1\uD0DC \uD655\uC778","Refresh status")})]}),t?.accountId&&(0,m.jsxs)("div",{className:"cg-muted",children:[e("\uACC4\uC815 ID","Account ID")," \xB7 ",(0,m.jsx)("b",{children:t.accountId})]}),c&&t?(0,m.jsxs)(m.Fragment,{children:[(0,m.jsx)("div",{className:"cg-account",children:t.prefs?.alias||t.account||e("ChatGPT \uACC4\uC815","ChatGPT account")}),(0,m.jsxs)("div",{className:"cg-muted",children:[t.business?"ChatGPT Business":e("\uD50C\uB79C \uC0AC\uC6A9 \uC2B9\uC778\uB428","Plan access granted")," ","\xB7 ",e("\uC790\uB3D9 \uAC31\uC2E0","Auto-refresh")]}),t.expires&&(0,m.jsxs)("div",{className:"cg-muted",children:[e("\uD1A0\uD070 \uB9CC\uB8CC","Token expires")," ",new Date(t.expires).toLocaleString(i?"ko-KR":"en-US")]})]}):(0,m.jsx)("p",{children:n?e("\uC0C8 \uD0ED\uC5D0\uC11C \uB85C\uADF8\uC778\uD558\uACE0 \uC0AC\uC6A9\uD560 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.","Complete sign-in and select your workspace in the new tab."):e("ChatGPT \uD50C\uB79C\uC73C\uB85C \uD558\uB124\uC2A4\uC5D0\uC11C GPT\uB97C \uC0AC\uC6A9\uD558\uC138\uC694. \uC694\uCCAD\uC740 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD558\uBA70 ChatGPT \uC124\uC815\uC5D0\uC11C \uAD00\uB9AC\uD560 \uC218 \uC788\uC5B4\uC694.","Use your ChatGPT plan in Harness. Requests use your allowance or credits. Manage access in ChatGPT settings.")}),t?.adding&&(0,m.jsxs)("p",{children:[e("\uC2B9\uC778 \uB300\uAE30 \uC911\uC778 \uACC4\uC815","Waiting for consent for")," \xB7 ",t.adding]}),(0,m.jsxs)("div",{className:"cg-actions",children:[n?(0,m.jsx)("button",{onClick:()=>d("cancel"),disabled:f,children:e("\uB85C\uADF8\uC778 \uCDE8\uC18C","Cancel sign-in")}):c?(0,m.jsx)("button",{disabled:f,onClick:()=>{confirm(e("\uC774 \uACC4\uC815\uC744 \uACF5\uC720\uD558\uB294 \uBAA8\uB4E0 \uD504\uB85C\uD544\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uD560\uAE4C\uC694?","Sign out of this account in all profiles that use it?"))&&d("logout")},children:e("\uB85C\uADF8\uC544\uC6C3","Sign out")}):(0,m.jsx)("button",{disabled:f||!t,className:"cg-main",onClick:()=>d("login"),children:e("ChatGPT\uB85C \uACC4\uC18D\uD558\uAE30","Continue with ChatGPT")}),(c||t?.registered)&&!n&&(0,m.jsx)("button",{disabled:f,className:"cg-link",onClick:()=>{confirm(e("\uC800\uC7A5\uD55C \uACC4\uC815 \uC5F0\uACB0\uC744 \uC9C0\uC6B8\uAE4C\uC694? \uB2E4\uC74C \uB85C\uADF8\uC778\uC5D0\uC11C \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uB2E4\uC2DC \uC120\uD0DD\uD560 \uC218 \uC788\uC5B4\uC694.","Forget this registration and sign out? You can select another workspace next time."))&&d("forget")},children:e("\uACC4\uC815 \uC5F0\uACB0 \uCD08\uAE30\uD654","Forget account")})]})]})}var s=require("react/jsx-runtime");function ce({t:e,state:t,ko:i,active:n,disabled:c,run:r,query:f,filter:d,list:v,selected:x,choose:k,tell:y}){return t?(0,s.jsxs)(s.Fragment,{children:[" ",n&&(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)("div",{className:"cg-row",children:[(0,s.jsxs)("strong",{children:[e("\uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378","Available models")," \xB7"," ",t.models.length]}),(0,s.jsx)("button",{disabled:c,onClick:()=>r("sync"),children:e("\uB3D9\uAE30\uD654","Sync models")})]}),t.updated&&(0,s.jsxs)("div",{className:"cg-muted",children:[e("\uCD5C\uADFC \uB3D9\uAE30\uD654","Last synced")," ",new Date(t.updated).toLocaleString(i?"ko-KR":"en-US")]}),t.models.length>0?(0,s.jsxs)(s.Fragment,{children:[(0,s.jsx)("input",{value:f,type:"search","aria-label":e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),placeholder:e("\uBAA8\uB378 \uAC80\uC0C9","Search models"),onChange:a=>d(a.target.value)}),(0,s.jsx)("p",{className:"cg-muted",children:e("\uC990\uACA8\uCC3E\uAE30\uC640 \uCD5C\uADFC \uBAA8\uB378\uC744 \uBA3C\uC800 \uD45C\uC2DC\uD574\uC694. \uBAA8\uB378 \uC774\uB984\uC744 \uB204\uB974\uBA74 \uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uB300\uC0C1\uC73C\uB85C \uC120\uD0DD\uB3FC\uC694.","Favorites and recent models appear first. Select a name to use it for testing.")}),(0,s.jsxs)("div",{className:"cg-list",children:[v.map(a=>(0,s.jsxs)("div",{children:[(0,s.jsxs)("div",{className:"cg-row",children:[(0,s.jsx)("button",{disabled:c,className:"cg-model",onClick:()=>{k(a.id),y(""),r("recent",!1,a.id)},children:(0,s.jsx)("b",{children:a.name})}),t.prefs?.recent.includes(a.id)&&(0,s.jsx)("small",{className:"cg-recent",children:e("\uCD5C\uADFC","Recent")}),(0,s.jsx)("button",{className:"cg-star",disabled:c,"aria-pressed":!!t.prefs?.favorites.includes(a.id),"aria-label":e("\uC990\uACA8\uCC3E\uAE30","Favorite")+" "+a.name,onClick:()=>r(t.prefs?.favorites.includes(a.id)?"unfavorite":"favorite",!1,a.id),children:t.prefs?.favorites.includes(a.id)?"\u2605":"\u2606"})]}),(0,s.jsx)("div",{className:"cg-muted",children:[a.id,a.context?e(a.context.toLocaleString()+" \uD1A0\uD070",a.context.toLocaleString()+" tokens"):null,a.efforts.join(" / ")].filter(Boolean).join(" \xB7 ")})]},a.id)),!v.length&&(0,s.jsx)("p",{children:e("\uAC80\uC0C9 \uACB0\uACFC\uAC00 \uC5C6\uC5B4\uC694.","No matching models.")})]}),(0,s.jsx)("strong",{children:e("\uBAA8\uB378 \uC751\uB2F5 \uD14C\uC2A4\uD2B8","Connection test")}),(0,s.jsx)("p",{className:"cg-muted",children:e("\uC694\uCCAD 1\uD68C\uAC00 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD574\uC694. \uAE30\uBCF8 \uBAA8\uB378\uC740 \uC720\uC9C0\uB3FC\uC694.","One short request uses plan allowance or credits. Your chat model stays unchanged.")}),(0,s.jsxs)("div",{className:"cg-actions",children:[(0,s.jsx)("select",{"aria-label":e("\uD14C\uC2A4\uD2B8 \uBAA8\uB378","Test model"),disabled:c,value:x?.id,onChange:a=>{k(a.target.value),y("")},children:t.models.map(a=>(0,s.jsx)("option",{value:a.id,children:a.name},a.id))}),(0,s.jsx)("button",{disabled:c,className:"cg-main",onClick:()=>{confirm(e("\uC120\uD0DD\uD55C \uBAA8\uB378\uC5D0 \uD14C\uC2A4\uD2B8 \uC694\uCCAD\uC744 \uD55C \uBC88 \uBCF4\uB0BC\uAE4C\uC694?","Send one test request to the selected model?"))&&r("test")},children:e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8","Test response")})]})]}):(0,s.jsx)("p",{children:e("\uC0AC\uC6A9\uD560 \uC218 \uC788\uB294 \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C \uAD8C\uD55C\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.","No models available. Check your plan access.")})]})]}):null}var oe=require("react");var V={name:"@0disoft/dsh-chatgpt-connect",version:"0.11.0",type:"module",engines:{node:">=22.18",dsh:"0.2.2-rc.5 || 0.3.0-alpha.1"},scripts:{test:"node --test test/*.test.ts",check:"tsc --noEmit","inspect:dsh":"node src/inspect.ts",build:"tsc -p tsconfig.build.json && node scripts/client.mjs",bundle:"npm run build && npm pack --ignore-scripts",smoke:"npm run bundle && node scripts/smoke.mjs",verify:"npm run check && npm test && npm run inspect:dsh && npm run smoke",auth:"node src/plugin/cli.ts",models:"node src/plugin/cli.ts models","test:web":"npm run bundle && node scripts/browser.mjs",lifecycle:"node scripts/lifecycle.mjs","verify:release":"npm run verify && npm run lifecycle && node scripts/browser.mjs",doctor:"node src/plugin/cli.ts doctor","test:model":"node src/plugin/cli.ts test",benchmark:"npm run build && node --expose-gc scripts/benchmark.mjs"},devDependencies:{"@deepseek-ai/dsh-authorization":"0.2.2-rc.5","@deepseek-ai/dsh-credentials":"0.2.2-rc.5","@deepseek-ai/dsh-llm":"0.2.2-rc.5","@types/node":"^24.19.5","@types/react":"^18.3.32",esbuild:"^0.28.2","playwright-core":"^1.66.0",prettier:"^3.10.2",typescript:"^7.0.2"},main:"./dist/index.js",files:["dist/*.js","cordis.patch.yml"],dsh:{bundle:{patch:"./cordis.patch.yml"},client:{platform:"web",inject:["@deepseek-ai/dsh-client-ui-settings","@deepseek-ai/dsh-client-ui-settings-models"]}},peerDependencies:{"@deepseek-ai/dsh-llm":"0.2.2-rc.5 || 0.3.0-alpha.1"},peerDependenciesMeta:{"@deepseek-ai/dsh-llm":{optional:!0}},dependencies:{"@napi-rs/keyring":"2.1.2","eventsource-parser":"4.1.3",jose:"6.3.1"},bin:{"dsh-chatgpt-connect":"./dist/cli.js"},exports:{".":"./dist/index.js","./client":"./dist/client.js","./package.json":"./package.json"},description:"Connect a ChatGPT account to DeepSeek Harness with browser sign-in, model discovery and streamed tool calls.",license:"MIT",author:"0disoft",repository:{type:"git",url:"git+https://github.com/0disoft/dsh-chatgpt-connect.git"},homepage:"https://github.com/0disoft/dsh-chatgpt-connect#readme",bugs:{url:"https://github.com/0disoft/dsh-chatgpt-connect/issues"},publishConfig:{access:"public",tag:"latest"},keywords:["dsh","deepseek-harness","chatgpt"]};var h=require("react/jsx-runtime");function ie({t:e,errorCode:t,ko:i,notice:n,busy:c}){let r=t&&j(Error(t));return(0,h.jsx)("div",{"aria-live":"polite",children:r?(0,h.jsxs)("p",{className:"cg-alert",children:[(0,h.jsx)("b",{children:r})," \xB7 ",G[r][i?0:1]]}):n?(0,h.jsx)("p",{className:"cg-good",children:n==="verified"?e("\uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uD1B5\uACFC","Response verified"):e("\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD588\uC5B4\uC694.","Models synced.")}):c?(0,h.jsx)("p",{children:e("\uCC98\uB9AC \uC911\u2026","Working\u2026")}):null})}function ae({t:e,ko:t,disabled:i,run:n,pending:c,report:r}){let[f,d]=(0,oe.useState)(""),v={installation:e("\uD50C\uB7EC\uADF8\uC778 \uC124\uCE58","Plugin installation"),compatibility:e("\uD558\uB124\uC2A4 \uC5F0\uB3D9","Harness integration"),provider:e("\uBAA8\uB378 \uACF5\uAE09\uC790 \uB4F1\uB85D","Provider registration"),keyring:e("\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1","OS keyring"),login:e("ChatGPT \uB85C\uADF8\uC778","ChatGPT sign-in"),models:e("\uBAA8\uB378 \uBAA9\uB85D","Model catalog")},x={ok:e("\uC815\uC0C1","Passed"),failed:e("\uD655\uC778 \uD544\uC694","Failed"),skipped:e("\uAC74\uB108\uB700","Skipped"),unknown:e("\uBBF8\uD655\uC778","Unknown"),configured:e("\uC124\uC815\uB428","Configured")};async function k(){try{await navigator.clipboard.writeText(JSON.stringify({version:V.version,...r},null,2)),d("ok")}catch{d("failed")}}return(0,h.jsxs)("div",{className:"cg-card",children:[(0,h.jsxs)("div",{className:"cg-row",children:[(0,h.jsx)("strong",{children:e("\uC5F0\uACB0 \uC9C4\uB2E8","Diagnostics")}),(0,h.jsx)("button",{disabled:i||c,onClick:()=>{d(""),n("doctor")},children:e("\uC9C4\uB2E8 \uC2E4\uD589","Run diagnostics")})]}),(0,h.jsx)("p",{className:"cg-muted",children:e("\uCD94\uB860 \uC694\uCCAD \uC5C6\uC774 \uC5F0\uACB0 \uC0C1\uD0DC\uC640 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD655\uC778\uD574\uC694.","Checks connectivity and model discovery without inference.")}),r&&(0,h.jsxs)("div",{"aria-live":"polite",children:[Object.keys(v).map(y=>(0,h.jsxs)("div",{className:"cg-row cg-check",children:[(0,h.jsx)("span",{children:v[y]}),(0,h.jsxs)("span",{className:r.checks[y]==="ok"?"cg-good":r.checks[y]==="failed"?"cg-alert":"cg-muted",children:[x[r.checks[y]],y==="models"&&r.count!==void 0?" \xB7 "+r.count:""]})]},y)),r.error&&(0,h.jsxs)("p",{className:"cg-alert",children:[(0,h.jsx)("b",{children:r.error})," \xB7 ",G[r.error][t?0:1]]}),(0,h.jsxs)("div",{className:"cg-actions",children:[(0,h.jsx)("button",{onClick:k,children:e("\uC9C4\uB2E8 \uACB0\uACFC \uBCF5\uC0AC","Copy diagnostics")}),(0,h.jsx)("span",{role:"status",children:f==="ok"?e("\uBCF5\uC0AC\uD588\uC5B4\uC694.","Copied."):f==="failed"?e("\uD074\uB9BD\uBCF4\uB4DC \uAD8C\uD55C\uC744 \uD655\uC778\uD558\uC138\uC694.","Check clipboard permission."):null})]})]})]})}var se=`.cgpc {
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
  max-height: 180px;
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
`;var u=require("react/jsx-runtime"),xe=["slots"];function Ne(e){function t(i,n,c={}){e.slots.inject(i,()=>e.slots.register({name:i,id:"chatgpt-connect",...c},n))}t("settings.section",re,{label:()=>"ChatGPT",order:15}),t("settings.section.icon",we),t("settings.models.footer",()=>(0,u.jsx)(re,{compact:!0}))}function we({size:e=18}){return(0,u.jsx)("svg",{"aria-hidden":"true",width:e,height:e,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",children:(0,u.jsx)("path",{d:"M8 13a5 5 0 0 0 7.6.6l4-4a5 5 0 0 0-7-7l-2.2 2.2M16 11a5 5 0 0 0-7.6-.6l-4 4a5 5 0 0 0 7 7l2.2-2.2"})})}function re({compact:e=!1}){let t=te(e),{t:i,ko:n,expanded:c,expand:r,disabled:f,language:d}=t;return(0,u.jsxs)("section",{className:"cgpc",lang:n?"ko":"en","data-compact":e,children:[(0,u.jsx)("style",{children:se}),(0,u.jsxs)("div",{className:"cg-row",children:[(0,u.jsxs)("strong",{children:["ChatGPT Connect"," ",(0,u.jsxs)("small",{className:"cg-muted",children:["v",V.version]})]}),e?(0,u.jsx)("button",{className:"cg-link",disabled:f,"aria-expanded":c,onClick:()=>r(!c),children:c?i("\uC811\uAE30","Collapse"):i("\uACC4\uC815 \uAD00\uB9AC","Manage account")}):(0,u.jsx)("div",{className:"cg-lang",children:["\uD55C\uAD6D\uC5B4","EN"].map((v,x)=>(0,u.jsx)("button",{"aria-pressed":n===(x===0),onClick:()=>{d(x===0);try{localStorage.setItem(q,x===0?"ko":"en")}catch{}},children:v},v))})]}),c&&(0,u.jsxs)(u.Fragment,{children:[!t.active&&t.state&&!t.pending&&(0,u.jsxs)("div",{className:"cg-steps",children:[(0,u.jsx)("strong",{children:i("ChatGPT \uC5F0\uACB0 \uC2DC\uC791","Connect your ChatGPT account")}),(0,u.jsx)("p",{children:i("1. \uB85C\uADF8\uC778\uD558\uACE0 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4 \uC120\uD0DD \u2192 2. \uBAA8\uB378 \uB3D9\uAE30\uD654 \u2192 3. \uCC44\uD305\uC5D0\uC11C ChatGPT Connect \uBAA8\uB378 \uC120\uD0DD","1. Sign in and select a workspace \u2192 2. Sync models \u2192 3. Choose a ChatGPT Connect model in chat")})]}),(0,u.jsx)(ne,{...t}),(0,u.jsx)($,{...t},t.state?.accountId),(0,u.jsx)(ie,{...t}),(0,u.jsx)(ce,{...t}),(0,u.jsx)(ae,{...t})]})]})}
;return module.exports}});
