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

// Each kernel builds a tool only if its current operation uses it. A later
// job can extend the same entry (e.g. cap -> motion) without rebuilding the
// receiver or lending mutable native handles to another caller.
const templates=new Map();
const all=['arm','stop','channel','pocket','stopPocket','cuts'];
const scopes={
 all,body:['arm','stop','cuts'],lid:['channel','pocket','stopPocket'],
 arm:['arm'],stop:['stop'],retention:['arm','stop'],
 check:all.slice(0,-1),range:['arm','channel','pocket','stopPocket']
};
export function shareLockTools(kind,q,d,build,scope='all'){
 const key=JSON.stringify([kind,q.split,q.leftHand,q.pitch,d]),oc=R.getOC();
 const names=scopes[scope];
 let entry=templates.get(key);
 if(entry&&entry.oc!==oc){
  templates.delete(key);disposeLockTools(entry.tools);entry=null;
 }
 const tools=entry?.tools||{};
 const missing=new Set(names.filter(name=>!tools[name]));
 if(missing.size){
  const extra=build(q,d,name=>missing.has(name));
  for(const name of missing)tools[name]=extra[name];
  if(!entry){
   templates.set(key,{tools,oc});
   if(templates.size>2){
    const oldest=templates.keys().next().value;
    disposeLockTools(templates.get(oldest).tools);templates.delete(oldest);
   }
  }
 }
 const copy={d,cuts:[]};
 try{
  for(const name of names){
   if(name==='cuts')for(const shape of tools.cuts)copy.cuts.push(shape.clone());
   else copy[name]=tools[name].clone();
  }
  return copy;
 }catch(error){disposeLockTools(copy);throw error;}
}

export function disposeLockTools(shapes){
 for(const key of all)if(key!=='cuts')shapes[key]?.delete();
 shapes.cuts?.forEach(s=>s.delete());
}

export function placeLockTools(raw,q){
 const {d}=raw;
 function place(shape){
  if(d.phase)shape=shape.rotate(d.phase*180/Math.PI,[0,0,0],[0,0,1]);
  if(q.leftHand)shape=shape.mirror('XZ');
  return shape;
 }
 for(const name of all)if(name!=='cuts'&&raw[name])raw[name]=place(raw[name]);
 raw.cuts=raw.cuts.map(place);
 return raw;
}

// The fixed portion is produced from the finished body (including fillets).
// A supplied copy belongs to this call. The arm remains an independent tool.
export function releaseMotion(body,shapes,fixed){
 const {arm,d}=shapes,a=d.hand*(d.phase+(d.toothA+d.toothB)/2);
 try{fixed??=body.cut(arm);}
 catch(error){disposeLockTools(shapes);throw error;}
 return {fixed,at(travel=d.release){
  const shifted=arm.clone().translate([-travel*Math.cos(a),-travel*Math.sin(a),0]);
  try{return R.makeCompound([fixed.clone(),shifted]);}
  catch(error){shifted.delete();throw error;}
 },delete(){fixed.delete();disposeLockTools(shapes);}};
}

export function lockSide(part,side,shapes,deferStop=false){
 if(side==='lid')return cutCoilTools(part,[shapes.channel,shapes.pocket,shapes.stopPocket]);
 const slotted=cutCoilTools(part,shapes.cuts);
 try{
  const joined=fuseSolids(deferStop?[slotted,shapes.arm]:[slotted,shapes.arm,shapes.stop]);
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
