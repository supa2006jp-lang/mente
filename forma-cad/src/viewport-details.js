import * as THREE from 'three';
import {cadPosition,retainCadCoordinates} from './cad-coordinates.js';
import {installPatches} from './frames.js';
import {installRims} from './cylindrical-rim-walls.js';
import {jobWorker,versionedWorker} from './job-worker.js';
import {afterPaint} from './after-paint.js';
import {beginWork} from './work-timings.js';
import {relatedSnapshot,restoreRelated} from './related-analysis.js';
import {parallelEdges,coplanarFaces} from './solid-selection-info.js';

const analysis=jobWorker(()=>versionedWorker('viewport-analysis-worker.js'));
const warmed=new WeakMap();
const count=g=>(g.index?.count??g.attributes.position.count)/3;
export function denseBody(g){return count(g)>=2048;}
function key(g){
 const p=g.attributes.position,n=g.attributes.normal,v=cadPosition(g),i=g.index;
 return [p,p.version,p.array,n,n?.version,n?.array,v,v.version,v.array,i,i?.version,i?.array,g.userData.faceGroups,g.userData.planarFaces];
}
function matches(g,signature){
 return !!signature&&key(g).every((item,i)=>item===signature[i]);
}
export function viewportSnapshot(g,{faceted=false,warmOnly=false}={}){
 const p=g.attributes.position,v=cadPosition(g),n=g.attributes.normal;
 if(p.isInterleavedBufferAttribute||v.isInterleavedBufferAttribute||n?.isInterleavedBufferAttribute)throw Error('interleaved');
 // These arrays back the live renderer. Use structured clone on send, never
 // transfer their buffers. Only worker-created arrays are transferred back.
 return {positions:p.array,native:v===p?null:v.array,indices:g.index?.array,
  normals:warmOnly?null:n?.array,faceGroups:g.userData.faceGroups,planarFaces:g.userData.planarFaces,faceted,warmOnly};
}
export function restoreOutline(record){
 const g=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(record.positions,3));
 if(record.native)retainCadCoordinates(g,record.native);
 g.userData.circularEdges=record.circles;g.userData.arcEdges=record.arcs;
 return g;
}
export async function prepareDetail(g,faceted,signal){
 const end=beginWork('辺と基準点の準備'),signature=key(g);
 try{
  const result=await analysis.run(()=>({payload:viewportSnapshot(g,{faceted})}),{signal,priority:true});
  if(signal.aborted||!matches(g,signature)){end('cancelled');return null;}
  end();return result;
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
export function warmSelection(meshes,signal,detailsReady){
 if(signal.aborted||typeof Worker==='undefined')return;
 const items=[...meshes.values()].filter(m=>{
  const g=m.geometry;
  return m.visible&&count(g)>=256&&count(g)<=40000&&!g.userData.faceGroups?.length&&
   !matches(g,warmed.get(g));
 }).sort((a,b)=>count(b.geometry)-count(a.geometry)).slice(0,6);
 if(!items.length)return;
 const painted=new Promise(resolve=>afterPaint(resolve));
 for(const mesh of items){
  const g=mesh.geometry;
  const ready=async()=>{
   await painted;
   if(detailsReady)await detailsReady;
   if(signal.aborted||!mesh.userData.renderDetailReady)return;
   // Coordinate recovery can replace the temporary Float32 positions with
   // native doubles. Start on the final geometry so the result stays valid.
   if(mesh.userData.drawingCoordinatesReady)await mesh.userData.drawingCoordinatesReady;
   if(signal.aborted||mesh.geometry!==g||!mesh.visible||matches(g,warmed.get(g)))return;
   const signature=key(g);
   let end;
   try{
    const result=await analysis.run(()=>{
     end=beginWork('面と円筒の事前解析');
     return {payload:viewportSnapshot(g,{warmOnly:true})};
    },{signal});
    if(!signal.aborted&&mesh.geometry===g&&matches(g,signature)){
     installPatches(g,result.patches);
     installRims(g,result.rims);
     warmed.set(g,signature);
     end();
    }else end?.('cancelled');
   }catch{
    end?.(signal.aborted?'cancelled':'error');
    // A pick still computes the exact answer when the warm-up is unavailable.
   }
  };
  const job={signal};
  job.done=ready().catch(()=>{}).finally(()=>{if(pending.get(g)===job)pending.delete(g);});
  pending.set(g,job);
 }
}
