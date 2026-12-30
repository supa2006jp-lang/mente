import {Matrix4,Vector3} from 'three';
import {assemblyParts} from './organic-kit-motion.js';
import {dimensions,axisOf} from './organic-articulation-plan.js';
import {touchingSections} from './organic-joint-motion.js';
import {organicView} from './organic-view.js';

// Work from assembly coordinates. Accessories inherit the rigid transform
// of the member carrying the key, not the transform of the print plate.
export function bentParts(parts,angles){
 const matrices=new Map([['main',new Matrix4()]]),byKey=new Map(parts.map(p=>[p.key,p]));
 function pose(id,level=0){
  if(matrices.has(id))return matrices.get(id);
  const part=byKey.get(id);
  if(!part||level>=parts.length)throw Error('部品の親子関係を確認してください。');
  const m=pose(part.joint?.parent||part.owner||'main',level+1).clone();
  if(part.joint&&angles[id]){
   const q=dimensions(part.joint.spec),pos=q.center;
   const n=new Vector3(...q.n),direction=new Vector3().setComponent(axisOf(q.facing),q.facing[1]==='+'?1:-1);
   const axes=[n.clone().cross(direction).normalize(),direction,n];
   m.multiply(new Matrix4().makeTranslation(...pos));
   for(const [k,axis] of axes.entries()){
    const angle=angles[id][k]??0;
    if(!Number.isFinite(angle)||Math.abs(angle)>180)throw Error('関節の角度を確認してください。');
    m.multiply(new Matrix4().makeRotationAxis(axis,angle*Math.PI/180));
   }
   m.multiply(new Matrix4().makeTranslation(...pos.map(v=>-v)));
  }
  matrices.set(id,m);return m;
 }
 return parts.map(p=>pose(p.key));
}
export function bendHits(parts,matrices){
 const sectionTitles={},partNames=parts.map(({key,id,joint,owner,name})=>{
  const section=joint?key:owner||'main';
  if(joint||key==='main')sectionTitles[section]=name;
  return {id,section};
 });
 return touchingSections({outputs:parts,analysis:{organic:{partNames,sectionTitles}}},matrices);
}
export function bendKit(layer,data,close){
 const parts=assemblyParts(data),rows=parts.filter(p=>p.joint),angles=Object.create(null);
 layer.classList.add('od-movie','od-joint-test');
 layer.innerHTML='<div><select aria-label="動かす関節" data-pet-joint></select>'+
  '<button type="button" data-rest>すべて0°</button><button type="button" data-leave>編集へ戻る</button></div>'+
  '<section></section><div class="od-playback"><div><select aria-label="動かす向き" data-bend-axis>'+
  '<option value="0">曲げる</option><option value="1">横に振る</option><option value="2">ひねる</option></select>'+
  '<input type="range" min="-90" max="90" step="1" value="0" aria-label="関節の角度" data-bend-value><output>0°</output></div>'+
  '<span role="status" data-impact></span></div>';
 const el=sel=>layer.querySelector(sel),joint=el('[data-pet-joint]'),axis=el('[data-bend-axis]'),value=el('input');
 const note=el('[data-impact]'),viewer=organicView(el('section'),{inspect:true});
 let frame;
 for(const row of rows)joint.add(new Option(row.name,row.key));
 const active=()=>angles[joint.value]??=[0,0,0];
 function display(){
  frame=0;
  const matrices=bentParts(parts,angles);
  viewer.posed(matrices,false);
  const hits=bendHits(parts,matrices);
  note.dataset.blocked=String(!!hits.length);
  note.textContent=hits.length?'この角度で接触の候補　'+hits.join('、'):'この姿勢では接触を検出していません。可動範囲の目安です。印刷位置は変わりません。';
 }
 const refresh=()=>{value.value=active()[+axis.value];el('output').textContent=value.value+'°';};
 joint.onchange=axis.onchange=refresh;
 layer.oninput=layer.onchange=e=>e.stopPropagation();
 el('[data-rest]').onclick=()=>{for(const row of rows)angles[row.key]=[0,0,0];refresh();display();};
 el('[data-leave]').onclick=close;
 value.oninput=()=>{
  active()[+axis.value]=value.valueAsNumber;
  refresh();if(!frame)frame=requestAnimationFrame(display);
 };
 try{viewer.show(parts,true,'iso');display();}
 catch(e){viewer.dispose();throw e;}
 return {dispose(){if(frame)cancelAnimationFrame(frame);viewer.dispose();}};
}
