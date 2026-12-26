import {deferredTool} from './deferred-tool.js';

export const bookIcon='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false">'+
 '<path d="M12 6C9.6 4.4 5.3 4 2 5v14c3.3-1 7.6-.6 10 1 2.4-1.6 6.7-2 10-1V5c-3.3-1-7.6-.6-10 1Zm0 0v14M5 9c1.3-.2 2.7 0 4 .5M15 9.5c1.3-.5 2.7-.7 4-.5"/></svg>';

let notice,timer;
function report(message){
 if(!notice){notice=document.createElement('div');notice.setAttribute('role','status');
  notice.style.cssText='position:fixed;bottom:2rem;left:50%;transform:translateX(-50%);background:#153846;color:white;padding:8px 16px;border-radius:8px;z-index:99999';}
 (document.querySelector('dialog[open]')||document.body).append(notice);
 notice.textContent=message;
 clearTimeout(timer);timer=setTimeout(()=>notice.remove(),3500);
}
const reader=deferredTool('マニュアル',()=>import('./manual-reader.js'),module=>{
 notice?.remove();return module;
},{notify:report,context:()=>document.querySelector('dialog[open]')});
export function openManual(key,trigger){
 return reader.run('openManual',key,trigger);
}
// Register before global CAD shortcuts, even while the reader is unloaded.
export function installManualKeyboard(){
 function guard(event){
  if(reader.current)return reader.current.manualKeyboard(event);
  if(reader.pending&&event.key==='Escape'){
   reader.cancel();notice?.remove();event.stopImmediatePropagation();event.preventDefault();return;
  }
  if(event.target?.closest?.('button[data-manual]')&&['Enter',' '].includes(event.key))event.stopImmediatePropagation();
 }
 window.addEventListener('keydown',guard,true);
 window.addEventListener('keyup',guard,true);
}
