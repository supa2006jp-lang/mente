import"./lazy-common-EV7DNWRY.js";function z({initial:t,bodies:l,editing:A,compute:v,preview:B,clear:c,apply:D,onCancel:w,formatError:h}){let e=document.createElement("dialog");e.id="surface-relief-dialog",e.style.cssText="position:fixed;inset:auto 16px 66px auto;margin:0;width:min(316px,92vw);max-height:82vh;overflow:auto;box-sizing:border-box;background:#172635;color:#edf6ff;padding:17px;border:1px solid #486078;border-radius:12px;font:14px/1.55 system-ui",e.innerHTML=`<style>
 #surface-relief-dialog::backdrop{background:transparent}
 #surface-relief-dialog h2{margin:0;font-size:17px}
 #surface-relief-dialog label{display:block;color:#bdd3e4;margin:10px 0 3px}
 #surface-relief-dialog :is(input,button,select){background:#263c51;border:1px solid #557693;color:inherit;border-radius:6px;padding:8px;font:inherit}
 #surface-relief-dialog :is(select,input){width:100%;box-sizing:border-box}
 #surface-relief-dialog button:disabled{opacity:.5}
 #surface-relief-dialog [type=submit]{background:#49cfe2;color:#0f2535;font-weight:700}
 #surface-relief-dialog [role=status]{margin:10px 0;color:#a8ebfc;font-size:13px}
 #surface-relief-dialog [role=status][data-error]{color:#ffbc96}
 </style>
 <form>
 <h2>\u66F2\u9762\u6295\u5F71\u3092\u52A0\u5DE5</h2>
 <label for="relief-operation">\u64CD\u4F5C</label>
 <select id="relief-operation"><option value="join">\u62BC\u3057\u51FA\u3057\uFF08\u7D50\u5408\uFF09</option><option value="cut">\u5207\u308A\u53D6\u308A</option><option value="new">\u62BC\u3057\u51FA\u3057\uFF08\u65B0\u898F\u30DC\u30C7\u30A3\uFF09</option></select>
 <label for="relief-target">\u5BFE\u8C61\u30DC\u30C7\u30A3</label><select id="relief-target" required></select>
 <label for="relief-distance">\u8DDD\u96E2 mm</label>
 <input id="relief-distance" type="number" required step="any" min="0.001" max="1000">
 <p style="color:#bdd3e4;font-size:12px;margin:8px 0">\u66F2\u9762\u306B\u6CBF\u3063\u3066\u4E00\u5B9A\u306E\u539A\u307F\u3067\u52A0\u5DE5\u3057\u307E\u3059\u3002\u5074\u9762\u306F\u6295\u5F71\u65B9\u5411\u306B\u5E73\u884C\u3067\u3059\u3002</p>
 <div role="status"></div>
 <div style="display:flex;gap:6px;flex-wrap:wrap">
 <button type="button" id="relief-preview">\u30D7\u30EC\u30D3\u30E5\u30FC</button>
 <button type="button" id="relief-cancel">\u30AD\u30E3\u30F3\u30BB\u30EB</button>
 <button type="submit" id="relief-apply">\u78BA\u5B9A</button></div>
 </form>`;let i=u=>e.querySelector("#relief-"+u),s=e.querySelector("form"),E=e.querySelector("[role=status]"),a=i("operation"),n=i("target"),f=i("distance");for(let u of l)n.add(new Option(u.name,u.id));!l.some(u=>u.id===t.target)&&l.length>1&&n.add(new Option("\u5BFE\u8C61\u3092\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044",""),0),n.value=l.some(u=>u.id===t.target)?t.target:l.length===1?l[0].id:"",a.value=t.operation,f.value=String(t.distance);let d=null,m=!1,o=!1,b=(u,r=!1)=>{E.textContent=u,E.toggleAttribute("data-error",r)};function F(){d&&(d=null,c());let u=t.contour.holes.length;b((a.value==="cut"?"\u66F2\u9762\u306E\u5185\u5074\u3078\u524A\u308A\u307E\u3059\u3002":"\u66F2\u9762\u306E\u5916\u5074\u306B\u76DB\u308A\u4E0A\u3052\u307E\u3059\u3002")+(u?"\u5185\u5074\u306E\u8F2A\u90ED "+u+" \u4EF6\u3092\u7A74\u3068\u3057\u3066\u6B8B\u3057\u307E\u3059\u3002":""))}function x(u){m=u;for(let r of[f,a,n,i("preview"),i("apply")])r.disabled=u;A&&(n.disabled=!0,t.operation==="new"?a.disabled=!0:a.querySelector("[value=new]").disabled=!0)}function g(u=!0){o||(o=!0,e.close(),e.remove(),c(),u&&m&&w())}async function y(u){if(m||o||!s.reportValidity())return;let r={...t,target:n.value,operation:a.value,distance:f.valueAsNumber};x(!0),b("\u66F2\u9762\u3092\u8A08\u7B97\u3057\u3066\u3044\u307E\u3059\u2026");try{let p=d||await v(r);if(o)return;if(!u){c(),d=p,B(p,r),b("\u52A0\u5DE5\u5F8C\u306E\u5F62\u72B6\u3092\u8868\u793A\u3057\u3066\u3044\u307E\u3059\u3002\u300C\u78BA\u5B9A\u300D\u3067\u9069\u7528\u3057\u307E\u3059\u3002");return}c(),d=null,await D(p,r,()=>!o),o||g(!1)}catch(p){o||(d=null,c(),b(h(p),!0))}finally{o||x(!1)}}s.oninput=F,s.onchange=F,s.onsubmit=u=>{u.preventDefault(),y(!0)},i("preview").onclick=()=>y(!1),i("cancel").onclick=()=>g(),e.oncancel=u=>{u.preventDefault(),g()},e.onclose=()=>g(),document.body.append(e),F(),x(!1),e.showModal(),f.focus(),f.select()}export{z as surfaceReliefDialog};
