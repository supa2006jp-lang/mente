export function ribContactEditUI({menu,contacts,preview,commit}){
 const edit=document.createElement('details');edit.dataset.ribEditMenu='';edit.dataset.ribMoveMenu='';edit.dataset.ribContactSizeMenu='';
 edit.innerHTML='<summary>高さ・接触部を編集</summary><label>高さの移動量（mm）<input data-rib-move-delta type="number" min="-2000" max="2000" step="0.1" value="0" style="width:95px"></label><label style="display:flex;gap:5px"><input type="checkbox" data-rib-edit-resize>幅・厚さも変更</label><label>幅（mm）<input type="number" min="0.3" max="3" step="0.01" data-rib-contact-width style="width:85px"></label><label>厚さ（mm）<input type="number" min="0.1" max="3" step="0.01" data-rib-contact-thickness style="width:85px"></label><label style="display:flex;gap:5px"><input type="checkbox" data-rib-size-remember disabled>この寸法を次回も使う</label><button type="button" data-rib-edit-apply data-rib-move-apply data-rib-contact-size-apply disabled>変更をまとめて適用</button>';
 menu.querySelector('[data-rib-column-summary]').before(edit);const q=s=>edit.querySelector(s),delta=q('[data-rib-move-delta]'),width=q('[data-rib-contact-width]'),height=q('[data-rib-contact-thickness]'),resize=q('[data-rib-edit-resize]'),remember=q('[data-rib-size-remember]'),apply=q('button'),c=contacts[0];
 width.value=c.dimensions.contactWidth??c.dimensions.neckWidth??c.dimensions.width;height.value=c.dimensions.height;
 for(const field of [delta,width,height])field.parentElement.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:6px;margin:6px 0';
 for(const checkbox of edit.querySelectorAll('input[type=checkbox]'))checkbox.style.cssText='width:auto;min-width:0;flex:none;margin:0';
 const action=()=>({type:'editContacts',contacts,delta:delta.valueAsNumber,resize:resize.checked,width:width.valueAsNumber,height:height.valueAsNumber,rememberSize:resize.checked&&remember.checked});
 function update(){remember.disabled=!resize.checked;apply.disabled=!preview(action());}
 delta.oninput=resize.onchange=remember.onchange=update;for(const field of [width,height])field.oninput=()=>{resize.checked=true;update();};
 for(const field of [delta,width,height])field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!apply.disabled)commit(action());}};apply.onclick=()=>commit(action());
 edit.addEventListener('toggle',()=>{if(edit.open){const rect=menu.getBoundingClientRect();if(rect.bottom>innerHeight-8)menu.style.top=Math.max(8,innerHeight-rect.height-8)+'px';}});
 return {setAction(next){delta.value=next.delta??0;resize.checked=!!next.resize;if(next.width!==undefined)width.value=next.width;if(next.height!==undefined)height.value=next.height;remember.checked=!!next.rememberSize;edit.open=true;update();}};
}
