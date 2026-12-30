import {fixedFigure} from './organic-statue.js';
import {binaryTriangles} from './stl-binary.js';
import {Box3} from 'three';
import {footLock} from './organic-planted.js';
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
  }else if(kind==='print'){
   const figure=await fixedFigure(data.parts,data.pose,stage=>postMessage({stage}));
   const output=binaryTriangles([figure]).buffer;
   postMessage({output},[output]);
  }else if(kind==='stop'){
   let last=performance.now();
   for(const sweep=sweepPose(parts,data.from,data.to,feet);task===id;){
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
