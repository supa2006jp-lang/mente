import {refreshRibAnalysis} from './reinforcement-rib-refresh.js';
import * as R from 'replicad';
import {reinforcementRibSettings} from './reinforcement-rib-settings.js';
const entries=new Map();let bytes=0;const limit=64*1024*1024;
const bounds=s=>{const b=s.boundingBox;try{return b.bounds;}finally{b.delete();}};
function dependencies(bodies,target,region,margin){return JSON.stringify([...bodies].filter(([id,body])=>{if(id===target)return false;const b=bounds(body);return !region[0].some((x,i)=>x-margin>b[1][i]||region[1][i]+margin<b[0][i]);}).map(([id,s])=>[id,s.serialize()]).sort((a,b)=>a[0].localeCompare(b[0])));}
function key(source,input){const p=reinforcementRibSettings(input);for(const k of ['gcodeReview','id','type','targets','overrides','autoDirection','suggest','suggestHeights','previewRib','cacheAid','observations','rootMinThickness','minBedArea','stageGapLimit'])delete p[k];return source.serialize()+'\n'+JSON.stringify(Object.fromEntries(Object.entries(p).sort(([a],[b])=>a.localeCompare(b))));}
export function cachedRib(source,input,bodies,compute){
 if(!input.previewRib)return {...compute(input),cacheHit:false};
 const k=key(source,input),entry=entries.get(k),margin=input.toolCheck?Math.max(20,input.toolReach||20):.02;
 if(entry&&entry.dependencies===dependencies(bodies,input.target,entry.region,margin)){entries.delete(k);entries.set(k,entry);return {...structuredClone(entry.payload),analysis:refreshRibAnalysis(entry.payload.analysis,input),shape:R.deserializeShape(entry.brep).asShape3D(),cacheHit:true};}
 const result=compute(input),{shape,...payload}=result,brep=shape.serialize(),region=result.aidBounds,dep=dependencies(bodies,input.target,region,margin),size=(k.length+brep.length+JSON.stringify(payload).length+dep.length)*2;
 if(size<limit){if(entry){bytes-=entry.size;entries.delete(k);}entries.set(k,{brep,payload:structuredClone(payload),region,dependencies:dep,size});bytes+=size;while(bytes>limit||entries.size>12){const first=entries.keys().next().value;bytes-=entries.get(first).size;entries.delete(first);}}
 return {...result,cacheHit:false};
}
export function clearRibPreviewCache(){entries.clear();bytes=0;}
