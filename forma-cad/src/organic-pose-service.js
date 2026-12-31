import {inspectRange} from './organic-pose-range.js';
import {assetUrl} from './asset-url.js';
import {sweepPose} from './organic-pose-sweep.js';
import {inspectTravel} from './organic-pose-travel.js';

export const packParts=parts=>parts.map(({id,name,key,vertices,triangles,joint,owner,base,pin,inlay,normal,origin,fit,main,materialColor})=>
 ({id,name,key,vertices,triangles,joint,owner,base,pin,inlay,normal,origin,fit,main,materialColor}));

// Serialize the neutral mesh once. Keep it in the worker between drags,
// including the per-part BVHs and the last stationary contact results.
export function poseService(parts,feet,progress,apply,error){
 let worker,token=0,inFlight=false,offline=false,latest,frame=0;
 function deliver(id,data){
  if(id!==token||!inFlight)return;
  if(data.progress!=null){latest.progress(data.progress);return;}
  inFlight=false;
  if(data.error)latest.error(data.error);
  else latest.apply(data.result);
 }
 function local(id,request){
  const work=request.kind==='range'?inspectRange(parts,request.pose):request.kind==='travel'?inspectTravel(parts,request.poses,feet,request.weights,undefined,request.payload):sweepPose(parts,request.from,request.to,feet);
  function advance(){
   frame=0;const start=performance.now();
   try{
    while(id===token&&inFlight){
     const row=work.next();
     if(row.done){deliver(id,{result:row.value});return;}
     if(performance.now()-start>15){
      deliver(id,{progress:Math.round(row.value.progress*100)});
      frame=requestAnimationFrame(advance);return;
     }
    }
   }catch(e){deliver(id,{error:e.message});}
  }
  advance();
 }
 const setup=()=>{
  worker=new Worker(assetUrl('organic-pose-worker.js'),{type:'module'});
  worker.onerror=e=>{
   e.preventDefault();worker.terminate();worker=null;offline=true;
   if(inFlight)local(token,latest.request);
  };
  worker.onmessage=({data})=>deliver(data.id,data);
  worker.postMessage({id:token,kind:'start',parts:packParts(parts)});
 };
 function send(request,callbacks){
  cancel();
  latest={request,...callbacks};
  if(!worker&&!offline)try{setup();}catch{offline=true;worker?.terminate();worker=null;}
  inFlight=true;const id=++token;
  if(worker)worker.postMessage({...request,id});
  else local(id,request);
 }
 function cancel(){
  if(inFlight){token++;worker?.postMessage({kind:'cancel',id:token});}
  inFlight=false;if(frame)cancelAnimationFrame(frame);frame=0;
 }
 const run=(from,to)=>send({kind:'stop',from,to},{progress,apply,error});
 const travel=(poses,weights,callbacks,payload)=>send({kind:'travel',poses,weights,payload},callbacks);
 const range=(pose,callbacks)=>send({kind:'range',pose},callbacks);
 return {run,travel,range,pending:()=>inFlight,cancel,dispose(){cancel();worker?.terminate();worker=null;}};
}
