import * as R from 'replicad';
import {fuseSolids} from './solid-fuse.js';

// Slots sharing a wall and the three overlapping receiver tools must be
// supplied as separate arguments to OCCT, not as an overlapping compound.
export function cutCoilTools(base,tools){
 const oc=R.getOC(),builder=new oc.BRepAlgoAPI_Cut(),args=new oc.NCollection_List_TopoDS_Shape(),cuts=new oc.NCollection_List_TopoDS_Shape();
 let result,check,solids;
 try{
  args.Append(base.wrapped);
  for(const tool of tools)cuts.Append(tool.wrapped);
  builder.SetArguments(args);builder.SetTools(cuts);
  builder.SetNonDestructive(true);builder.SetToFillHistory(false);
  builder.Build();
  if(builder.IsDone()&&!builder.HasErrors()){
   builder.SimplifyResult(true,true);
   result=R.cast(builder.Shape()).asShape3D();
   check=new oc.BRepCheck_Analyzer(result.wrapped,true,false);solids=result.solids;
   const volume=R.measureVolume(result);
   if(solids.length===1&&check.IsValid()&&volume>0&&volume<R.measureVolume(base)){
    const valid=result;result=null;return valid;
   }
  }
 }catch{/* Coincident cutter boundaries can require successive cuts. */}
 finally{solids?.forEach(s=>s.delete());check?.delete();result?.delete();cuts.delete();args.delete();builder.delete();}
 let part=base.clone();
 try{
  for(const tool of tools){const next=part.cut(tool);part.delete();part=next;}
  return part;
 }catch(error){part.delete();throw error;}
}

// Keep a bounded set of native templates per CAD engine. Each consumer
// receives its own handles, including the cut list. The template never
// leaves this OCC instance, nor is it used to cache an interference result.
const templates=new Map();
export function shareLockTools(kind,q,d,build){
 const key=JSON.stringify([kind,q.split,q.leftHand,q.pitch,d]);
 let entry=templates.get(key);
 if(!entry){
  const tools=build(q,d);
  entry={tools,oc:R.getOC()};
  templates.set(key,entry);
  if(templates.size>2){
   const oldest=templates.keys().next().value;
   disposeLockTools(templates.get(oldest).tools);templates.delete(oldest);
  }
 }
 if(entry.oc!==R.getOC()){
  templates.delete(key);disposeLockTools(entry.tools);
  return shareLockTools(kind,q,d,build);
 }
 const copy={d,cuts:[]};
 try{
  for(const name of ['arm','stop','channel','pocket','stopPocket'])copy[name]=entry.tools[name].clone();
  for(const shape of entry.tools.cuts)copy.cuts.push(shape.clone());
  return copy;
 }catch(error){disposeLockTools(copy);throw error;}
}

export function disposeLockTools(shapes){
 for(const key of ['arm','stop','channel','pocket','stopPocket'])shapes[key]?.delete();
 shapes.cuts.forEach(s=>s.delete());
}

export function lockSide(part,side,shapes){
 if(side==='lid')return cutCoilTools(part,[shapes.channel,shapes.pocket,shapes.stopPocket]);
 const slotted=cutCoilTools(part,shapes.cuts);
 try{
  const joined=fuseSolids([slotted,shapes.arm,shapes.stop]);
  const solids=joined.solids;
  try{
   if(solids.length!==1){joined.delete();throw Error('固定部を本体に接合できませんでした');}
   return joined;
  }finally{solids.forEach(s=>s.delete());}
 }finally{slotted.delete();}
}

export function attachLock(body,lid,shapes){
 let b;
 try{
  b=lockSide(body,'body',shapes);
  return {body:b,lid:lockSide(lid,'lid',shapes),d:shapes.d};
 }catch(error){b?.delete();throw error;}
 finally{disposeLockTools(shapes);}
}
