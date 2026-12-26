import {legacyDisplayRecords,legacyTransfers} from './legacy-display-records.js';

import {persistedJob} from './legacy-persistence.js';
import {optionalStore} from './display-store.js';

self.onmessage=async({data})=>{
 try{
  const disk=data.spec.persist?await optionalStore(()=>persistedJob(data.spec.features,self.location.search)):null;
  let records=disk&&await optionalStore(disk.restore),reuse=records?'reused':null;
  if(!records){
   records=legacyDisplayRecords(data.spec);
   if(disk&&await optionalStore(()=>disk.save(records)))reuse='stored';
  }
  self.postMessage({id:data.id,result:{records,reuse}},legacyTransfers(records));
 }catch(error){self.postMessage({id:data.id,error:error.message||String(error)});}
};
