import {finishedHeight} from './organic-balance.js';
import {canScale,previewSize,setPreviewSize} from './organic-beginner.js';

export function lockInfo(s){
 const item=s.sizeLock;
 return canScale(s)&&item&&[0,1,2].includes(item.axis)&&Number.isFinite(item.mm)&&item.mm>0?item:null;
}
// Fit the measured preview rather than an estimate of the control cage.
// The best iteration includes the actual sampled mesh and the matching
// editable parameters. No history entries or print operations are issued.
export async function fitPreview(s,data,recompute,active=()=>true){
 const lock=lockInfo(s);
 if(!lock)return {s,data};
 const {axis,mm}=lock;
 const complete=axis===2&&lock.complete===true;
 let best={s,data,error:Infinity},model=s;
 for(let i=0;i<=(complete?6:3);i++){
  const size=previewSize(data.outputs);
  if(!size||!active())break;
  const current=complete?finishedHeight(size,data.info):size[axis];
  const error=Math.abs(current-mm);
  if(error<best.error)best={s:model,data,error};
  if(error<=.015||i===(complete?6:3))break;
  const next=structuredClone(model);
  try{setPreviewSize(next,size,axis,complete?size[axis]+mm-current:mm);data=await recompute(next);}
  catch(e){if(!active()||e.name==='AbortError')throw e;break;}
  model=next;
 }
 return best;
}
