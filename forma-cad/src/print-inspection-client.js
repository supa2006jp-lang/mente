let worker=null,queue=Promise.resolve(),idle;
export function runPrintInspection(outputs,options,{shouldCancel,onProgress,signal}={}){
 const run=()=>new Promise((resolve,reject)=>{
  if(shouldCancel?.())return resolve(null);clearTimeout(idle);
  if(!worker){const url=new URL('./print-inspection-worker.js',import.meta.url);url.search=new URL(import.meta.url).search;worker=new Worker(url,{type:'module'});}
  const active=worker,partial={floating:[],topology:[],thin:[],overhang:[],checked:[],total:options.bodyId?1:outputs.length};let done=false;
  const finish=(result,error,terminate=false)=>{if(done)return;done=true;clearInterval(timer);signal?.removeEventListener('abort',cancel);active.onmessage=active.onerror=null;if(terminate){active.terminate();if(worker===active)worker=null;}else idle=setTimeout(()=>{if(worker===active){active.terminate();worker=null;}},30000);error?reject(error):resolve(result);};
  const cancel=()=>finish({...partial,incomplete:true,cancelled:true},null,true),timer=setInterval(()=>{if(shouldCancel?.())finish(null,null,true);},50);signal?.addEventListener('abort',cancel,{once:true});
  active.onmessage=({data})=>{if(data.progress)onProgress?.(data.progress);if(data.part){partial.checked.push(data.part.id);for(const k of ['floating','topology','thin','overhang'])partial[k].push(...data.part.report[k]);}if(data.result)finish(data.result);if(data.error)finish(null,Error(data.error),true);};active.onerror=e=>finish(null,Error(e.message||'印刷検査を実行できませんでした'),true);
  if(signal?.aborted)cancel();else active.postMessage({outputs,options});
 });const result=queue.then(run,run);queue=result.then(()=>{},()=>{});return result;
}
