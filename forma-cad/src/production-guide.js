import {savedProduction,partCodes,setProduction} from './production-records.js';
import {planGuide} from './trial-guide-plan.js';

// A change hint only. It is never used to validate CAD or to skip rebuilding.
export function partSignature(part){
 let h=2166136261;
 for(const list of [part.vertices,part.triangles]){
  for(let i=0;i<list.length;i++)h=Math.imul(h^Math.round(list[i]*10000),16777619);
 }
 return [part.vertices.length,part.triangles.length,h>>>0].join('-');
}
export function resumeGuide(parts,records=savedProduction()){
 const numbers=partCodes(parts.map(p=>p.id),records.numbers),guide=records.guide;
 const previous=new Map(guide?.steps.map((v,i)=>[v.id,{...v,i}])||[]);
 const fresh=new Map(parts.map(p=>[p.id,partSignature(p)]));
 const order=planGuide(parts).map(item=>{
  const old=previous.get(item.id),signature=fresh.get(item.id);
  const restored=old?{ja:old.ja,en:old.en,direction:old.direction,noteJa:old.noteJa,noteEn:old.noteEn}:{};
  return {...item,...restored,signature,code:numbers.get(item.id),review:!!guide&&old?.signature!==signature};
 });
 order.sort((a,b)=>(previous.get(a.id)?.i??Infinity)-(previous.get(b.id)?.i??Infinity));
 const include=new Set(order.filter(p=>previous.get(p.id)?.included!==false).map(p=>p.id));
 if(!include.size)for(const p of order)include.add(p.id);
 const missing=[...previous.keys()].filter(id=>!fresh.has(id));
 return {order,include,numbers,missing};
}
export function saveGuide(title,order,include,numbers){
 const steps=order.map(({id,direction,ja,en,noteJa,noteEn,signature,code})=>{
  numbers.set(id,code);
  return {id,direction,ja,en,noteJa,noteEn,signature,included:include.has(id)};
 });
 setProduction({numbers:[...numbers].map(([id,code])=>({id,code})),guide:{title,steps}});
}
