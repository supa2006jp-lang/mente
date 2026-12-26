import {cadPosition} from './cad-coordinates.js';
const displayOnly=new Set(['name','historyGroup','groupId','groupNumber','groupHidden','textOutline','solidBoundaryLink','offsetLink','bodyColors','automaticBodyColors']);
const shapeStep=f=>Object.fromEntries(Object.entries(f).filter(([key])=>!displayOnly.has(key)));
// Track each live body's actual display dependencies. Appending sketches or
// editing a different CAD body must not invalidate a legacy body's geometry.
export function legacyBodyStates(features){
 const states=new Map();
 for(const f of features){
  const cad=f.cadResult||(f.kind==='cadop'?f:null);
  if(cad){for(const id of cad.remove||[])states.delete(id);for(const output of cad.outputs||[])states.set(output.id,{legacy:false,steps:[{kind:'cadop',id:f.id,outputs:[output],remove:[]}]});continue;}
  if(['sketch','plane','referenceImage'].includes(f.kind))continue;
  if(f.operation==='new')states.set(f.id,{legacy:false,steps:[shapeStep(f)]});
  else{const previous=states.get(f.target);if(previous){previous.steps.push(shapeStep(f));previous.legacy=true;}}
 }
 for(const [id,state] of states)if(state.legacy)state.key=JSON.stringify([id,state.steps]);
 return states;
}
// Transfer a fresh array for each snapshot. The CSG evaluator can reuse its
// own buffers while the next feature runs, so those must never be detached.
export function rebuiltBodyRecord(id,body,{packed=false}={}){
 const geometry=body.geometry,position=cadPosition(geometry),normal=geometry.attributes.normal;
 const values=array=>packed?array.slice():Array.from(array);
 const triangles=geometry.index?values(geometry.index.array):
  (packed?Uint32Array:Array).from({length:position.count},(_,i)=>i);
 return {id,vertices:values(position.array),triangles,...(normal?{normals:values(normal.array)}:{}),
  ...(geometry.userData.faceGroups?{faceGroups:structuredClone(geometry.userData.faceGroups)}:{}),
  ...(geometry.userData.planarFaces?{planarFaces:[...geometry.userData.planarFaces]}:{}),
  cadCoordinatePrecision:geometry.userData.cadCoordinatePrecision===true};
}
// Only unpack the bodies actually requested for display. Intermediate undo
// steps can remain compact. Public project data still uses plain arrays.
export function displayOutput(output){
 if(!ArrayBuffer.isView(output.vertices))return output;
 return {...output,vertices:Array.from(output.vertices),triangles:Array.from(output.triangles),
  ...(output.normals?{normals:Array.from(output.normals)}:{})};
}
export class LegacyDisplayCache{
 constructor({maxBytes=96*1024*1024}={}){this.maxBytes=maxBytes;this.rows=new Map();this.bytes=0;}
 missing(features){return [...legacyBodyStates(features).values()].filter(s=>s.legacy&&!this.rows.has(s.key));}
 work(features,missing){
  const history=features.filter(f=>!['sketch','plane','referenceImage'].includes(f.kind));
  // CAD steps can remove or replace multiple bodies, or hold dependent
  // copies. Only partition independent legacy extrusion histories.
  if(history.some(f=>f.cadResult||f.kind&&f.kind!=='extrusion'))return {features:history};
  const wanted=new Map(missing.map(state=>[state.steps[0].id,state]));
  const steps=history.filter(f=>wanted.has(f.operation==='new'?f.id:f.target));
  // Many edits can have the same history length. Try each length once,
  // longest first, so changing only the last operation takes one lookup.
  const seeds=[],lengths=new Map();
  for(const {output,stepCount} of this.rows.values()){
   // A simplified plate is a complete display, never a CSG input for a
   // different history (e.g. a later slot or an overlapping cut).
   if(output.roundPlate)continue;
   const id=output.id,state=wanted.get(id);
   if(!state||!(stepCount>=2&&stepCount<state.steps.length))continue;
   if(!lengths.has(id))lengths.set(id,new Set());
   lengths.get(id).add(stepCount);
  }
  for(const [id,options] of lengths){
   const {steps}=wanted.get(id);
   for(const length of [...options].sort((a,b)=>b-a)){
    const row=this.rows.get(JSON.stringify([id,steps.slice(0,length)]));
    if(row&&!row.output.roundPlate){seeds.push({id,length,output:row.output});break;}
   }
  }
  return {features:steps,...(seeds.length?{seeds}:{})};
 }
 touch(key){
  const row=this.rows.get(key);
  if(row){this.rows.delete(key);this.rows.set(key,row);}
  return row;
 }
 store(records,features=[]){
  for(const {key,output,stepCount} of records){
   const bytes=output.vertices.length*8+output.triangles.length*4+(output.normals?.length||0)*4+key.length*2;
   const old=this.rows.get(key);
   if(old?.output.roundPlate&&!output.roundPlate)continue;
   if(old)this.bytes-=old.bytes;
   this.rows.delete(key);this.rows.set(key,{output,bytes,stepCount});this.bytes+=bytes;
  }
  // Do not evict an unchanged live body to make room for an undo step.
  if(this.bytes>this.maxBytes)for(const state of legacyBodyStates(features).values())if(state.legacy)this.touch(state.key);
  while(this.bytes>this.maxBytes&&this.rows.size>1){
   const key=this.rows.keys().next().value;this.bytes-=this.rows.get(key).bytes;this.rows.delete(key);
  }
 }
 augmented(features){
  const outputs=[];
  for(const state of legacyBodyStates(features).values())if(state.legacy){
   const row=this.touch(state.key);
   if(!row)throw Object.assign(Error('旧形式の表示を背景で再構築する必要があります。操作をやり直してください。'),{code:'background-rebuild-required'});
   row.output=displayOutput(row.output);outputs.push(row.output);
  }
  return outputs.length?[...features,{kind:'cadop',id:'background-display-only',outputs,remove:[]}]:features;
 }
}
