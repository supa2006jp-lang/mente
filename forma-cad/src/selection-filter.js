import * as THREE from 'three';
import {rangeCrossingBodyIds} from './box-selection.js';
import {smoothEdgeChains} from './smooth-edge-chains.js';
import {bodySelectionLocked} from './selection-locks.js';
import {accelerateMeshPicking} from './mesh-picking.js';
export function rangeBodyIds(features,meshes,camera,width,height,rect){
 if(rect.crossing)return rangeCrossingBodyIds(meshes,camera,width,height,rect);
 return meshes.filter(m=>m.visible&&(()=>{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const q=new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).project(camera),x=(q.x+1)*width/2,y=(1-q.y)*height/2;if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom||q.z<-1||q.z>1)return false;}return p.count>0;})()).map(m=>m.userData.bodyId);
}
function clipped(a,b,r){let lo=0,hi=1;for(const [p,q] of [[a.x-b.x,a.x-r.left],[b.x-a.x,r.right-a.x],[a.y-b.y,a.y-r.top],[b.y-a.y,r.bottom-a.y]]){if(Math.abs(p)<1e-12){if(q<0)return null;}else if(p<0)lo=Math.max(lo,q/p);else hi=Math.min(hi,q/p);}return lo<=hi?[lo,hi]:null;}
function visibleEdges(meshes,camera,width,height,rect){
 const ray=new THREE.Raycaster(),target=new THREE.Vector2(),point=new THREE.Vector3();
 const delta=new THREE.Vector3(),normal=new THREE.Vector3(),matrix=new THREE.Matrix3();
 const visible=meshes.filter(m=>m.visible);ray.firstHitOnly=true;
 for(const m of visible){m.updateWorldMatrix(true,false);accelerateMeshPicking(m);}
 function clear(x,y){
  target.set(2*x/width-1,1-2*y/height);
  ray.setFromCamera(target,camera);
  const front=ray.intersectObjects(visible,false)[0];
  if(!front)return true;
  delta.subVectors(point,front.point);
  if(delta.dot(ray.ray.direction)<=1e-6)return true;
  // Either side of an oblique edge may hit the adjacent sloping face
  // fractionally closer. Test the original point against the hit plane
  // in world units, independent of the camera's near/far clipping interval.
  if(!front.face)return false;
  normal.copy(front.face.normal).applyNormalMatrix(matrix.getNormalMatrix(front.object.matrixWorld));
  return Math.abs(normal.dot(delta))<=1e-6;
 }
 return (a,b)=>{
  const span=clipped(a,b,rect);
  if(!span)return false;
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
  if(len<1e-5)return false;
  const [lo,hi]=span,n=Math.max(1,Math.ceil((hi-lo)*len/5));
  for(let i=0;i<n;i++){
   const t=lo+(hi-lo)*(i+.5)/n,x=a.x+t*dx,y=a.y+t*dy,z=a.z+(b.z-a.z)*t;
   // On a silhouette the ray can just miss a coplanar front edge.
   const u=dy/len*.0001,v=dx/len*.0001;
   point.set(2*x/width-1,1-2*y/height,z).unproject(camera);
   if(clear(x,y)&&clear(x+u,y-v)&&clear(x-u,y+v))return true;
  }
  return false;
 };
}
export function rangeEdgeHits(meshes,camera,width,height,rect){
 const shown=rect.scope==='visible'?visibleEdges(meshes,camera,width,height,rect):null;
 meshes=meshes.filter(m=>!bodySelectionLocked(m.userData.bodyId));
 const hits=[],seen=new Set(),project=p=>{const q=p.clone().project(camera);return {x:(q.x+1)*width/2,y:(1-q.y)*height/2,z:q.z};},inside=q=>q.x>=rect.left&&q.x<=rect.right&&q.y>=rect.top&&q.y<=rect.bottom;
 for(const mesh of meshes){if(!mesh.visible)continue;const g=mesh.children[0]?.geometry,p=g?.attributes.position;if(!p)continue;const chains=smoothEdgeChains(g);
  for(let i=0;i<p.count;i+=2){const circle=g.userData.circularEdges?.get(i),arc=chains.has(i)?undefined:g.userData.arcEdges?.get(i),chain=chains.get(i),curve=chain||circle||arc,key=chain?mesh.uuid+':curve:'+chain.key:arc?mesh.uuid+':arc:'+arc.key:circle?mesh.uuid+':'+circle.center.join(',')+':'+circle.radius:mesh.uuid+':'+i;if(seen.has(key))continue;seen.add(key);
   const a=new THREE.Vector3().fromBufferAttribute(p,i),b=new THREE.Vector3().fromBufferAttribute(p,i+1),points=(curve?curve.points.map(p=>new THREE.Vector3(...p)):[a,b]).map(project);
   if(points.some(p=>p.z<-1||p.z>1))continue;const selected=rect.crossing?points.some(inside)||points.some((p,j)=>j&&clipped(points[j-1],p,rect)):points.every(inside);
   if(selected&&shown&&!points.some((p,j)=>j&&shown(points[j-1],p)))continue;
   if(selected){hits.push({mesh,a,b,point:a.clone().lerp(b,.5),circle,arc,curve:chain});}
  }
 }return hits;
}
