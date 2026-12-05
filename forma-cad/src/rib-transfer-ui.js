import {copyRibColumn} from './rib-transfer-actions.js';
let copiedColumn=null;
export function ribTransferUI({menu,contacts,reference,allContacts,selectScope,preview,commit,notify,copyDone}){
 const anchor=menu.querySelector('[data-rib-column-summary]'),move=document.createElement('details');move.dataset.ribMoveMenu='';
 move.innerHTML='<summary>高さを'+(contacts.length>1?'まとめて':'')+'移動</summary><label>移動量（mm）<input data-rib-move-delta type="number" min="-2000" max="2000" step="0.1" value="0" style="width:95px"></label><button type="button" data-rib-move-apply disabled>高さを移動</button>';
 const delta=move.querySelector('input'),apply=move.querySelector('button'),action=()=>({type:'batchMove',contacts,delta:delta.valueAsNumber});
 delta.oninput=()=>{apply.disabled=!preview(action());};delta.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!apply.disabled)commit(action());}};apply.onclick=()=>commit(action());anchor.before(move);
 const group=document.createElement('details');group.dataset.ribScopeMenu='';group.innerHTML='<summary>まとめて選択・コピー</summary><button type="button" data-rib-select-column>この列を選択</button><button type="button" data-rib-select-part>この部品の横つなぎを選択</button><button type="button" data-rib-copy-column>この列をコピー</button><button type="button" data-rib-paste-column>この列に貼り付け</button>';
 group.querySelector('[data-rib-select-column]').onclick=()=>selectScope('column');group.querySelector('[data-rib-select-part]').onclick=()=>selectScope('part');
 const paste=group.querySelector('[data-rib-paste-column]'),pasteAction=()=>({type:'pasteColumn',copy:copiedColumn});paste.disabled=!copiedColumn;
 group.querySelector('[data-rib-copy-column]').onclick=()=>{try{copiedColumn=copyRibColumn(allContacts,reference);paste.disabled=false;notify(copiedColumn.contacts.length+'本の列をコピーしました。貼り付け先の横つなぎを右クリックしてください。');copyDone?.();}catch(e){notify(e.message);}};
 paste.onpointerenter=paste.onfocus=()=>{if(copiedColumn)preview(pasteAction());};paste.onclick=()=>{if(copiedColumn)commit(pasteAction());};anchor.before(group);
 for(const panel of [move,group])panel.addEventListener('toggle',()=>{if(panel.open){const rect=menu.getBoundingClientRect();if(rect.bottom>innerHeight-8)menu.style.top=Math.max(8,innerHeight-rect.height-8)+'px';}});
}
