import {validateFeature} from './geometry.js';
import {signature} from './face-signature.js';
import {legacyBodyStates,rebuiltBodyRecord} from './legacy-rebuild.js';
import {legacyDisplayRecords} from './legacy-display-records.js';
import {roundPlatePlan,roundPlateOutput} from './round-plate.js';

const undoBudget=32*1024*1024;
const storeRecord=(id,steps,output)=>({key:JSON.stringify([id,steps]),stepCount:steps.length,output});
function schedulePlate(schedule,id,steps,plan){
 // Keep the first cut and nearest undo steps. No quadratic pass over a long row.
 for(const n of new Set([1,plan.holes.length-1,plan.holes.length-2,2,3,4,5,6])){
  if(n<1||n>=plan.holes.length)continue;
  schedule(plan.holes.slice(0,n).reduce((bytes,h)=>bytes+sidesBytes*(h.seat?.flat?2:h.seat?1.5:1),0),()=>{
   const output=roundPlateOutput(plan,n);
   if(output)return storeRecord(id,steps.slice(0,n+1),output);
  });
 }
}
const sidesBytes=540*3*40;

// A saved face may refer either to a legacy boolean mesh or to the direct
// plate display. Never substitute a different triangle order under a paint layer.
function matchesPaint(output,steps,id){
 let position;
 for(const step of steps){
  const layers=step.bodyFaceColors?.[id];
  if(!layers?.length)continue;
  for(const face of layers){
   if(!face?.fingerprint||face.unresolved||face.brushSubdivision||!Array.isArray(face.ranges)||!face.ranges.length)return false;
   position??={array:new Float32Array(output.vertices),count:output.vertices.length/3};
   // Direct plate triangles are written sequentially without shared vertices.
   if(signature({attributes:{position}},face.ranges)!==face.fingerprint)return false;
  }
 }
 return true;
}

// Reconstruct independent legacy display meshes only. Native BReps, operations
// involving several bodies and saved triangle assignments keep their own path.
export function prepareDisplayJob(spec,restored){
 const {features}=spec,plans=new Set(),current=[],queue=[];
 let budget=undoBudget;
 function schedule(bytes,task){
  if(bytes>budget||queue.length>=48)return;
  budget-=bytes;queue.push(task);
 }
 const simple=features.every(f=>!f.cadResult&&(!f.kind||f.kind==='extrusion'));
 if(simple)for(const [id,state] of legacyBodyStates(features)){
  if(!state.legacy)continue;
  const {steps}=state;
  if(steps.some(s=>s.volumeParts||s.qrColors||s.faceFilamentSlots))continue;
  const plan=roundPlatePlan(steps);
  if(!plan)continue;
  if(!restored){
   for(const f of steps)validateFeature(f);
   const output=roundPlateOutput(plan);
   if(!output||!matchesPaint(output,steps,id))continue;
   current.push(storeRecord(id,steps,output));
  }else if(!restored.some(record=>record.key===state.key&&record.output.roundPlate))continue;
  plans.add(id);
  if(!steps.some(s=>s.bodyFaceColors?.[id]?.length))schedulePlate(schedule,id,steps,plan);
 }
 if(restored)return {current:restored,queue};
 const remaining=plans.size?features.filter(f=>!plans.has(f.operation==='new'?f.id:f.target)):features;
 if(remaining.length){
  const postpone=(index,id,body)=>{
   const g=body.geometry;
   const size=g.attributes.position.count*36+(g.index?.count??g.attributes.position.count)*4;
   // Disposal releases GL allocations only. CSG returns a new geometry for
   // each step, so its attribute arrays stay readable until we pack them.
   schedule(size,()=>{
    const state=legacyBodyStates(remaining.slice(0,index+1)).get(id);
    if(state?.legacy)return storeRecord(id,state.steps,rebuiltBodyRecord(id,body,{packed:true}));
   });
  };
  current.push(...legacyDisplayRecords({...spec,features:remaining},undefined,postpone));
 }
 return {current,queue};
}
