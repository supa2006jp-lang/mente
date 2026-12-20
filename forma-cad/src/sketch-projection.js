import * as THREE from 'three';
import {defaults,validateFeature} from './geometry.js';
import {basisFor,planarFace,worldPoint} from './frames.js';
import {cadPosition} from './cad-coordinates.js';
import {cadFaceGroup,cadFaceKey} from './face-selection.js';

const EPS=1e-7;
const key=p=>p.map(n=>Math.round(n/EPS)).join(',');
const vec=p=>new THREE.Vector3(...p);
const tuple=p=>p.isVector3?p.toArray():[...p];
const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<EPS;

// A shared edge may arrive reversed and two rims may project onto the same circle.
function pathKey(points,closed){
 const keys=points.map(key);
 const start=closed?keys.reduce((best,k,i)=>k<keys[best]?i:best,0):0;
 const ordered=keys.slice(start).concat(keys.slice(0,start)),forward=ordered.join('|');
 const reverse=(closed?[ordered[0],...ordered.slice(1).reverse()]:ordered.reverse()).join('|');
 return (closed?'c':'o')+(forward<reverse?forward:reverse);
}

export function projectionEdge(edge){
 const path=edge.circle||edge.curve||edge.arc;
 const points=(path?.points||[edge.a,edge.b]).map(tuple);
 const closed=!!edge.circle||!!path?.closed||key(points[0])===key(points.at(-1));
 if(closed&&key(points[0])===key(points.at(-1)))points.pop();
 const bodyId=edge.bodyId??edge.mesh.userData.bodyId;
 return {kind:'edge',key:bodyId+':edge:'+pathKey(points,closed),paths:[{points,closed,circle:edge.circle}]};
}

// Use the original CAD coordinates. Cancel shared triangulation edges including
// duplicated vertices at a face seam, then walk each independent boundary.
function faceLoops(g,group){
 const attr=cadPosition(g),index=g.index,edges=new Map();
 const point=i=>new THREE.Vector3().fromBufferAttribute(attr,index?index.getX(i):i).toArray();
 for(const part of group.parts||[group]){
  for(let i=part.start;i<part.start+part.count;i+=3){
   const pts=[point(i),point(i+1),point(i+2)],ids=pts.map(key);
   for(let j=0;j<3;j++){
    const k=(j+1)%3,a=ids[j],b=ids[k];
    if(a===b)continue;
    const id=a<b?a+'|'+b:b+'|'+a;
    if(!edges.delete(id))edges.set(id,{a,b,p:pts[j],q:pts[k]});
   }
  }
 }
 const adjacency=new Map(),loops=[];
 for(const edge of edges.values())for(const k of [edge.a,edge.b]){
  if(!adjacency.has(k))adjacency.set(k,[]);
  adjacency.get(k).push(edge);
 }
 for(const seed of edges.values()){
  if(seed.used)continue;
  let edge=seed,cursor=seed.a;
  const points=[];
  do{
   edge.used=true;
   const forward=cursor===edge.a;
   points.push(forward?edge.p:edge.q);
   cursor=forward?edge.b:edge.a;
   if(cursor===seed.a)break;
   edge=adjacency.get(cursor).find(e=>!e.used);
   if(!edge)throw Error('面の境界が閉じていません。辺を選択してください。');
  }while(edge);
  if(points.length>=3)loops.push(points);
 }
 return loops;
}

function circleNormal(circle){
 const points=circle.points,c=vec(circle.center),a=vec(points[0]).sub(c);
 for(let i=Math.floor(points.length/4);i<points.length;i++){
  const n=a.clone().cross(vec(points[i]).sub(c));
  if(n.lengthSq()>1e-18)return n.normalize();
 }
 throw Error('円の方向を取得できません。');
}

function matchingRim(points,rims){
 if(points.length<12)return;
 for(const circle of rims){
  const c=vec(circle.center),tol=Math.max(1e-5,circle.radius*1e-6);
  if(Math.abs(vec(points[0]).distanceTo(c)-circle.radius)>tol)continue;
  const n=circleNormal(circle);
  if(points.every(p=>{
   const r=vec(p).sub(c);
   return Math.abs(r.dot(n))<=tol&&Math.abs(r.length()-circle.radius)<=tol;
  }))return circle;
 }
}

export function projectionFace(mesh,index,asPlane=false){
 const geometry=mesh.geometry,bodyId=mesh.userData.bodyId,group=cadFaceGroup(geometry,index);
 if(asPlane){
  const face=planarFace(geometry,index);
  if(group){
   const n=vec(face.frame.n),attr=cadPosition(geometry),p=new THREE.Vector3();
   for(const part of group.parts||[group])for(let i=part.start;i<part.start+part.count;i++){
    p.fromBufferAttribute(attr,geometry.index?geometry.index.getX(i):i);
    if(Math.abs(p.dot(n)-face.offset)>1e-5)throw Error('投影先には平らな面を選択してください。');
   }
  }
  return {plane:'CUSTOM',frame:face.frame,offset:face.offset};
 }
 let loops,id;
 if(group){loops=faceLoops(geometry,group);id=cadFaceKey(bodyId,group);}
 else{
  const face=planarFace(geometry,index);
  loops=[face.outer,...face.holes].map(r=>r.map(p=>worldPoint(face,p).toArray()));
  id=bodyId+':face:'+pathKey(loops[0],true);
 }
 if(!loops.length)throw Error('境界のある面を選択してください。');
 const rims=new Set(mesh.children[0]?.geometry?.userData.circularEdges?.values());
 return {kind:'face',key:id,paths:loops.map(points=>({points,closed:true,circle:matchingRim(points,rims)}))};
}

// The source shape is used only during this call. Output consists solely of
// ordinary, editable sketches, with no body identifiers or topology links.
export function projectSketch(sources,target,{groupId=crypto.randomUUID(),groupNumber=1}={}){
 const {u,v,n}=basisFor(target);
 const uv=p=>[p.dot(u),p.dot(v)];
 const entries=new Map();
 function add(id,center,shape){
  if(entries.has(id))return;
  const {x,y,z}=worldPoint(target,center);
  const feature={...defaults,...shape,kind:'sketch',id:crypto.randomUUID(),groupId,groupNumber,
   name:'投影 '+(entries.size+1),plane:target.plane,x,y,z};
  if(target.frame)feature.frame=structuredClone(target.frame);
  validateFeature(feature);
  entries.set(id,feature);
 }
 function line(a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],width=Math.hypot(dx,dy);
  const center=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  // A normal line has a 0.1 mm minimum. Preserve smaller distances verbatim.
  const shape=width>=.1&&width<=10000?{profile:'line',mode:'thin',width,angle:Math.atan2(dy,dx)*180/Math.PI}:
   {profile:'polyline',points:[a,b],closed:false};
  add(pathKey([a,b],false),center,shape);
 }
 for(const {paths} of sources)for(const path of paths){
  let points=[],closed=path.closed;
  if(path.circle){
   const circle=path.circle,c=vec(circle.center),center=uv(c),axis=circleNormal(circle);
   const major=n.clone().cross(axis),r=circle.radius;
   if(major.length()<1e-9&&2*r>=.1&&2*r<=10000){
    add('circle'+key([...center,r]),center,{profile:'circle',diameter:2*r});
    continue;
   }
   if(major.length()<1e-9)major.copy(u);
   major.normalize().multiplyScalar(r);
   if(Math.abs(axis.dot(n))<1e-10){line(uv(c.clone().sub(major)),uv(c.clone().add(major)));continue;}
   // Tilted circles become ellipses. Include all four extrema and preserve
   // at least the source sampling density, with a 0.005 mm chord tolerance.
   const minor=axis.clone().cross(major);
   const count=4*Math.ceil(Math.max(128,path.points.length,Math.PI/Math.acos(1-Math.min(.005/r,1)))/4);
   if(count>20000)throw Error('投影する円の点数がスケッチの上限を超えています。');
   for(let i=0;i<count;i++){
    const angle=i*2*Math.PI/count;
    points.push(uv(c.clone().addScaledVector(major,Math.cos(angle)).addScaledVector(minor,Math.sin(angle))));
   }
  }else{
   for(const p of path.points){
    const q=uv(vec(p));
    if(!points.length||!near(points.at(-1),q))points.push(q);
   }
   if(points.length>1&&near(points[0],points.at(-1))){points.pop();closed=true;}
  }
  if(!points.length)continue;
  const a=points[0];
  if(points.length===1){add('point'+key(a),a,{profile:'point'});continue;}
  // An edge-on face collapses to one span, even if the contour doubles back.
  const dx=points[1][0]-a[0],dy=points[1][1]-a[1],length=Math.hypot(dx,dy);
  if(points.every(([x,y])=>Math.abs((y-a[1])*dx-(x-a[0])*dy)<EPS*length)){
   let lo=0,hi=0,start=a,end=a;
   for(const p of points){
    const s=(p[0]-a[0])*dx+(p[1]-a[1])*dy;
    if(s<lo){lo=s;start=p;}if(s>hi){hi=s;end=p;}
   }
   line(start,end);continue;
  }
  const center=points.reduce(([x,y],p)=>[x+p[0]/points.length,y+p[1]/points.length],[0,0]);
  add(pathKey(points,closed),center,{profile:'polyline',closed,points});
 }
 return [...entries.values()];
}
