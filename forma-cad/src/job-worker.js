import {assetUrl} from './asset-url.js';
// One active message per worker. Queued payloads are built only when needed,
// and cancelling the active job cannot detach or invalidate another job.
export function jobWorker(create,{timeout=60000,idle=30000}={}){
 let active,worker,releaseTimer,deadline,serial=0;
 const queue=[];
 function release(){
  clearTimeout(releaseTimer);
  worker?.terminate();worker=null;
 }
 function finish(job,error,value){
  if(active!==job)return;
  clearTimeout(deadline);
  active=null;
  job.signal?.removeEventListener('abort',job.abort);
  if(error)job.reject(error);else job.resolve(value);
  dispatch();
 }
 function fail(job,error){
  if(active!==job)return;
  release();finish(job,error);
 }
 function dispatch(){
  if(active)return;
  clearTimeout(releaseTimer);
  if(!queue.length){
   if(worker)releaseTimer=setTimeout(release,idle);
   return;
  }
  const job=active=queue.shift();
  try{
   if(!worker){
    const w=worker=create();
    w.onmessage=({data})=>{
     if(w!==worker||!active||data.id!==active.id)return;
     if(data.error)finish(active,Object.assign(Error(data.error),{code:data.code,workerResponse:true}));
     else finish(active,null,data.result);
    };
    w.onerror=event=>{
     if(w===worker&&active){
      event.preventDefault?.();
      fail(active,Error(event.message||'バックグラウンド処理を開始できませんでした'));
     }
    };
    w.onmessageerror=()=>{if(w===worker&&active)fail(active,Error('処理結果を読み込めませんでした'));};
   }
   deadline=setTimeout(()=>fail(job,Error('処理時間の上限を超えました')),timeout);
   const data=job.prepare();
   worker.postMessage({id:job.id,payload:data.payload},data.transfer||[]);
  }catch(error){fail(job,error);}
 }
 function run(prepare,{signal,priority=false}={}){
  return new Promise((resolve,reject)=>{
   const job={id:++serial,prepare,signal,resolve,reject};
   job.abort=()=>{
    const error=signal.reason||new DOMException('キャンセル','AbortError');
    if(active===job)fail(job,error);
    else{
     const i=queue.indexOf(job);
     if(i>=0)queue.splice(i,1);
     reject(error);
    }
   };
   if(signal?.aborted){job.abort();return;}
   signal?.addEventListener('abort',job.abort,{once:true});
   if(priority)queue.unshift(job);else queue.push(job);
   dispatch();
  });
 }
 return {run};
}

export function versionedWorker(name,source=import.meta.url){
 const entry=assetUrl(name,source);
 return new Worker(entry,{type:'module'});
}
