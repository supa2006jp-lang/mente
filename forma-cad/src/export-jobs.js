import {jobWorker,versionedWorker} from './job-worker.js';
import {measureWork} from './work-timings.js';

const client=jobWorker(()=>versionedWorker('export-io-worker.js'),{timeout:240000,idle:90000});
export function canOffload(parts){
 return typeof window!=='undefined'&&typeof Worker==='function'&&
  (parts.length>=12||parts.reduce((sum,p)=>sum+(p.triangles?.length||0)+(p.brep?.length||0)/10,0)>=6000);
}
export function exportWork(label,action,payload,local,isCurrent=()=>true){
 return measureWork(label,async()=>{
  if(!canOffload(payload.parts))return local();
  const abort=new AbortController();
  const check=()=>{
   if(!isCurrent())throw Object.assign(Error('モデルが変更されたため出力を中止しました。'),{code:'cancelled'});
  };
  check();
  const timer=setInterval(()=>{if(!isCurrent())abort.abort();},100);
  try{
   const result=await client.run(()=>({payload:{action,...payload}}),{signal:abort.signal});
   check();
   return result;
  }catch(e){
   check();
   if(e.workerResponse||e.code==='cancelled')throw e;
   return local();
  }finally{clearInterval(timer);}
 });
}
