import * as THREE from 'three';
import {basisFor} from './frames.js';
import {makeGeometry,rebuild} from './geometry.js';
import {filletChangedSurface} from './fillet-visual-preview.js';
import {moveMatrix} from './fillet-grid-reference.js';
import {machiningSuppressed} from './machining-suppression.js';

const stepResult=f=>f.cadResult||(f.kind==='cadop'?f:null);
const changes=(f,id)=>!f.suppressed&&!machiningSuppressed(f)&&(
 stepResult(f)?.outputs?.some(o=>o.id===id)||f.kind==='extrusion'&&(f.operation==='new'?f.id:f.target)===id);
const moved=(f,id)=>f.spec?.type==='move'&&!f.spec.copy&&f.spec.moveMode!=='複製して移動'&&changes(f,id);
const vector=a=>new THREE.Vector3(...a);
export function laterPose(history,index,id){
 let transform;
 for(let i=index+1;i<history.length;i++)if(moved(history[i],id)){
  transform??=new THREE.Matrix4();transform.premultiply(moveMatrix(history[i].spec));
 }
 return transform;
}

export function displayedPoint(history,feature,id,p){
 const transform=laterPose(history,history.indexOf(feature),id);
 return transform?vector(p).applyMatrix4(transform).toArray():p;
}
export function displayedHole(history,f){
 const transform=laterPose(history,history.indexOf(f),f.target);
 if(!transform)return f;
 const [x,y,z]=new THREE.Vector3(f.x,f.y,f.z).applyMatrix4(transform).toArray();
 const frame=Object.fromEntries(Object.entries(basisFor(f)).map(([k,v])=>[k,v.transformDirection(transform).toArray()]));
 return {...f,x,y,z,frame,plane:'CUSTOM'};
}

// Use the stored triangles of individual operations. Do not evaluate a CAD
// operation on the UI thread when someone simply points at a history row.
function geometryAt(history,end,id){
 for(let i=end;i>=0;i--){
  const f=history[i];
  if(!changes(f,id))continue;
  const output=stepResult(f)?.outputs?.find(o=>o.id===id);
  if(output?.vertices&&output.triangles){
   if(output.triangles.length>600000)return;
   const g=new THREE.BufferGeometry();
   g.setAttribute('position',new THREE.Float32BufferAttribute(output.vertices,3));
   g.setIndex(new THREE.Uint32BufferAttribute(output.triangles,1));
   return g;
  }
  if(f.kind!=='extrusion')return;
  if(f.operation==='new')return makeGeometry(f);
  // Legacy, unbaked cuts have no stored output. Only reconstruct the
  // affected stock and its cuts, never the rest of an assembly.
  const stock=history.slice(0,i+1).filter(o=>changes(o,id));
  if(stock.length>12||stock.some(o=>o.kind==='cadop'))return;
  const bodies=rebuild(stock);
  for(const [key,b] of bodies)if(key!==id)b.geometry.dispose();
  return bodies.get(id)?.geometry;
 }
 return null;
}
function onSurface(geometry,point,tolerance){
 if(!geometry)return false;
 const position=geometry.attributes.position,index=geometry.index;
 const tri=new THREE.Triangle(),q=new THREE.Vector3();
 for(let i=0;i<(index?.count??position.count);i+=3){
  tri.setFromAttributeAndIndices(position,index?index.getX(i):i,index?index.getX(i+1):i+1,index?index.getX(i+2):i+2);
  if(tri.closestPointToPoint(point,q).distanceToSquared(point)<tolerance*tolerance)return true;
 }
 return false;
}

// Walk back through the surfaces touched by this point. An unchanged plane
// still belongs to its original extrusion after a hole was added elsewhere.
export function sourceAtPoint(ctx,actions){
 if(ctx.ids.length!==1||!ctx.point)return null;
 const {history,point,ids:[id]}=ctx;
 const byId=new Map(actions.filter(a=>a.editId||a.thread).map(a=>[a.editId||a.thread.id,a]));
 const p=vector(point);
 let inspected=0;
 for(let i=history.length-1;i>=0;i--){
  const f=history[i];
  if(!changes(f,id))continue;
  if(moved(f,id)){p.applyMatrix4(moveMatrix(f.spec).invert());continue;}
  if(!byId.has(f.id))continue;
  const action=byId.get(f.id);
  if(++inspected>12)break;
  let before,after;
  try{
   after=geometryAt(history,i,id);
   if(!after||!onSurface(after,p,.018))continue;
   if(f.kind==='extrusion'&&f.operation==='new')return action;
   before=geometryAt(history,i-1,id);
   if(before===null||before&&!onSurface(before,p,.00005))return action;
  }catch{ /* omit the suggestion if the saved shape is incomplete */ }
  finally{before?.dispose();after?.dispose();}
 }
 return null;
}

// Geometry handed to the overlay is always owned by it, never a live body.
export function changedSurface(history,feature,id){
 const index=history.indexOf(feature);
 if(index<0||!changes(feature,id))return;
 let before,after,patch;
 try{
  after=geometryAt(history,index,id);
  if(!after)return;
  before=geometryAt(history,index-1,id);
  if(before&&(after.index?.count??after.attributes.position.count)<=120000){
   patch=filletChangedSurface(before,after,feature.spec?.radius||feature.spec?.distance||1);
   if(!patch.attributes.position.count){patch.dispose();patch=null;}
  }
  if(!patch){patch=after;after=null;}
  const transform=laterPose(history,index,id);
  if(transform)patch.applyMatrix4(transform);
  return patch;
 }finally{before?.dispose();after?.dispose();}
}
