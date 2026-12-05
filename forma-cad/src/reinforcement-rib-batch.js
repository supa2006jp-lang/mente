import {individualHeightLocks} from './rib-height-locks.js';
import {makeSharedRib} from './reinforcement-rib-shared.js';
import {cachedRib} from './reinforcement-rib-cache.js';
import {makeReinforcementRib} from './reinforcement-rib.js';
export function prepareRibBatch(bodies,spec,onProgress){
 if(spec.supportLayout==='shared'&&spec.targets?.length===1){const target=spec.targets[0];if(!bodies.has(target))throw Error('補強する部品がありません。');const r=makeReinforcementRib(bodies.get(target),{...spec,...spec.overrides?.[target],target,sides:1},bodies,onProgress);return {parts:[{target,...r}],analysis:r.analysis,remove:[]};}
 if(spec.supportLayout==='shared')return makeSharedRib(bodies,spec,onProgress);
 const ids=spec.targets||[spec.target];
 if(!Array.isArray(ids)||!ids.length||ids.length>20||new Set(ids).size!==ids.length||ids.some(id=>typeof id!=='string'||!bodies.has(id)))throw Error('補強対象は存在する部品を1～20個選択してください。');
 const started=performance.now(),parts=[],live=new Map(bodies);
 try{for(const [i,target]of ids.entries()){
  onProgress?.({stage:'補強リブを一括作成しています',current:i+1,total:ids.length});
  const input={...spec,...spec.overrides?.[target],target,heightLocks:individualHeightLocks(spec,target),targets:undefined,overrides:undefined,gcodeReview:undefined};let result,last;
  for(const direction of [...new Set([input.direction??0,...(spec.autoDirection?[0,90,180,270]:[])])]){try{result=cachedRib(bodies.get(target),{...input,direction},live,p=>makeReinforcementRib(bodies.get(target),p,live,onProgress));break;}catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;last=e;}}
  if(!result)throw Error(target+'：'+last.message);parts.push({target,...result});live.set(target,result.shape);
 }
 const analyses=parts.map(p=>p.analysis),issues=analyses.flatMap((a,i)=>a.checks.issues.map(v=>({...v,code:parts.length>1?parts[i].target+':'+v.code:v.code,target:parts[i].target}))),materialVolume=analyses.reduce((s,a)=>s+a.materialVolume,0),solidWallVolume=analyses.reduce((s,a)=>s+a.solidWallVolume,0);
 const analysis=parts.length===1?analyses[0]:{parts:parts.map(p=>({target:p.target,analysis:p.analysis})),levels:analyses.flatMap(a=>a.levels),contacts:analyses.reduce((s,a)=>s+a.contacts,0),materialVolume,solidWallVolume,savedPercent:100*(1-materialVolume/solidWallVolume),wallStyle:analyses.some(a=>a.wallStyle==='windows')?'windows':'solid',windowCount:analyses.reduce((s,a)=>s+a.windowCount,0),checks:{issues,errors:issues.filter(i=>i.severity==='error').length,warnings:issues.filter(i=>i.severity==='warning').length}};
 if(spec.previewRib)analysis.previewPerformance={reused:parts.filter(p=>p.cacheHit).length,computed:parts.filter(p=>!p.cacheHit).length,milliseconds:Math.round(performance.now()-started)};
 return {parts,analysis};
 }catch(e){parts.forEach(p=>p.shape.delete());throw e;}
}
