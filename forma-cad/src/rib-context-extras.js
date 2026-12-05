import {sameRibColumn} from './rib-contact-delete.js';
export function ribContextExtras({menu,contacts,preview,commit}){
 const q=s=>menu.querySelector(s),multi=contacts.length>1,c=contacts[0];
 if(multi){
  const title=document.createElement('strong');title.dataset.ribSelectionCount=String(contacts.length);title.textContent=contacts.length+'本を選択';menu.prepend(title);
  if(!contacts.every(r=>sameRibColumn(r,c))){q('[data-rib-column-count]').parentElement.parentElement.style.display='none';q('[data-rib-column-origin]').hidden=true;q('[data-rib-column-restore]').hidden=true;}
  const pin=q('[data-rib-height-pin]'),unlock=document.createElement('button');pin.textContent='選択した高さを固定';pin.onclick=()=>commit({type:'batchPin',contacts,pinned:true});pin.disabled=contacts.every(c=>c.heightLocked);unlock.type='button';unlock.dataset.ribHeightUnpin='';unlock.textContent='選択した高さの固定を解除';unlock.disabled=!contacts.some(c=>c.heightLocked);unlock.onclick=()=>commit({type:'batchPin',contacts,pinned:false});pin.after(unlock);
 }
 if(!multi){const mirror=document.createElement('button');mirror.type='button';mirror.dataset.ribMirror='';mirror.textContent='この列を反対側へコピー';mirror.onpointerenter=mirror.onfocus=()=>preview({type:'mirror'});mirror.onclick=()=>commit({type:'mirror'});q('[data-rib-column-summary]').before(mirror);}
}
