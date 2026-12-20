import * as R from 'replicad';

// The two-argument OCCT constructors already build the operation. Keep
// the same edge/face simplification as Replicad, without a second Build.
function finish(op){
 let raw;
 try{
  if(!op.IsDone()||op.HasErrors())throw Error('被せ蓋を加工できませんでした。');
  op.SimplifyResult(true,true,.001);
  raw=op.Shape();
  return R.cast(raw).asShape3D();
 }finally{raw?.delete();op.delete();}
}
export const coverCut=(a,b)=>finish(new (R.getOC().BRepAlgoAPI_Cut)(a.wrapped,b.wrapped));
export const coverCommon=(a,b)=>finish(new (R.getOC().BRepAlgoAPI_Common)(a.wrapped,b.wrapped));
export const coverFuse=(a,b)=>finish(new (R.getOC().BRepAlgoAPI_Fuse)(a.wrapped,b.wrapped));

// Only a solution at the actual minimum can certify an unchanged gap.
// OCCT can also return near-minimum solutions within its deflection.
export function closestSupports(query,hold){
 for(let i=1;i<=query.NbSolution();i++){
  const a=query.PointOnShape1(i),b=query.PointOnShape2(i);
  try{
   if(a.Distance(b)===query.Value())return [hold(query.SupportOnShape1(i)),hold(query.SupportOnShape2(i))];
  }finally{a.delete();b.delete();}
 }
}

function containsSupport(shape,support){
 const oc=R.getOC(),it=new oc.TopExp_Explorer(shape.wrapped,support.ShapeType(),oc.TopAbs_ShapeEnum.TopAbs_SHAPE);
 try{
  for(;it.More();it.Next()){
   const item=it.Current();
   try{if(item.IsSame(support))return true;}finally{item.delete();}
  }
  return false;
 }finally{it.delete();}
}

// Bevels and relief only subtract material, so the minimum cannot shrink.
// If both original supporting subshapes (including their locations) still
// exist, the same pair attains the old distance. Otherwise remeasure.
export function gapAfterCuts(shapes,previous,supports){
 if(supports&&shapes.every((part,i)=>containsSupport(part,supports[i])))return previous;
 return R.measureDistanceBetween(...shapes);
}
