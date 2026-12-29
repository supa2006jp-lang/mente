import {checkMotion} from './part-workshop.js';
import {readSequence} from './workshop-settings.js';

// Keep completed poses in a private map. The caller still owns the originals.
export function inspectSequence(original,spec,onProgress){
 const steps=readSequence(spec.steps),bodies=new Map(original),reports=[];
 if(!steps.length)throw Error('動きを1工程以上追加してください。');
 try{
  for(const [index,step] of steps.entries()){
   if(step.targets.some(id=>!bodies.has(id)))throw Error((index+1)+' 番目に見つからない部品があります。');
   const n=Math.hypot(...step.axisVector),axis=step.axisVector.map(x=>x/n);
   const amount=step.angle??step.travel;
   const p={type:'motionRangeCheck',motion:step.motion,targets:step.targets,axisVector:axis,pivot:step.origin||[0,0,0],
    min:Math.min(amount,0),max:Math.max(amount,0),value:0,samples:spec.samples??13,refine:true,refineBudget:24,tolerance:.2};
   const result=checkMotion(bodies,p,e=>onProgress?.({stage:step.label+'　'+(e.stage||''),current:index+1,total:steps.length}));
   const rows=amount<0?result.rows.slice().reverse():result.rows;
   const hit=rows.find(r=>r.status==='interference'),unknown=rows.some(r=>!r.complete),unresolved=result.adaptive?.unresolved?.length||0;
   reports.push({count:rows.length,unknown,unresolved,first:hit?hit.value:null,
    obstacles:hit?[...new Set(hit.rows.filter(r=>r.status==='interference').map(r=>r.target))]:[]});
   for(const id of step.targets){
    const old=bodies.get(id),copy=old.clone();let shape;
    try{
     shape=step.motion==='rotate'?copy.rotate(amount,step.origin,axis):copy.translate(axis.map(v=>v*amount));
    }catch(e){copy.delete();throw e;}
    bodies.set(id,shape);
    if(old!==original.get(id))old.delete();
   }
  }
  return {reports};
 }finally{for(const [id,s] of bodies)if(s!==original.get(id))s.delete();}
}
