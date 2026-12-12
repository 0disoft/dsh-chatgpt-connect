window.__ModuleLoader__.load({id:"@0disoft/dsh-chatgpt-connect",factory:require=>{var module={exports:{}};var exports=module.exports;
"use strict";var P=Object.defineProperty;var K=Object.getOwnPropertyDescriptor;var B=Object.getOwnPropertyNames;var W=Object.prototype.hasOwnProperty;var q=(c,a)=>{for(var s in a)P(c,s,{get:a[s],enumerable:!0})},D=(c,a,s,o)=>{if(a&&typeof a=="object"||typeof a=="function")for(let l of B(a))!W.call(c,l)&&l!==s&&P(c,l,{get:()=>a[l],enumerable:!(o=K(a,l))||o.enumerable});return c};var F=c=>D(P({},"__esModule",{value:!0}),c);var $={};q($,{apply:()=>J,inject:()=>_});module.exports=F($);var i=require("react");var M=`.cgpc {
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
`;var e=require("react/jsx-runtime"),_=["slots"];function J(c){function a(s,o,l={}){c.slots.inject(s,()=>c.slots.register({name:s,id:"chatgpt-connect",...l},o))}a("settings.section",U,{label:()=>"ChatGPT",order:15}),a("settings.section.icon",Q),a("settings.models.footer",()=>(0,e.jsx)(U,{compact:!0}))}function Q({size:c=18}){return(0,e.jsx)("svg",{"aria-hidden":"true",width:c,height:c,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",children:(0,e.jsx)("path",{d:"M8 13a5 5 0 0 0 7.6.6l4-4a5 5 0 0 0-7-7l-2.2 2.2M16 11a5 5 0 0 0-7.6-.6l-4 4a5 5 0 0 0 7 7l2.2-2.2"})})}async function X(c,a=""){let s=await fetch("./chatgpt-connect/settings",{method:"POST",headers:{"x-chatgpt-connect":"1","x-connect-action":c,"x-connect-model":encodeURIComponent(a)},cache:"no-store",redirect:"error"});if(s.status===404||!s.headers.get("content-type")?.includes("application/json"))throw Error("UNAVAILABLE");let o=await s.json();if(!s.ok)throw Error(o.error||"HOST");return o}var O="dsh-chatgpt-connect.language";function Z(){try{let c=localStorage.getItem(O);if(c)return c==="ko"}catch{}return navigator.language.startsWith("ko")}function U({compact:c=!1}){let[a,s]=(0,i.useState)(Z),[o,l]=(0,i.useState)(),[x,G]=(0,i.useState)(""),[A,k]=(0,i.useState)(""),[E,b]=(0,i.useState)(""),[H,w]=(0,i.useState)(""),[I,y]=(0,i.useState)(""),[f,z]=(0,i.useState)(!c),v=(0,i.useRef)(0),C=(0,i.useRef)(!1),T=(0,i.useRef)(null),t=(n,d)=>a?n:d,R=o?.models.find(n=>n.id===H)??o?.models.find(n=>n.id==="gpt-6.3-astra")??o?.models[0],h=o?.connected,m=o?.pending,L=o?.models.filter(n=>(n.name+" "+n.id).toLowerCase().includes(I.trim().toLowerCase()))??[],N=A||o?.error,V={UNAVAILABLE:t("\uACC4\uC815 \uBAA8\uB4DC\uC5D0\uC11C\uB9CC \uC0AC\uC6A9\uD560 \uC218 \uC788\uC5B4\uC694. \uD558\uB124\uC2A4 \uC124\uC815\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.","Account mode is required. Check your Harness configuration."),KEYRING:t("\uC6B4\uC601\uCCB4\uC81C \uD0A4\uB9C1\uC744 \uC7A0\uAE08 \uD574\uC81C\uD558\uACE0 \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694.","Unlock your OS keyring and retry."),SIGN_IN:t("\uB85C\uADF8\uC778\uC744 \uC644\uB8CC\uD558\uC9C0 \uBABB\uD588\uC5B4\uC694. \uACC4\uC815\uACFC \uD50C\uB79C \uAD8C\uD55C\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.","Sign-in failed. Check account and plan permissions."),AUTH:t("\uC778\uC99D\uC774 \uD544\uC694\uD574\uC694. \uB2E4\uC2DC \uB85C\uADF8\uC778\uD574 \uC8FC\uC138\uC694.","Please sign in again."),STALE:t("\uB3D9\uAE30\uD654 \uC2E4\uD328\uB85C \uB9C8\uC9C0\uB9C9 \uBAA8\uB378 \uBAA9\uB85D\uC744 \uD45C\uC2DC\uD574\uC694.","Sync failed. Showing the last available models."),RATE_LIMIT:t("\uC0AC\uC6A9 \uD55C\uB3C4\uC5D0 \uB3C4\uB2EC\uD588\uC5B4\uC694. \uC7A0\uC2DC \uD6C4 \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694.","Rate limit reached. Try again later."),POPUP:t("\uD31D\uC5C5\uC744 \uD5C8\uC6A9\uD55C \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694.","Allow pop-ups and retry."),REVOKE:t("\uB85C\uCEEC \uB85C\uADF8\uC544\uC6C3 \uC644\uB8CC. ChatGPT \uC124\uC815\uC5D0\uC11C \uC571 \uC5F0\uACB0 \uD574\uC81C\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.","Signed out locally. Check app access in ChatGPT settings."),MISMATCH:t("\uC608\uC0C1\uD55C \uC751\uB2F5\uC744 \uBC1B\uC9C0 \uBABB\uD588\uC5B4\uC694.","The response did not match the test message.")};async function g(n,d=!1){if(d&&C.current)return;C.current=!0;let S=++v.current;d||(G(n),b(""));let u=null;try{if(n==="cancel"&&(T.current?.close(),T.current=null),n==="login"){if(u=window.open("about:blank","_blank"),!u)throw Error("POPUP");u.opener=null,T.current=u}let r=await X(n,n==="test"?R?.id:"");if(S!==v.current){u?.close();return}u&&(r.url&&new URL(r.url).origin==="https://auth.openai.com"?u.location.replace(r.url):u.close()),delete r.url,l(r),(!d||r.error||!["REVOKE","MISMATCH"].includes(A))&&k(r.revoked===!1?"REVOKE":r.verified===!1?"MISMATCH":""),d&&o?.connected!==r.connected&&(b(""),y(""),w(""),k("")),r.verified&&b("verified"),n==="sync"&&!r.error&&b("synced"),(n==="logout"||n==="forget")&&(y(""),w(""))}catch(r){u?.close(),S===v.current&&k(r instanceof Error?r.message:"HOST")}finally{S===v.current&&(G(""),C.current=!1)}}(0,i.useEffect)(()=>(f&&g("status"),()=>{v.current++}),[f]),(0,i.useEffect)(()=>{if(x||!f)return;let n=setInterval(()=>{document.hidden||g("status",!0)},m?1500:3e4);return()=>clearInterval(n)},[m,x,f,h]);let p=!!x,j=m?t("\uC2B9\uC778 \uB300\uAE30 \uC911","Awaiting approval"):h?t("\uC5F0\uACB0\uB428","Connected"):o?t("\uC5F0\uACB0 \uC548 \uB428","Disconnected"):N?t("\uD655\uC778 \uBD88\uAC00","Unavailable"):t("\uD655\uC778 \uC911","Checking");return(0,e.jsxs)("section",{className:"cgpc",lang:a?"ko":"en","data-compact":c,children:[(0,e.jsx)("style",{children:M}),(0,e.jsxs)("div",{className:"cg-row",children:[(0,e.jsx)("strong",{children:"ChatGPT Connect"}),c?(0,e.jsx)("button",{className:"cg-link",disabled:p,"aria-expanded":f,onClick:()=>z(!f),children:f?t("\uC811\uAE30","Collapse"):t("\uACC4\uC815 \uAD00\uB9AC","Manage account")}):(0,e.jsx)("div",{className:"cg-lang",children:["\uD55C\uAD6D\uC5B4","EN"].map((n,d)=>(0,e.jsx)("button",{"aria-pressed":a===(d===0),onClick:()=>{s(d===0);try{localStorage.setItem(O,d===0?"ko":"en")}catch{}},children:n},n))})]}),f&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"cg-card",children:[(0,e.jsxs)("div",{className:"cg-row",children:[(0,e.jsxs)("span",{className:"cg-status","data-tone":m?"waiting":h?"on":"off",children:[(0,e.jsx)("i",{}),j]}),(0,e.jsx)("button",{className:"cg-link",disabled:p,onClick:()=>g("status"),children:t("\uC0C1\uD0DC \uD655\uC778","Refresh status")})]}),h?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("div",{className:"cg-account",children:o.account||t("ChatGPT \uACC4\uC815","ChatGPT account")}),(0,e.jsxs)("div",{className:"cg-muted",children:[o.business?"ChatGPT Business":t("\uD50C\uB79C \uC0AC\uC6A9 \uC2B9\uC778\uB428","Plan access granted")," ","\xB7 ",t("\uC790\uB3D9 \uAC31\uC2E0","Auto-refresh")]}),o.expires&&(0,e.jsxs)("div",{className:"cg-muted",children:[t("\uD1A0\uD070 \uB9CC\uB8CC","Token expires")," ",new Date(o.expires).toLocaleString(a?"ko-KR":"en-US")]})]}):(0,e.jsx)("p",{children:m?t("\uC0C8 \uD0ED\uC5D0\uC11C \uB85C\uADF8\uC778\uD558\uACE0 \uC0AC\uC6A9\uD560 \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.","Complete sign-in and select your workspace in the new tab."):t("ChatGPT \uD50C\uB79C\uC73C\uB85C \uD558\uB124\uC2A4\uC5D0\uC11C GPT\uB97C \uC0AC\uC6A9\uD558\uC138\uC694. \uC694\uCCAD\uC740 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD558\uBA70 ChatGPT \uC124\uC815\uC5D0\uC11C \uAD00\uB9AC\uD560 \uC218 \uC788\uC5B4\uC694.","Use your ChatGPT plan in Harness. Requests use your allowance or credits. Manage access in ChatGPT settings.")}),(0,e.jsxs)("div",{className:"cg-actions",children:[m?(0,e.jsx)("button",{onClick:()=>g("cancel"),disabled:p,children:t("\uB85C\uADF8\uC778 \uCDE8\uC18C","Cancel sign-in")}):h?(0,e.jsx)("button",{disabled:p,onClick:()=>{confirm(t("\uC774 \uCEF4\uD4E8\uD130\uC758 ChatGPT Connect\uC5D0\uC11C \uB85C\uADF8\uC544\uC6C3\uD560\uAE4C\uC694?","Sign out of ChatGPT Connect on this computer?"))&&g("logout")},children:t("\uB85C\uADF8\uC544\uC6C3","Sign out")}):(0,e.jsx)("button",{disabled:p||!o,className:"cg-main",onClick:()=>g("login"),children:t("ChatGPT\uB85C \uACC4\uC18D\uD558\uAE30","Continue with ChatGPT")}),(h||o?.registered)&&!m&&(0,e.jsx)("button",{disabled:p,className:"cg-link",onClick:()=>{confirm(t("\uC800\uC7A5\uD55C \uACC4\uC815 \uC5F0\uACB0\uC744 \uC9C0\uC6B8\uAE4C\uC694? \uB2E4\uC74C \uB85C\uADF8\uC778\uC5D0\uC11C \uC6CC\uD06C\uC2A4\uD398\uC774\uC2A4\uB97C \uB2E4\uC2DC \uC120\uD0DD\uD560 \uC218 \uC788\uC5B4\uC694.","Forget this registration and sign out? You can select another workspace next time."))&&g("forget")},children:t("\uACC4\uC815 \uC5F0\uACB0 \uCD08\uAE30\uD654","Forget account")})]})]}),(0,e.jsx)("div",{"aria-live":"polite",children:N?(0,e.jsx)("p",{className:"cg-alert",children:V[N]||t("\uC5F0\uACB0\uC744 \uD655\uC778\uD560 \uC218 \uC5C6\uC5B4\uC694. \uD558\uB124\uC2A4\uC640 \uB124\uD2B8\uC6CC\uD06C\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694.","Check your Harness connection and network.")}):E?(0,e.jsx)("p",{className:"cg-good",children:E==="verified"?t("\uC751\uB2F5 \uD14C\uC2A4\uD2B8 \uD1B5\uACFC","Response verified"):t("\uBAA8\uB378 \uBAA9\uB85D\uC744 \uB3D9\uAE30\uD654\uD588\uC5B4\uC694.","Models synced.")}):x?(0,e.jsx)("p",{children:t("\uCC98\uB9AC \uC911\u2026","Working\u2026")}):null}),h&&(0,e.jsxs)(e.Fragment,{children:[(0,e.jsxs)("div",{className:"cg-row",children:[(0,e.jsxs)("strong",{children:[t("\uC0AC\uC6A9 \uAC00\uB2A5\uD55C \uBAA8\uB378","Available models")," \xB7"," ",o.models.length]}),(0,e.jsx)("button",{disabled:p,onClick:()=>g("sync"),children:t("\uB3D9\uAE30\uD654","Sync models")})]}),o.updated&&(0,e.jsxs)("div",{className:"cg-muted",children:[t("\uCD5C\uADFC \uB3D9\uAE30\uD654","Last synced")," ",new Date(o.updated).toLocaleString(a?"ko-KR":"en-US")]}),o.models.length>0?(0,e.jsxs)(e.Fragment,{children:[(0,e.jsx)("input",{value:I,type:"search","aria-label":t("\uBAA8\uB378 \uAC80\uC0C9","Search models"),placeholder:t("\uBAA8\uB378 \uAC80\uC0C9","Search models"),onChange:n=>y(n.target.value)}),(0,e.jsxs)("div",{className:"cg-list",children:[L.map(n=>(0,e.jsxs)("div",{children:[(0,e.jsx)("b",{children:n.name}),(0,e.jsx)("div",{className:"cg-muted",children:[n.id,n.context?t(n.context.toLocaleString()+" \uD1A0\uD070",n.context.toLocaleString()+" tokens"):null,n.efforts.join(" / ")].filter(Boolean).join(" \xB7 ")})]},n.id)),!L.length&&(0,e.jsx)("p",{children:t("\uAC80\uC0C9 \uACB0\uACFC\uAC00 \uC5C6\uC5B4\uC694.","No matching models.")})]}),(0,e.jsx)("strong",{children:t("\uC5F0\uACB0 \uC9C4\uB2E8","Connection test")}),(0,e.jsx)("p",{className:"cg-muted",children:t("\uC694\uCCAD 1\uD68C\uAC00 \uD50C\uB79C \uD55C\uB3C4\uB098 \uD06C\uB808\uB527\uC744 \uC0AC\uC6A9\uD574\uC694. \uAE30\uBCF8 \uBAA8\uB378\uC740 \uC720\uC9C0\uB3FC\uC694.","One short request uses plan allowance or credits. Your chat model stays unchanged.")}),(0,e.jsxs)("div",{className:"cg-actions",children:[(0,e.jsx)("select",{"aria-label":t("\uD14C\uC2A4\uD2B8 \uBAA8\uB378","Test model"),disabled:p,value:R?.id,onChange:n=>{w(n.target.value),b("")},children:o.models.map(n=>(0,e.jsx)("option",{value:n.id,children:n.name},n.id))}),(0,e.jsx)("button",{disabled:p,className:"cg-main",onClick:()=>{confirm(t("\uC120\uD0DD\uD55C \uBAA8\uB378\uC5D0 \uD14C\uC2A4\uD2B8 \uC694\uCCAD\uC744 \uD55C \uBC88 \uBCF4\uB0BC\uAE4C\uC694?","Send one test request to the selected model?"))&&g("test")},children:t("\uC751\uB2F5 \uD14C\uC2A4\uD2B8","Test response")})]})]}):(0,e.jsx)("p",{children:t("\uC0AC\uC6A9\uD560 \uC218 \uC788\uB294 \uBAA8\uB378\uC774 \uC5C6\uC5B4\uC694. \uD50C\uB79C \uAD8C\uD55C\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.","No models available. Check your plan access.")})]})]})]})}
;return module.exports}});
