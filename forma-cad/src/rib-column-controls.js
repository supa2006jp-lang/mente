import {sameRibColumn} from './rib-contact-delete.js';

export function ribColumnControls({menu,state,reference,preview,commit,resume}){
 const q=s=>menu.querySelector(s),input=q('[data-rib-column-count]'),apply=q('[data-rib-column-apply]'),label=input.parentElement,row=label.parentElement;
 const column=state.contacts.filter(c=>sameRibColumn(c,reference)).sort((a,b)=>a.localHeight-b.localHeight),count=column.length;
 const mode=document.createElement('select');mode.dataset.ribColumnMode='';mode.setAttribute('aria-label','列の調整方法');mode.innerHTML='<option value="count">本数</option><option value="spacing">間隔 mm</option>';mode.style.cssText='min-width:0;width:94px';
 label.firstChild.replaceWith(mode);
 const pitch=document.createElement('input');pitch.type='number';pitch.min='3.5';pitch.max='2000';pitch.step='0.1';pitch.dataset.ribColumnPitch='';pitch.setAttribute('aria-label','この列の最大間隔（mm）');pitch.style.width='65px';pitch.hidden=true;
 pitch.value=String(resume?.pitch??(count>1?Number(((column.at(-1).localHeight-column[0].localHeight)/(count-1)).toFixed(2)):20));input.after(pitch);row.style.flexWrap='wrap';
 const action=()=>mode.value==='spacing'?{type:'spacing',pitch:pitch.valueAsNumber}:{type:'count',count:input.valueAsNumber};
 function update(){input.hidden=mode.value==='spacing';pitch.hidden=!input.hidden;apply.textContent=input.hidden?'間隔を適用':'本数を適用';apply.disabled=!preview(action())||mode.value==='count'&&input.valueAsNumber===count;}
 input.oninput=input.onfocus=pitch.oninput=pitch.onfocus=mode.onchange=update;
 for(const field of [input,pitch])field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();update();if(!apply.disabled)commit(action());}};
 for(const event of ['pointerenter','focus'])apply.addEventListener(event,update);apply.onclick=()=>commit(action());
 if(resume?.mode==='spacing'){mode.value='spacing';input.hidden=true;pitch.hidden=false;apply.textContent='間隔を適用';}
 return {snapshot:()=>({mode:mode.value,pitch:pitch.valueAsNumber})};
}
