import {ribSurfaceSampler} from './rib-context-geometry.js';
import {ribTransferAction,commonRibLayerStep} from './rib-transfer-actions.js';

// A bounded, read-only search. The caller validates each yielded plan in the CAD
// worker before presenting it; finding a candidate never changes the project.
export function ribHeightCandidates(args,helpers){
 const {input,analysis,history,selected}=args,action=args.action.action;
 if(!action||!['editContacts','batchMove','pasteColumn'].includes(action.type))throw Error('高さを変更する操作を選んでください。');
 const field=action.type==='pasteColumn'?'offset':'delta',requested=action[field]??0;
 if(!Number.isFinite(requested)||Math.abs(requested)>2000)throw Error('移動量を数値で指定してください。');
 const targets=[...new Set((action.type==='pasteColumn'?[selected]:action.contacts||[selected]).map(c=>c.target))],profiles=targets.map(id=>helpers.partData(input,analysis,id).p),step=commonRibLayerStep(profiles)||.1;
 return {history,range:10,step,*candidates(){
  const sampler=ribSurfaceSampler(history,input);
  try{for(let i=1;i*step<=10+1e-6;i++)for(const direction of [1,-1]){
   const offset=Number((i*step*direction).toFixed(6)),candidate={...action,[field]:Number((requested+offset).toFixed(6))};
   try{const change=ribTransferAction({...args,action:candidate},{...helpers,sampler});yield {...change,action:candidate,direction,offset};}catch(error){if(!error.plan&&!/0以外|2000/.test(error.message))throw error;}
  }}finally{sampler.dispose();}
 }};
}
