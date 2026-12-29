import {motionSettings} from './part-workshop.js';
import {motionSamples} from './motion-sampling.js';
import {inspectAssemblyClearances} from './assembly-contact.js';
import {refineMotion} from './motion-refinement.js';
import {solidBounds} from './trial-geometry.js';

export function inspectPinch(bodies,spec,onProgress){
 const {moving,wire,amount,gap}=spec;
 if(!bodies.has(wire)||moving===wire||!Number.isFinite(gap)||gap<0||gap>100)throw Error('配線、ふた、すき間を確認してください。');
 const p=motionSettings({...spec,targets:[moving],min:Math.min(0,amount),max:Math.max(0,amount),value:0},bodies);
 const values=motionSamples(p),stock=bodies.get(moving),fixed=bodies.get(wire);
 const [a,b]=solidBounds(stock);
 const radius=Math.hypot(...a.map((x,i)=>Math.max(Math.abs(x-p.pivot[i]),Math.abs(b[i]-p.pivot[i]))));
 let count=0,retained=0;
 function evaluate(value){
  onProgress?.({stage:'挟み込みを確認中　'+(++count)+' 位置目'});
  const test=stock.clone();
  let body;
  try{
   body=p.motion==='rotate'?test.rotate(value,p.pivot,p.axisVector):test.translate(p.axisVector.map(n=>n*value));
   const ids=[moving,wire],pair=new Map([[moving,body],[wire,fixed]]);
   const inspection=inspectAssemblyClearances(ids,pair,{gapLimit:1e10,preview:false});
   const r=inspection.rows[0];
   if(!inspection.complete||!r||r.status==='unknown')return {value,complete:false,status:'unknown'};
   // Keep a small sample of actual common solids, never an approximate box.
   let highlight;
   if(r.status==='interference'&&retained<360000){
    const overlap=body.intersect(fixed);
    try{
     const {vertices,triangles}=overlap.mesh({tolerance:.05,angularTolerance:.12});
     if(triangles.length&&triangles.length<150000){
      retained+=triangles.length;highlight={vertices,triangles};
     }
    }finally{overlap.delete();}
   }
   return {...r,highlight,value,complete:true,motionDistanceLower:Math.max(0,r.distance-gap)};
  }finally{(body||test).delete();}
 }
 const adaptive=refineMotion(values.map(evaluate),evaluate,{tolerance:.25,maxChecks:20,
  travelBound:v=>p.motion==='rotate'?radius*Math.abs(v)*Math.PI/180:Math.abs(v)});
 const rows=adaptive.rows.sort((a,b)=>(a.value-b.value)*Math.sign(amount));
 return {rows,unresolved:adaptive.unresolved,checks:count};
}
