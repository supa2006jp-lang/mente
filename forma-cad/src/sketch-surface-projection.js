import * as THREE from 'three';
import {cadPosition} from './cad-coordinates.js';
import {cadFaceGroup} from './face-selection.js';

const vector=p=>new THREE.Vector3(...p);
const EPS=1e-7,MAX_POINTS=60000;
const normalOf=([a,b,c])=>b.clone().sub(a).cross(c.clone().sub(a)).normalize();
const key=p=>p.toArray().map(v=>Math.round(v*1e6)).join(',');

// Mesh imports without CAD face IDs have duplicated vertices. Cross only
// shared edges with a small change in normal, never a sharp corner or a gap.
function smoothPatch(count,seed,triangle){
 if(count>150000)throw Error('面の数が多いため曲面を特定できません。CADの面情報があるモデルを使用してください。');
 const sides=new Map(),normals=[],links=[];
 for(let i=0;i<count;i++){
  const tri=triangle(i),ids=tri.map(key);
  normals.push(normalOf(tri));links.push([]);
  for(let j=0;j<3;j++){
   const a=ids[j],b=ids[(j+1)%3],id=a<b?a+'|'+b:b+'|'+a;
   const other=sides.get(id);
   if(other===undefined)sides.set(id,i);
   else if(normals[i].dot(normals[other])>.94){links[other].push(i);links[i].push(other);}
  }
 }
 const connected=new Set([seed]);
 for(const i of connected)for(const other of links[i])connected.add(other);
 return [...connected];
}

// Sphere detection is verified against the entire patch, not just four
// points. A near-planar fit or a toroidal blend stays on the CAD mesh.
function sphereOf(triangles){
 if(triangles.length<12)return null;
 const a=triangles[0][0];
 function farthest(score){
  let best=0,result;
  for(const tri of triangles)for(const p of tri){
   const d=score(p);if(d>best){result=p;best=d;}
  }
  return result;
 }
 const b=farthest(p=>p.distanceToSquared(a));if(!b)return null;
 const u=b.clone().sub(a),temp=new THREE.Vector3();
 const c=farthest(p=>temp.subVectors(p,a).cross(u).lengthSq());if(!c)return null;
 const v=c.clone().sub(a),n=u.clone().cross(v);
 const d=farthest(p=>Math.abs(temp.subVectors(p,a).dot(n)));if(!d)return null;
 const w=d.clone().sub(a),det=n.dot(w);
 if(Math.abs(det)<1e-9*u.lengthSq()*u.length())return null;
 const origin=v.clone().cross(w).multiplyScalar(u.lengthSq())
  .addScaledVector(w.clone().cross(u),v.lengthSq()).addScaledVector(n,w.lengthSq())
  .multiplyScalar(.5/det).add(a);
 const radius=origin.distanceTo(a);
 if(!Number.isFinite(radius)||radius>1e5||radius<1e-6)return null;
 if(!triangles.every(t=>t.every(p=>Math.abs(origin.distanceTo(p)-radius)<Math.max(1e-5,radius*1e-7))))return null;
 // Vertices on just the two rims of a cone also fit a sphere. Its face
 // normals lie in a plane, while a spherical patch bends in two directions.
 const base=normalOf(triangles[0]);
 let tangent,perpendicular;
 for(const tri of triangles){
  const change=normalOf(tri).sub(base);
  if(!tangent){
   if(change.length()>1e-4)tangent=change.normalize();
  }else if(!perpendicular){
   const cross=change.cross(tangent);
   if(cross.length()>1e-4)perpendicular=cross.normalize();
  }else if(Math.abs(change.dot(perpendicular))>1e-4)return {origin,radius};
 }
 return null;
}

export function curvedProjectionTarget(mesh,faceIndex){
 const g=mesh.geometry,p=cadPosition(g),ix=g.index,group=cadFaceGroup(g,faceIndex);
 const triangle=i=>[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(p,ix?ix.getX(i*3+j):i*3+j));
 const seed=triangle(faceIndex),normal=normalOf(seed);
 if(!normal.lengthSq())throw Error('曲面の中央付近を選んでください。');
 let ids=[];
 if(group){
  if(!group.cylinder&&g.userData.planarFaces?.includes(group.faceId))return null;
  for(const part of group.parts||[group])for(let j=part.start;j<part.start+part.count;j+=3)ids.push(j/3);
 }else{
  ids=smoothPatch((ix?.count??p.count)/3,faceIndex,triangle);
 }
 const offset=normal.dot(seed[0]),triangles=ids.map(triangle);
 if(!group?.cylinder&&triangles.every(t=>t.every(q=>Math.abs(q.dot(normal)-offset)<1e-5)))return null;
 const cylinder=group?.projectionCylinder;
 const analytic=cylinder?{origin:vector(cylinder.origin),axis:vector(cylinder.axis).normalize(),radius:cylinder.radius}:sphereOf(triangles);
 return {curved:true,bodyId:mesh.userData.bodyId,triangles,normal,analytic,label:cylinder?'円筒面':analytic?'球面':'曲面'};
}

// Correct the mesh intersection along the projection line to the analytic
// cylinder/sphere. The root nearest the picked patch is on the right side.
function onSurface(p,direction,analytic){
 if(!analytic)return p;
 const {axis,origin,radius}=analytic,delta=p.clone().sub(origin),d=direction.clone();
 if(axis){delta.addScaledVector(axis,-delta.dot(axis));d.addScaledVector(axis,-d.dot(axis));}
 const a=d.lengthSq(),b=delta.dot(d),c=delta.lengthSq()-radius*radius;
 if(a<1e-18)return p;
 const root=Math.sqrt(Math.max(0,b*b-a*c)),t=(-b+(b<0?-root:root))/a;
 return p.clone().addScaledVector(direction,t);
}

// In the sketch view, clip a segment against the three barycentric half
// planes of each hit triangle. This catches tiny islands and hole boundaries
// even when both ends of a long segment miss the face.
function triangleSpan(t,a,b){
 const {p,dx,dy,ex,ey,area,z1,z2}=t;
 const x=a.x-p.x,y=a.y-p.y,h=b.x-a.x,k=b.y-a.y;
 const m=(x*ey-y*ex)/area,n=(dx*y-dy*x)/area,dm=(h*ey-k*ex)/area,dn=(dx*k-dy*h)/area;
 let lo=0,hi=1;
 for(const [start,rate] of [[m,dm],[n,dn],[1-m-n,-dm-dn]]){
  if(Math.abs(rate)<1e-12){if(start< -1e-9)return null;}
  else if(rate>0)lo=Math.max(lo,-start/rate);
  else hi=Math.min(hi,-start/rate);
  if(hi-lo<1e-11)return null;
 }
 return {lo,hi,z:p.z+m*z1+n*z2,slope:dm*z1+dn*z2};
}
function bounds(items){
 let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity;
 for(const t of items){
  left=Math.min(left,t.left);right=Math.max(right,t.right);
  bottom=Math.min(bottom,t.bottom);top=Math.max(top,t.top);
 }
 return {left,right,top,bottom};
}
function tree(items){
 const limits=bounds(items);
 if(items.length<=24)return {...limits,items};
 const horizontal=limits.right-limits.left>limits.top-limits.bottom;
 items.sort(horizontal?(a,b)=>a.left+a.right-b.left-b.right:(a,b)=>a.top+a.bottom-b.top-b.bottom);
 const middle=items.length>>1;
 return {...limits,first:tree(items.slice(0,middle)),last:tree(items.slice(middle))};
}
function spans(root,a,b){
 const results=[],left=Math.min(a.x,b.x)-EPS,right=Math.max(a.x,b.x)+EPS,bottom=Math.min(a.y,b.y)-EPS,top=Math.max(a.y,b.y)+EPS;
 const outside=t=>t.right<left||t.left>right||t.top<bottom||t.bottom>top;
 function visit(node){
  if(outside(node))return;
  if(node.items){
   for(const t of node.items)if(!outside(t)){
    const interval=triangleSpan(t,a,b);if(interval)results.push(interval);
   }
  }else{visit(node.first);visit(node.last);}
 }
 visit(root);
 return results;
}
// Resolve overlapping folds on the clicked side, independent of mesh order.
function visibleSpans(intervals){
 const events=intervals.flatMap(i=>[{at:i.lo,add:true,i},{at:i.hi,add:false,i}]).sort((a,b)=>a.at-b.at);
 const active=new Set(),visible=[];
 let previous=0;
 for(const {at,add,i} of events){
  if(at-previous>1e-11&&active.size){
   const mid=(previous+at)/2;
   let chosen=null,depth=-Infinity;
   for(const interval of active){
    const z=interval.z+mid*interval.slope;
    if(z>depth){chosen=interval;depth=z;}
   }
   visible.push({start:previous,end:at,interval:chosen});
  }
  if(add)active.add(i);else active.delete(i);
  previous=at;
 }
 return visible;
}

function projectionView(target,normal){
 const d=vector(normal).normalize();
 if(d.dot(target.normal)<0)d.negate();
 const u=new THREE.Vector3(...(Math.abs(d.x)<.8?[1,0,0]:[0,1,0])).cross(d).normalize(),v=d.clone().cross(u);
 const local=p=>({x:p.dot(u),y:p.dot(v),z:p.dot(d)});
 const world=(x,y,z)=>onSurface(u.clone().multiplyScalar(x).addScaledVector(v,y).addScaledVector(d,z),d,target.analytic);
 const triangles=[];
 for(const tri of target.triangles){
  const [p,q,r]=tri.map(local),dx=q.x-p.x,dy=q.y-p.y,ex=r.x-p.x,ey=r.y-p.y,area=dx*ey-dy*ex;
  if(area<=1e-13)continue;
  triangles.push({p,dx,dy,ex,ey,area,z1:q.z-p.z,z2:r.z-p.z,left:Math.min(p.x,q.x,r.x),right:Math.max(p.x,q.x,r.x),bottom:Math.min(p.y,q.y,r.y),top:Math.max(p.y,q.y,r.y)});
 }
 const root=tree(triangles);
 return {local,world,direction:d.toArray(),correct:p=>onSurface(p,d,target.analytic),hits:(a,b)=>visibleSpans(spans(root,a,b))};
}

function samples(path){
 if(!path.circle&&!path.ellipse)return path.points;
 const center=vector((path.circle||path.ellipse).center);
 const a=path.ellipse?vector(path.ellipse.a):vector(path.points[0]).sub(center);
 const b=path.ellipse?vector(path.ellipse.b):vector(path.circle.normal).cross(a);
 const steps=4*Math.ceil(Math.max(128,path.points.length,Math.PI/Math.acos(1-Math.min(.002/Math.max(a.length(),b.length()),1)))/4);
 return Array.from({length:steps},(_,i)=>center.clone().addScaledVector(a,Math.cos(i*2*Math.PI/steps)).addScaledVector(b,Math.sin(i*2*Math.PI/steps)).toArray());
}

export function projectSurfaceSketch(sources,target){
 const paths=[],directions=[],views=new Map();
 let total=0,partial=false;
 for(const source of sources){
  if(source.kind!=='sketch'||!source.normal)throw Error('曲面には「スケッチ」を選んで投影してください。');
  const id=source.normal.join(',');
  if(!views.has(id)){
   if(views.size>=4)views.clear();
   views.set(id,projectionView(target,source.normal));
  }
  const view=views.get(id);
  for(const path of source.paths){
   const points=samples(path).map(p=>view.local(vector(p))),pieces=[];
   let line=[];
   function append(p){
    if(line.length&&line.at(-1).distanceTo(p)<EPS)return;
    if(++total>MAX_POINTS)throw Error('曲面投影の点数が多すぎます。図形を分けて投影してください。');
    line.push(p);
   }
   function flush(){if(line.length)pieces.push(line);line=[];}
   function refine(start,end,level){
    if(target.analytic&&level<14){
     const mid=start.clone().lerp(end,.5),corrected=view.correct(mid);
     if(mid.distanceTo(corrected)>.002){
      refine(start,corrected,level+1);refine(corrected,end,level+1);return;
     }
    }
    append(end);
   }
   const single=points.length===1,count=single?1:path.closed?points.length:points.length-1;
   for(let i=0;i<count;i++){
    const a=points[i],b=points[(i+1)%points.length];
    let covered=0;
    for(const {start,end,interval} of view.hits(a,b)){
     const at=t=>view.world(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,interval.z+t*interval.slope);
     const p=at(start),q=at(end);
     if(start-covered>1e-8||line.length&&line.at(-1).distanceTo(p)>1e-5){flush();partial=true;}
     if(!line.length)append(p);
     refine(p,q,0);covered=end;
    }
    if(covered<1-1e-8){partial=true;flush();}
   }
   flush();
   if(path.closed&&pieces.length>1&&pieces[0][0].distanceTo(pieces.at(-1).at(-1))<1e-5){
    pieces[0]=pieces.pop().slice(0,-1).concat(pieces[0]);
   }
   for(const piece of pieces){
    if(!single&&piece.length<2)continue;
    if(piece.length>2&&piece[0].distanceTo(piece.at(-1))<1e-5)piece[piece.length-1]=piece[0];
    paths.push(piece.map(p=>p.toArray()));directions.push(view.direction);
   }
  }
 }
 if(!paths.length)throw Error('曲面に当たる線がありません。スケッチの正面から見て、線と曲面が重なる位置にしてください。');
 return {paths,partial,directions,bodyId:target.bodyId};
}
