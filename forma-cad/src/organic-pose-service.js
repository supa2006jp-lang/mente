import {assetUrl} from './asset-url.js';
import {stopController} from './organic-pose-sweep.js';

export const packParts=parts=>parts.map(({name,key,vertices,triangles,joint,owner,base,pin,inlay,normal,origin,fit,main})=>
 ({name,key,vertices,triangles,joint,owner,base,pin,inlay,normal,origin,fit,main}));

// Serialize the neutral mesh once. Keep it in the worker between drags,
// including the per-part BVHs and the last stationary contact results.
export function poseService(parts,feet,progress,apply,error){
 let worker,token=0,inFlight=false,offline=false,latest;
 const local=stopController(parts,feet,progress,v=>{inFlight=false;apply(v);});
 const setup=()=>{
  worker=new Worker(assetUrl('organic-pose-worker.js'),{type:'module'});
  worker.onerror=e=>{
   e.preventDefault();worker.terminate();worker=null;offline=true;
   if(inFlight)run(...latest);
  };
  worker.onmessage=({data})=>{
   if(data.id!==token)return;
   if(data.progress!=null){progress(data.progress);return;}
   inFlight=false;
   if(data.error)error(data.error);
   else apply(data.result);
  };
  worker.postMessage({id:token,kind:'start',parts:packParts(parts)});
 };
 function run(from,to){
  latest=[from,to];
  if(!worker&&!offline)try{setup();}catch{offline=true;worker?.terminate();worker=null;}
  inFlight=true;
  if(worker)worker.postMessage({id:++token,kind:'stop',from,to});
  else local.run(from,to);
 }
 function cancel(){
  if(inFlight)worker?.postMessage({kind:'cancel',id:++token});
  inFlight=false;local.cancel();
 }
 return {run,pending:()=>inFlight,cancel,dispose(){cancel();worker?.terminate();worker=null;}};
}
