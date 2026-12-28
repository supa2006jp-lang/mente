import * as R from 'replicad';
import {BOOLEAN_TOLERANCES} from './model-precision.js';
import {hasCoilArchive} from './coil-archive.js';
import {machineCoilThread} from './coil-thread-tools.js';
import {fuseThread} from './thread-fuse.js';
import {fuseSolid} from './solid-fuse.js';
import {solidMeshComplete} from './solid-mesh.js';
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
const sweeps=new Map();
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
// Most of a joint is unchanged while tuning a lock, wall or closing
// angle. Keep only the most recent unlatched shape on each side. Keys use
// resolved local dimensions, including any automatic adjustments. Never
// put a motion result or a partially cut/fused solid into these slots.
const threadParts=new Map();
// Split edits move each threaded section by a screw transform. The exterior
// polygon must keep its orientation. Keep a pristine section from the first
// full build. Join only at the flat shoulder and outside the largest groove.
// Rotating the new bore tools too keeps their cylindrical seams aligned.
function sectionKey(side,q){
 if(q.stop||q.turns>8)return null;
 return JSON.stringify([q.radius,q.profile,q.wall,q.wire,q.pitch,q.turns,q.leftHand,q.lead,q.maleRadius,q.neckLength,
  side==='body'?q.innerRadius:[q.seam,q.pilot,q.pilotRadius,q.boreRadius,q.extension,q.gap,
   q.mouthRunout?.version]]);
}
function remount(side,q,ref,outer){
 const {split,wall,innerRadius,seam,height,neckLength,extension,pilotRadius,boreRadius}=q;
 const delta=split-ref.split,body=side==='body',tip=neckLength+extension+.1;
 const radius=pilotRadius+wall*.5,owned=[],keep=s=>(owned.push(s),s);
 const cylinder=(r,z,h)=>keep(R.makeCylinder(r,h,[0,0,z]));
 let result;
 try{
  if(!ref.section){
   const extent=q.radius+1;
   const tool=body?keep(R.makeBox([-extent,-extent,ref.split],[extent,extent,ref.split+neckLength+1])):
    cylinder(radius,ref.split+seam-.1,tip-seam+.1);
   const source=keep(R.deserializeShape(ref.source).asShape3D());
   const piece=keep(source.intersect(tool));
   if(!valid(piece))return null;
   ref.section=piece.serialize();ref.source=null;
  }
  const theta=(q.leftHand?-1:1)*360*(delta/q.pitch%1);
  const thread=keep(R.deserializeShape(ref.section).asShape3D().rotate(theta,[0,0,0],[0,0,1]).translate([0,0,delta]));
  const tool=(r,z,h)=>cylinder(r,z,h).rotate(theta,[0,0,0],[0,0,1]);
  let wallShape;
  if(body){
   const short=keep(outer(split));
   wallShape=keep(cutChecked(short,tool(innerRadius,wall,split-wall+.3),true));
  }else{
   let blank=keep(outer(height-split-seam,split+seam));
   if(q.profile&&q.closeAngle)blank=blank.rotate(q.closeAngle,[0,0,0],[0,0,1]);
   const bore=keep(cutChecked(blank,tool(boreRadius,split+seam-.1,height-wall-split-seam+.1),true));
   wallShape=keep(cutChecked(bore,tool(radius,split+seam-.1,tip-seam+.1),true));
  }
  result=wallShape.fuse(thread);
  const area=q.profile?Math.abs(q.profile.reduce((sum,[x,y],i)=>{const [u,v]=q.profile[(i+1)%q.profile.length];return sum+x*v-y*u;},0))/2:Math.PI*q.radius*q.radius;
  const expected=ref.volume+(area-Math.PI*(body?innerRadius:boreRadius)**2)*(body?delta:height-ref.height-delta);
  const got=validVolume(result);
  if(!(Math.abs(got-expected)<Math.max(1e-5,expected*1e-8)))return null;
  const faces=result.faces;
  try{if(faces.length!==ref.faces)return null;}finally{faces.forEach(f=>f.delete());}
  const out=result;result=null;return out;
 }catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;return null;}
 finally{result?.delete();owned.reverse().forEach(s=>s.delete());}
}

function sectionSource(signature,shape,q){
 if(!signature)return null;
 try{
  const source=shape.serialize();if(source.length>4*1024*1024)return null;
  const faces=shape.faces;
  try{return {signature,source,faces:faces.length,volume:R.measureVolume(shape),split:q.split,height:q.height};}
  finally{faces.forEach(face=>face.delete());}
 }catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;return null;}
}
function threadPart(side,dimensions,build,onProgress,q,outer,force){
 const ridge=side==='lid'&&q.jointLatch&&q.latchStyle==='ridge';
 const key=JSON.stringify(side==='body'?dimensions:[dimensions,q.mouthRunout,ridge]);
 const old=threadParts.get(side),state={merged:false};
 if(!force&&old?.key===key){
  onProgress?.({stage:side==='body'?'オスのコイルを再利用しています':'メスの受け溝を再利用しています'});
  return old.shape.clone();
 }

 const signature=sectionKey(side,q);
 let ref=old?.ref,shape;
 // The ridge relief strictly contains the ordinary mouth. It is safe to
 // extend a plain mouth after remounting, never to reuse it in reverse.
 if(!force&&signature&&ref?.signature===signature&&(!ref.ridge||ridge))shape=remount(side,q,ref,outer);
 const remounted=!!shape;
 if(shape)onProgress?.({stage:side==='body'?'ねじ山を移動し、本体の長さを更新しています':'受け溝を移動し、蓋の長さを更新しています',reusedSection:side});
 else{
  shape=build(state);
  ref=sectionSource(signature,shape,q);
  if(ref){ref.merged=state.merged;ref.ridge=ridge&&state.merged;}
 }
 threadParts.set(side,{key,shape,ref,remounted,merged:remounted?ref.merged&&ref.ridge===ridge:state.merged});
 old?.shape.delete();
 return shape.clone();
}

function threadedBody(q,outer,start,finish,step,onProgress,serial){
 const {split:s,wall:w,maleRadius:rm,innerRadius:ri}=q;
 let body,neck,tool;
 try{
  body=outer(s);
  neck=R.makeCylinder(rm,q.neckLength+.05,[0,0,s-.05]);
  const joined=fuseSolid(body,neck);body.delete();body=joined;neck.delete();neck=null;
  tool=R.makeCylinder(ri,s+q.neckLength-w+.1,[0,0,w]);
  const cut=cutChecked(body,tool,true);body.delete();body=cut;tool.delete();tool=null;
  const raised=machineCoilThread(body,{add:true,start,end:finish,step,onProgress,serial,validVolume,
   create:(z,span)=>helixTube(q,q.wire/2,z,span),
   single:(part,ridge)=>fuseThread(part,ridge,{requireJoined:true})});
  body.delete();body=raised;
  return body;
 }catch(e){body?.delete();throw e;}finally{neck?.delete();tool?.delete();}
}

function threadedLid(q,outer,finish,step,onProgress,serial,state){
 const {split:s,wall:w,maleRadius:rm,boreRadius:rb}=q;
 let lid,tool,cut,runout;
 try{
  // Orient only the exterior before cutting. The thread and stop remain in
  // their common closed phase, avoiding rotated periodic tool seams.
  lid=outer(q.height-s-q.seam,s+q.seam);if(q.profile&&q.closeAngle)lid=lid.rotate(q.closeAngle,[0,0,0],[0,0,1]);tool=R.makeCylinder(rb,q.height-s-q.seam-w+.1,[0,0,s+q.seam-.1]);cut=cutChecked(lid,tool,true);lid.delete();lid=cut;tool.delete();tool=null;
  if(q.stop){const cut=cutCoilStopPocket(lid,{...q,closeAngle:0},cutChecked);lid.delete();lid=cut;}
  tool=R.makeCylinder(q.pilotRadius,q.pilot+.02,[0,0,s+q.seam-.01]);cut=cutChecked(lid,tool,true);lid.delete();lid=cut;tool.delete();tool=null;
  // Extend the female path through the mouth. On opening, each male turn moves
  // downward along this same path in the lid's frame, including its end caps.
  const grooveStart=s+q.seam-q.extension,grooveEnd=finish+q.extension,pilotTop=s+q.seam+q.pilot+.01,axialReach=(q.wire/2+q.gap)/Math.sqrt(1+(q.pitch/(2*Math.PI*rm))**2);
  if(!serial)runout={...makeCoilMouthRunout(q),combined(){state.merged=true;}};
  const grooved=machineCoilThread(lid,{add:false,runout,start:grooveStart,end:grooveEnd,step,onProgress,serial,validVolume,
   create:(z,span)=>helixTube(q,q.wire/2+q.gap,z,span),
   // Sections wholly inside the pilot need not remove any material.
   required:(z,span)=>z+span+axialReach>pilotTop+1e-5,single:cutChecked});
  lid.delete();lid=grooved;
  return lid;
 }catch(e){lid?.delete();throw e;}finally{runout?.tool.delete();tool?.delete();}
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
 finished.set(plan.side,{key:plan.key,shape:part.clone()});
 old?.shape.delete();
}
function existingSide(plan,onProgress){
 const hit=finished.get(plan.side);
 if(hit?.key!==plan.key)return null;
 onProgress?.({stage:plan.side==='body'?'オスのコイルを再利用しています':'メスの受け溝を再利用しています',reusedSide:plan.side});
 return hit.shape.clone();
}
function buildSide(q,plan,onProgress,force=false){
 const {side,dimensions,start,finish,step}=plan,body=side==='body';
 const outer=(height,z=0)=>q.profile?polygonCylinder(q.profile,height,z):R.makeCylinder(q.radius,height,[0,0,z]);
 let part=threadPart(side,dimensions,state=>body?threadedBody(q,outer,start,finish,step,onProgress,force):threadedLid(q,outer,finish,step,onProgress,force,state),onProgress,q,outer,force);
 const remounted=threadParts.get(side).remounted;
 const replace=next=>{part.delete();part=next;};
 try{
  if(body&&q.stop){
   onProgress?.({stage:'締め位置の回転止めを作成しています'});
   replace(attachCoilStop(part,q));
  }
  if(q.jointLatch){
   onProgress?.({stage:q.latchStyle==='ridge'?'固定用の山と溝を作成しています':'固定用の爪と締め止めを作成しています',side});
   const tools=q.latchStyle==='ridge'?detentShapes(q):latchShapes(q);
   try{replace(lockSide(part,side,tools));}finally{disposeLockTools(tools);}
  }
  if(!body&&!threadParts.get(side).merged)replace(cutCoilMouthRunout(part,q,cutChecked));
  if(!valid(part))throw Error('接合部を正常なソリッドとして作れませんでした');
  if(remounted){
   const copy=R.deserializeShape(part.serialize()).asShape3D();
   try{if(!solidMeshComplete(copy))throw Error('接続部の面を確認できませんでした');}finally{copy.delete();}
  }
  storeSide(plan,part);
  return part;
 }catch(error){
  part.delete();
  // A joint that cannot be mounted or finished cleanly gets a full rebuild.
  if(!force&&!(error instanceof WebAssembly.RuntimeError))return buildSide(q,plan,onProgress,true);
  throw error;
 }
}
export function buildCoilLid(q,onProgress){
 const plan=sidePlan(q,'lid');
 const lid=existingSide(plan,onProgress)||buildSide(q,plan,onProgress);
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
 try{
  onProgress?.({stage:'本体と蓋の筒を作成しています'});
  body=existingSide(b,onProgress);lid=existingSide(l,onProgress);
  if((!body||!lid)&&hasCoilArchive()){
   const saved=yield {type:'coilArchiveRead',key:coilPairSignature(q),wanted:[!body,!lid]};
   if(saved){
    const first=!body&&restoredSide(saved[0],b);
    if(first)body=first;
    const second=!lid&&restoredSide(saved[1],l);
    if(second)lid=second;
    if(first||second){
     const hit=first&&second?'both':first?'body':'lid';
     storage.archived=hit==='both';
     onProgress?.({stage:hit==='both'?'ブラウザーに保存した接合部の形状を再利用しています':
      (first?'保存した本体':'保存した蓋')+'の形状を再利用しています',coilArchive:'hit',archivedSide:hit});
    }
   }
  }
  const makeBody=()=>body??=buildSide(q,b,onProgress);
  if(!lid&&typeof Worker!=='undefined'){
   const response=yield {type:'coilParts',q,makeBody};
   if(response?.key===l.key&&response.brep){
    try{
     const candidate=R.deserializeShape(response.brep).asShape3D();
     try{
      if(valid(candidate)){
       storeSide(l,candidate);lid=candidate;
       if(!q.autoFillet)storage.templates={items:[response.bodyMesh,response.mesh],pendingBody:response.pendingBody,pending:response.pendingMesh,parallel:!!response.mesh};
      }
     }
     finally{if(!lid)candidate.delete();}
    }catch{/* A malformed transfer is rebuilt from the original dimensions. */}
   }
  }
  makeBody();
  lid??=buildSide(q,l,onProgress);
  complete=true;
  return [body,lid];
 }finally{if(!complete){body?.delete();lid?.delete();}}
}
