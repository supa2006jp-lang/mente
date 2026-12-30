import {kitContacts,trimRequests} from './organic-kit-contact.js';
import {bentParts} from './organic-kit-kinematics.js';
export {bentParts} from './organic-kit-kinematics.js';
import {assemblyParts} from './organic-kit-motion.js';
import {organicView} from './organic-view.js';

import {poseIndicator} from './organic-kit-pose-balance.js';
import {bindReach} from './organic-kit-targets.js';

export function bendHits(parts,matrices){
 const {wear,other}=kitContacts(parts,matrices);
 return [...other,...wear.map(h=>h.label)];
}
export function bendKit(layer,data,close,{trim,resume,parts:provided}={}){
 const parts=provided||assemblyParts(data),rows=parts.filter(p=>p.joint),angles=Object.create(null);
 layer.classList.add('od-movie','od-joint-test');
 layer.innerHTML='<div><select aria-label="動かす関節" data-pet-joint></select>'+
  '<button type="button" data-hands aria-pressed="true" title="緑の点や手足の先をドラッグします。オフで視点だけを回せます。">手足をつかむ</button>'+
  '<button type="button" data-rest>すべて0°</button><button type="button" data-leave>編集へ戻る</button></div>'+
  '<section><div data-current-balance hidden></div></section><div class="od-playback">'+
  '<button type="button" data-stability-now aria-expanded="false"><strong>重心図</strong><span data-current-summary></span></button><div><select aria-label="動かす向き" data-bend-axis>'+
  '<option value="0">曲げる</option><option value="1">横に振る</option><option value="2">ひねる</option></select>'+
  '<input type="range" min="-90" max="90" step="1" value="0" aria-label="関節の角度" data-bend-value><output>0°</output></div>'+
  '<span role="status" data-impact></span><button type="button" data-path-hit hidden>途中で当たる姿勢を見る</button><div data-trim-row hidden><button type="button" data-trim-garment>衣装だけを自動で削る</button><small>この姿勢に合わせて削り、途中の角度も確認します。本体と軸穴は保護します。</small></div></div>';
 const el=sel=>layer.querySelector(sel),joint=el('[data-pet-joint]'),axis=el('[data-bend-axis]'),value=el('input');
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
  const matrices=bentParts(parts,angles);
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
 const refresh=()=>{value.value=active()[+axis.value];el('output').textContent=value.value+'°';};
 joint.onchange=axis.onchange=refresh;
 layer.oninput=layer.onchange=e=>e.stopPropagation();
 el('[data-rest]').onclick=()=>{for(const row of rows)angles[row.key]=[0,0,0];refresh();display();};
 el('[data-leave]').onclick=close;
 carve.onclick=async e=>{
  e.stopPropagation();if(waiting||!trim)return;
  const requests=trimRequests(parts,angles);
  if(!requests.length)return;
  if(frame)cancelAnimationFrame(frame);frame=0;
  waiting=true;
  for(const b of [joint,axis,value,carve,el('[data-rest]')])b.disabled=true;
  try{
   message.textContent='当たっている所を削り、同じ角度で再検査します…';
   await trim(requests,{angles:structuredClone(angles),axis:axis.value,joint:joint.value},stop.signal,t=>{if(!disposed)message.textContent=t;});
  }catch(e){if(!disposed)message.textContent=e.message||'この角度では衣装を調整できません。';}
  finally{
   waiting=false;
   for(const b of [joint,axis,value,carve,el('[data-rest]')])if(b)b.disabled=false;
  }
 };
 value.oninput=()=>{
  active()[+axis.value]=value.valueAsNumber;
  refresh();if(!frame)frame=requestAnimationFrame(display);
 };
 jump.onclick=()=>{
  if(!resume?.path?.pose)return;
  for(const p of rows)angles[p.key]=resume.path.pose[p.key]?.slice()||[0,0,0];
  refresh();display();
 };
 try{
  viewer.show(parts,true,parts.some(p=>p.key==='frontAnkleL')?'quadruped':'portrait');
  indicator=poseIndicator(layer,parts);
  reach=bindReach(layer,viewer,parts,angles,{joint,axis,refresh,display,busy:()=>waiting||disposed});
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
 catch(e){reach?.dispose();viewer.dispose();throw e;}
 return {dispose(){disposed=true;reach?.dispose();stop.abort();if(frame)cancelAnimationFrame(frame);viewer.dispose();}};
}
