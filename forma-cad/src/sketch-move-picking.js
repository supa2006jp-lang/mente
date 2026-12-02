import {Vector3,MathUtils} from 'three';
import {basisFor} from './frames.js';
import {sketchEndpoints} from './sketch-endpoint.js';
import {sketchSegments} from './sketch-selection.js';
import {moveBodyPointReferences} from './move-reference-points.js';
import {mergedStraightEdges} from './move-edge-midpoints.js';

// The source is picked on the transformed preview. Stationary references use world coordinates.
export function sketchMovePickSources({features,meshes,basis,offset,matrix,pointsOnly}){
 const lines=[],points=[];
 const onPlane=p=>Math.abs(p.dot(basis.n)-offset)<1e-5;
 const place=p=>matrix?p.clone().applyMatrix4(matrix):p;
 const addPoint=(p,name)=>{if(onPlane(p))points.push({point:place(p).toArray(),name});};
 const addLine=(a,b,name)=>{
  if(!onPlane(a)||!onPlane(b)||a.distanceToSquared(b)<1e-12)return;
  if(pointsOnly)addPoint(a.clone().lerp(b,.5),name+'の中点');
  else lines.push({a:place(a).toArray(),b:place(b).toArray(),name});
 };
 for(const f of features){
  if(f.kind!=='sketch'||f.groupHidden)continue;
  const center=new Vector3(f.x,f.y,f.z);
  if(!onPlane(center)||Math.abs(basisFor(f).n.dot(basis.n))<1-1e-8)continue;
  const name=f.name||'スケッチ';
  if(pointsOnly){
   if(f.profile==='point')addPoint(center,name);
   if(f.profile==='circle'||f.profile==='rect')addPoint(center,name+'の中心');
   for(const p of sketchEndpoints(f))addPoint(p,name+'の端点');
  }
  if(!f.arc&&['line','rect','polyline'].includes(f.profile)){
   for(const {a,b,index} of sketchSegments(f))addLine(a,b,f.profile==='line'?name:name+' 辺'+(index+1));
  }
 }
 for(const mesh of meshes){
  if(!mesh.visible)continue;
  if(pointsOnly){
   for(const ref of moveBodyPointReferences(mesh))addPoint(new Vector3(...ref.point),ref.name);
  }else{
   for(const child of mesh.children.filter(c=>c.isLineSegments&&c.visible)){
    child.updateWorldMatrix(true,false);
    for(const {a,b} of mergedStraightEdges(child.geometry)){
     addLine(a.clone().applyMatrix4(child.matrixWorld),b.clone().applyMatrix4(child.matrixWorld),'ソリッドの直線辺');
    }
   }
  }
 }
 return {points,lines};
}

// Re-express the same rigid transform around the picked world point, so the preview stays put.
export function rebaseSketchMovePivot(matrix,point){
 const pivot=point.clone().applyMatrix4(matrix.clone().invert());
 return {pivot,delta:point.clone().sub(pivot)};
}

// Edges are unoriented. Choose the nearest equivalent angle to the pre-alignment pose.
export function alignedSketchMoveAngle(source,target,normal,initial,relation){
 const a=source.clone().projectOnPlane(normal),b=target.clone().projectOnPlane(normal);
 if(a.lengthSq()<1e-12||b.lengthSq()<1e-12)throw Error('作図面上の直線の辺を選んでください');
 const base=MathUtils.radToDeg(Math.atan2(normal.dot(a.clone().cross(b)),a.dot(b)))+(relation==='perpendicular'?90:0);
 let angle=base+180*Math.round((initial-base)/180);
 if(angle>360)angle-=360;
 if(angle< -360)angle+=360;
 return Math.abs(angle)<1e-10?0:angle;
}
