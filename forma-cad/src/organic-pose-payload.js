import {Vector3} from 'three';
import {reachTargets} from './organic-kit-reach.js';

export function payloadAnchors(parts,items,targets=reachTargets(parts)){
 if(!Array.isArray(items)||items.length>targets.length||new Set(items.map(o=>o?.key)).size!==items.length)
  throw Error('持ち物は手足の先ごとに1個ずつ指定してください。');
 return items.map(item=>{
  const t=targets.find(t=>t.part.key===item?.key);
  if(!t||!Number.isFinite(item.grams)||item.grams<=0||item.grams>100000||
     !Array.isArray(item.offset)||item.offset.length!==3||item.offset.some(v=>!Number.isFinite(v)||Math.abs(v)>10000))
   throw Error('持つ部位、重さ（0より大きく100000 gまで）、重心のずれ（±10000 mm）を確認してください。');
  return {index:t.index,grams:item.grams,at:t.tip.clone().add(new Vector3(...item.offset)),origin:t.tip};
 });
}
export function placedPayload(anchors,matrices){
 const center=new Vector3();
 let load=0;
 const payload=anchors.map(({index,grams,at,origin})=>{
  const p=at.clone().applyMatrix4(matrices[index]);
  center.addScaledVector(p,grams);load+=grams;
  return {index,grams,point:p.toArray(),from:origin.clone().applyMatrix4(matrices[index]).toArray()};
 });
 return {load,at:center.divideScalar(load||1).toArray(),payload};
}
export function payloadControls(node,parts,read,write){
 const targets=reachTargets(parts).sort((a,b)=>Number(b.part.joint.spec.kind==='wrist')-Number(a.part.joint.spec.kind==='wrist'));
 if(!targets.length){node.hidden=true;return;}
 node.innerHTML='<summary>持ち物の重さを試す</summary>'+
  '<label>持つ部位<select data-prop-part></select></label>'+
  '<label>持ち物の重さ（g）<input data-prop-grams type="number" min="0" max="100000" step="any" value="50"></label>'+
  '<div class="om-options"><button type="button" data-prop-set>持たせる</button><button type="button" data-prop-clear>外す</button></div>'+
  '<details><summary>重心のずれ（mm）</summary>'+
  '<small>基準姿勢の手先・足先からのずれです。部品と一緒に回転します。</small>'+
  ['右 ＋X','奥 ＋Y','上 ＋Z'].map((name,i)=>'<label>'+name+'<input type="number" min="-10000" max="10000" step="any" data-prop-shift="'+i+'" value="0"></label>').join('')+'</details>'+
  '<p role="status" data-prop-note></p><small>紫の点は持ち物の重心です。形は追加しません。左右別々に設定でき、連続再生の転倒判定にも反映します。</small>';
 const el=s=>node.querySelector(s),part=el('[data-prop-part]'),grams=el('[data-prop-grams]'),note=el('[data-prop-note]');
 const offsets=Array.from(node.querySelectorAll('[data-prop-shift]'));
 function update(){
  const key=part.value||targets[0].part.key;
  const items=read();
  part.replaceChildren(...targets.map(({part:p})=>{
   const hit=items.find(q=>q.key===p.key);
   return new Option(p.name+(hit?' ・ '+hit.grams+' g':''),p.key);
  }));
  part.value=key;
  const item=items.find(q=>q.key===key);
  grams.value=item?.grams??50;el('[data-prop-clear]').disabled=!item;
  el('[data-prop-set]').textContent=item?'重さを更新':'持たせる';
  offsets.forEach((field,k)=>field.value=item?.offset[k]??0);
 }
 function change(on){
  try{
   const list=read().filter(o=>o.key!==part.value);
   if(on)list.push({key:part.value,grams:grams.valueAsNumber,offset:offsets.map(e=>e.valueAsNumber)});
   payloadAnchors(parts,list,targets);write(list);update();
   note.textContent=on?'反映しました。関節の負荷と重心図を確認してください。':'この部位の持ち物を外しました。';
  }catch(e){note.textContent=e.message;}
 }
 part.onchange=()=>{note.textContent='';update();};update();
 el('[data-prop-set]').onclick=()=>change(true);el('[data-prop-clear]').onclick=()=>change(false);
}
