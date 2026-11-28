export function createSculptComputeClient({factory=()=>{const url=new URL('sculpt-worker.js',document.baseURI),app=document.querySelector('script[src*="app.js"]');if(app?.src)url.search=new URL(app.src).search;return new Worker(url,{type:'module'});}}={}){
 let worker=null,serial=0;const jobs=new Map();
 function cancel(){worker?.terminate();worker=null;for(const job of jobs.values())job.reject(new DOMException('計算を中止しました。','AbortError'));jobs.clear();}
 function run(input,onProgress=()=>{}){return new Promise((resolve,reject)=>{try{if(!worker){worker=factory();worker.onmessage=({data})=>{const job=jobs.get(data.id);if(!job)return;if(data.progress){job.progress(data.progress);return;}jobs.delete(data.id);data.error?job.reject(Error(data.error)):job.resolve(data.result);};worker.onerror=()=>{const pending=[...jobs.values()];jobs.clear();worker?.terminate();worker=null;for(const job of pending)job.reject(Error('スカルプトの計算を開始できません。ページを更新して再試行してください。'));};}const id=++serial;jobs.set(id,{resolve,reject,progress:onProgress});worker.postMessage({id,input});}catch(e){reject(e);}});}
 return {run,cancel,dispose:cancel};
}
