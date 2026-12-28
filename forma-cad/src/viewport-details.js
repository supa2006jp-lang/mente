import {accelerateMeshPicking,canPreparePicking} from './mesh-picking.js';
import * as THREE from 'three';
import {cadPosition,adoptCadCoordinates} from './cad-coordinates.js';
import {installPatches} from './frames.js';
import {installRims} from './cylindrical-rim-walls.js';
import {jobWorker,versionedWorker} from './job-worker.js';
import {afterPaint} from './after-paint.js';
import {beginWork} from './work-timings.js';
import {relatedSnapshot,restoreRelated} from './related-analysis.js';
import {parallelEdges,coplanarFaces} from './solid-selection-info.js';
import {displayBudget} from './display-budget.js';
import {viewportQuery} from './viewport-persistence.js';

const makeLane=()=>jobWorker(()=>versionedWorker('viewport-analysis-worker.js'));
const analysis=makeLane(),lanes=[analysis];
const warmed=new WeakMap();
const routed=[];
export async function analyzeVerifiedPort(port,signal,capacity){
 // Share the same bounded lanes as normal jobs. Prefer the least busy one.
 let lane=0;
 for(let i=1;i<capacity;i++)if((routed[i]||0)<(routed[lane]||0))lane=i;
 routed[lane]=(routed[lane]||0)+1;
 try{
  const worker=lanes[lane]??=makeLane();
  return await worker.run(()=>({payload:{displayPort:port},transfer:[port]}),{signal});
 }finally{routed[lane]--;port.close();}
}
const count=g=>(g.index?.count??g.attributes.position.count)/3;
export function denseBody(g){return count(g)>=2048;}
function key(g){
 const p=g.attributes.position,n=g.attributes.normal,v=cadPosition(g),i=g.index;
 return [p,p.version,p.array,n,n?.version,n?.array,v,v.version,v.array,i,i?.version,i?.array,g.userData.faceGroups,g.userData.planarFaces,g.attributes.color,g.attributes.color?.array,g.attributes.color?.version];
}
function matches(g,signature){
 return !!signature&&key(g).every((item,i)=>item===signature[i]);
}
function colorInput(g){
 const attr=g.attributes.color;
 if(!attr)return {};
 if(g.userData.qrColors||g.groups.length||attr.isInterleavedBufferAttribute||attr.normalized||
    !(attr.array instanceof Float32Array)||![3,4].includes(attr.itemSize))return {colors:null};
 return {colors:attr.array,colorSize:attr.itemSize};
}
export function viewportSnapshot(g,{faceted=false,warmOnly=false}={}){
 const p=g.attributes.position,v=cadPosition(g),n=g.attributes.normal;
 if(p.isInterleavedBufferAttribute||v.isInterleavedBufferAttribute||n?.isInterleavedBufferAttribute)throw Error('interleaved');
 // These arrays back the live renderer. Use structured clone on send, never
 // transfer their buffers. Only worker-created arrays are transferred back.
 return {positions:p.array,native:v===p?null:v.array,indices:g.index?.array,
  picking:!warmOnly&&canPreparePicking(g),
  normals:warmOnly?null:n?.array,faceGroups:g.userData.faceGroups,planarFaces:g.userData.planarFaces,faceted,warmOnly,...(!warmOnly&&denseBody(g)?colorInput(g):{})};
}
export function restoreOutline(record){
 const g=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(record.positions,3));
 if(record.native)adoptCadCoordinates(g,record.native);
 g.userData.circularEdges=record.circles;g.userData.arcEdges=record.arcs;
 return g;
}
// Group requests scheduled together, before their async digests complete.
// A cold or missing item still uses its own analysis lane. Never wait for
// another frame to fill a batch or share it across document revisions.
const lookups=new WeakMap();
function lookupDetail(worker,request,options){
 const {signal}=options;
 if(!signal||signal.aborted)return;
 if(!lookups.has(signal))lookups.set(signal,new Map());
 const groups=lookups.get(signal),key=options.groupedReads?worker:null;
 let batch=groups.get(key);
 if(!batch||batch.length>=6||batch.priority!==!!options.priority){
  batch=[];
  batch.priority=!!options.priority;
  groups.set(key,batch);
  queueMicrotask(async()=>{
   if(groups.get(key)===batch)groups.delete(key);
   try{
    const rows=(await Promise.all(batch.map(async item=>{
     const query=await item.query;
     if(!query){item.resolve();return;}
     return {...item,query};
    }))).filter(Boolean);
    if(!rows.length||signal.aborted)return;
    const single=rows.length===1;
    const payload=single?{viewportQuery:rows[0].query}:{viewportQueries:rows.map(item=>item.query)};
    const result=await rows[0].worker.run(()=>({payload}),options);
    const values=single?[result]:result.viewportResults;
    if(values?.length===rows.length)rows.forEach((row,i)=>row.resolve(values[i]));
   }catch{/* The individual analysis jobs below are authoritative. */}
   finally{for(const item of batch)item.resolve();}
  });
 }
 return new Promise(resolve=>batch.push({worker,resolve,query:viewportQuery(request,signal)}));
}
async function viewportJob(worker,build,options){
 const cached=await lookupDetail(worker,build(),options);
 if(cached&&!cached.needGeometry)return cached;
 return worker.run(()=>({payload:build()}),options);
}
// Do not persist provisional data or transfer any of the live arrays.
export function smallOutlineBytes(g){
 const p=g.attributes.position,v=cadPosition(g);
 const size=p.array.byteLength+(v===p?0:v.array.byteLength)+
  (g.index?.array.byteLength||0)+(g.attributes.normal?.array.byteLength||0);
 return size<=512*1024?size:0;
}
export async function prepareSmallDetails(tasks,signal,lane,onError,worker=lanes[lane]??=makeLane()){
 const pending=[];
 await displayBudget.wait(signal,tasks[0]?.priority===-1);
 for(const task of tasks){
  if(signal.aborted)return;
  try{if(task.cached())continue;}
  catch(error){onError(error);continue;}
  const g=task.mesh.geometry;
  pending.push({task,g,signature:key(g)});
 }
 if(!pending.length)return;
 let rows;
 try{
  const response=await worker.run(()=>({payload:{smallOutlines:pending.map(({g})=>
   viewportSnapshot(g))}}),{signal,priority:true});
  if(response?.smallOutlines?.length===pending.length)rows=response.smallOutlines;
 }catch{/* Keep offline, unsupported and failed workers on the exact local path. */}
 await displayBudget.wait(signal,tasks[0]?.priority===-1);
 for(const [i,{task,g,signature}] of pending.entries()){
  if(signal.aborted)return;
  if(task.mesh.geometry!==g)continue;
  try{task.run(lane,matches(g,signature)?rows?.[i]:null);}
  catch(error){onError(error);}
 }
}

export async function prepareDetail(g,faceted,signal,lane=0,groupedReads=false){
 const end=beginWork('辺と基準点の準備'),signature=key(g);
 try{
  const result=await viewportJob(lanes[lane]??=makeLane(),()=>viewportSnapshot(g,{faceted}),{signal,priority:true,groupedReads});
  if(signal.aborted||!matches(g,signature)){end('cancelled');return null;}
  end('done',result.reused?'辺と基準点を再利用':undefined);return result;
 }catch{
  end(signal.aborted?'cancelled':'error');
  return null; // Local fallback for offline and unsupported workers.
 }
}
export async function queryRelated(ctx,kind,signal){
 const parallel=kind==='parallel',mesh=ctx.meshes.get(ctx.ids[0]);
 const local=()=>parallel?parallelEdges(mesh,ctx.edges[0]):coplanarFaces(ctx);
 if(signal?.aborted)return [];
 const cost=parallel?(mesh?.children[0]?.geometry?.attributes.position?.count||0)
  :ctx.available.reduce((sum,id)=>sum+(ctx.meshes.get(id)?.visible?count(ctx.meshes.get(id).geometry):0),0);
 if(typeof Worker==='undefined'||(cost<1024&&(parallel||ctx.available.length<32)))return local();
 try{
  const rows=await analysis.run(()=>({payload:{related:relatedSnapshot(ctx,kind)}}),{signal,priority:true});
  return signal?.aborted?[]:restoreRelated(ctx,kind,rows);
 }catch(error){
  if(signal?.aborted)return [];
  if(error.workerResponse)throw error;
  return local();
 }
}
const pending=new WeakMap();
export const waitingForSelection=geometry=>pending.get(geometry);
export function warmSelection(meshes,signal,detailsReady,getPriority){
 if(signal.aborted||typeof Worker==='undefined')return;
 const items=[...meshes.values()].filter(m=>{
  const g=m.geometry;
  return m.visible&&count(g)>=256&&count(g)<=40000&&!g.userData.faceGroups?.length&&
   !matches(g,warmed.get(g));
 });
 if(!items.length)return;
 // The camera may still be fitted or rotated after the initial solids are
 // mounted. Use the live camera when the worker can actually start.
 const painted=new Promise(resolve=>afterPaint(resolve));
 const tasks=Promise.all([painted,detailsReady]).then(()=>{
  if(signal.aborted)return;
  const priority=getPriority?.();
  const order=items.filter(m=>m.visible&&m.userData.renderDetailReady)
   .map(mesh=>({mesh,score:priority?.(mesh)??0}))
   .sort((a,b)=>a.score-b.score||count(b.mesh.geometry)-count(a.mesh.geometry));
  return new Map(order.slice(0,6).map(({mesh})=>[mesh,analyze(mesh)]));
 });
 for(const mesh of items){
  const g=mesh.geometry,job={signal};
  job.done=tasks.then(work=>work?.get(mesh)).catch(()=>{}).finally(()=>{
   if(pending.get(g)===job)pending.delete(g);
  });
  pending.set(g,job);
 }
 async function analyze(mesh){
  const g=mesh.geometry;
  if(signal.aborted||!mesh.userData.renderDetailReady)return;
  // Coordinate recovery can replace the temporary Float32 positions with
  // native doubles. Start on the final geometry so the result stays valid.
  if(mesh.userData.drawingCoordinatesReady)await mesh.userData.drawingCoordinatesReady;
  if(signal.aborted||mesh.geometry!==g||!mesh.visible||matches(g,warmed.get(g)))return;
  const signature=key(g);
  let end;
  try{
   end=beginWork('面と円筒の事前解析');
   const result=await viewportJob(analysis,()=>viewportSnapshot(g,{warmOnly:true}),{signal});
   if(!signal.aborted&&mesh.geometry===g&&matches(g,signature)){
    installPatches(g,result.patches);
    installRims(g,result.rims);
    warmed.set(g,signature);
    end('done',result.reused?'面と円筒の解析を再利用':undefined);
   }else end?.('cancelled');
  }catch{
   end?.(signal.aborted?'cancelled':'error');
   // A pick still computes the exact answer when the warm-up is unavailable.
  }
 }
}

export function prepareDrawIndex(mesh,signal,install,fromDetail=null){
 const g=mesh.geometry;
 if(typeof Worker==='undefined'||!denseBody(g)||!canPreparePicking(g))return false;
 const signature=key(g);
 // Editing has already produced the precise outline. Build only its spatial
 // index and the optional draw level, preserving immediate full-mesh picks.
 afterPaint(async()=>{
  const current=()=>!signal.aborted&&mesh.geometry===g&&matches(g,signature);
  if(!current())return;
  try{
   // A translated or mirrored outline can become available before its own
   // detail job starts. The previous load may already have saved this body's
   // exact index together with its outline. Reuse only the index and level.
   const {level,picking}=await viewportJob(analysis,()=>fromDetail&&!g.attributes.color?
    {...viewportSnapshot(g,fromDetail),drawOnly:true,indexFromDetail:true}:{
    drawOnly:true,picking:!g.boundsTree,positions:g.attributes.position.array,
    indices:g.index?.array,normals:g.attributes.normal?.array,...colorInput(g)
   },{signal});
   await displayBudget.wait(signal);
   if(!current())return;
   accelerateMeshPicking(mesh,picking);
   if(level)install(mesh,level);
  }catch{if(current())accelerateMeshPicking(mesh);}
 });
 return true;
}
