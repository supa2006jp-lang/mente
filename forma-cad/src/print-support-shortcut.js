// Available on the selected face even before the full support editor loads.
export function faceShortcut(){
 const existing=document.getElementById('print-support-selected-face');
 if(existing)return existing;
 const quick=document.createElement('button');quick.id='print-support-selected-face';quick.type='button';quick.textContent='この下面に連結リブサポート';quick.hidden=true;quick.style.cssText='pointer-events:auto;width:100%;margin-top:6px;background:#e2f7fb;color:#17475a;border-color:#79b1c8';document.getElementById('measurement').append(quick);
 return quick;
}
