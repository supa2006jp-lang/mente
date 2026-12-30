import {assetUrl} from './asset-url.js';
import {packParts} from './organic-pose-service.js';
import {saveStl} from './save-stl.js';
import {download} from './organic-proof.js';

export function statueFile(parts,pose,signal,progress){
 const create=()=>new Promise((resolve,reject)=>{
  if(signal.aborted)return reject(new DOMException('取消','AbortError'));
  const worker=new Worker(assetUrl('organic-pose-worker.js'),{type:'module'});
  function end(error,result){
   worker.terminate();signal.removeEventListener('abort',stop);
   if(error)reject(error);else resolve(new DataView(result));
  }
  const stop=()=>end(new DOMException('取消','AbortError'));
  signal.addEventListener('abort',stop,{once:true});
  worker.onmessage=({data})=>{
   if(data.stage){progress(data.stage);return;}
   if(data.output)end(null,data.output);
   else end(Error(data.error||'固定用STLを作成できませんでした。'));
  };
  worker.onerror=e=>{e.preventDefault();end(Error('一体化の処理を開始できませんでした。もう一度お試しください。'));};
  try{worker.postMessage({id:1,kind:'print',parts:packParts(parts),pose});}
  catch(e){end(e);}
 });
 return saveStl(create,download,{suggestedName:'FORMA-固定フィギュア.stl',isCurrent:()=>!signal.aborted});
}
