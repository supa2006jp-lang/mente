import * as THREE from 'three';
import {basisFor,worldPoint} from './frames.js';
import {countersinkDepth} from './countersink.js';
import {holeProfileRotation} from './hole-profiles.js';

export const mm=x=>Number(x.toFixed(3));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const plus=(p,v,d)=>[p[0]+v[0]*d,p[1]+v[1]*d];
export function localPoint({face,point}){
 const b=basisFor(face);
 return [point.dot(b.u),point.dot(b.v)];
}
function bounds(ring){
 let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity;
 for(const [x,y] of ring){left=Math.min(left,x);right=Math.max(right,x);bottom=Math.min(bottom,y);top=Math.max(top,y);}
 return {left,right,bottom,top};
}
function pointSegment(p,a,b){
 const v=sub(b,a),t=Math.max(0,Math.min(1,dot(sub(p,a),v)/(dot(v,v)||1)));
 return Math.hypot(...sub(p,plus(a,v,t)));
}
function segmentGap(a,b,c,d){
 const v=sub(b,a),w=sub(d,c),det=cross(v,w),u=sub(c,a);
 if(Math.abs(det)>1e-10){
  const t=cross(u,w)/det,s=cross(u,v)/det;
  if(t>=0&&t<=1&&s>=0&&s<=1)return 0;
 }
 return Math.min(pointSegment(a,c,d),pointSegment(b,c,d),pointSegment(c,a,b),pointSegment(d,a,b));
}
function inside(ring,p){
 let hit=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const a=ring[i],b=ring[j];
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])hit=!hit;
 }
 return hit;
}
export const containsPoint=(face,p)=>inside(face.outer,p)&&!face.holes?.some(r=>inside(r,p));

// Four projected bounds plus the actual straight edges. Distances on a
// rotated or slanted face are in its own orthonormal plane, not world XY.
export function edgeReferences(face){
 const ring=face.outer,b=bounds(ring),out={
  left:{n:[1,0],offset:b.left,label:'左端 (−U)'},right:{n:[-1,0],offset:-b.right,label:'右端 (+U)'},
  top:{n:[0,-1],offset:-b.top,label:'上端 (+V)'},bottom:{n:[0,1],offset:b.bottom,label:'下端 (−V)'}
 };
 const ends=Object.values(out);
 const sign=Math.sign(ring.reduce((sum,p,i)=>sum+cross(p,ring[(i+1)%ring.length]),0));
 for(let i=0;i<ring.length;i++){
  const a=ring[i],v=sub(ring[(i+1)%ring.length],a),len=Math.hypot(...v);
  if(len<1e-6)continue;
  const n=[-sign*v[1]/len,sign*v[0]/len],offset=dot(n,a);
  if(ends.some(e=>dot(n,e.n)>1-1e-10&&Math.abs(e.offset-offset)<1e-5))continue;
  if(ring.length>64&&len<.02*Math.max(b.right-b.left,b.top-b.bottom))continue;
  out['edge'+i]={n,offset,label:'辺 '+(i+1)+' ・ '+mm(len)+' mm',edge:[a,ring[(i+1)%ring.length]]};
 }
 return out;
}
export function edgeDistance(ref,p){return dot(ref.n,p)-ref.offset;}
export function locateFromEdges(face,refs,distances){
 const [a,b]=refs,det=cross(a.n,b.n);
 if(Math.abs(det)<1e-6)throw Error('平行でない2辺を選んでください');
 if(!distances.every(x=>Number.isFinite(x)&&x>=0&&x<=100000))throw Error('端からの距離を0以上の数値で入れてください');
 const x=a.offset+distances[0],y=b.offset+distances[1];
 const p=[(x*b.n[1]-y*a.n[1])/det,(y*a.n[0]-x*b.n[0])/det];
 if(!containsPoint(face,p))throw Error('中心が面の外か既存の穴にあります。距離を小さくしてください');
 return worldPoint(face,p);
}
export function cornerPoints(face,distances){
 const refs=edgeReferences(face);
 return [['left','top'],['right','top'],['right','bottom'],['left','bottom']].map(keys=>
  locateFromEdges(face,keys.map(k=>refs[k]),distances));
}
export function referenceLines(placement,refs){
 const p=localPoint(placement),line=q=>worldPoint(placement.face,q);
 return refs.flatMap(ref=>{
  const q=plus(p,ref.n,-edgeDistance(ref,p));
  return [[placement.point,line(q)],...(ref.edge?[ref.edge.map(line)]:[])];
 });
}

export function seatDepth(f){
 return f.counterbore?f.counterboreDepth:f.countersink?countersinkDepth(f):0;
}
export function entryDiameter(f){
 return f.counterbore?f.counterboreDiameter:f.countersink?f.countersinkDiameter:f.diameter;
}
function footprint(f,center,rotation=0){
 const radius=entryDiameter(f)/2,a=holeProfileRotation(f)+rotation;
 const d=f.holeSlot?f.holeSlot.travel/2:0;
 const along=[Math.cos(a),Math.sin(a)];
 const p=plus(center,along,-d),q=plus(center,along,d);
 const roof=[];
 if(f.holePrint?.type==='tear'){
  const up=[-along[1],along[0]],peak=plus(center,up,radius*Math.SQRT2);
  for(const sign of [-1,1]){
   const shoulder=plus(plus(center,up,radius/Math.SQRT2),along,sign*radius/Math.SQRT2);
   roof.push([peak,shoulder]);
  }
 }
 return {p,q,radius,roof};
}
export function edgeWall(face,f,center){
 const {p,q,radius,roof}=footprint(f,center);
 let wall=Infinity;
 for(const ring of [face.outer,...(face.holes||[])]){
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length];
   wall=Math.min(wall,segmentGap(p,q,a,b)-radius);
   for(const [peak,shoulder] of roof)wall=Math.min(wall,segmentGap(peak,shoulder,a,b));
  }
 }
 return wall;
}
export function spacing(a,b){
 const frame=basisFor(a.face),xy=p=>[p.dot(frame.u),p.dot(frame.v)];
 if(a.bodyId!==b.bodyId||Math.abs(a.point.clone().sub(b.point).dot(frame.n))>1e-4||basisFor(b.face).n.dot(frame.n)<.99999)return Infinity;
 const u=basisFor(b.face).u,rotation=Math.atan2(u.dot(frame.v),u.dot(frame.u));
 const first=footprint(a.feature,xy(a.point)),second=footprint(b.feature,xy(b.point),rotation);
 let gap=segmentGap(first.p,first.q,second.p,second.q)-first.radius-second.radius;
 // A teardrop extends beyond its circular envelope. Check each sloping
 // roof against the other bore and against the opposite roof segments.
 for(const [a,b] of [[first,second],[second,first]]){
  for(const [p,q] of a.roof){
   gap=Math.min(gap,segmentGap(p,q,b.p,b.q)-b.radius);
   for(const [u,v] of b.roof)gap=Math.min(gap,segmentGap(p,q,u,v));
  }
 }
 return gap;
}

// Cast on an independent two-sided mesh. Never change display materials or
// their culling, and collapse duplicate intersections along triangle edges.
const surface=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
const probes=new WeakMap();
export function axisHits(geometry,point,normal){
 if(!geometry?.attributes?.position)return [];
 let probe=probes.get(geometry);
 if(!probe){probe=new THREE.Mesh(geometry,surface);probes.set(geometry,probe);}
 const ray=new THREE.Raycaster(point.clone().addScaledVector(normal,.005),normal.clone().negate());
 const hits=[];
 for(const hit of ray.intersectObject(probe,false)){
  const depth=hit.point.clone().sub(point).dot(normal)*-1,facing=hit.face.normal.dot(normal);
  if(depth<-.0001||Math.abs(facing)<1e-7)continue;
  const last=hits.at(-1);
  if(last&&Math.abs(last.depth-depth)<1e-5){
   if(Math.abs(facing)>Math.abs(last.facing))last.facing=facing;
   continue;
  }
  hits.push({depth:Math.max(0,depth),facing});
 }
 return hits;
}
export function wallAnalysis(placement,f,geometry){
 const {point,face}=placement,basis=basisFor(face),center=localPoint(placement);
 const {p,q,radius,roof}=footprint(f,center);
 const key=[point.x,point.y,point.z,f.diameter,!!f.counterbore,radius,...p,...q,...(roof[0]?.[0]??[])].join('/');
 let data=placement.sample;
 if(!data||data.key!==key||data.geometry!==geometry){
  const sample=uv=>{
   const hits=axisHits(geometry,worldPoint(face,uv),basis.n);
   const first=hits.find(hit=>hit.depth>.0001);
   return first?.facing<0?first.depth:null;
  };
  const thickness=sample(center);
  let below=thickness,belowSeat=thickness;
  const near=(x,y)=>x===null?y:y===null?x:Math.min(x,y);
  // Check both ends and the middle of slots, and the edge of a head
  // recess. On complex or sloping bodies these are local estimates.
  const stations=f.holeSlot?[p,center,q]:[center];
  for(const c of stations){
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4,v=[Math.cos(a),Math.sin(a)];
    below=near(below,sample(plus(c,v,f.diameter*.499)));
    if(f.counterbore)belowSeat=near(belowSeat,sample(plus(c,v,radius*.998)));
   }
  }
  if(roof.length){
   const peak=sub(roof[0][0],center);
   below=near(below,sample(plus(center,peak,.499*f.diameter/radius)));
   if(f.counterbore)belowSeat=near(belowSeat,sample(plus(center,peak,.998)));
  }
  data=placement.sample={key,geometry,thickness,below,belowSeat};
 }
 const {thickness,below,belowSeat}=data,h=seatDepth(f),wall=edgeWall(face,f,center);
 const seat=h&&belowSeat!==null?belowSeat-h:null;
 const bottom=!f.throughAll&&below!==null?below-Math.abs(f.depth):null;
 return {thickness,wall,seat,bottom};
}
