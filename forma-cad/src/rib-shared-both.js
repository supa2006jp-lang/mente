import * as R from 'replicad';
import {cutBothWallWindows} from './rib-both-windows.js';
import {makeSharedRib} from './reinforcement-rib-shared.js';
import {makeReinforcementRib} from './reinforcement-rib.js';
import {fuseSolids} from './solid-fuse.js';
const bounds=s=>{const b=s.boundingBox;try{return b.bounds;}finally{b.delete();}};
const volume=s=>Math.abs(R.measureVolume(s));
export function makeBothSidesRib(bodies,input,onProgress){
 const ids=input.targets,sides=[0,1].map(side=>ids.filter(id=>input.wallSides[id]===side));
 if(sides.some(s=>!s.length)||sides.flat().length!==ids.length)throw Error('共有壁の両側に部品を配置してください。');
 const owned=[],keep=s=>(owned.push(s),s),parts=[],aids=[];let joined;
 try{
  for(const [side,targets]of sides.entries()){
   const direction=(input.direction+side*180)%360,spec={...input,sharedWallStyle:input.sharedWallStyle==='steppedWindows'?'stepped':input.sharedWallStyle,direction,targets,target:targets[0],sides:1,supportLayout:'shared',cacheAid:true,previewRib:false};
   const members=new Map(targets.map(id=>[id,bodies.get(id)]));
   const r=targets.length>1?makeSharedRib(members,spec,onProgress):makeReinforcementRib(members.get(targets[0]),{...spec,...input.overrides?.[targets[0]],direction},new Map(),onProgress);
   if(r.parts){for(const p of r.parts)keep(p.shape);parts.push(...r.analysis.parts);}else{keep(r.shape);parts.push({target:targets[0],analysis:r.analysis});}
   aids.push(keep(R.deserializeShape(r.aidBrep).asShape3D()));
  }
  let aid=keep(fuseSolids(aids,{onProgress}));
  const canonical=ids.map(id=>bounds(keep(bodies.get(id).clone().rotate(-input.direction,[0,0,0],[0,0,1])))),inner=Math.max(...sides[0].map(id=>canonical[ids.indexOf(id)][1][0]))+input.gap,right=Math.min(...sides[1].map(id=>canonical[ids.indexOf(id)][0][0]))-input.gap-input.wallThickness;
  if(Math.abs(inner-right)>.01)throw Error('両側の壁の位置が一致しません。再配置してください。');
  const y0=Math.min(...canonical.map(b=>b[0][1]))-1,y1=Math.max(...canonical.map(b=>b[1][1]))+1,top=Math.max(...parts.map(p=>p.analysis.printStages.wallTop)),full=keep(R.makeBox([inner,y0,0],[inner+input.wallThickness,y1,top]).rotate(input.direction,[0,0,0],[0,0,1])),baseline=keep(fuseSolids([aid,full],{onProgress}));
  let windowDetails=[];
  if(input.sharedWallStyle==='steppedWindows'){const result=cutBothWallWindows({aid,input,parts,inner,y0,y1,keep,onProgress});aid=result.aid;windowDetails=result.windows;}
  const savedVolume=Math.max(0,volume(baseline)-volume(aid));
  for(const part of parts){const own=aids[sides[0].includes(part.target)?0:1],body=bodies.get(part.target),expected=keep(own.intersect(body)),actual=keep(aid.intersect(body));if(Math.abs(volume(actual)-volume(expected))>Math.max(.002,volume(expected)*.002))throw Error('反対側の接続または共有壁が部品に食い込みます。');}
  joined=fuseSolids([...ids.map(id=>bodies.get(id)),aid],{onProgress});const solids=joined.solids;try{if(solids.length!==1)throw Error('両側の部品と共有壁を一体に接続できませんでした。');}finally{solids.forEach(s=>s.delete());}
  const issues=parts.flatMap(p=>p.analysis.checks.issues.map(i=>({...i,target:p.target,code:p.target+':'+i.code})));issues.push({code:'shared-both-sides',severity:'warning',message:'共有壁の両側から接続しています。接続を切断して壁に沿う方向へ外します。揺れ止め性能は試し刷りで確認してください。'});
  const analysis={parts,contacts:parts.reduce((n,p)=>n+p.analysis.contacts,0),contactDetails:parts.flatMap(p=>p.analysis.contactDetails),materialVolume:volume(joined)-ids.reduce((n,id)=>n+volume(bodies.get(id)),0),sourceBounds:bounds(joined),aidBounds:bounds(aid),savedVolume,windowCount:windowDetails.length,windowDetails,windowCountUnknown:false,wallSteps:[],shared:{targets:ids,bothSides:true,oneBody:true},checks:{issues,errors:issues.filter(i=>i.severity==='error').length,warnings:issues.filter(i=>i.severity==='warning').length}};
  const result={shape:joined,aidBrep:aid.serialize(),analysis};joined=null;return result;
 }finally{joined?.delete();owned.reverse().forEach(s=>s.delete());}
}
