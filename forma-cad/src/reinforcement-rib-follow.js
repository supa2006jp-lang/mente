import {ribReferenceSlots,setRibReference} from './reinforcement-rib-follow-references.js';
import * as R from 'replicad';
import {closestCadPoints} from './assembly-contact.js';
const bounds=s=>{const b=s.boundingBox;try{return b.bounds;}finally{b.delete();}};
export function followRibReferences(oldBodies,newBodies,input){
 const spec=structuredClone(input),failures=[],retained=[];
 for(const target of spec.targets||[spec.target]){
  const p=spec.overrides?.[target]||spec,old=oldBodies.get(target),next=newBodies.get(target);if(!old||!next)throw Error('追従する本体がありません。');if(p.followSource===false||old.serialize()===next.serialize())continue;
  const a=bounds(old),b=bounds(next),scale=a[1].map((v,i)=>(b[1][i]-b[0][i])/(v-a[0][i]));if(scale.some(v=>!Number.isFinite(v)||v<=0))throw Error('寸法変更後の範囲を確認できません。');
  const move=point=>point.map((v,i)=>b[0][i]+(v-a[0][i])*scale[i]),normal=n=>{const v=n.map((x,i)=>x/scale[i]),length=Math.hypot(...v);return v.map(x=>x/length);},faces=next.faces;let count=0;
  try{for(const slot of ribReferenceSlots(spec).filter(s=>s.target===target)){const ref=slot.ref,predicted=move(ref.point),n=normal(ref.normal),vertex=R.makeVertex(predicted),candidates=[];
    try{for(const face of faces){const query=closestCadPoints(vertex,face);if(!query.points||query.distance>Math.min(2,Math.max(.25,Math.hypot(...b[1].map((v,i)=>v-b[0][i]))*.005)))continue;let nv;try{nv=face.normalAt(query.points[1]);const actual=nv.toTuple();if(actual.reduce((s,x,i)=>s+x*n[i],0)>.85)candidates.push({distance:query.distance,point:query.points[1],normal:actual});}catch{}finally{nv?.delete();}}}finally{vertex.delete();}
    candidates.sort((a,b)=>a.distance-b.distance);if(!candidates.length||candidates[1]&&candidates[1].distance-candidates[0].distance<.05){setRibReference(spec,slot,{point:predicted,normal:n});failures.push({...slot,point:predicted});}else{setRibReference(spec,slot,candidates[0]);count++;}
   }}finally{faces.forEach(f=>f.delete());}
  if(p.levels?.length)p.levels=p.levels.map(z=>z*scale[2]);if(p.sideLevels)p.sideLevels=Object.fromEntries(Object.entries(p.sideLevels).map(([k,v])=>[k,v.map(z=>z*scale[2])]));
  if(p.manualContacts)p.manualContacts=p.manualContacts.map(c=>({...c,height:c.height*scale[2],...(c.surface!==undefined?{surface:c.surface*scale[(((p.direction||0)/90+c.side)%2)===0?0:1]}:{}),tangent:c.tangent*scale[(((p.direction||0)/90+c.side)%2)===0?1:0]}));
  if(p.heightLocks)p.heightLocks=p.heightLocks.map(c=>({...c,height:c.height*scale[2],tangent:c.tangent*scale[((c.direction/90+c.side)%2)===0?1:0]}));
  if(p.columnOrigins)p.columnOrigins=p.columnOrigins.map(o=>{const tangentScale=scale[((o.direction/90+o.side)%2)===0?1:0],radialScale=scale[((o.direction/90+o.side)%2)===0?0:1];return {...o,tangent:o.tangent*tangentScale,contacts:o.contacts.map(c=>({...c,height:c.height*scale[2],tangent:c.tangent*tangentScale,...(Number.isFinite(c.surface)?{surface:c.surface*radialScale}:{})}))};});
  const direction=p.direction||0;p.contactOverrides=(p.contactOverrides||[]).map(c=>({...c,height:c.height*scale[2],tangent:c.tangent*scale[((direction/90+c.side)%2)===0?1:0]}));
  p.referenceFollow={moved:count,from:a,to:b,note:'寸法範囲に合わせた位置候補を、変更後の面と法線で確認しました。'};if(spec.overrides?.[target]&&target===spec.target)Object.assign(spec,structuredClone(p));
 }
 const slots=ribReferenceSlots(spec);for(const slot of slots)retained.push(failures.some(f=>f.target===slot.target&&f.key===slot.key&&f.index===slot.index)?null:[slot.ref]);
 if(failures.length)throw Object.assign(Error('補強リブの接続・保護位置 '+failures.length+' か所を特定できません。「参照を選び直して変更を続ける」で赤い場所を選び直してください。'),{code:'rib-reference',retainedReferences:retained,referenceSpec:spec});
 return spec;
}
