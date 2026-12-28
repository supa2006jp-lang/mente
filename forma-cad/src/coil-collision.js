import * as R from 'replicad';
import {MODEL_PRECISION} from './model-precision.js';
import {cadSubshapes} from './cad-topology.js';

// An identical native vertex on the two rims proves distance zero. Use
// unrounded BREP coordinates only; even a small offset, a rotated polygon or
// disjoint vertex sets fall back to the full solid distance query.
export function coilSeatDistance(body,lid){
 const points=new Set();
 function matches(shape,record){
  const vertices=cadSubshapes(shape,'vertex');
  try{
   for(const v of vertices){
    const xyz=v.asTuple();
    if(!xyz.every(Number.isFinite))continue;
    const key=xyz.join(',');
    if(record)points.add(key);else if(points.has(key))return true;
   }
   return false;
  }finally{vertices.forEach(v=>v.delete());}
 }
 matches(body,true);
 return matches(lid,false)?0:R.measureDistanceBetween(body,lid);
}

function boundaryRecord(solid){
 const oc=R.getOC(),box=new R.BoundingBox(),vertices=cadSubshapes(solid,'vertex'),wasFree=solid.wrapped.Free();
 try{
  oc.BRepBndLib.AddOptimal(solid.wrapped,box.wrapped,false,true);
  const bounds=box.bounds,points=vertices.map(v=>({point:v.asTuple(),tolerance:oc.BRep_Tool.Tolerance(v.wrapped)}));
  const tolerance=Math.max(...['TopAbs_VERTEX','TopAbs_EDGE','TopAbs_FACE'].map(kind=>oc.BRep_Tool.MaxTolerance(solid.wrapped,oc.TopAbs_ShapeEnum[kind])));
  return {bounds,vertices:points,tolerance,shape:R.makeCompound([solid.clone()])};
 // Compound construction locks its child TShape, shared by a shallow clone.
 // This temporary read-only view must preserve the caller's native flags.
 }finally{solid.wrapped.Free(wasFree);box.delete();vertices.forEach(v=>v.delete());}
}
const hasExteriorVertex=(a,b)=>a.vertices.some(({point,tolerance})=>point.some((v,i)=>
 v<b.bounds[0][i]-tolerance-MODEL_PRECISION.contact||v>b.bounds[1][i]+tolerance+MODEL_PRECISION.contact));

// Positive boundary distance excludes crossing, but does not exclude one
// solid enclosed in another. An actual vertex outside the other solid's
// tolerance-expanded native bounds rules out that containment. Require this
// in BOTH directions for EVERY solid pair; otherwise run the exact Common.
// Wrapping each solid avoids the costly redundant interior classification in
// DistShapeShape. No mesh approximation or relaxed distance tolerance is used.
export function coilMotionContact(a,b,onSeparated){
 const oc=R.getOC(),query=new oc.BRepExtrema_DistShapeShape(),left=a.solids,right=b.solids;
 const firstRecords=[],secondRecords=[];
 let distance=Infinity,separated=left.length>0&&right.length>0;
 try{
  for(const solid of left)firstRecords.push(boundaryRecord(solid));
  for(const solid of right)secondRecords.push(boundaryRecord(solid));
  for(const first of firstRecords){
   query.LoadS1(first.shape.wrapped);
   for(const second of secondRecords){
    query.LoadS2(second.shape.wrapped);query.Perform();
    if(!query.IsDone())throw Error('開閉のすき間を測定できませんでした');
    const value=query.Value();
    if(!Number.isFinite(value)||value<0)throw Error('開閉のすき間を測定できませんでした');
    distance=Math.min(distance,value);
    if(query.InnerSolution()||value<=MODEL_PRECISION.contact+first.tolerance+second.tolerance||!hasExteriorVertex(first,second)||!hasExteriorVertex(second,first))separated=false;
   }
  }
  if(!Number.isFinite(distance))throw Error('開閉のすき間を測定できませんでした');
  // The last native query represents the global minimum only for one pair.
  if(separated&&left.length===1&&right.length===1)onSeparated?.(query);
  const overlap=separated?0:coilOverlapVolume(a,b);
  return {overlap,distance:overlap>0?0:distance};
 }finally{query.delete();firstRecords.concat(secondRecords).forEach(r=>r.shape.delete());left.forEach(s=>s.delete());right.forEach(s=>s.delete());}
}

// Motion checks only need intersection volume. Build the exact Common once,
// without topology simplification or modification history for a discarded result.
export function coilOverlapVolume(a,b){
 const oc=R.getOC(),argumentsList=new oc.NCollection_List_TopoDS_Shape(),tools=new oc.NCollection_List_TopoDS_Shape(),builder=new oc.BRepAlgoAPI_Common();let overlap,properties;
 try{
  argumentsList.Append(a.wrapped);tools.Append(b.wrapped);builder.SetArguments(argumentsList);builder.SetTools(tools);
  builder.SetNonDestructive(true);builder.SetToFillHistory(false);builder.SetUseOBB(true);builder.Build();
  if(!builder.IsDone()||builder.HasErrors())throw Error('開閉の干渉を計算できませんでした');
  overlap=builder.Shape();properties=new oc.GProp_GProps();oc.BRepGProp.VolumeProperties(overlap,properties,false,false,false);const volume=Math.abs(properties.Mass());
  if(!Number.isFinite(volume))throw Error('開閉の干渉量を測定できませんでした');
  return volume;
 }finally{properties?.delete();overlap?.delete();builder.delete();tools.delete();argumentsList.delete();}
}
