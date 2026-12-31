import {inspectRange} from './organic-pose-range.js';
import {fixedFigure} from './organic-statue.js';
import {binaryTriangles} from './stl-binary.js';
import {Box3} from 'three';
import {footLock} from './organic-planted.js';
import {inspectTravel} from './organic-pose-travel.js';
import {sweepPose} from './organic-pose-sweep.js';

let parts,feet,task;
self.onmessage=async({data})=>{
 const {id,kind}=data;
 task=id;
 try{
  if(kind==='start'){
   parts=data.parts;
   for(const p of parts)p.box=new Box3().setFromArray(p.vertices);
   feet=footLock(parts);
  }else if(kind==='cast'){
   const {makeFigure}=await import('./organic-figure-output.js');
   const result=await makeFigure(data.parts,data.pose,data.options,stage=>postMessage({stage}));
   postMessage({figure:result},result.data?[result.data.buffer]:[]);
  }else if(kind==='print'){
   const figure=await fixedFigure(data.parts,data.pose,stage=>postMessage({stage}));
   const output=binaryTriangles([figure]).buffer;
   postMessage({output},[output]);
  }else if(kind==='stop'||kind==='travel'||kind==='range'){
   let last=performance.now();
   const sweep=kind==='range'?inspectRange(parts,data.pose):kind==='travel'?inspectTravel(parts,data.poses,feet,data.weights,undefined,data.payload):sweepPose(parts,data.from,data.to,feet);
   while(task===id){
    const result=sweep.next();
    if(result.done){postMessage({id,result:result.value});return;}
    if(performance.now()-last>=45){
     postMessage({id,progress:Math.round(result.value.progress*100)});
     await new Promise(resolve=>setTimeout(resolve,0));
     last=performance.now();
    }
   }
  }
 }catch(e){if(task===id)postMessage({id,error:e.message||'姿勢を確認できませんでした。'});}
};
