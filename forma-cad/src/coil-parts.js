import * as R from 'replicad';
import {BOOLEAN_TOLERANCES} from './model-precision.js';
import {hasCoilArchive} from './coil-archive.js';
import {mountSection} from './coil-sleeve.js';
import {machineCoilThread} from './coil-thread-tools.js';
import {fuseThread} from './thread-fuse.js';
import {fuseSolid} from './solid-fuse.js';
import {finishCadSteps} from './cad-steps.js';
import {cutCoilMouthRunout,makeCoilMouthRunout} from './coil-runout.js';
import {polygonCylinder} from './coil-prism.js';
import {attachCoilStop,cutCoilStopPocket} from './coil-stop.js';
import {latchShapes,latchDimensions} from './coil-latch.js';
import {detentShapes,detentDimensions} from './coil-detent.js';
import {lockSide,disposeLockTools} from './coil-lock-machining.js';

function validVolume(shape){
 const check=new (R.getOC().BRepCheck_Analyzer)(shape.wrapped,true,false),solids=shape.solids;
 try{return check.IsValid()&&solids.length===1?R.measureVolume(shape):NaN;}
 finally{check.delete();solids.forEach(s=>s.delete());}
}
export const valid=shape=>validVolume(shape)>1e-7;

function cutChecked(base,tool,requireLoss=false,clean=result=>result){
 const before=R.measureVolume(base),eps=Math.max(1e-7,before*1e-9);
 const accept=result=>{
  const after=validVolume(result);
  return after>1e-7&&after<=before+eps&&(!requireLoss||after<before-eps);
 };
 let result;try{result=clean(base.cut(tool));if(accept(result))return result;}catch{}result?.delete();
 const oc=R.getOC();for(const tolerance of BOOLEAN_TOLERANCES){const builder=new oc.BRepAlgoAPI_Cut(base.wrapped,tool.wrapped);result=null;try{builder.SetNonDestructive(true);builder.SetFuzzyValue(tolerance);builder.Build();result=clean(R.cast(builder.Shape()).asShape3D());if(accept(result))return result;}catch{}finally{builder.delete();}result?.delete();}
 throw Error('コイルの受け溝を正常に作れませんでした。太さ・ピッチ・すき間を調整してください');
}
// The sweep before phase rotation and translation is independent of the
// split position. Exact spans (including the partial final turn) are keys.
const sweeps=new Map(),sections=new Map();
function helixTube(q,sectionRadius,start,span){
 const key=JSON.stringify([q.pitch,q.leftHand,q.maleRadius,sectionRadius,span]);
 const cached=sweeps.get(key);
 const place=shape=>shape.clone().rotate((q.leftHand?-1:1)*start/q.pitch*360,[0,0,0],[0,0,1]).translate([0,0,start]);
 if(cached)return place(cached);
 const slope=(q.leftHand?-1:1)*q.pitch/(2*Math.PI),section=R.drawCircle(sectionRadius).sketchOnPlane(new R.Plane([q.maleRadius,0,0],[1,0,0],[0,q.maleRadius,slope])).wire;
 let path,shape;try{path=R.makeHelix(q.pitch,span,q.maleRadius,undefined,undefined,q.leftHand);shape=R.genericSweep(section,path,{frenet:true});sweeps.set(key,shape);
  if(sweeps.size>8){const oldest=sweeps.keys().next().value;sweeps.get(oldest).delete();sweeps.delete(oldest);}
  return place(shape);}finally{section.delete();path?.delete();}
}
function* raiseThread(body,q,start,finish,step,onProgress,serial){
  return yield* machineCoilThread(body,{add:true,start,end:finish,step,onProgress,serial,validVolume,
   create:(z,span)=>helixTube(q,q.wire/2,z,span),
   single:(part,ridge)=>fuseThread(part,ridge,{requireJoined:true})});
}
function* grooveThread(lid,q,finish,step,onProgress,serial,state){
 const {split:s,maleRadius:rm}=q;
 let runout;
 try{
  // Extend the female path through the mouth. On opening, each male turn moves
  // downward along this same path in the lid's frame, including its end caps.
  const grooveStart=s+q.seam-q.extension,grooveEnd=finish+q.extension,pilotTop=s+q.seam+q.pilot+.01,axialReach=(q.wire/2+q.gap)/Math.sqrt(1+(q.pitch/(2*Math.PI*rm))**2);
  if(!serial)runout={...makeCoilMouthRunout(q),combined(){state.merged=true;}};
  return yield* machineCoilThread(lid,{add:false,runout,start:grooveStart,end:grooveEnd,step,onProgress,serial,validVolume,
   create:(z,span)=>helixTube(q,q.wire/2+q.gap,z,span),
   // Sections wholly inside the pilot need not remove any material.
   required:(z,span)=>z+span+axialReach>pilotTop+1e-5,single:cutChecked});
 }finally{runout?.tool.delete();}
}

function* buildCoilSection(q,plan,outer,onProgress){
 const {side,start,finish,step}=plan;
 function* make(blank){
  if(side==='body')return yield* raiseThread(blank,q,start,finish,step,onProgress,false);
  const state={merged:false};
  const tube=yield* grooveThread(blank,q,finish,step,onProgress,false,state);
  if(state.merged)return tube;
  try{return cutCoilMouthRunout(tube,q,cutChecked);}finally{tube.delete();}
 }
 return yield* mountSection(q,plan,outer,{make,cut:cutChecked,validVolume,sections},onProgress);
}

function* threadedBody(q,outer,start,finish,step,onProgress,serial){
 const {split:s,wall:w,maleRadius:rm,innerRadius:ri}=q;
 let body,neck,tool;
 try{
  body=outer(s);
  neck=R.makeCylinder(rm,q.neckLength+.05,[0,0,s-.05]);
  const joined=fuseSolid(body,neck);body.delete();body=joined;neck.delete();neck=null;
  tool=R.makeCylinder(ri,s+q.neckLength-w+.1,[0,0,w]);
  const cut=cutChecked(body,tool,true);body.delete();body=cut;tool.delete();tool=null;
  const raised=yield* raiseThread(body,q,start,finish,step,onProgress,serial);
  body.delete();body=raised;
  const result=body;body=null;return result;
 }finally{body?.delete();neck?.delete();tool?.delete();}
}

function* threadedLid(q,outer,finish,step,onProgress,serial,state){
 const {split:s,wall:w,maleRadius:rm,boreRadius:rb}=q;
 let lid,tool,cut;
 try{
  // Orient only the exterior before cutting. The thread and stop remain in
  // their common closed phase, avoiding rotated periodic tool seams.
  lid=outer(q.height-s-q.seam,s+q.seam);if(q.profile&&q.closeAngle)lid=lid.rotate(q.closeAngle,[0,0,0],[0,0,1]);tool=R.makeCylinder(rb,q.height-s-q.seam-w+.1,[0,0,s+q.seam-.1]);cut=cutChecked(lid,tool,true);lid.delete();lid=cut;tool.delete();tool=null;
  if(q.stop){const cut=cutCoilStopPocket(lid,{...q,closeAngle:0},cutChecked);lid.delete();lid=cut;}
  tool=R.makeCylinder(q.pilotRadius,q.pilot+.02,[0,0,s+q.seam-.01]);cut=cutChecked(lid,tool,true);lid.delete();lid=cut;tool.delete();tool=null;
  const grooved=yield* grooveThread(lid,q,finish,step,onProgress,serial,state);
  lid.delete();lid=grooved;
  const result=lid;lid=null;return result;
 }finally{lid?.delete();tool?.delete();}
}


// Keep a finished side as well as its underlying thread. The stop setback
// only affects the male side, the mouth runout only affects the receiver.
// Coordinates here are local. A change in placement never changes the tools.
const finished=new Map();
function sidePlan(q,side){
 const {radius,profile,split,wall,maleRadius,wire,pitch,leftHand}=q;
 const start=split+q.lead+wire/2,finish=start+q.threadLength,step=pitch*.75;
 const common=[radius,profile,split,wall,maleRadius,wire,pitch,leftHand,finish,step];
 const body=side==='body';
 const dimensions=body?[...common,start,q.innerRadius,q.neckLength]:
  [...common,q.height,q.seam,profile?q.closeAngle:0,q.boreRadius,q.pilotRadius,q.pilot,q.stop,q.extension,q.gap];
 let lock=null;
 if(q.jointLatch){
  const {receiverBacking,requested,maxEngagement,stopFaceSetback,...tools}=q.latchStyle==='ridge'?detentDimensions(q):latchDimensions(q);
  lock=[q.latchStyle,tools,body?stopFaceSetback:null];
 }
 const key=JSON.stringify([dimensions,lock,body?(q.stop&&[q.stop,q.seam]):q.mouthRunout]);
 return {side,dimensions,key,start,finish,step};
}
function storeSide(plan,part){
 const old=finished.get(plan.side);
 finished.set(plan.side,{key:plan.key,shape:part.clone(),display:{}});
 old?.shape.delete();
}
function existingSide(plan,onProgress){
 const hit=finished.get(plan.side);
 if(hit?.key!==plan.key)return null;
 onProgress?.({stage:plan.side==='body'?'オスのコイルを再利用しています':'メスの受け溝を再利用しています',reusedSide:plan.side});
 return hit.shape.clone();
}
function* buildSide(q,plan,onProgress,force=false){
 const {side,start,finish,step}=plan,body=side==='body';
 const outer=(height,z=0)=>q.profile?polygonCylinder(q.profile,height,z):R.makeCylinder(q.radius,height,[0,0,z]);
 if(!force){
  try{
   const assembled=yield* buildCoilSection(q,plan,outer,onProgress);
   if(assembled){
    storeSide(plan,assembled);
    return assembled;
   }
  }catch(error){
   if(error instanceof WebAssembly.RuntimeError)throw error;
   onProgress?.({stage:'接合部を全体から加工し直しています',coilSleeveFallback:side});
  }
 }
 const state={merged:false};
 let part=body?yield* threadedBody(q,outer,start,finish,step,onProgress,force):
  yield* threadedLid(q,outer,finish,step,onProgress,force,state);
 const replace=next=>{part.delete();part=next;};
 try{
  if(body&&q.stop){
   onProgress?.({stage:'締め位置の回転止めを作成しています'});
   replace(attachCoilStop(part,q));
  }
  if(q.jointLatch){
   onProgress?.({stage:q.latchStyle==='ridge'?'固定用の山と溝を作成しています':'固定用の爪と締め止めを作成しています',side});
   const tools=q.latchStyle==='ridge'?detentShapes(q,side):latchShapes(q,side);
   try{replace(lockSide(part,side,tools));}finally{disposeLockTools(tools);}
  }
  if(!body&&!state.merged)replace(cutCoilMouthRunout(part,q,cutChecked));
  if(!valid(part))throw Error('接合部を正常なソリッドとして作れませんでした');
  storeSide(plan,part);
  return part;
 }catch(error){
  part.delete();
  // A joint that cannot be mounted or finished cleanly gets a full rebuild.
  if(!force&&!(error instanceof WebAssembly.RuntimeError))return yield* buildSide(q,plan,onProgress,true);
  throw error;
 }
}
export function buildCoilLid(q,onProgress){
 const plan=sidePlan(q,'lid');
 const lid=existingSide(plan,onProgress)||finishCadSteps(buildSide(q,plan,onProgress));
 try{return {brep:lid.serialize(),key:plan.key};}finally{lid.delete();}
}
export const coilPairSignature=q=>JSON.stringify([sidePlan(q,'body').key,sidePlan(q,'lid').key]);
function restoredSide(brep,plan){
 if(typeof brep!=='string'||brep.length<32||brep.length>2*1024*1024)return null;
 let part;
 try{
  part=R.deserializeShape(brep).asShape3D();
  if(valid(part)){
   storeSide(plan,part);
   return part;
  }
 }catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;}
 part?.delete();
 return null;
}
export function* localParts(q,onProgress,storage={}){
 const b=sidePlan(q,'body'),l=sidePlan(q,'lid');
 let body,lid,complete=false;
 const items=[],from=[];
 try{
  onProgress?.({stage:'本体と蓋の筒を作成しています'});
  body=existingSide(b,onProgress);lid=existingSide(l,onProgress);
  for(const [i,shape] of [body,lid].entries()){
   if(!shape)continue;
   items[i]=finished.get(i?'lid':'body').display.mesh;
   if(items[i])from[i]='memory';
  }
  if((!body||!lid)&&hasCoilArchive()){
   const saved=yield {type:'coilArchiveRead',key:coilPairSignature(q),wanted:[!body,!lid]};
   if(saved){
    const parts=saved.parts??saved;
    const first=!body&&restoredSide(parts[0],b);
    if(first)body=first;
    const second=!lid&&restoredSide(parts[1],l);
    if(second)lid=second;
    if(first||second){
     const hit=first&&second?'both':first?'body':'lid';
     for(const [i,shape] of [first,second].entries()){
      if(!shape)continue;
      const target=finished.get(i?'lid':'body').display;
      if(saved.meshes?.[i]){target.mesh=items[i]=saved.meshes[i];from[i]='archive';}
      if(saved.finishes?.[i])target.finish={...saved.finishes[i],source:'archive'};
     }
     // Upgrade older BREP-only rows after successful native placement.
     storage.archived=hit==='both'&&(q.autoFillet||!!(items[0]&&items[1]));
     onProgress?.({stage:hit==='both'?'ブラウザーに保存した接合部の形状を再利用しています':
      (first?'保存した本体':'保存した蓋')+'の形状を再利用しています',coilArchive:'hit',archivedSide:hit});
    }
   }
  }
  function* makeBody(){
   if(!body)body=yield* buildSide(q,b,onProgress);
   return body;
  }
  if(!lid&&typeof Worker!=='undefined'){
   const response=yield {type:'coilParts',q,makeBody,bodyMesh:items[0]};
   if(response?.key===l.key&&response.brep){
    try{
     const candidate=R.deserializeShape(response.brep).asShape3D();
     try{
      if(valid(candidate)){
       storeSide(l,candidate);lid=candidate;
       if(!q.autoFillet){
        items[0]??=response.bodyMesh;items[1]=response.mesh;
        storage.templates={pendingBody:response.pendingBody,pending:response.pendingMesh,parallel:!!response.mesh};
       }
      }
     }
     finally{if(!lid)candidate.delete();}
    }catch{/* A malformed transfer is rebuilt from the original dimensions. */}
   }
  }
  yield* makeBody();
  if(!lid)lid=yield* buildSide(q,l,onProgress);
  {
   // Store only display references, never borrow a shape handle from the
   // mutable last-side slot. A later operation may already have replaced it.
   const targets=[b,l].map(plan=>{
    const entry=finished.get(plan.side);
    return entry?.key===plan.key?entry.display:null;
   });
   storage.templates={...storage.templates,items,targets,from};
  }
  complete=true;
  return [body,lid];
 }finally{if(!complete){body?.delete();lid?.delete();}}
}
