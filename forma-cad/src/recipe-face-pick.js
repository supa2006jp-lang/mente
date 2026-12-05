import {Raycaster,Vector2,Vector3,Matrix3,Plane} from 'three';
import {cadFaceGroup} from './face-selection.js';
import {cadPosition} from './cad-coordinates.js';
import {planarFace,worldPoint} from './frames.js';
const cache=new WeakMap(),planeCache=new WeakMap();
function planeIndices(g){if(planeCache.has(g))return planeCache.get(g);const p=cadPosition(g),ix=g.index,planes=new Map(),at=i=>new Vector3().fromBufferAttribute(p,ix?ix.getX(i):i);for(let i=0;i<(ix?.count??p.count);i+=3){const a=at(i),n=at(i+1).sub(a).cross(at(i+2).sub(a)).normalize();if(n.lengthSq()<.5)continue;const key=[...n.toArray(),n.dot(a)].map(x=>x.toFixed(5)).join(',');if(!planes.has(key))planes.set(key,{index:i/3,n});}const out=[...planes.values()];planeCache.set(g,out);return out;}
const v=p=>new Vector3(...p),distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function ringCenter(ring){let area=0,x=0,y=0;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],d=a[0]*b[1]-b[0]*a[1];area+=d;x+=(a[0]+b[0])*d;y+=(a[1]+b[1])*d;}return Math.abs(area)>1e-9?[x/(3*area),y/(3*area)]:ring[0];}
export function circleCenter(ring){if(ring.length<12)return null;const [a,b,c]=[ring[0],ring[Math.floor(ring.length/3)],ring[Math.floor(ring.length*2/3)]],d=2*(a[0]*(b[1]-c[1])+b[0]*(c[1]-a[1])+c[0]*(a[1]-b[1]));if(Math.abs(d)<1e-10)return null;const q=p=>p[0]*p[0]+p[1]*p[1],center=[(q(a)*(b[1]-c[1])+q(b)*(c[1]-a[1])+q(c)*(a[1]-b[1]))/d,(q(a)*(c[0]-b[0])+q(b)*(a[0]-c[0])+q(c)*(b[0]-a[0]))/d],radius=distance(center,a);return ring.every(p=>Math.abs(distance(p,center)-radius)<Math.max(.001,radius*.002))?center:null;}
export function straightEdges(ring){if(circleCenter(ring))return [];let r=ring.map(p=>[...p]),changed=true;while(changed&&r.length>3){changed=false;for(let i=0;i<r.length;i++){const a=r[(i+r.length-1)%r.length],b=r[i],c=r[(i+1)%r.length],cross=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(Math.abs(cross)<1e-5*Math.max(1,distance(a,b)+distance(b,c))&&distance(a,c)>=Math.max(distance(a,b),distance(b,c))){r.splice(i,1);changed=true;break;}}}
 return r.flatMap((a,i)=>{const b=r[(i+1)%r.length],prev=r[(i+r.length-1)%r.length],next=r[(i+2)%r.length],len=distance(a,b),turn=(p,q,s)=>Math.abs(Math.atan2((q[0]-p[0])*(s[1]-q[1])-(q[1]-p[1])*(s[0]-q[0]),(q[0]-p[0])*(s[0]-q[0])+(q[1]-p[1])*(s[1]-q[1])));if(len<1e-6||(r.length>8&&turn(prev,a,b)<.26&&turn(a,b,next)<.26))return [];return [{a,b,mid:[(a[0]+b[0])/2,(a[1]+b[1])/2]}];});}
export function recipeSnapFrame(region,matrix,point,{mode='point',alignEdge=false}={}){
 const world=p=>worldPoint(region,p).applyMatrix4(matrix),n=v(region.frame.n).applyMatrix3(new Matrix3().getNormalMatrix(matrix)).normalize(),u=Math.abs(n.x)<.9?new Vector3(1,0,0):new Vector3(0,1,0);u.addScaledVector(n,-u.dot(n)).normalize();
 const edges=[region.outer,...region.holes].flatMap(straightEdges).map(e=>({...e,world:world(e.mid)})).sort((a,b)=>a.world.distanceTo(point)-b.world.distanceTo(point));let origin=point.clone();
 if(mode==='face')origin=world(ringCenter(region.outer));
 else if(mode==='hole'){const holes=region.holes.map(circleCenter).filter(Boolean).map(world).sort((a,b)=>a.distanceTo(point)-b.distanceTo(point));if(!holes.length)throw Error('この面に円形の穴はありません。穴の縁の平らな面を選択してください。');origin=holes[0];}
 else if(mode==='edge'){if(!edges.length)throw Error('この面に直線の辺がありません。');origin=edges[0].world;}
 if(alignEdge){if(!edges.length)throw Error('向きを合わせる直線の辺がありません。');u.copy(world(edges[0].b).sub(world(edges[0].a))).normalize();const first=u.toArray().find(x=>Math.abs(x)>1e-7);if(first<0)u.negate();}
 return {origin:origin.toArray(),u:u.toArray(),v:n.clone().cross(u).normalize().toArray(),n:n.toArray()};
}
function regionFor(mesh,index){const g=mesh.geometry;let entries=cache.get(g);if(!entries){entries=new Map();cache.set(g,entries);}const group=cadFaceGroup(g,index);if(group?.cylinder||(group&&g.userData.planarFaces&&!g.userData.planarFaces.includes(group.faceId)))throw Error('平らな面を選択してください。');const key=group?.faceId??index;if(!entries.has(key))entries.set(key,planarFace(g,index));return entries.get(key);}
const inside=(p,r)=>{let yes=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;};
export function pickRecipeFrame(event,canvas,camera,mesh,options={}){
 if(!mesh?.visible)return null;mesh.updateMatrixWorld(true);const rect=canvas.getBoundingClientRect(),ray=new Raycaster();ray.setFromCamera(new Vector2((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1),camera);
 const hit=ray.intersectObject(mesh,false)[0];let failure;
 if(hit)try{return recipeSnapFrame(regionFor(mesh,hit.faceIndex),mesh.matrixWorld,hit.point,options);}catch(e){failure=e;}
 // A ray through a hole has no triangle hit on its entry plane. Inspect only planar CAD groups.
 if(options.mode==='hole'){const groups=mesh.geometry.userData.faceGroups||[],regions=new Set(),candidates=[];for(const group of groups){if(!mesh.geometry.userData.planarFaces?.includes(group.faceId))continue;try{regions.add(regionFor(mesh,Math.floor(group.start/3)));}catch{}}
 if(!groups.length){const normalMatrix=new Matrix3().getNormalMatrix(mesh.matrixWorld);for(const p of planeIndices(mesh.geometry)){if(p.n.clone().applyMatrix3(normalMatrix).dot(ray.ray.direction)>=-1e-6)continue;try{const region=regionFor(mesh,p.index);if(region.holes.length)regions.add(region);}catch{}}}
 for(const region of regions){const n=v(region.frame.n).applyMatrix3(new Matrix3().getNormalMatrix(mesh.matrixWorld)).normalize();if(n.dot(ray.ray.direction)>=-1e-6)continue;const plane=new Plane().setFromNormalAndCoplanarPoint(n,worldPoint(region,region.outer[0]).applyMatrix4(mesh.matrixWorld)),point=ray.ray.intersectPlane(plane,new Vector3());if(!point||hit&&point.distanceTo(ray.ray.origin)>hit.distance+.001)continue;const local=point.clone().applyMatrix4(mesh.matrixWorld.clone().invert()),p=[local.dot(v(region.frame.u)),local.dot(v(region.frame.v))];if(!region.holes.some(h=>inside(p,h)))continue;try{candidates.push({distance:point.distanceTo(ray.ray.origin),frame:recipeSnapFrame(region,mesh.matrixWorld,point,options)});}catch{}}
 if(candidates.length)return candidates.sort((a,b)=>a.distance-b.distance)[0].frame;}
 if(failure)throw failure;return null;
}
