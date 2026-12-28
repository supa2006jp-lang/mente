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

export function disposeLockTools(shapes){
 for(const key of ['arm','stop','channel','pocket','stopPocket'])shapes[key].delete();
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
