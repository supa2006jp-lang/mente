import * as THREE from 'three';
import Clipper from 'clipper-lib';
import {cadPosition} from './cad-coordinates.js';
import {circularRing} from './circular-ring.js';
import {planarFace,worldPoint} from './frames.js';
import {continuousCylinderGroup} from './continuous-cylinder-faces.js';

// Selection is refreshed on every redraw. Inspect immutable body geometry
// only when the selection changes. Outline overlays are not part of the body.
const cache=new WeakMap();
const eps=1e-5;
function describe(geometry){
 if(!geometry)return null;
 if(cache.has(geometry))return cache.get(geometry);
 const p=cadPosition(geometry);
 if(!p?.count)return null;
 const box=new THREE.Box3().setFromBufferAttribute(p);
 const facts={geometry,box,top:undefined,bottom:undefined};
 cache.set(geometry,facts);
 return facts;
}

// As in snapLidInfo, compare the outer profiles on the mating XY planes,
// not the body bounding boxes. A hole inside the outline is immaterial.
function cap(facts,side){
 if(facts[side]!==undefined)return facts[side];
 const {geometry:g,box}=facts,p=cadPosition(g),ix=g.index,count=ix?.count??p.count;
 const height=side==='top'?box.max.z:box.min.z;
 // Avoid doing an unbounded triangle union on the UI thread for large imports.
 if(count>36000)return null;
 let largest=0,triangle=-1;
 for(let i=0;i<count;i+=3){
  const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;
  if(Math.abs(p.getZ(a)-height)>eps||Math.abs(p.getZ(b)-height)>eps||Math.abs(p.getZ(c)-height)>eps)continue;
  const area=Math.abs((p.getX(b)-p.getX(a))*(p.getY(c)-p.getY(a))-(p.getX(c)-p.getX(a))*(p.getY(b)-p.getY(a)));
  if(area>largest){largest=area;triangle=i/3;}
 }
 if(triangle<0)return facts[side]=false;
 try{
  const face=planarFace(g,triangle);
  const outline=face.outer.map(point=>{const v=worldPoint(face,point);return [v.x,v.y];});
  const circle=circularRing(outline,{nonUniform:true});
  const path=outline.map(([x,y])=>({X:Math.round(x*1e5),Y:Math.round(y*1e5)}));
  return facts[side]={path,circle};
 }catch{return facts[side]=null;}
}
function sameOutline(a,b){
 if(a===false||b===false)return false;
 // Defer a missing or too-dense render mesh to the exact CAD check.
 if(!a||!b)return true;
 if(a.circle&&b.circle){
  const {center:[x,y],radius}=a.circle;
  return Math.hypot(x-b.circle.center[0],y-b.circle.center[1])<eps&&Math.abs(radius-b.circle.radius)<eps;
 }
 const diff=[],clip=new Clipper.Clipper();
 clip.AddPath(a.path,Clipper.PolyType.ptSubject,true);
 clip.AddPath(b.path,Clipper.PolyType.ptClip,true);
 clip.Execute(Clipper.ClipType.ctXor,diff,Clipper.PolyFillType.pftNonZero,Clipper.PolyFillType.pftNonZero);
 return diff.every(path=>Math.abs(Clipper.Clipper.Area(path))<1e6);
}

// Only reject a shape when the source or CAD face data rules it out.
// The kernel remains responsible for checking exact dimensions and fits.
function stockKinds(g,history,id){
 const {faceGroups:groups,planarFaces:planes}=g.userData;
 if(groups?.length&&planes){
  const flat=new Set(planes),curved=groups.filter(f=>!flat.has(f.faceId));
  if(!curved.length)return {round:false,box:groups.length===6};
  if(flat.size<2||flat.size>3||curved.length>8)return {round:false,box:false,prism:false};
  const sides=curved.map(f=>continuousCylinderGroup(g,f));
  const outer=sides.find(f=>f.cylinder&&!f.cylinder.internal);
  const round=!!outer&&sides.every(f=>f.cylinder&&
   Math.abs(new THREE.Vector3(...f.projectionCylinder.axis).dot(new THREE.Vector3(...outer.projectionCylinder.axis)))>.99999);
  return {round,box:false,filled:flat.size===2&&sides.every(f=>!f.cylinder?.internal),prism:false};
 }
 const f=history.findLast(item=>!item.suppressed&&(item.id===id||item.target===id||item.outputs?.some(o=>o.id===id)));
 if(f?.kind!=='extrusion'||f.operation!=='new'||f.id!==id)return {};
 if(f.taperAngle)return {round:false,box:false,prism:false};
 if(f.profile==='circle')return {round:true,box:false,filled:f.mode!=='thin',prism:false};
 if(f.profile==='rect')return {round:false,box:f.mode!=='thin',prism:f.mode!=='thin'};
 return {};
}

export function solidActionTargets({meshes,ids,available,history}){
 const result={};
 if(!meshes||!available||!ids.length||ids.length>2)return result;
 const selected=ids[0],first=describe(meshes.get(selected)?.geometry);
 if(!first)return result;
 const excluded=new Set();
 if(ids.length===1){
  const {round,box,filled,prism}=stockKinds(first.geometry,history,selected);
  if(round===false||filled===false)excluded.add('ball-joint-tool');
  if(round===false)excluded.add('cylinder-hinge-tool');
  if(box===false)excluded.add('slide-lid-tool');
  if(round===false&&box===false)excluded.add('honeycomb-tool');
  if(prism===false&&(round===false||filled===false))excluded.add('direct-coil-joint');
 }
 const candidates=ids.length===2?[ids[1]]:available;
 let contact=false;
 for(const other of candidates){
  if(other===selected)continue;
  const second=describe(meshes.get(other)?.geometry);
  if(!second)continue;
  const below=first.box.min.z<second.box.min.z;
  const [lower,upper]=below?[first,second]:[second,first];
  const a=lower.box,b=upper.box;
  const gap=Math.max(...['x','y','z'].map(k=>Math.max(a.min[k]-b.max[k],b.min[k]-a.max[k])));
  if(gap>.01)continue;
  contact=true;
  if(Math.abs(a.max.z-b.min.z)>eps||a.max.x<=b.min.x||b.max.x<=a.min.x||a.max.y<=b.min.y||b.max.y<=a.min.y)continue;
  if(sameOutline(cap(lower,'top'),cap(upper,'bottom'))){
   result.snapPair=below?[selected,other]:[other,selected];
   break;
  }
 }
 if(!result.snapPair)excluded.add('snap-lid-tool');
 if(!contact){excluded.add('offsetHinge-tool');excluded.add('dovetail-tool');}
 return {...result,excluded};
}
