import {rebuild} from './geometry.js';
import {displayOutput,legacyBodyStates,rebuiltBodyRecord} from './legacy-rebuild.js';

// Insert a display-only snapshot at the last matching operation. Leave the
// original feature array alone: its exact prefixes are still the undo keys.
function seedHistory(features,seeds){
 if(!seeds?.length)return features;
 const starts=new Map(seeds.map(s=>[s.id,{...s}]));
 return features.map(f=>{
  const id=f.operation==='new'?f.id:f.target,start=starts.get(id);
  if(!start||--start.length!==0)return f;
  return {kind:'cadop',id:f.id,remove:[],outputs:[displayOutput(start.output)]};
 });
}
export function legacyDisplayRecords({features,seeds},onStep,postpone){
 const records=new Map(),final=legacyBodyStates(features);
 let bodies,bytes=0;
 const last=new Map();
 if(postpone)features.forEach((f,i)=>{
  if(f.operation==='cut'||f.operation==='join')last.set(f.target,i);
 });
 function capture(id,state,body){
  const output=rebuiltBodyRecord(id,body,{packed:true}),key=state.key;
  const size=(output.vertices.length+output.triangles.length+(output.normals?.length||0))*8+key.length*2;
  const prior=records.get(key);if(prior)bytes-=prior.size;
  records.delete(key);
  records.set(key,{key,output,stepCount:state.steps.length,size});bytes+=size;
  while(bytes>96*1024*1024&&records.size>1){
   const first=records.keys().next().value;
   bytes-=records.get(first).size;records.delete(first);
  }
 }
 try{
  bodies=rebuild(seedHistory(features,seeds),{onLegacyStep:(index,id,body)=>{
   onStep?.(index,id);
   if(postpone){if(last.get(id)>index)postpone(index,id,body);return;}
   const state=legacyBodyStates(features.slice(0,index+1)).get(id);
   if(!state?.legacy)return;
   if(final.get(id)?.key===state.key)return;
   capture(id,state,body);
  }});
  // Retain all live bodies. The main thread applies its own budget after
  // accounting for any unchanged bodies already present in its cache.
  for(const [id,state] of final)if(state.legacy){
   const body=bodies.get(id);
   const output=rebuiltBodyRecord(id,body,{packed:true});
   records.delete(state.key);
   records.set(state.key,{key:state.key,output,stepCount:state.steps.length});
  }
  return [...records.values()].map(({key,output,stepCount})=>({key,output,stepCount}));
 }finally{for(const body of bodies?.values()||[])body.geometry.dispose();}
}
export function legacyTransfers(records){
 return records.flatMap(({output})=>[output.vertices.buffer,output.triangles.buffer,...(output.normals?[output.normals.buffer]:[])]);
}
