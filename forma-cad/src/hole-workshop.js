import {basisFor,worldPoint} from './frames.js';
import {holeReferences,snapHolePosition} from './hole-position-snap.js';
import {copyFootprint} from './solid-hole-pattern.js';
import {buildAxes} from './hole-profiles.js';
import {mountHoleMenu,syncModifiers,modifierValues} from './hole-menu.js';
import './hole-menu-style.js';
import {mm,localPoint,edgeReferences,edgeDistance,locateFromEdges,cornerPoints,referenceLines} from './hole-layout.js';
import {planHoles,wallText,boltText,correctedText} from './hole-plan.js';
import {boltSizes,matchedBolt,insertDimensions} from './hole-fastener.js';

import {editableHole,openHoleEdit} from './hole-edit.js';
import {installHoleDrag,pickPrevious} from './hole-drag.js';
import {holeOptions} from './hole-options.js';
import {installHoleSection} from './hole-section.js';

export function installHoleWorkshop({byId,meshes:visibleMeshes,targets,bodyName,locked,select,refresh,seats,links,
 history,host,canvas,camera,snap,project,getProfile}){
 const el=id=>byId('hole-'+id),form=el('panel'),{pos,extra}=mountHoleMenu(form);
 const num=id=>el(id).valueAsNumber,optional=id=>el(id).value===''?undefined:num(id);
 const value=id=>el(id).value,checked=id=>el(id).checked;
 const setText=(id,text)=>{if(el(id).textContent!==text)el(id).textContent=text;};
 const tools=holeOptions({el,seats,getProfile,refresh,setText});
 const section=installHoleSection(host,el,refresh);
 let edit=null,picking=false;
 const meshes=()=>edit?.meshes||visibleMeshes();
 const visible=id=>!!visibleMeshes().get(id)?.visible;
 const bolted=el('bolt-size');
 bolted.add(new Option('穴に合わせる',''));
 for(const size of Object.keys(boltSizes))bolted.add(new Option(size,size));
 for(const id of ['thread-depth','thread-clearance'])el(id).placeholder='自動';
 let points=[],at=-1,refs={},coordError='',busy=false,savedThrough=null;
 const active=()=>points[at];
 const references=()=>[refs[value('edge-u')],refs[value('edge-v')]];
 const distances=()=>[num('position-u'),num('position-v')];
 const adjustment=()=>({enabled:checked('compensate'),shaft:num('allow-shaft'),rim:num('allow-seat')});
 const insert=()=>({outer:num('insert-outer'),length:num('insert-length'),fit:num('insert-fit'),extra:num('insert-extra')});
 const advanced=()=>value('shape')!=='insert';
 const canPair=()=>value('shape')==='round'&&value('print-mode')!=='tear';
 // Suggest a valid build orientation when switching relief types. Respect
 // manual edits and flag subsequent picks on incompatible faces.
 function suggestUp(){
  const mode=value('print-mode');
  if(!active()||mode==='off')return;
  const n=basisFor(active().face).n.toArray();
  const allowed=key=>{
   const dot=buildAxes[key].reduce((sum,x,i)=>sum+x*n[i],0);
   return mode==='bridge'?dot<-.999999:Math.abs(dot)<.0001;
  };
  if(!allowed(value('print-up')))el('print-up').value=Object.keys(buildAxes).find(allowed)||'Z';
 }
 function sync(){
  const mode=value('shape'),isInsert=!advanced(),multi=checked('multi');
  const paired=checked('partner')&&canPair(),preview=checked('bolt-preview')&&!isInsert;
  const forced=isInsert||paired;
  if(forced&&savedThrough===null)savedThrough=checked('through');
  if(forced)el('through').checked=paired;
  else if(savedThrough!==null){el('through').checked=savedThrough;savedThrough=null;}
  form.dataset.insert=String(isInsert);form.dataset.mate=String(paired);
  el('through').disabled=busy||forced;
  el('depth').disabled=busy||checked('through')||isInsert;
  el('diameter').disabled=busy||isInsert;
  el('counterbore').disabled=busy||isInsert;
  el('counterbore-fields').hidden=isInsert||!checked('counterbore');
  el('counterbore-diameter').disabled=el('counterbore-depth').disabled=busy||isInsert||!checked('counterbore');
  seats.setBusy(busy||isInsert);
  el('points').hidden=!multi;
  el('insert-options').hidden=!isInsert;
  el('fastener-tools').hidden=isInsert;
  el('fastener-options').hidden=!paired&&!preview;
  el('partner-options').hidden=!paired;
  el('partner-note').hidden=canPair();
  tools.sync(active(),paired,isInsert,busy);
  el('allowances').hidden=!checked('compensate');
  el('existing-options').hidden=!picking;
  el('edit-group-row').hidden=!(edit?.count>1);
  el('pick-existing').setAttribute('aria-pressed',String(picking));
  setText('pick-existing',picking?'新しい穴に戻る':'既存の穴を変更');
  setText('group-title','同じ組の'+(edit?.count||1)+'穴を一括変更');
  el('multi').closest('label').hidden=picking;
  el('clear-points').hidden=el('corners').hidden=picking;
  const hint=el('point-list').nextElementSibling;
  const message=picking?'番号を押して位置を調整できます。':'クリックで追加。番号を選ぶと位置を調整できます。';
  if(hint.textContent!==message)hint.textContent=message;
  el('allow-seat').closest('label').hidden=isInsert||!(checked('counterbore')||checked('countersink')||checked('cap-bolt'));
  setText('shape-summary',isInsert?'インサート':mode==='slot'?'長穴':'');
  if(!paired)setText('fastener-summary',preview?'仮表示中':'');
  syncModifiers('hole',mode,byId);
  const relief=mode==='round'?value('print-mode'):'off';
  setText('print-summary',[checked('compensate')?'補正ON':'',relief==='tear'?'涙滴形':relief==='bridge'?'橋渡し':''].filter(Boolean).join(' ・ '));
  const size=matchedBolt({...seats.value(),diameter:num('diameter')});
  const label=size?'自動 ・ '+size:'呼び径を選択';
  if(bolted.options[0].text!==label)bolted.options[0].text=label;
  if(isInsert){
   try{
    const dims=insertDimensions(insert());
    setText('shape-result','下穴 Ø'+dims.diameter+' ・ 深さ '+dims.depth+' mm');
   }catch{setText('shape-result','外径と長さを確認してください');}
  }else if(mode==='slot'){
   const travel=num('slot-travel'),d=num('diameter')+(checked('compensate')?num('allow-shaft'):0);
   setText('shape-result',Number.isFinite(d+travel)?'全長 '+mm(d+travel)+' mm ・ 幅 '+mm(d)+' mm':'');
  }else setText('shape-result','');
  for(const root of [pos,extra]){
   for(const item of root.querySelectorAll('input,button,select')){
    item.disabled=busy||root.contains(item.closest('[hidden]'))||
     (item===el('print-mode')&&mode!=='round')||
     (item===el('partner')&&!canPair())||
     (item===el('section-toggle')&&!active())||
     (item===el('pick-existing')&&!picking&&!history().some(editableHole))||
     (item===el('edge-toggle')&&!active())||
     (!!item.closest('#hole-edge-options')&&!active());
   }
  }
 }
 function options(){
  const a=adjustment(),isInsert=!advanced();
  const seat=checked('counterbore')?{counterbore:true,counterboreDiameter:num('counterbore-diameter'),counterboreDepth:num('counterbore-depth')}:seats.value();
  const partner=canPair()&&checked('partner')?{body:value('partner-body'),depth:optional('thread-depth'),clearance:optional('thread-clearance')}:null;
  if(coordError)throw Error(coordError);
  if(!Number.isFinite(num('wall-limit'))||num('wall-limit')<0||num('wall-limit')>100)throw Error('警告する肉厚を0〜100 mmで入れてください');
  return {seat,diameter:num('diameter'),depth:num('depth'),through:checked('through'),
   modifiers:modifierValues('hole',value('shape'),byId),insert:isInsert?insert():null,
   ...tools.read(partner,isInsert),bodyName,
   partner,preview:!isInsert&&checked('bolt-preview'),size:value('bolt-size'),length:optional('bolt-length'),
   shaft:a.enabled?a.shaft:0,rim:a.enabled&&!el('allow-seat').disabled?a.rim:0,links,locked};
 }
 function plans(){
  setText('bolt-result','');setText('allow-result','');setText('alert','');
  el('wall-report').hidden=true;
  tools.clear();section.clear();
  const opts=options(),result=planHoles(points,opts,meshes()),plan=result[at];
  tools.show(plan,result);
  const mixed=new Set(result.map(p=>p.feature.diameter)).size>1;
  for(const [i,p] of result.entries()){
   const target=el('point-list').querySelector('[data-hole-point="'+i+'"]');
   const label=(i+1)+'　'+p.point.toArray().map(mm).join(', ')+' mm'+(mixed?'　Ø'+mm(p.feature.diameter):'');
   if(target&&target.textContent!==label)target.textContent=label;
  }
  if(plan)section.draw(plan,meshes());
  const {text,warn,caution}=wallText(result,num('wall-limit'));
  setText('wall-report',text);el('wall-report').dataset.warn=String(warn);el('wall-report').hidden=false;
  const alerts=warn?[caution]:[];
  if(plan.bolt){
   const mate=plan.mate;
   const extraWarnings=result.flatMap((p,i)=>i!==at&&p.fit?.warnings.length?[(i+1)+'点目 ・ '+p.fit.warnings.join('。')]:[]);
   const header=(points.length>1?(at+1)+'点目　':'')+(mate?'加工先 '+bodyName(mate.id)+'\n':'');
   setText('bolt-result',header+boltText(plan)+(extraWarnings.length?'\n'+extraWarnings.join('\n'):''));
   el('bolt-result').dataset.warn=String(!!plan.fit.warnings.length||!!extraWarnings.length);
   alerts.push(...plan.fit.warnings,...extraWarnings);
  }
  if(alerts.length)setText('alert','注意　'+alerts.slice(0,2).join('。')+(alerts.length>2?'　ほか'+(alerts.length-2)+'件':''));
  if(!mixed&&checked('compensate'))setText('allow-result',correctedText(plan.feature));
  if(!el('edge-options').hidden&&active())plan.guides=referenceLines(active(),references());
  return result;
 }
 function updateList(){
  setText('count',points.length+'点');
  const list=el('point-list');list.replaceChildren();
  for(const [i,p] of points.entries()){
   const choose=document.createElement('button'),remove=document.createElement('button');
   choose.type=remove.type='button';
   choose.dataset.holePoint=i;
   choose.textContent=(i+1)+'　'+p.point.toArray().map(mm).join(', ')+' mm';
   choose.setAttribute('aria-pressed',String(i===at));
   choose.onclick=()=>activate(i);
   remove.setAttribute('aria-label',(i+1)+'点目を削除');remove.textContent='×';
   remove.onclick=()=>{
    points.splice(i,1);
    activate(Math.min(points.length-1,at-(i<at?1:0)));
   };
   remove.hidden=picking;
   list.append(choose,remove);
  }
 }
 function updateEdges(reset=false){
  if(!active())return;
  refs=edgeReferences(active().face);
  for(const [i,key] of ['u','v'].entries()){
   const select=el('edge-'+key),before=select.value;
   select.replaceChildren(...Object.entries(refs).map(([key,ref])=>new Option(ref.label,key)));
   select.value=!reset&&refs[before]?before:i?'top':'left';
   el('position-'+key).value=mm(edgeDistance(refs[select.value],localPoint(active())));
  }
 }
 function partnerTargets(){
  const list=el('partner-body'),old=list.value;
  list.replaceChildren(new Option('自動（奥の最初の部品）',''));
  for(const target of targets()){
   if(target.id===active()?.bodyId||!meshes().get(target.id)?.visible||locked?.(target.id))continue;
   list.add(new Option(target.name,target.id));
  }
  if([...list.options].some(o=>o.value===old))list.value=old;
 }
 function activate(i,reset=false){
  at=i;coordError='';
  if(!active()){
   tools.clear();section.clear();showEdges(false);el('wall-report').hidden=true;
   el('apply').textContent='穴を開ける';
   for(const id of ['alert','bolt-result','allow-result'])setText(id,'');
  }
  updateEdges(reset);updateList();partnerTargets();sync();select(active()||null);
 }
 function pick(p){
  if(busy)return;
  const first=points.length===0,sameFace=active()?.face===p.face;
  if(!checked('multi'))points=[p];
  else{
   const existing=points.findIndex(q=>q.bodyId===p.bodyId&&q.point.distanceTo(p.point)<.0001);
   if(existing>=0){activate(existing,!sameFace);return;}
   points.push(p);
  }
  if(first){at=points.length-1;suggestUp();}
  activate(points.length-1,!sameFace);
 }
 function showEdges(open){
  el('edge-options').hidden=!open;
  el('edge-toggle').setAttribute('aria-expanded',String(open));
 }
 function moveFromFields(){
  if(!active())return;
  try{
   const point=locateFromEdges(active().face,references(),distances());
   points[at]={...active(),point,kind:'offset',sample:undefined,snap:undefined};
   coordError='';updateList();select(active());
  }catch(e){coordError=e.message;refresh();}
 }
 el('edge-toggle').onclick=()=>{
  const open=el('edge-options').hidden;
  showEdges(open);coordError='';updateEdges();sync();refresh();
 };
 el('position-center').onclick=()=>{
  if(!active())return;
  // Bounds use inward normals (offsets at the far sides are negative).
  el('edge-u').value='left';el('edge-v').value='top';
  el('position-u').value=mm(-(refs.right.offset+refs.left.offset)/2);
  el('position-v').value=mm(-(refs.top.offset+refs.bottom.offset)/2);
  moveFromFields();
 };
 el('corners').onclick=()=>{
  if(!active())return;
  try{
   const p=active();
   if(!['left','right'].includes(value('edge-u'))||!['top','bottom'].includes(value('edge-v')))
    throw Error('四隅には基準1で左右端、基準2で上下端を選んでください');
   const corners=cornerPoints(p.face,distances());
   if(corners.some((a,i)=>corners.some((b,j)=>j<i&&a.distanceTo(b)<.0001)))throw Error('四隅が重なります。中央から位置をずらしてください');
   const other=points.filter((_,i)=>i!==at);
   points=[...other,...corners.filter(a=>!other.some(b=>b.bodyId===p.bodyId&&b.point.distanceTo(a)<.0001)).map(point=>({...p,point,sample:undefined,kind:'offset',snap:undefined}))];
   el('multi').checked=true;
   activate(Math.min(other.length,points.length-1),true);
  }catch(error){coordError=error.message;refresh();}
 };
 el('clear-points').onclick=()=>{points=[];activate(-1);};
 pos.addEventListener('input',e=>{
  if(busy)return;
  if(e.target===el('existing')){
   if(value('existing'))beginEdit(value('existing'),false);
   else{edit?.dispose();edit=null;points=[];activate(-1);setText('position','変更する穴の入口をクリック');}
   return;
  }
  if(e.target===el('edit-group')){beginEdit(edit?.selected.id,checked('edit-group'));return;}
  if(e.target===el('multi')){
   if(!checked('multi'))points=active()?[active()]:[];
   activate(points.length-1);return;
  }
  if(e.target.tagName==='SELECT'){
   updateEdges();coordError='';refresh();return;
  }
  moveFromFields();
 });
 extra.addEventListener('input',e=>{
  if(busy)return;
  if(!canPair())el('partner').checked=false;
  if(e.target===el('print-mode'))suggestUp();
  if(e.target===el('partner')&&checked('partner'))el('bolt-preview').checked=true;
  tools.changed(e.target);
  refresh();
 });
 for(const detail of extra.querySelectorAll('details'))detail.addEventListener('toggle',()=>{
  if(!detail.open||form.hidden)return;
  const rect=form.getBoundingClientRect(),section=detail.getBoundingClientRect();
  const overlap=section.bottom-rect.bottom+62;
  if(overlap>0)form.scrollTop+=Math.min(overlap,section.top-rect.top-6);
 });
 function beginEdit(id,all){
  if(busy||!id)return;
  try{
   const available=openHoleEdit(history(),id,all,locked,visible);
   // A scope change must keep the user's pending size and centre edits.
   const switching=edit?.selected.id===id&&edit.history===available.history;
   if(switching){
    for(const p of available.points){
     const old=points.find(q=>q.source?.id===p.source.id);
     if(old){p.point=old.point.clone();p.kind=old.kind;}
    }
   }
   edit?.dispose();edit=available;
   el('existing').value=id;el('edit-group').checked=all;
   points=edit.points;el('multi').checked=points.length>1;
   showEdges(false);
   at=edit.index;
   if(!switching){
    savedThrough=null;
    tools.restore(edit.selected,active().legacyThrough);
    partnerTargets();el('partner-body').value=edit.selected.holeMate?.body||'';
   }
   setText('edit-note-main',all?'選択した穴の設定を同じ組に適用します。':'選択中の1穴を変更します。');
   activate(at,true);
   form.scrollTop=0;
  }catch(error){
   el('existing').value=edit?.selected.id||'';
   el('edit-group').checked=!!edit?.all;
   setText('edit-note-main',error.message);
   if(!edit)el('apply').disabled=true;
  }
 }
 function pickEdit(e){
  if(!picking)return false;
  const f=pickPrevious(e,canvas,camera,history(),visible);
  if(f&&[...el('existing').options].some(o=>o.value===f.id))beginEdit(f.id,false);
  else setText('edit-note-main','「穴あけ」で作った穴の入口か、履歴の一覧から選んでください。');
  return true;
 }
 function snapAt(face,bodyId,raw,base,moving=false){
  if(!project||busy||!snap()||!moving&&picking)return null;
  let shape;
  try{shape=copyFootprint(options());}catch{return null;}
  const others=moving?points.filter((_,i)=>i!==at):checked('multi')?points:[];
  const refs=holeReferences({face,bodyId,history:history(),source:moving?active()?.source:null,others});
  return snapHolePosition(refs,raw,base,uv=>project(worldPoint(face,uv)),{shape});
 }
 const cancelDrag=installHoleDrag({canvas,camera,points:()=>points,snap,
  active:()=>!form.hidden&&!busy&&!!active(),
  choose:index=>activate(index),
  adjust:(raw,base)=>snapAt(active().face,active().bodyId,raw,base,true),
  move:(point,kind,snap)=>{
   points[at]={...active(),point,kind,snap,sample:undefined};
   coordError='';updateEdges();updateList();select(active());
  }
 });
 function showExisting(start,ids=null){
  if(busy)return;
  reset();picking=start;
  el('existing').replaceChildren(new Option('穴を選択…',''));
  const items=history().filter(f=>editableHole(f)&&(!ids||ids.has(f.id)));
  for(const [index,f] of items.entries()){
   const pos=[f.x,f.y,f.z].map(mm).join(', ');
   el('existing').add(new Option((index+1)+' ・ '+(f.name||'穴')+'　('+pos+')',f.id));
  }
  setText('edit-note-main','同じ組で作った穴はまとめて変更できます。');
  activate(-1);
  if(start)setText('position','変更する穴の入口をクリック');
 }
 el('pick-existing').onclick=()=>showExisting(!picking);
 function editExisting(id,ids){
  if(busy||!ids.has(id))return;
  showExisting(true,ids);
  beginEdit(id,false);
 }
 window.addEventListener('forma-project-settings',()=>{if(!form.hidden&&!busy)refresh();});
 function reset(){
  cancelDrag();section.close();tools.reset();
  edit?.dispose();edit=null;picking=false;
  points=[];refs={};at=-1;busy=false;coordError='';
  for(const name of ['multi','partner','bolt-preview'])el(name).checked=false;
  el('shape').value='round';el('print-mode').value='off';
  el('partner-body').value='';el('bolt-size').value='';
  for(const name of ['thread-depth','thread-clearance','bolt-length'])el(name).value='';
  for(const detail of extra.querySelectorAll('details'))detail.open=false;
  showEdges(false);updateList();el('wall-report').hidden=true;
  setText('bolt-result','');setText('allow-result','');setText('alert','');
  el('print-up').value='Z';
  sync();form.scrollTop=0;
 }
 reset();
 return {pick,pickEdit,editExisting,sync,reset,plans,snapAt,editing:()=>edit,setBusy(state){busy=state;sync();},count:()=>points.length};
}
