import * as R from 'replicad';
import {Vector3} from 'three';
import {solidBounds} from './trial-geometry.js';

const vec=a=>new Vector3(...a);
const near=(a,b,eps=1e-4)=>Math.abs(a-b)<eps;
export function boreLocations(shape){
 const faces=shape.faces,results=[];
 try{
  for(const face of faces){
   if(face.geomType!=='CYLINDRE')continue;
   const surface=face.surface,c=surface.wrapped.Cylinder(),r=c.Radius(),o=c.Location(),axis=c.Axis(),d=axis.Direction();
   let p,n;
   try{
    const origin=new Vector3(o.X(),o.Y(),o.Z()),dir=new Vector3(d.X(),d.Y(),d.Z());
    const {vMin,vMax}=face.UVBounds;
    if(vMax-vMin<1e-5)continue;
    p=face.pointOnSurface(.5,.5);n=face.normalAt(p);
    if(vec(p.toTuple()).sub(origin).dot(vec(n.toTuple()))>=0)continue;
    const center=origin.addScaledVector(dir,(vMin+vMax)/2).toArray(),height=vMax-vMin;
    if(!results.some(x=>near(x.diameter,2*r)&&vec(x.center).distanceTo(vec(center))<1e-5&&near(x.height,height)))
     results.push({center,axis:dir.toArray(),height,diameter:r*2});
   }finally{n?.delete();p?.delete();d.delete();axis.delete();o.delete();c.delete();surface.delete();}
  }
  return results;
 }finally{faces.forEach(f=>f.delete());}
}
export function findBore(saved,bores){
 const axis=vec(saved.axis).normalize();
 const close=bores.flatMap(b=>{
  const diff=vec(b.center).sub(vec(saved.center));
  if(Math.abs(axis.dot(vec(b.axis)))<.99999||diff.clone().cross(axis).length()>.002)return [];
  const overlap=Math.min(saved.height,b.height,(saved.height+b.height)/2-Math.abs(diff.dot(axis)));
  return overlap>.0001?[{b,overlap}]:[];
 }).sort((a,b)=>b.overlap-a.overlap);
 if(!close.length||close.length>1&&near(close[0].overlap,close[1].overlap))
  throw Error('同じ位置の穴を一意に特定できません。円筒面を選び直してください。');
 return close[0].b.diameter;
}

// Intersect the entire material with a line through the picked surface.
// The first solid interval at that anchor is the local wall, not the
// distance to some subsequent wall on the opposite side of the cavity.
export function localWall(shape,anchor,direction){
 const point=vec(anchor),normal=vec(direction).normalize();
 if(normal.lengthSq()<.99)throw Error('面を選び直してください。');
 const reach=Math.max(...solidBounds(shape).map(p=>point.distanceTo(vec(p))))*2+5;
 const line=R.makeLine(point.clone().addScaledVector(normal,-reach).toArray(),point.clone().addScaledVector(normal,reach).toArray());
 const oc=R.getOC(),common=new oc.BRepAlgoAPI_Common(line.wrapped,shape.wrapped);
 let hit,edges;
 try{
  common.Build();hit=R.cast(common.Shape());edges=hit.edges;
  const intervals=[];
  for(const e of edges){
   const a=e.startPoint,b=e.endPoint;
   try{
    const [low,high]=[a,b].map(q=>vec(q.toTuple()).sub(point).dot(normal)).sort((a,b)=>a-b);
    if(high-low>1e-5)intervals.push({low,high});
   }finally{a.delete();b.delete();}
  }
  intervals.sort((a,b)=>Math.abs(a.high)-Math.abs(b.high));
  const segment=intervals[0];
  if(!segment||Math.abs(segment.high)>.15)throw Error('指定した表面が移動または消失しました。測定位置を選び直してください。');
  return segment.high-segment.low;
 }finally{edges?.forEach(e=>e.delete());hit?.delete();common.delete();line.delete();}
}
function gap(a,b){
 const distance=R.measureDistanceBetween(a,b);
 if(distance>1e-6)return distance;
 const overlap=a.intersect(b);
 try{if(Math.abs(R.measureVolume(overlap))>1e-7)throw Error('部品同士が干渉しています。');}
 finally{overlap.delete();}
 return 0;
}
export function measureRules(bodies,spec){
 const shape=id=>{
  const body=bodies.get(id);if(!body)throw Error('対象の部品がありません。');return body;
 };
 const bores=new Map();
 const holes=id=>{if(!bores.has(id))bores.set(id,boreLocations(shape(id)));return bores.get(id);};
 if(spec.type==='trialBores')return {bores:holes(spec.target)};
 const measure=r=>{
  if(r.kind==='named')return Object.hasOwn(spec.values,r.key)?spec.values[r.key]:NaN;
  if(r.kind==='diameter')return findBore(r.bore,holes(r.target));
  const a=shape(r.target);
  if(r.kind==='gap')return gap(a,shape(r.other));
  if(r.kind==='wall')return localWall(a,r.anchor,r.normal);
  const k=['width','depth','height'].indexOf(r.kind),[min,max]=solidBounds(a);
  return max[k]-min[k];
 };
 return {readings:spec.rules.map(rule=>{
  try{
   const value=measure(rule);
   if(!Number.isFinite(value))throw Error('寸法を取得できません。');
   return {id:rule.id,value};
  }catch(e){return {id:rule.id,error:e.message||'測定できません。'};}
 })};
}
