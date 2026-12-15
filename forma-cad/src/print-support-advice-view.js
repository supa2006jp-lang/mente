import {parameterAdvice,placementAdvice,rangeAdvice} from './print-support-advice.js';

function invalidNumber(dialog,p){
 for(const el of dialog.querySelectorAll('input[type=number][data-id]')){
  const key=el.dataset.id;
  if(!Object.hasOwn(p,key)||el.disabled||!el.min||!el.max)continue;
  if(p.fitLineWidth&&key==='wallThickness')continue;
  const label=el.closest('label')?.firstChild?.textContent.trim().replace(/\s*\([^)]*\)$/,'');
  const suggestion=rangeAdvice(p,{key,min:Number(el.min),max:Number(el.max),integer:el.step==='1'||key==='bottomSkinLayers',label:label||'入力値'});
  if(suggestion)return suggestion;
 }
 return null;
}

export function installSupportAdvice({dialog,$,menu,apply}){
 const panel=document.createElement('div');
 panel.dataset.id='support-advice';
 panel.innerHTML='<div data-id="advice-cause" role="status"></div>'+
  '<div class="advice-actions">'+
  '<button type="button" data-id="advice-fix"></button>'+
  '<button type="button" data-id="advice-field">設定へ</button>'+
  '<button type="button" data-id="advice-undo">修正前に戻す</button></div>';
 $('apply').parentElement.prepend(panel);
 const cause=$('advice-cause'),fix=$('advice-fix'),field=$('advice-field'),undo=$('advice-undo');
 let problem=null,before=null,locked=false;
 function render(){
  panel.hidden=!problem&&!before;
  panel.dataset.type=problem?'problem':'changed';
  cause.textContent=problem?.cause??'設定を変更しました。';
  fix.hidden=!problem?.changes;
  fix.textContent=problem?.action??'';
  field.hidden=!problem;
  field.textContent=problem?.key==='mode'&&problem.changes?.mode==='auto'?'下面を選ぶ':'設定へ';
  undo.hidden=!before;
  fix.disabled=field.disabled=undo.disabled=locked;
 }
 const unmark=()=>{if(problem)$(problem.key)?.removeAttribute('aria-invalid');};
 function clear(){unmark();problem=null;before=null;render();}
 function show(p,error,valid=false){
  if(p?.style!=='walls'||['cancelled','preview-manual','engine','timeout'].includes(error?.code))return;
  unmark();
  problem=valid?placementAdvice(p,error):invalidNumber(dialog,p)??parameterAdvice(p)??placementAdvice(p,error);
  if(problem&&!$(problem.key))problem=null;
  if(problem&&!valid)$(problem.key).setAttribute('aria-invalid','true');
  render();
 }
 field.onclick=()=>{
  if(!problem||locked)return;
  const pick=problem.key==='mode'&&problem.changes?.mode==='auto';
  menu.reveal(pick?'pick':problem.key);
  if(pick)$('pick').click();
 };
 fix.onclick=()=>{
  if(!problem?.changes||locked)return;
  const {changes}=problem;
  const saved={};
  for(const key of Object.keys(changes)){
   const el=$(key);
   saved[key]=el.type==='checkbox'?el.checked:el.value;
  }
  // Applying follows the ordinary preview lifecycle. A second input error
  // may already have replaced this message synchronously.
  apply(changes);
  before=saved;render();
 };
 undo.onclick=()=>{if(before&&!locked)apply(before);};
 clear();
 return {clear,show,sync(value){
  locked=value;
  fix.disabled=field.disabled=undo.disabled=locked;
 }};
}
