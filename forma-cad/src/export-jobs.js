import {exportGeometrySender} from './export-geometry-cache.js';
import {featureEnabled} from './feature-switches.js';
import {memoryPressure} from './display-budget.js';
import {jobWorker,versionedWorker} from './job-worker.js';
import {exportPacket,readInspectionPacket} from './export-transfer.js';
import {measureWork} from './work-timings.js';

const geometry=exportGeometrySender();
const client=jobWorker(()=>versionedWorker('export-io-worker.js'),{timeout:240000,idle:90000});
export function canOffload(parts,background=false){
 return typeof window!=='undefined'&&typeof Worker==='function'&&
  (background||parts.length>=12||parts.reduce((sum,p)=>sum+(p.triangles?.length||0)+(p.brep?.length||0)/10,0)>=6000);
}
export function exportWork(label,action,payload,local,isCurrent=()=>true,background=false){
 return measureWork(label,async()=>{
  if(!canOffload(payload.parts,background))return local();
  const abort=new AbortController();
  const check=()=>{
   if(!isCurrent())throw Object.assign(Error('モデルが変更されたため出力を中止しました。'),{code:'cancelled'});
  };
  check();
  const timer=setInterval(()=>{if(!isCurrent())abort.abort();},100);
  try{
   let memo;
   const run=allowed=>client.run(()=>{
    memo=allowed&&action!=='plate-zip'&&featureEnabled('exportReuse')&&!memoryPressure()?geometry.begin():undefined;
    return exportPacket({action,...payload},memo);
   },{signal:abort.signal});
   let result=await run(true);
   if(result?.needExportGeometry){
    // The worker can expire between a check and a save. Rebuild from the
    // editor's still-owned arrays once, with no dependency on old handles.
    geometry.clear();check();
    result=await run(false);
   }
   if(result?.storedGeometry){
    memo.acknowledge(result.storedGeometry);
    result=result.exportResult;
   }
   if(action==='index')await readInspectionPacket(result);
   check();
   return result;
  }catch(e){
   check();
   if(e.workerResponse||e.code==='cancelled')throw e;
   return local();
  }finally{clearInterval(timer);}
 });
}
