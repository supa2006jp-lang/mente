import * as THREE from 'three';
import * as R from 'replicad';
import {selectedCadFaces} from './face-pull.js';
import {fuseSolid} from './solid-fuse.js';
import {validateFrame} from './frames.js';

const vec=p=>new THREE.Vector3(...p);
const pt=p=>new THREE.Vector3(p.X(),p.Y(),p.Z());
const invalid='投影した位置に対象の曲面がありません。対象ボディを確認するか、投影し直してください。';
const smaller='この距離では曲面を加工できません。距離を小さくするか、輪郭を分けてください。';
function checkedProfile(contour){
 const {frame,samples,outer,holes}=contour||{};
 validateFrame(frame);
 if(!Array.isArray(samples)||!samples.length||samples.length>20||!Array.isArray(holes)||holes.length>10000)
  throw Error(invalid);
 let count=0;
 for(const ring of [samples,outer,...holes]){
  if(!Array.isArray(ring)||ring.length<3||(count+=ring.length)>60020||
    ring.some(p=>!Array.isArray(p)||p.length!==(ring===samples?3:2)||p.some(x=>!Number.isFinite(x)||Math.abs(x)>200000)))throw Error(invalid);
 }
}
function roundSurface(face,samples,hold){
 const surf=hold(face.surface),sphere=face.geomType==='SPHERE';
 const primitive=hold(sphere?surf.wrapped.Sphere():surf.wrapped.Cylinder());
 const origin=pt(hold(primitive.Location())),radius=primitive.Radius();
 const axis=sphere?null:pt(hold(hold(primitive.Axis()).Direction())).normalize();
 const radial=p=>{
  const delta=vec(p).sub(origin);
  return axis?delta.addScaledVector(axis,-delta.dot(axis)):delta;
 };
 const normal=vec(hold(face.normalAt(samples[0])).toTuple());
 const sense=normal.dot(radial(samples[0]))<0?-1:1;
 if(samples.some(p=>Math.abs(radial(p).length()-radius)>.025))throw Error(invalid);
 return {origin,radius,axis,sense,radial};
}

// Intersect the profile prism with an offset layer, not the full solid.
// Round surfaces are rebuilt across the CAD seam and clipped to the picked
// half, including for inner walls. The depth is measured along the normal.
function roundLayer(face,contour,depth,center,span,hold){
 const {origin,radius,axis,sense,radial}=roundSurface(face,contour.samples,hold);
 const other=radius+depth*sense;
 if(other<=1e-5)throw Error('距離が曲面の半径以上です。半径より小さい値を入力してください。');
 const mid=axis?origin.clone().addScaledVector(axis,center.clone().sub(origin).dot(axis)):origin;
 const make=r=>hold(axis?R.makeCylinder(r,span*2,mid.clone().addScaledVector(axis,-span).toArray(),axis.toArray()):
  R.makeSphere(r).translate(mid.toArray()));
 const layer=hold(make(Math.max(radius,other)).cut(make(Math.min(radius,other))));
 const side=vec(contour.frame.n);
 if(axis)side.addScaledVector(axis,-side.dot(axis));
 if(side.lengthSq()<1e-12)throw Error(invalid);
 side.normalize();
 const dots=contour.samples.map(p=>radial(p).dot(side));
 if(dots.reduce((a,b)=>a+b,0)<0)side.negate();
 if(contour.samples.some(p=>radial(p).dot(side)<-.025))throw Error(invalid);
 const half=hold(R.drawRectangle(2*span,2*span).sketchOnPlane(new R.Plane(mid.toArray(),undefined,side.toArray())).extrude(span));
 return hold(layer.intersect(half));
}
function offsetLayer(face,depth,hold){
 const builder=hold(new (R.getOC().BRepOffsetAPI_MakeThickSolid)());
 builder.MakeThickSolidBySimple(face.wrapped,depth);
 const body=hold(R.cast(builder.Shape()).asShape3D());
 return R.measureVolume(body)<0?hold(R.cast(hold(body.wrapped.Reversed())).asShape3D()):body;
}
// A prism may meet the same periodic face again behind the picked patch.
// Keep the one connected solid carrying the original projected outline.
function pickedTool(clipped,samples,hold){
 const solids=clipped.solids.map(hold);
 if(!solids.length)throw Error(invalid);
 if(solids.length===1)return solids[0];
 const vertices=samples.map(p=>hold(R.makeVertex(p)));
 const matches=solids.filter(s=>vertices.every(v=>R.measureDistanceBetween(v,s)<.2));
 if(matches.length!==1)throw Error('加工する側を特定できません。輪郭を分けてください。');
 return matches[0];
}
export function surfaceRelief(base,spec,extrudeProfile){
 const {distance,operation,contour}=spec;
 if(!base)throw Error('加工するボディを選択してください。');
 if(!['join','cut','new'].includes(operation)||!Number.isFinite(distance)||distance<.001||distance>1000)
  throw Error('距離は0.001〜1000 mmで入力してください。');
 checkedProfile(contour);
 const resources=[],hold=x=>{resources.push(x);return x;};
 try{
  const source=hold(R.deserializeShape(base.serialize()).asShape3D());
  const bounds=hold(source.boundingBox),[lo,hi]=bounds.bounds.map(vec);
  const center=lo.clone().lerp(hi,.5),n=vec(contour.frame.n);
  const span=lo.distanceTo(hi)+distance+1,depth=operation==='cut'?-distance:distance;
  const face=hold(selectedCadFaces(source,[{point:contour.samples[0]}])[0]);
  const prism=hold(extrudeProfile({...contour,plane:'CUSTOM',offset:center.dot(n)-span},span*2));
  let layer;
  if(['CYLINDRE','SPHERE'].includes(face.geomType)){
   layer=roundLayer(face,contour,depth,center,span,hold);
  }else{
   for(const p of contour.samples)if(R.measureDistanceBetween(face,hold(R.makeVertex(p)))>.2)throw Error(invalid);
   layer=offsetLayer(face,depth,hold);
  }
  const tool=pickedTool(hold(layer.intersect(prism)),contour.samples,hold);
  const volume=R.measureVolume(tool);
  if(!(volume>1e-7))throw Error(invalid);
  const result=operation==='new'?tool:hold(operation==='cut'?source.cut(tool):fuseSolid(source,tool,{verifyMesh:true}));
  const before=R.measureVolume(source),after=R.measureVolume(result);
  if(!(after>1e-7)||(operation==='cut'?before-after:operation==='join'?after-before:volume)<1e-7)throw Error(smaller);
  const check=hold(new (R.getOC().BRepCheck_Analyzer)(result.wrapped,true,false));
  if(!check.IsValid())throw Error(smaller);
  return result.clone();
 }catch(error){
  if(error instanceof Error)throw error;
  throw Error(smaller);
 }finally{for(let i=resources.length-1;i>=0;i--)resources[i].delete();}
}
