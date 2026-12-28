import * as R from 'replicad';
import {MODEL_PRECISION} from './model-precision.js';
import {cadSubshapes} from './cad-topology.js';

// An identical native vertex on the two rims proves distance zero. Use
// unrounded BREP coordinates only; even a small offset, a rotated polygon or
// disjoint vertex sets need another native witness or the full distance query.
export function coilSeatDistance(body,lid,split){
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
 if(matches(lid,false))return 0;
 // A rotated polygon usually has no common vertex. Contact of two actual
 // trimmed rim faces is also a witness for the global minimum of zero.
 if(Number.isFinite(split)){
  const left=body.faces,right=lid.faces;
  const rim=face=>{
   if(face.geomType!=='PLANE')return false;
   const center=face.center;
   try{return Math.abs(center.toTuple()[2]-split)<1e-6;}finally{center.delete();}
  };
  try{
   const a=left.filter(rim),b=right.filter(rim);
   for(const f of a)for(const g of b)if(R.measureDistanceBetween(f,g)===0)return 0;
  }catch{/* A failed face query cannot establish contact. */}
  finally{left.concat(right).forEach(f=>f.delete());}
 }
 return R.measureDistanceBetween(body,lid);
}

function boundaryRecord(solid,precise=true){
 const oc=R.getOC(),box=new R.BoundingBox(),vertices=cadSubshapes(solid,'vertex'),wasFree=solid.wrapped.Free();
 try{
  // A conservative native box is sufficient to prove an exterior witness.
  // It may include extra faces, in which case we take the exact fallback.
  if(precise)oc.BRepBndLib.AddOptimal(solid.wrapped,box.wrapped,false,true);
  else oc.BRepBndLib.Add(solid.wrapped,box.wrapped,false);
  const bounds=box.bounds,points=vertices.map(v=>({point:v.asTuple(),tolerance:oc.BRep_Tool.Tolerance(v.wrapped)}));
  const tolerance=Math.max(...['TopAbs_VERTEX','TopAbs_EDGE','TopAbs_FACE'].map(kind=>oc.BRep_Tool.MaxTolerance(solid.wrapped,oc.TopAbs_ShapeEnum[kind])));
  return {bounds,vertices:points,tolerance,shape:R.makeCompound([solid.clone()])};
 // Compound construction locks its child TShape, shared by a shallow clone.
 // This temporary read-only view must preserve the caller's native flags.
 }finally{solid.wrapped.Free(wasFree);box.delete();vertices.forEach(v=>v.delete());}
}
const hasExteriorVertex=(a,b)=>a.vertices.some(({point,tolerance})=>point.some((v,i)=>
 v<b.bounds[0][i]-tolerance-MODEL_PRECISION.contact||v>b.bounds[1][i]+tolerance+MODEL_PRECISION.contact));

const apart=(a,b,gap)=>a[0].some((v,i)=>v>b[1][i]+gap||a[1][i]+gap<b[0][i]);
function faceBounds(face){
 const box=new R.BoundingBox();
 try{
  // Use native geometry, including tolerances, never the display triangles.
  R.getOC().BRepBndLib.Add(face.wrapped,box.wrapped,false);
  const bounds=box.bounds;
  if(!bounds.flat().every(Number.isFinite))throw Error('面の範囲を取得できません');
  return {face,bounds,free:face.wrapped.Free()};
 }finally{box.delete();}
}

// One checker owns these records. Native equality includes location and
// orientation. No moving arm, moved lid or previous job can alias a fixed
// surface through a hash, bounding box or nominal dimension.
export function coilBoundaryCache(){
 const fixed=[];
 function remember(shape){
  for(const solid of shape.solids)fixed.push({solid});
 }
 function record(solid,temporary){
  const entry=fixed.find(x=>x.solid.wrapped.IsEqual(solid.wrapped));
  if(!entry)return temporary(solid);
  if(!entry.record)entry.record={...boundaryRecord(solid,false),solid:entry.solid,entry};
  return entry.record;
 }
 function dispose(){
  for(const item of fixed){
   item.record?.shape.delete();
   item.faces?.forEach(f=>f.delete());
   item.solid.delete();
  }
  fixed.length=0;
 }
 return {remember,record,delete:dispose};
}
function boundaryPairs(left,right,records,cache){
 const wrap=solid=>{
  const r=boundaryRecord(solid,false);records.push(r);
  return {...r,solid};
 };
 return [left.map(s=>cache?cache.record(s,wrap):wrap(s)),right.map(wrap)];
}

// All computed margins are only used with this guard, for exact rigid
// openings of the same lid. Above the groove floor a possible contact
// requires the face to reach the enclosing cylinder. Measure the radial
// bound only once for a fixed face. An unknown bound keeps the face.
function beyondGroove(record,groove,range){
 if(record.bounds[1][2]+range+.003<groove.floor)return true;
 if(record.radial===undefined){
  const [lo,hi]=record.bounds;
  const axis=R.makeLine([0,0,lo[2]-1],[0,0,hi[2]+1]);
  try{record.radial=R.measureDistanceBetween(axis,record.face);}
  finally{axis.delete();}
 }
 return record.radial>groove.radius+range+.003;
}
// For poses where no minimum gap is reported we only need to exclude
// crossing. Keep both sides of every possible surface contact. A positive
// result requires an exterior witness on EACH solid as well.
function nearFaceDistance(left,right,pad,insideThread,range=pad){
 const fixed=left.entry;
 const a=fixed?(fixed.faces??=left.solid.faces):left.solid.faces,b=right.solid.faces;
 let first,second,groupA,groupB;
 try{
  if(!a.length||!b.length||a.length*b.length>24000)return NaN;
  first=fixed?(fixed.bounds??=a.map(faceBounds)):a.map(faceBounds);second=b.map(faceBounds);
  if(fixed)for(const item of first)item.free=item.face.wrapped.Free();
  const near=(faces,other)=>faces.filter(x=>other.some(y=>!apart(x.bounds,y.bounds,range)));
  const candidates=near(first,second);
  const sa=insideThread&&pad<.002?candidates.filter(item=>{
   if(item.guard!==insideThread){
    item.inside=insideThread(item.face);
    item.guard=insideThread;
   }
   return !item.inside;
  }):candidates;
  const groove=insideThread?.groove;
  const omit=groove&&pad<.002&&sa.every(x=>beyondGroove(x,groove,range));
  const sb=near(omit?second.filter(x=>x.face.geomType!=='BSPLINE_SURFACE'):second,sa);
  if(!sa.length||!sb.length)return Infinity;
  groupA=R.makeCompound(sa.map(x=>x.face.clone()));
  groupB=R.makeCompound(sb.map(x=>x.face.clone()));
  const distance=R.measureDistanceBetween(groupA,groupB);
  return Number.isFinite(distance)?distance:NaN;
 }finally{
  groupA?.delete();groupB?.delete();
  for(const list of [first,second])if(list)for(const x of list)x.face.wrapped.Free(x.free);
  if(!fixed)a.forEach(face=>face.delete());
  b.forEach(face=>face.delete());
 }
}

export function coilMotionOverlap(a,b,insideThread,cache){
 const left=a.solids,right=b.solids,records=[];
 try{
  const [x,y]=boundaryPairs(left,right,records,cache);
  if(x.length&&y.length&&x.every(first=>y.every(second=>{
   const pad=MODEL_PRECISION.contact+first.tolerance+second.tolerance;
   return apart(first.bounds,second.bounds,pad)||
    hasExteriorVertex(first,second)&&hasExteriorVertex(second,first)&&nearFaceDistance(first,second,pad,insideThread)>pad;
  })))return 0;
 }catch{/* Uncertain bounds or a failed surface query require a full solid test. */}
 finally{
  records.forEach(r=>r.shape.delete());left.forEach(s=>s.delete());right.forEach(s=>s.delete());
 }
 return coilOverlapVolume(a,b);
}

// Use an exact native face distance only when it lies strictly below the
// proven separation budget. In the supported thread envelope the two radial
// and tip margins are >= .06 mm. A .026 mm neighbourhood changes the axial
// phase by at most 1.60*asin(.026/3.7) < .012 mm, leaving room for both
// native tolerances. Uncertified, contacting or more distant pairs always
// use the full-solid query, including containment.
export function coilNearContact(a,b,insideThread,cache){
 if(insideThread){
  const left=a.solids,right=b.solids,records=[];
  try{
   const [x,y]=boundaryPairs(left,right,records,cache);
   let best=Infinity,verified=x.length>0&&y.length>0;
   for(const first of x)for(const second of y){
    const pad=MODEL_PRECISION.contact+first.tolerance+second.tolerance;
    if(apart(first.bounds,second.bounds,.026+pad))continue;
    if(!(pad<.002&&hasExteriorVertex(first,second)&&hasExteriorVertex(second,first))){verified=false;break;}
    const distance=nearFaceDistance(first,second,pad,insideThread,.026+pad);
    if(!(distance>pad)){verified=false;break;}
    best=Math.min(best,distance);
   }
   if(verified&&best<.026)return {overlap:0,distance:best};
  }catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;}
  finally{records.forEach(r=>r.shape.delete());left.forEach(s=>s.delete());right.forEach(s=>s.delete());}
 }
 return coilMotionContact(a,b);
}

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
