import * as R from 'replicad';
import {printSupportExportMesh} from './print-support-export-mesh.js';
import {planSupportRemovalOrder} from './print-support-removal-order.js';
import {supportShapeBounds as bounds} from './print-support-solid-groups.js';
import {separateSupport} from './print-support-breaks.js';

function positions([a,b],ribs,width){
 const planes=[];
 for(const axis of [0,1]){
  const centers=[...new Set(ribs.filter(r=>!r.angle&&r.axis===axis).map(r=>r.center))].sort((a,b)=>a-b);
  const gaps=centers.slice(1).map((x,i)=>(x+centers[i])/2);
  const mid=(a[axis]+b[axis])/2;
  const nearest=at=>gaps.length?gaps.reduce((x,y)=>Math.abs(at-x)<=Math.abs(at-y)?x:y):at;
  const cut=at=>({axis,at:Number(nearest(at).toFixed(4)),width});
  if(b[axis]-a[axis]<width+3)continue;
  const step=(b[axis]-a[axis])/6;
  planes.push({main:[cut(mid)],pair:[cut(mid-step),cut(mid+step)],priority:gaps.length});
 }
 planes.sort((x,y)=>y.priority-x.priority);
 return [...planes.map(row=>row.main),...planes.map(row=>row.pair).filter(([a,b])=>b.at-a.at>width+2),
  ...(planes.length===2?[[...planes[0].main,...planes[1].main]]:[])];
}

// Evaluate the specified kerf on the finished BRep, retaining the uncut
// support as the baseline. Other sections are obstacles until removed.
export function proposeSupportCuts({brep,obstacles,ribs,width=.6,bedZ=0,available=16},onProgress){
 if(!Array.isArray(ribs)||!ribs.length||!Array.isArray(obstacles)||!obstacles.length||typeof brep!=='string'||
  !Number.isFinite(width)||width<.4||width>3||!Number.isFinite(bedZ)||!Number.isInteger(available)||available<1||available>16)
  throw Error('精密プレビューと切り幅（0.4〜3 mm）、分割の残り枠を確認してください');
 const body=R.deserializeShape(brep).asShape3D(),active=ribs.filter(r=>!r.excluded);
 let examined=0;
 function evaluate(shape,cuts){
  const solids=shape.solids;
  try{
   if(!solids.length||solids.length>32||solids.length+obstacles.length>101)
    throw Error('分割対象が多いため下面を絞ってください');
   const ids=new Set(obstacles.map(o=>o.id));
   const parts=solids.map((solid,i)=>{
    let id='split-'+(i+1);while(ids.has(id))id='_'+id;ids.add(id);
    if(cuts.length&&R.measureVolume(solid)<.1)throw Error('細片が残る分割です');
    return {...printSupportExportMesh(solid),id,number:i+1};
   });
   const order=planSupportRemovalOrder(parts,obstacles,onProgress,true);
   return {parts,cuts,...order,examined};
  }finally{solids.forEach(s=>s.delete());}
 }
 try{
  const baseline=evaluate(body,[]);
  if(!baseline.remaining.length)return {...baseline,alreadyClear:true};
  const choices=positions(bounds(body),active,width);
  for(const cuts of choices){
   if(cuts.length>available)continue;
   examined++;
   onProgress?.({stage:'実際に切り分けて26方向を検査中（'+examined+' / '+choices.length+'）'});
   let divided;
   try{
    divided=separateSupport(body,cuts,[],{bedZ,previewRibs:active},onProgress).shape;
    const result=evaluate(divided,cuts);
    if(result.parts.length>baseline.parts.length&&!result.remaining.length)return result;
   }catch(e){if(e instanceof WebAssembly.RuntimeError||e.code==='cancelled')throw e;}
   finally{divided?.delete();}
  }
  return {...baseline,examined};
 }finally{body.delete();}
}
