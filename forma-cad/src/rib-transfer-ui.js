import {ribContactEditUI} from './rib-contact-edit-ui.js';
import {sameRibColumn} from './rib-contact-delete.js';
let copiedColumn=null;
export function ribTransferUI({menu,contacts,reference,selectScope,preview,commit,notify,copyDone,copyColumn}){
 const anchor=menu.querySelector('[data-rib-column-summary]'),edit=ribContactEditUI({menu,contacts,preview,commit});
 const group=document.createElement('details');group.dataset.ribScopeMenu='';group.innerHTML='<summary>まとめて選択・コピー</summary><button type="button" data-rib-select-column>この列を選択</button><button type="button" data-rib-select-part>この部品の横つなぎを選択</button><button type="button" data-rib-copy-column>この列をコピー</button><label>貼り付けの高さ基準<select data-rib-paste-basis><option value="bottom">底面から同じ高さ</option><option value="top">上端から同じ距離</option><option value="fit">部品の高さに合わせて配分</option></select></label><label data-rib-paste-offset-label hidden>高さの補正（mm）<input data-rib-paste-offset type="number" step="0.01" value="0" style="width:85px"></label><button type="button" data-rib-paste-column>この列に貼り付け</button>';
 group.querySelector('[data-rib-select-column]').onclick=()=>selectScope('column');group.querySelector('[data-rib-select-part]').onclick=()=>selectScope('part');
 const columns=contacts.filter((c,i)=>!contacts.slice(0,i).some(r=>sameRibColumn(r,c))),paste=group.querySelector('[data-rib-paste-column]'),basis=group.querySelector('[data-rib-paste-basis]'),offset=group.querySelector('[data-rib-paste-offset]'),pasteAction=()=>({type:'pasteColumn',contacts:columns,copy:copiedColumn,basis:basis.value,offset:offset.valueAsNumber});paste.disabled=basis.disabled=!copiedColumn;
 if(columns.length>1)paste.textContent='選択した'+columns.length+'列に貼り付け';paste.dataset.ribPasteColumns=String(columns.length);
 group.querySelector('[data-rib-copy-column]').onclick=()=>{try{copiedColumn=copyColumn();paste.disabled=basis.disabled=false;notify(copiedColumn.contacts.length+'本の列をコピーしました。');copyDone?.();}catch(e){notify(e.message);}};
 const pastePreview=()=>copiedColumn&&preview(pasteAction());basis.onchange=offset.oninput=pastePreview;paste.onpointerenter=paste.onfocus=pastePreview;paste.onclick=()=>{if(copiedColumn)commit(pasteAction());};anchor.before(group);
 group.addEventListener('toggle',()=>{if(group.open){const rect=menu.getBoundingClientRect();if(rect.bottom>innerHeight-8)menu.style.top=Math.max(8,innerHeight-rect.height-8)+'px';}});
 return {setAction(next){if(next.type==='pasteColumn'){basis.value=next.basis||'bottom';offset.value=next.offset||0;group.querySelector('[data-rib-paste-offset-label]').hidden=!next.offset;group.open=true;pastePreview();}else edit.setAction(next);}};
}
