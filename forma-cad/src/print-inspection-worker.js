import {PrintInspectionCache} from './print-inspection-cache.js';
const cache=new PrintInspectionCache();
import {inspectPrintOutputs} from './print-inspection-core.js';
self.onmessage=async({data})=>{try{const result=await inspectPrintOutputs(data.outputs,{...data.options,cache,onProgress:p=>self.postMessage({progress:p}),onPart:(id,report)=>self.postMessage({part:{id,report}})});self.postMessage({result});}catch(e){self.postMessage({error:e.message});}};
