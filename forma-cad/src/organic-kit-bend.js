import {kitContacts,trimRequests} from './organic-kit-contact.js';
import {bentParts} from './organic-kit-kinematics.js';
export {bentParts} from './organic-kit-kinematics.js';
import {assemblyParts} from './organic-kit-motion.js';
import {organicView} from './organic-view.js';

import {statueFile} from './organic-statue-save.js';
import {footLock} from './organic-planted.js';
import {poseService} from './organic-pose-service.js';
import {poseTools,toolDrawer} from './organic-pose-library.js';
import {hipHandle} from './organic-hip-handle.js';
import {poseScale,poseIndicator} from './organic-kit-pose-balance.js';
import {bindReach} from './organic-kit-targets.js';

export function bendHits(parts,matrices){
 const {wear,other}=kitContacts(parts,matrices);
 return [...other,...wear.map(h=>h.label)];
}
export function bendKit(layer,data,close,{trim,resume,parts:provided,spec=data.spec||{},metadata=change=>change(spec)}={}){
 const parts=provided||assemblyParts(data),rows=parts.filter(p=>p.joint),angles=Object.create(null);
 layer.classList.add('od-movie','od-joint-test');
 layer.innerHTML='<div><select aria-label="動かす関節" data-pet-joint></select>'+
  '<button type="button" data-hands aria-pressed="true" title="緑の点や手足の先をドラッグします。オフで視点だけを回せます。">手足をつかむ</button>'+
  '<button type="button" data-rest>すべて0°</button><button type="button" data-leave>編集へ戻る</button></div>'+
  '<section><div data-current-balance hidden></div>'+toolDrawer+'</section><div class="od-playback">'+
  '<div class="og-pose-actions"><button type="button" data-hold-feet aria-pressed="false" title="脚を基準姿勢に戻し、腰を上下して膝を曲げます">足裏固定</button>'+
  '<label><input type="checkbox" data-auto-stop>接触前に停止</label><button type="button" data-tools="store" aria-expanded="false">ポーズ保存</button>'+
  '<button type="button" data-tools="mass" aria-expanded="false">重さ</button><button type="button" data-statue title="この姿勢で関節の隙間を埋め、1つの単色STLにします。元の部品は残ります。">固定用STL</button></div>'+
  '<div data-stance-row hidden>腰を下げる<input type="range" data-lower min="0" step="0.1" value="0" aria-label="腰を下げる量（mm）"><output data-height></output></div>'+
  '<button type="button" data-stability-now aria-expanded="false"><strong>重心図</strong><span data-current-summary></span></button><div><select aria-label="動かす向き" data-bend-axis>'+
  '<option value="0">曲げる</option><option value="1">横に振る</option><option value="2">ひねる</option></select>'+
  '<input type="range" min="-90" max="90" step="1" value="0" aria-label="関節の角度" data-bend-value><output data-deg>0°</output></div>'+
  '<span role="status" data-impact></span><button type="button" data-path-hit hidden>途中で当たる姿勢を見る</button><div data-trim-row hidden><button type="button" data-trim-garment>衣装だけを自動で削る</button><small>この姿勢に合わせて削り、途中の角度も確認します。本体と軸穴は保護します。</small></div></div>';
 const el=sel=>layer.querySelector(sel),joint=el('[data-pet-joint]'),axis=el('[data-bend-axis]'),value=el('[data-bend-value]');
 if(provided)value.step='0.1';
 const note=el('[data-impact]'),viewer=organicView(el('section'),{inspect:true});
 let frame,waiting=false,disposed=false,reach,indicator;
 el('[data-stability-now]').onclick=e=>{
  const map=el('[data-current-balance]');map.hidden=!map.hidden;
  e.currentTarget.setAttribute('aria-expanded',String(!map.hidden));
 };
 const controls=el('[data-trim-row]'),carve=el('[data-trim-garment]'),stop=new AbortController();
 const message=note,jump=el('[data-path-hit]');
 for(const row of rows)joint.add(new Option(row.name,row.key));
 if(resume){
  Object.assign(angles,resume.angles);
  if(rows.some(p=>p.key===resume.joint))joint.value=resume.joint;
  axis.value=resume.axis;
 }
 const active=()=>angles[joint.value]??=[0,0,0];
 function display(dragging=false){
  if(frame)cancelAnimationFrame(frame);frame=0;jump.hidden=true;
  matrices=bentParts(parts,angles,lower);
  reach?.set(matrices);viewer.posed(matrices,false);indicator(matrices);
  if(dragging===true){
   controls.hidden=true;note.dataset.blocked='false';
   note.textContent='手足を移動中です。指を離すと接触も確認します。';return;
  }
  const {wear,other:hits}=kitContacts(parts,matrices);
  controls.hidden=!trim||!wear.length;
  if(wear.length){
   note.dataset.blocked='true';note.textContent='衣装の接触　'+wear.map(h=>h.label).join('、')+
    (hits.length?' ／ 衣装を削っても残る接触候補　'+hits.join('、'):'');return;
  }
  note.dataset.blocked=String(!!hits.length);
  note.textContent=hits.length?'この角度で接触の候補　'+hits.join('、'):'この姿勢では接触を検出していません。可動範囲の目安です。印刷位置は変わりません。';
 }
 const feet=footLock(parts),hold=el('[data-hold-feet]'),height=el('[data-lower]'),auto=el('[data-auto-stop]');
 let lower=resume?.lower||0,lock=!!(feet&&resume?.lock),localWeight=spec.partWeights,matrices,planted;
 const isLocked=k=>lock&&feet.keys.has(k);
 if(feet)height.max=feet.max;
 else{hold.disabled=true;hold.title='全ての脚に股・膝・足首が必要です。四足では全身14関節を使い、台座を外して足裏の高さをそろえてください。';}
 const read=()=>({angles:structuredClone(angles),lower,lock,axis:axis.value,joint:joint.value});
 const refresh=()=>{
  const current=active()[+axis.value],digits=Number(current.toFixed(2));
  value.value=current;el('[data-deg]').textContent=digits+'°';value.disabled=waiting||isLocked(joint.value);
  value.title=value.disabled&&lock?'足裏固定中は腰の高さで脚を動かします。':'';
  el('[data-stance-row]').hidden=!lock;hold.setAttribute('aria-pressed',String(lock));
  height.value=lower;el('[data-height]').textContent=Number(lower.toFixed(3))+' mm';
 };
 function accept(pose,dragging=false,hit){
  for(const p of rows)angles[p.key]=pose.angles[p.key]?.slice()||[0,0,0];
  lower=pose.lower||0;lock=!!pose.lock;refresh();display(dragging);
  if(hit){
   note.dataset.blocked='true';note.textContent='接触直前で停止　'+hit+' ・ 0.1°以内まで確認';
  }
 }
 function checking(on){
  layer.dataset.checking=String(on);
  for(const b of layer.querySelectorAll('[data-store-pose],[data-statue],[data-trim-garment]'))b.disabled=on||waiting;
 }
 const service=poseService(parts,feet,
  n=>note.textContent='途中の接触を確認中　'+n+'%',
  ({pose,hit})=>{checking(false);accept(pose,false,hit);},
  err=>{checking(false);refresh();note.textContent=err;});
 function cancelScan(){service.cancel();checking(false);}
 function request(pose,dragging=false,immediate=false){
  if(waiting||disposed)return;
  if(!auto.checked||immediate){cancelScan();accept(pose,dragging);return;}
  checking(true);
  note.textContent='途中の接触を確認中…';
  service.run(read(),pose);
 }
 const change=(a,dragging,cancelled)=>request({angles:a,lower,lock},dragging,cancelled);
 const crouch=n=>request(feet.solve(angles,n));
 joint.onchange=axis.onchange=()=>{cancelScan();refresh();display();};
 layer.oninput=layer.onchange=e=>e.stopPropagation();
 hold.onclick=()=>{
  if(!feet||waiting)return;
  cancelScan();
  if(lock){lock=false;refresh();display();}
  else{
   accept(feet.solve(angles,0));
   note.textContent=feet.count+'本の脚を基準姿勢に戻して足裏を固定しました。「腰」を下にドラッグしてください。';
  }
 };
 height.oninput=()=>crouch(height.valueAsNumber);
 auto.onchange=()=>{
  value.step=provided||auto.checked?'0.1':'1';
  cancelScan();refresh();display();
  if(auto.checked)note.textContent='自動停止中 ・ 新たな接触を1°刻みで調べ、直前で止めます。確認用の目安です。';
 };
 el('[data-rest]').onclick=()=>{cancelScan();accept({angles:{},lower:0,lock});};
 el('[data-leave]').onclick=close;
 el('[data-statue]').onclick=async()=>{
  if(waiting||disposed||service.pending())return;
  waiting=true;note.dataset.blocked='false';
  const enabled=Array.from(layer.querySelectorAll('button:enabled:not([data-leave]),input:enabled,select:enabled'));
  for(const b of enabled)b.disabled=true;
  try{
   const result=await statueFile(parts,read(),stop.signal,s=>{if(!disposed)note.textContent=s;});
   if(!disposed)note.textContent=result?'1つの閉じた固定用STLを保存しました。元の可動部品はそのままです。':'固定用STLの保存を取り消しました。';
  }catch(e){if(!disposed){note.dataset.blocked='true';note.textContent=e.message;}}
  finally{waiting=false;if(!disposed){for(const b of enabled)b.disabled=false;refresh();}}
 };
 carve.onclick=async e=>{
  e.stopPropagation();if(waiting||service.pending()||!trim)return;
  const requests=trimRequests(parts,angles);
  if(!requests.length)return;
  if(frame)cancelAnimationFrame(frame);frame=0;
  waiting=true;el('.od-playback').inert=true;el('[data-pose-tools]').inert=true;
  for(const b of [joint,axis,value,carve,el('[data-rest]')])b.disabled=true;
  try{
   message.textContent='当たっている所を削り、同じ角度で再検査します…';
   await trim(requests,read(),stop.signal,t=>{if(!disposed)message.textContent=t;});
  }catch(e){if(!disposed)message.textContent=e.message||'この角度では衣装を調整できません。';}
  finally{
   waiting=false;el('.od-playback').inert=false;el('[data-pose-tools]').inert=false;
   for(const b of [joint,axis,value,carve,el('[data-rest]')])if(b)b.disabled=false;
   if(!disposed)refresh();
  }
 };
 value.oninput=()=>{
  if(isLocked(joint.value)||waiting)return;
  const next=active().slice();next[+axis.value]=value.valueAsNumber;
  if(auto.checked)change({...angles,[joint.value]:next});
  else{angles[joint.value]=next;refresh();if(!frame)frame=requestAnimationFrame(()=>display());}
 };
 jump.onclick=()=>{
  if(!resume?.path?.pose)return;
  cancelScan();accept({angles:resume.path.pose});
 };
 try{
  viewer.show(parts,true,parts.some(p=>p.key==='frontAnkleL')?'quadruped':'portrait');
  const calc=poseScale(parts,()=>localWeight);
  indicator=poseIndicator(layer,parts,calc);
  poseTools(layer,parts,{feet,spec,metadata,bodies:calc.bodies,read,apply:p=>{
   cancelScan();if(rows.some(r=>r.key===p.joint))joint.value=p.joint;axis.value=String(p.axis);accept(p);
  },preview:input=>{localWeight=input;if(matrices)indicator(matrices);}});
  if(feet)planted=hipHandle(el('section'),viewer,feet,()=>({lower,lock,busy:waiting}),crouch);
  reach=bindReach(layer,viewer,parts,angles,{joint,axis,refresh,display,planted,isLocked,change,busy:()=>waiting||disposed});
  refresh();display();
  if(resume?.path){
   const path=resume.path;
   let result=note.textContent;
   if(path?.steps&&!path.hits)result='0°から1°刻みで'+path.steps+'段階を確認し、接触は検出されませんでした。';
   if(path?.hits&&path.step<path.steps){
    note.dataset.blocked='true';jump.hidden=false;
    result='途中で接触候補　'+path.hits.join('、')+'（'+path.step+' / '+path.steps+'段階）';
   }
   note.textContent='衣装を調整し、同じ姿勢で再検査しました。'+result;
  }
 }
 catch(e){service.dispose();reach?.dispose();viewer.dispose();throw e;}
 return {dispose(){disposed=true;service.dispose();reach?.dispose();stop.abort();if(frame)cancelAnimationFrame(frame);viewer.dispose();}};
}
