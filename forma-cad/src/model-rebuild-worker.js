import {calculationVersion} from './calculation-version.js';
import {legacyTransfers} from './legacy-display-records.js';
import {prepareDisplayJob} from './display-job.js';
import {persistedJob} from './legacy-persistence.js';
import {optionalStore} from './display-store.js';

let latest;
function sendCheckpoints(id,queue){
 if(id!==latest||!queue.length)return;
 // Yield between records so a new file or cancellation supersedes the rest.
 setTimeout(()=>{
  if(id!==latest)return;
  try{
   const row=queue.shift()();
   if(row)self.postMessage({id,checkpoint:row},legacyTransfers([row]));
  }catch{/* A missing undo shortcut is rebuilt from the untouched history. */}
  sendCheckpoints(id,queue);
 },0);
}
self.onmessage=async({data:{id,spec}})=>{
 latest=id;
 try{
  const disk=spec.persist?await optionalStore(()=>persistedJob(spec.features,calculationVersion)):null;
  const restored=disk&&await optionalStore(disk.restore);
  const {current,queue}=prepareDisplayJob(spec,restored);
  // Only the visible bodies go to disk. Prefixes never block presentation
  // or consume the browser's persistent budget.
  const reuse=restored?'reused':disk&&await optionalStore(active=>disk.save(current,active))?'stored':null;
  self.postMessage({id,result:{records:current,reuse}},legacyTransfers(current));
  sendCheckpoints(id,queue);
 }catch(error){self.postMessage({id,error:error.message||String(error)});}
};
