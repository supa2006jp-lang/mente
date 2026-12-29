import {featureReads,featureWrites} from './history-impact.js';
import {allExtrusionTargets} from './extrusion-targets.js';
import {cancelledCadJob} from './cad-steps.js';
import {precisionPreviewMode} from './precision-preview-mode.js';

export function capacity({cores=2,memory=4,hidden=false,busy=0,slow=false}={}){
 if(hidden||slow||cores<5||memory<4)return 1;
 return Math.max(1,(cores>=10&&memory>=8?3:2)-Math.min(2,busy));
}
export const jobTypes=new Set(['thread','shell','split','coilJoint','enclose','fillet','chamfer','join','sphere','coil','pull','pipe','move','rectangular','mirror','circular','revolve','loft']);
const independent=new Set(['thread','shell','split','coilJoint','enclose','fillet','chamfer','join','sphere','coil','pull','pipe','move','rectangular','mirror']);
const relation=f=>[...featureReads(f),f.gridSourceBodyId,...(f.overlapTargets||[])].filter(Boolean);
// Only these commands are known to depend exclusively on explicit inputs.
// Global searches and legacy histories fall back to full-document identity.
export function operationInputs(features,spec){
 if(!independent.has(spec?.type)||spec.sourceRibs?.length||spec.editingId)return features;
 if(spec.type==='join'&&(!spec.target||!spec.other&&!spec.others?.length))return features;
 if(spec.type==='split'&&!['XY','XZ','YZ'].includes(spec.plane)&&!spec.splitFrame)return features;
 const ids=new Set(relation({spec}));
 if(spec.plane&&features.some(f=>f.id===spec.plane))ids.add(spec.plane);
 if(spec.mirrorFace?.bodyId)ids.add(spec.mirrorFace.bodyId);
 if(!ids.size&&!['sphere','coil'].includes(spec.type))return features;
 const needed=new Set();
 for(let i=features.length-1;i>=0;i--){
  const f=features[i];
  if(f.spec?.type==='linkedCopy'||allExtrusionTargets(f))return features;
  const writes=featureWrites(f);
  if(!ids.has(f.id)&&![...writes].some(id=>ids.has(id)))continue;
  if(f.untilSolid||f.barrier||f.overlapOnly||f.faceBatch||f.holesOnly||f.thinSourceFill&&f.mode==='thin'||f.region?.overlapSource||f.spec?.type==='enclose'&&!f.spec.boxMode&&!f.spec.hinge)return features;
  needed.add(f);
  for(const id of [...writes,...relation(f)])ids.add(id);
 }
 return features.filter(f=>needed.has(f));
}
const omitData=(key,value)=>['outputs','cadResult','analysis','preview','brep'].includes(key)?undefined:value;
export function inputGuard(source,spec){
 const refs=operationInputs(source,spec),keys=refs.map(f=>JSON.stringify(f,omitData));
 const ids=refs.map(f=>f.id);
 const outputs=refs.map(f=>(f.cadResult||f).outputs?.map(o=>[o.id,o.brep,o.vertices,o.triangles])||[]);
 return features=>{
  const current=operationInputs(features,spec);
  if(ids.length!==current.length)return false;
  return current.every((f,i)=>{
   if(f.id!==ids[i]||JSON.stringify(f,omitData)!==keys[i])return false;
   const values=(f.cadResult||f).outputs||[];
   return values.length===outputs[i].length&&values.every((o,j)=>{
    const [id,brep,v,t]=outputs[i][j];
    return id===o.id&&brep===o.brep&&(brep||v===o.vertices&&t===o.triangles);
   });
  });
 };
}

function weight(value,limit,visited=new Set()){
 if(typeof value==='string')return value.length*2;
 if(!value||typeof value!=='object'||visited.has(value))return 8;
 if(ArrayBuffer.isView(value)||value instanceof ArrayBuffer)return value.byteLength;
 if(Array.isArray(value)&&typeof value[0]==='number')return value.length*8;
 visited.add(value);
 let n=128;
 for(const child of Object.values(value)){n+=weight(child,limit-n,visited);if(n>limit)break;}
 return n;
}
export class DesignCompute{
 constructor(hardware=globalThis.navigator||{}){
  this.cores=hardware.hardwareConcurrency||2;this.memory=hardware.deviceMemory||4;
  this.clients=new Map();this.times=new Map();this.queue=[];this.working=0;this.history=[];
  this.budget=(this.memory<4?5:this.memory<8?16:32)*1024*1024;
  this.hits=0;this.skipped=0;this.lastInput=0;this.burst=0;
 }
 get limit(){
  return capacity({cores:this.cores,memory:this.memory,hidden:globalThis.document?.hidden,
   busy:Math.max(0,this.clients.size-this.working),slow:(this.slowUntil||0)>Date.now()});
 }
 activity(e){
  if(e.state==='started'){this.clients.set(e.client,e.id);return;}
  if(!['completed','error','cancelled'].includes(e.state)||this.clients.get(e.client)!==e.id)return;
  this.clients.delete(e.client);
  const op=e.spec?.type==='preview'?e.spec.operation:e.spec;
  if(e.started&&op?.type&&e.state==='completed'){
   const ms=Math.max(0,Date.now()-e.started),prior=this.times.get(op.type)??ms;
   this.times.set(op.type,.65*prior+.35*ms);
   if(ms>4000)this.slowUntil=Date.now()+8000;
  }
  queueMicrotask(()=>this.pump());
 }
 delay(type){
  const now=Date.now();this.burst=now-this.lastInput<210?this.burst+1:0;this.lastInput=now;
  const heavy=(this.times.get(type)||0)>1200;
  return Math.min(680,(heavy?360:this.limit===1?260:150)+Math.min(5,this.burst)*65);
 }
 run(task,{latest=()=>true,signal,priority=0}={}){
  return new Promise((resolve,reject)=>{
   const queued={task,latest,signal,priority,resolve,reject};
   this.queue.push(queued);this.queue.sort((a,b)=>b.priority-a.priority);
   queued.abort=()=>this.pump();signal?.addEventListener('abort',queued.abort,{once:true});
   this.pump();
  });
 }
 pump(){
  for(const item of [...this.queue]){
   if(item.signal?.aborted||!item.latest()){
    this.queue.splice(this.queue.indexOf(item),1);item.signal?.removeEventListener('abort',item.abort);
    this.skipped++;item.reject(cancelledCadJob());continue;
   }
   if(this.working>=this.limit)continue;
   this.queue.splice(this.queue.indexOf(item),1);item.signal?.removeEventListener('abort',item.abort);this.working++;
   Promise.resolve().then(()=>{
    if(item.signal?.aborted||!item.latest())throw cancelledCadJob();
    return item.task();
   }).then(item.resolve,item.reject).finally(()=>{this.working--;this.pump();});
  }
 }
 clear(){this.history.length=0;this.pump();}
 async preview(source,spec,task,latest,{manual=false,editing=false,onReuse}={}){
  // Only complete results are retained. Coils own native, partially built
  // shapes in the worker and still use the specialized cache there.
  const cacheable=!manual&&!editing&&spec.type!=='coilJoint'&&precisionPreviewMode()!=='manual';
  const key=cacheable?JSON.stringify(spec):null;
  if(cacheable&&key.length<=131072){
   const index=this.history.findIndex(i=>i.key===key&&i.valid(source));
   if(index>=0&&latest()){
    const [entry]=this.history.splice(index,1);this.history.unshift(entry);
    this.hits++;onReuse?.();return structuredClone(entry.value);
   }
  }
  const value=await this.run(task,{latest,priority:2});
  if(!latest())throw cancelledCadJob();
  if(cacheable&&key.length<=131072&&value?.outputs?.length&&!value.analysis?.partialFillet){
   // Count the model inputs held by the validity check, as well as the
   // output copy. Never pin a large imported assembly for a small preview.
   const bytes=weight(value,this.budget)+key.length*2;
   const cost=bytes>this.budget?bytes:bytes+weight(operationInputs(source,spec),this.budget-bytes);
   if(cost<=this.budget){
    const valid=inputGuard(source,spec);
    this.history.unshift({key,valid,value:structuredClone(value),bytes:cost});
    let used=0;
    this.history=this.history.filter((item,i)=>i<4&&(used+=item.bytes)<=this.budget);
   }
  }
  return value;
 }
}
export const designCompute=new DesignCompute();
