import {assetUrl} from './asset-url.js';
import {packParts} from './organic-pose-service.js';
import {saveStl} from './save-stl.js';
import {download} from './organic-proof.js';

function produce(parts,pose,signal,progress,options){
 return new Promise((resolve,reject)=>{
  if(signal.aborted)return reject(new DOMException('取消','AbortError'));
  const worker=new Worker(assetUrl('organic-pose-worker.js'),{type:'module'});
  function end(error,result){
   worker.terminate();signal.removeEventListener('abort',stop);
   if(error)reject(error);else resolve(result);
  }
  const stop=()=>end(new DOMException('取消','AbortError'));
  signal.addEventListener('abort',stop,{once:true});
  worker.onmessage=({data})=>{
   if(data.stage){progress(data.stage);return;}
   if(data.figure)end(null,data.figure);
   else if(data.output)end(null,new DataView(data.output));
   else end(Error(data.error||'固定用STLを作成できませんでした。'));
  };
  worker.onerror=e=>{e.preventDefault();end(Error('一体化の処理を開始できませんでした。もう一度お試しください。'));};
  try{worker.postMessage({id:1,kind:options?'cast':'print',parts:packParts(parts),pose,options});}
  catch(e){end(e);}
 });
}

export function inspectPrint(parts,pose,signal,progress,options){
 return produce(parts,pose,signal,progress,{...options,format:'review'});
}

export async function printFigure(parts,pose,signal,progress,options){
 const result=await produce(parts,pose,signal,progress,options);
 if(signal.aborted)return;
 const type=result.name.endsWith('.zip')?'application/zip':options.format==='3mf'?'model/3mf':'model/stl';
 download(result.data,result.name,type);
 return result;
}

export function statueFile(parts,pose,signal,progress){
 const create=()=>produce(parts,pose,signal,progress);
 return saveStl(create,download,{suggestedName:'FORMA-固定フィギュア.stl',isCurrent:()=>!signal.aborted});
}
