import {PhaseTimings,measurePhase,withPhaseTimings} from './phase-timings.js';
import {placementBatch} from './verified-placement.js';
import * as R from 'replicad';
import {verifiedCadMesh} from './verified-cad-mesh.js';
import {liveCadOutputs} from './project-display-data.js';
import {alreadyCompact} from './project-compact.js';
import {compactBrep,serializeWithoutMesh} from './cad-serialization.js';

export function displayMeasures(mesh){
 const p=mesh.vertices,t=mesh.triangles;let area=0,volume=0;
 for(let i=0;i<t.length;i+=3){const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vy=p[c+1]-p[a+1],vz=p[c+2]-p[a+2];area+=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2;volume+=(p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])+p[a+1]*(p[b+2]*p[c]-p[b]*p[c+2])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c]))/6;}
 return {area,volume};
}
export function repairProjectDisplay(features,onProgress,{prepareSave=false}={}){
 return repairDisplayEntries(liveCadOutputs(features),onProgress,{prepareSave});
}

export function prepareDisplaySave(entries,onProgress){
 const compacted=[],reduced=new Map();
 let budget=24*1024*1024,remaining=4*1024*1024;
 for(const entry of entries){
  const {brep}=entry.output;
  if(!remaining||alreadyCompact(brep))continue;
  if(!reduced.has(brep)){
   if(brep.length>budget)continue;
   budget-=brep.length;
   try{reduced.set(brep,compactBrep(brep));}catch{continue;}
  }
  const value=reduced.get(brep);
  if(!value||value.length>=brep.length||value.length>remaining)continue;
  compacted.push({featureIndex:entry.featureIndex,outputIndex:entry.outputIndex,brep:value});
  remaining-=value.length;
 }
 onProgress?.({preparedSave:compacted});
}

export function repairDisplayEntries(...args){
 const work=displaySteps(...args);
 let step=work.next();
 while(!step.done)step=work.next();
 return step.value;
}

// Let finished child lanes report while the parent is still meshing. The
// synchronous kernel entry above still drains exactly the same iterator.
export async function streamDisplayEntries(entries,onProgress,options,send){
 const work=displaySteps(entries,onProgress,options);
 let start=performance.now(),step=work.next();
 while(!step.done){
  send?.(step.value);
  if(performance.now()-start>60){
   await new Promise(resolve=>setTimeout(resolve,0));start=performance.now();
  }
  step=work.next();
 }
 return step.value;
}
function* displaySteps(entries,onProgress,{prepareSave=false,measure=false,packed=false}={}){
 const records=[],warnings=[],cache=new Map(),compacted=[],costs=[];
 const placements=placementBatch(entries);
 let remaining=4*1024*1024,placedParts=0,sharedParts=0;
 function remember(entry,brep){
  if(!brep||brep.length>=entry.output.brep.length||brep.length>remaining)return;
  compacted.push({featureIndex:entry.featureIndex,outputIndex:entry.outputIndex,brep});
  remaining-=brep.length;
 }
 if(prepareSave==='early')prepareDisplaySave(entries,onProgress);

 for(const [i,entry]of entries.entries()){
  onProgress?.({stage:'保存された面の表示を確認しています',current:i+1,total:entries.length});
  const {output,featureIndex,outputIndex}=entry,key=JSON.stringify(output.displayMesh||null);
  const before=records.length;
  try{
   // BREP strings can exceed 20 MB. Use the exact source string directly
   // instead of escaping it into a second JSON copy for the cache key.
   let shapes=cache.get(output.brep);
   if(!shapes){shapes=new Map();cache.set(output.brep,shapes);}
   let reference=shapes.get(key);
   if(!reference){
    const timer=measure?new PhaseTimings():null;
    const build=()=>{
     const shape=measurePhase('geometry',()=>R.deserializeShape(output.brep).asShape3D());
     try{
      const summary={},copy=placements&&measurePhase('inspection',()=>placements.tryMesh(entry,shape,summary));
      const mesh=copy||verifiedCadMesh(shape,output.displayMesh||undefined,{summary,sourceBrep:output.brep,packed});
      if(copy)placedParts++;
      else placements?.remember(output,shape,mesh);
      reference={mesh,measures:summary.measures??measurePhase('inspection',()=>displayMeasures(mesh))};
      shapes.set(key,reference);
      if(prepareSave==='reuse'&&remaining&&!alreadyCompact(output.brep)){
       try{reference.compact=serializeWithoutMesh(shape);}catch{/* Optional save optimization. */}
      }
     }finally{shape.delete();}
    };
    if(timer){
     withPhaseTimings(timer,build);
     const {totalMs,phases}=timer.report();
     costs.push([featureIndex,outputIndex,Math.max(.01,totalMs),phases.geometry||0,phases.display||0,phases.inspection||0]);
    }else build();
   }else sharedParts++;
   if(reference.compact)remember(entry,reference.compact);
   const actual=entry.measures??displayMeasures(output),expected=reference.measures;
   if(!Number.isFinite(actual.area)||!Number.isFinite(actual.volume)||Math.abs(actual.area-expected.area)>Math.max(.001,expected.area*1e-5)||Math.abs(actual.volume-expected.volume)>Math.max(.001,Math.abs(expected.volume)*1e-5))records.push({featureIndex,outputIndex,mesh:reference.mesh});
  }catch(error){warnings.push({bodyId:output.id,message:error.message});}
  yield records[before]||{featureIndex,outputIndex};
 }
 return {records,checked:entries.length,warnings,...(placedParts?{placedParts}:{}),...(measure?{costs,sharedParts}:{}),...(prepareSave==='reuse'?{compacted}:{})};
}
