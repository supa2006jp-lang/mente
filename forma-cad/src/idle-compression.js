// Optional work only. Limit extra memory to models and devices on which
// the worker can keep a useful archive. Never use these estimates to save.
export function canPrepareArchive(features,device=globalThis.navigator){
 if(!Array.isArray(features)||!features.length||(device?.hardwareConcurrency||1)<4||
    (device?.deviceMemory??4)<8||device?.connection?.saveData)return false;
 const limit=(device.deviceMemory>=16?320:160)*1024*1024;
 let bytes=0;
 for(const f of features){
  for(const o of (f.cadResult||f).outputs||[]){
   bytes+=(o.brep?.length||0)+(o.triangles?.length||0)*6+
    ((o.vertices?.length||0)+(o.normals?.length||0))*15;
   if(bytes>limit)return false;
  }
 }
 return bytes>=4*1024*1024;
}

export async function runIdleSteps(steps,signal){
 let start=performance.now();
 for(;;){
  signal.throwIfAborted();
  const step=steps.next();
  if(step.done)return step.value;
  if(performance.now()-start<6)continue;
  if(globalThis.scheduler?.postTask)await globalThis.scheduler.postTask(()=>{},{priority:'background',signal});
  else await new Promise(resolve=>setTimeout(resolve,0));
  start=performance.now();
 }
}

// This controller owns a *hint*, never a file or a save result. An explicit
// save always takes a fresh snapshot and goes through the normal equality
// checks. A model change can stop speculative work but never a real save.
export function createIdleCompression({ready,prepare,report=()=>{},delay=6000,target=globalThis}){
 let timer,idle,active,stamp,expires;
 function disarm(){
  clearTimeout(timer);timer=undefined;
  if(idle!==undefined)target.cancelIdleCallback?.(idle);
  idle=undefined;
 }
 function cancel(){
  disarm();
  clearTimeout(expires);
  stamp=undefined;
  const task=active;
  active=undefined;
  task?.controller.abort();
  report('');
 }
 function start(){
  idle=undefined;
  if(!stamp)return;
  if(!ready()){arm();return;}
  const task=active={controller:new AbortController()};
  report('preparing');
  task.done=Promise.resolve().then(()=>prepare(task.controller.signal)).catch(()=>false).then(success=>{
   if(active!==task)return;
   active=undefined;
   report(success?'ready':'');
   if(success)expires=setTimeout(()=>report(''),45000);
  });
 }
 function arm(){
  disarm();
  timer=setTimeout(()=>{
   timer=undefined;
   if(target.requestIdleCallback)idle=target.requestIdleCallback(start);
   else start();
  },delay);
 }
 function schedule(...key){
  if(stamp&&stamp.length===key.length&&stamp.every((item,i)=>item===key[i]))return;
  cancel();stamp=key;arm();
 }
 function touch(){
  if(timer!==undefined||idle!==undefined)arm();
 }
 function foreground(light){
  disarm();
  if(light&&active)return active.done;
  if(active)cancel();
 }
 return {schedule,touch,cancel,foreground};
}
