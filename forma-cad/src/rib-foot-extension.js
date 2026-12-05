import {footShapeClearance} from './rib-foot-clearance.js';
import {footStability,bedContactPoints} from './rib-foot-stability.js';
import {economyFootLengths} from './rib-foot-economy.js';
import {rankFootAlternatives} from './rib-foot-alternatives.js';
import {supportAssessment} from './rib-support-polygon.js';
import * as R from 'replicad';
import {fuseSolids} from './solid-fuse.js';
import {plateKeepouts} from './rib-layout-keepouts.js';
import {ribBedFootprint} from './reinforcement-rib-surface-check.js';
import {footSpace,footDirections,footDirectionNames} from './rib-foot-space.js';
const bounds=s=>{const b=s.boundingBox;try{return b.bounds;}finally{b.delete();}};
const volume=s=>Math.abs(R.measureVolume(s));
export const freeFootLength=(point,d,p)=>footSpace(point,d,p).length;
export function extendRibFoot(aid,blockers,p,onProgress,onDirection=()=>{},onAssessment=()=>{}){
 const height=p.rib.footThickness,width=Math.max(4,p.rib.footWidth,p.rib.lineWidth*3),root=Math.max(2,width*.6);
 const box=bounds(aid),center=[0,1].map(i=>(box[0][i]+box[1][i])/2),mesh=aid.mesh({tolerance:.15,angularTolerance:.3}),unique=new Map();
 for(let i=0;i<mesh.vertices.length;i+=3){const [x,y,z]=mesh.vertices.slice(i,i+3);if(Math.abs(z)<1e-5)unique.set(x.toFixed(4)+','+y.toFixed(4),[x,y]);}
 const points=[...unique.values()],clearance=footShapeClearance(blockers,{width,height,root});
 const assessment=footStability(aid,p.supportShapes,p),compact=a=>{const {points,...rest}=a;return rest;},reportAssessment=()=>onAssessment({before:compact(assessment),after:compact(result?footStability(result,p.supportShapes,p):assessment)});
 const economy=p.footEconomy?economyFootLengths(points,p.footExtensionLength,assessment,width,root):null;
 const limits={length:p.footExtensionLength,width,height,root,bed:p.bed,margin:p.margin+(p.brimWidth||0),...clearance,keepouts:plateKeepouts(p,p.plateIndex||0),keepoutClearance:p.brimWidth||0},shapes=[],extensions=[],reports=[];let result=null;
 function candidates(directionIndex,length){
  const d=footDirections[directionIndex],project=v=>v[0]*d[0]+v[1]*d[1],tangent=v=>-v[0]*d[1]+v[1]*d[0],edge=Math.max(...points.map(project));
  return points.filter(v=>edge-project(v)<width*1.5).sort((a,b)=>project(b)-project(a)||Math.abs(tangent(a)-tangent(center))-Math.abs(tangent(b)-tangent(center))).slice(0,12)
   .map(point=>({point,direction:d,directionIndex,...footSpace(point,d,{...limits,length})})).sort((a,b)=>b.length-a.length);
 }
 function extend(directionIndex,requestedLength,choices,alternative=false,replaces=[]){
  const d=footDirections[directionIndex],setting=p.directionLengths?.[directionIndex];
  let report={directionIndex,direction:d,name:footDirectionNames[directionIndex],length:0,requestedLength,setting,status:'blocked',reason:choices[0]?.reason||'root',obstruction:choices[0]?.obstruction,point:choices[0]?.point||center,width,height};
  for(const c of choices.filter(c=>c.length>=1)){
   onProgress?.({stage:alternative?'別方向の足場と接合を確認しています':'空き方向の足場と接合を確認しています'});
   let shape=R.makeBox([-root,-width/2,0],[c.length,width/2,height]).rotate(Math.atan2(d[1],d[0])*180/Math.PI,[0,0,0],[0,0,1]).translate([...c.point,0]),hit,joined;
   try{
    hit=aid.intersect(shape);if(volume(hit)<width*height*.6)continue;
    joined=fuseSolids([result||aid,shape],{onProgress});
    const solids=joined.solids,oldSolids=(result||aid).solids;let connected;
    try{connected=solids.length===oldSolids.length;}finally{solids.forEach(s=>s.delete());oldSolids.forEach(s=>s.delete());}
    if(!connected)continue;
    const added=volume(joined)-volume(result||aid);if(added<width*height*.5)continue;
    result?.delete();result=joined;joined=null;shapes.push(shape);shape=null;
    report={directionIndex,direction:d,name:footDirectionNames[directionIndex],point:c.point,end:c.point.map((v,i)=>v+d[i]*c.length),length:c.length,requestedLength,setting,width,height,obstruction:c.obstruction,addedVolume:added,status:c.length<requestedLength-.01?'shortened':'extended',reason:c.reason||(alternative?'alternative':setting!=null&&setting<p.footExtensionLength?'user':economy&&setting==null?'economy':null),...(alternative?{alternative:true,replaces:[...replaces]}:{})};extensions.push(report);break;
   }finally{shape?.delete();hit?.delete();joined?.delete();}
  }
  if(report.status==='blocked'&&choices.some(c=>c.length>=1))report.reason='root';
  reports[directionIndex]=report;return report.length>=1;
 }
 try{
  for(const [directionIndex,d]of footDirections.entries()){
   const setting=p.directionLengths?.[directionIndex],requestedLength=Math.min(p.footExtensionLength,setting??economy?.[directionIndex]??p.footExtensionLength);
   if(!Number.isFinite(requestedLength)||requestedLength<0||requestedLength>30||requestedLength>0&&requestedLength<1)throw Error('足場の方向別延長が不正です。');
   if(requestedLength===0){reports[directionIndex]={directionIndex,direction:d,name:footDirectionNames[directionIndex],length:0,requestedLength,setting,status:setting===0?'disabled':'skipped',reason:setting===0?'disabled':'economy',point:candidates(directionIndex,0)[0]?.point||center,width,height};continue;}
   extend(directionIndex,requestedLength,candidates(directionIndex,requestedLength));
  }
  const replaces=reports.filter(r=>r.setting==null&&economy?.[r.directionIndex]>0&&['blocked','shortened'].includes(r.status)).map(r=>r.directionIndex);
  if(replaces.length){
   // Only automatic, unused directions are eligible. Manual OFF/limits always win.
   const tried=new Set(reports.filter(r=>r.setting!=null||r.requestedLength>0).map(r=>r.directionIndex));
   for(let step=0;step<8&&extensions.filter(e=>e.setting==null).length<4;step++){
    let actual=footStability(result||aid,p.supportShapes,p);
    if(!actual.known){const spans=[0,1].map(i=>box[1][i]-box[0][i]),desired=Math.max(...spans,Math.min(...spans)+p.footExtensionLength)/2;actual=supportAssessment(bedContactPoints(result||aid),[...center,0],desired);}
    if(!actual.known)break;
    const choices=rankFootAlternatives(footDirections.flatMap((d,index)=>tried.has(index)?[]:candidates(index,p.footExtensionLength)),actual,width,root),best=choices[0];if(!best)break;
    tried.add(best.directionIndex);const same=choices.filter(c=>c.directionIndex===best.directionIndex);extend(best.directionIndex,Math.max(...same.map(c=>c.length)),same,true,replaces);
   }
  }
  reports.forEach(onDirection);reportAssessment();if(!result)return null;
  const areaBefore=ribBedFootprint(aid,0,'rib').area,areaAfter=ribBedFootprint(result,0,'rib').area;
  const out={aid:result,shapes,extensions,volume:volume(result)-volume(aid),addedArea:Math.max(0,areaAfter-areaBefore)};result=null;return out;
 }catch(e){shapes.forEach(s=>s.delete());throw e;}finally{result?.delete();}
}
