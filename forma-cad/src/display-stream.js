import {liveCadOutputs} from './project-display-data.js';
import {restoreLoadedBuffers} from './document-transfer.js';
import {runDetailQueue,detailConcurrency} from './detail-queue.js';

// Once unpacked, the final receipt can use the very same editor arrays.
// Keys are private to the request and cannot be looked up by body id.
const unpacked=new WeakMap();
export const streamedMesh=packet=>unpacked.get(packet);

// Early packets are optional. They may arrive out of order or twice if a
// child fails and is retried. Bind only live slots of this opening, and
// never let a speculative result write into another edit or another file.
export function createDisplayStream(features,{eligible=()=>true}={}){
 const slots=new Map(),bodies=new Map(),queue=[];
 for(const item of liveCadOutputs(features)){
  if(!eligible(item.output.id))continue;
  slots.set(item.featureIndex+':'+item.outputIndex,item.output);
 }
 let active,stopped=false,signal,apply,shown=0,held=0;
 const progress=()=>({shown,held});
 function schedule(run,bytes){
  // Keep only the task that is in flight. Do not retain the raw progress
  // packets in the queue after installation.
  const task={bytes,run(lane){
   const work=run;
   run=null;
   return work(lane);
  }};
  queue.push(task);
  // Coalesce arrivals in the same turn and drain later arrivals after each batch.
  if(!active)active=Promise.resolve().then(pump);
 }
 async function pump(){
  try{
   while(queue.length&&!stopped&&!signal.aborted){
    const batch=queue.splice(0);
    await runDetailQueue(batch,{signal,order(){},progress(){},onError(){}});
   }
  }finally{active=null;}
 }
 function release(item){
  if(!item.waiting||item.done)return;
  item.waiting=false;
  schedule(item.task.run,item.task.bytes);
 }
 function demand(){
  if(stopped||signal.aborted)return;
  for(const item of bodies.values())release(item);
 }
 return {
  // Give the nearest dense sources early edges, even on a slow device.
  // All other meshes remain raycastable at full resolution while waiting.
  register(id,task,install){
   const waiting=!!task.bytes;
   if(waiting)held++;
   bodies.set(id,{task,install,waiting});
   return waiting;
  },
  bind(options){
   signal=options.signal;apply=options.apply;
   // Wait for fit() before choosing the most useful provisional mesh. The
   // input file order can change without any change to the centre of view.
   if(options.priority){
    const closest=[...bodies.values()].filter(i=>i.waiting)
     .map(item=>({item,score:options.priority(item.task.mesh)})).sort((a,b)=>a.score-b.score);
    // Two adjacent parts can swap priority after a small edit changes fit.
    // Leave one lane free for the first verified packet on larger devices.
    for(const {item} of closest.slice(0,Math.min(2,detailConcurrency()))){held--;release(item);}
   }
   globalThis.addEventListener?.('pointerdown',demand,{once:true,capture:true});
   globalThis.addEventListener?.('keydown',demand,{once:true,capture:true});
  },
  accept({featureIndex,outputIndex,mesh,receipt}){
   if(stopped||signal.aborted)return;
   const output=slots.get(featureIndex+':'+outputIndex),item=output&&bodies.get(output.id);
   if(!item||item.received)return;
   item.received=true;
   if(!mesh){release(item);return;}
   const bytes=mesh.vertices?.byteLength+mesh.triangles?.byteLength+mesh.normals?.byteLength;
   if(!Number.isFinite(bytes)){release(item);return;}
   schedule(async lane=>{
    const data={faceGroups:mesh.faceGroups,planarFaces:mesh.planarFaces};
    try{
     await restoreLoadedBuffers(['vertices','triangles','normals'].map(k=>[data,k,mesh[k]]));
     if(stopped||signal.aborted)return;
     if(receipt){
      unpacked.set(mesh,data);
      // The inbox retains only this lookup handle until the final receipt.
      delete mesh.vertices;delete mesh.triangles;delete mesh.normals;
     }
     const record={featureIndex,outputIndex,mesh:data};
     const installed=await item.install(data,lane,commit=>!stopped&&!signal.aborted&&apply(record,commit));
     if(installed){item.done=true;shown++;}
    }catch{/* The authoritative result below handles any skipped packet. */}
   },bytes*2);
  },
  async settle({fallback=false}={}){
   if(fallback)demand();
   while(active)await active;
   return progress();
  },
  close(){
   stopped=true;queue.length=0;slots.clear();bodies.clear();
   globalThis.removeEventListener?.('pointerdown',demand,true);
   globalThis.removeEventListener?.('keydown',demand,true);
  },
  progress
 };
}
