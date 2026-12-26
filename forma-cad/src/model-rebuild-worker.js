import {legacyDisplayRecords,legacyTransfers} from './legacy-display-records.js';

self.onmessage=({data})=>{
 try{
  const records=legacyDisplayRecords(data.spec);
  self.postMessage({id:data.id,result:{records}},legacyTransfers(records));
 }catch(error){self.postMessage({id:data.id,error:error.message||String(error)});}
};
