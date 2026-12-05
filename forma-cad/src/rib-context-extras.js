export function ribContextExtras({menu,contacts,preview,commit}){
 const q=s=>menu.querySelector(s),multi=contacts.length>1,c=contacts[0];
 if(multi){
  const title=document.createElement('strong');title.dataset.ribSelectionCount=String(contacts.length);title.textContent=contacts.length+'本を選択';menu.prepend(title);
  q('[data-rib-column-count]').parentElement.parentElement.style.display='none';q('[data-rib-column-origin]').hidden=true;q('[data-rib-column-restore]').hidden=true;
  const pin=q('[data-rib-height-pin]'),unlock=document.createElement('button');pin.textContent='選択した高さを固定';pin.onclick=()=>commit({type:'batchPin',contacts,pinned:true});pin.disabled=contacts.every(c=>c.heightLocked);unlock.type='button';unlock.dataset.ribHeightUnpin='';unlock.textContent='選択した高さの固定を解除';unlock.disabled=!contacts.some(c=>c.heightLocked);unlock.onclick=()=>commit({type:'batchPin',contacts,pinned:false});pin.after(unlock);
 }
 const panel=document.createElement('details');panel.dataset.ribContactSizeMenu='';panel.innerHTML='<summary>接触部の幅・厚さ</summary><label>幅（mm）<input type="number" min="0.3" max="3" step="0.01" data-rib-contact-width style="width:85px"></label><label>厚さ（mm）<input type="number" min="0.1" max="3" step="0.01" data-rib-contact-thickness style="width:85px"></label><button type="button" data-rib-contact-size-apply>寸法を適用</button>';
 q('[data-rib-column-summary]').before(panel);const width=panel.querySelector('[data-rib-contact-width]'),height=panel.querySelector('[data-rib-contact-thickness]'),apply=panel.querySelector('button');width.value=c.dimensions.contactWidth??c.dimensions.neckWidth??c.dimensions.width;height.value=c.dimensions.height;
 const action=()=>({type:'size',contacts,width:width.valueAsNumber,height:height.valueAsNumber});for(const field of [width,height]){field.oninput=()=>{apply.disabled=!preview(action());};field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!apply.disabled)commit(action());}};}apply.onclick=()=>commit(action());panel.addEventListener('toggle',()=>{if(panel.open)apply.disabled=!preview(action());});
 panel.addEventListener('toggle',()=>{if(panel.open){const rect=menu.getBoundingClientRect();if(rect.bottom>innerHeight-8)menu.style.top=Math.max(8,innerHeight-rect.height-8)+'px';}});
 if(!multi){const mirror=document.createElement('button');mirror.type='button';mirror.dataset.ribMirror='';mirror.textContent='この列を反対側へコピー';mirror.onpointerenter=mirror.onfocus=()=>preview({type:'mirror'});mirror.onclick=()=>commit({type:'mirror'});panel.after(mirror);}
}
