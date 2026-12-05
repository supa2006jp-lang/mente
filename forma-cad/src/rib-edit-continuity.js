// Session-only editor state. Never restore obsolete numeric values or a closed
// dialog, and do not steal focus if the user switched steps during calculation.
export function ribEditContinuity(dialog){
 let generation=0;
 function capture(){const active=document.activeElement,inside=dialog.contains(active),attributes=inside?[...active.attributes].filter(a=>a.name==='name'||a.name==='id'||a.name.startsWith('data-')&&!['data-unavailable','data-selected'].includes(a.name)):[];
  const attr=attributes.find(a=>a.name==='id')||attributes.find(a=>a.name==='name')||attributes.find(a=>a.name.startsWith('data-'));
  return {stage:dialog.dataset.ribStage,scroll:dialog.scrollTop,selector:attr?'['+attr.name+'="'+CSS.escape(attr.value)+'"]':null,generation};
 }
 function restore(saved){if(!saved)return;const apply=()=>{if(!dialog.open||saved.generation!==generation||saved.stage!==dialog.dataset.ribStage)return;const el=saved.selector&&dialog.querySelector(saved.selector);if(el&&!el.disabled&&el.getClientRects().length)el.focus({preventScroll:true});dialog.scrollTop=saved.scroll;};apply();requestAnimationFrame(apply);}
 return {capture,restore,reset(){generation++;}};
}
