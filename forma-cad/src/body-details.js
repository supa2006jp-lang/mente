import * as THREE from 'three';
import {cadPosition} from './cad-coordinates.js';
import {arcEdges} from './arc-edges.js';
import {arcCenters} from './arc-centers.js';
import {circularEdges} from './circular-edges.js';

// A per-rebuild table. The key is only a shortlist. Position, triangle
// winding, normals and CAD face membership are checked before any reuse.
const saved=new WeakMap();
const at=(p,i)=>new THREE.Vector3().fromBufferAttribute(p,i);
function describe(g,faceted){
 const p=cadPosition(g),v=g.attributes.position,n=g.attributes.normal,ix=g.index;
 if(!p||p.count<3||!n||n.count!==p.count||v.count!==p.count||p.count>150000||
    v.isInterleavedBufferAttribute||p.isInterleavedBufferAttribute||n.isInterleavedBufferAttribute||ix?.isInterleavedBufferAttribute)return;
 const count=ix?.count??p.count;
 for(let i=0;i<count;i+=3){
  const [a,b,c]=ix?[ix.getX(i),ix.getX(i+1),ix.getX(i+2)].sort((a,b)=>a-b):[i,i+1,i+2];
  const anchor=at(p,a),x=at(p,b).sub(anchor),y=at(p,c).sub(anchor),z=x.clone().cross(y);
  if(z.lengthSq()<1e-14)continue;
  const key=[faceted,p.count,count,!!ix,Math.round(x.length()*1000),Math.round(y.length()*1000),
   Math.round(at(p,p.count-1).distanceTo(anchor)*1000),g.userData.faceGroups?.length||0].join('/');
  x.normalize();z.normalize();y.crossVectors(z,x);
  const frame=new THREE.Matrix4().makeBasis(x,y,z).setPosition(anchor);
  return {g,p,v,n,ix,frame,key,faceted,pv:p.version,vv:v.version,nv:n.version,iv:ix?.version,
   groups:g.userData.faceGroups,planes:g.userData.planarFaces,pa:p.array,va:v.array,na:n.array,ia:ix?.array};
 }
}
function valid(s){
 const {g,p,n,ix,v}=s;
 return p.array===s.pa&&v.array===s.va&&n.array===s.na&&ix?.array===s.ia&&
  cadPosition(g)===p&&g.attributes.position===v&&p.version===s.pv&&v.version===s.vv&&
  g.attributes.normal===n&&n.version===s.nv&&g.index===ix&&ix?.version===s.iv&&
  g.userData.faceGroups===s.groups&&g.userData.planarFaces===s.planes;
}
function sameFaces(a,b){
 // A native copy has different face IDs. Compare partitions, not their IDs.
 if(!a.groups?.length)return true;
 if(!!a.planes!==!!b.planes)return false;
 const p=new Set(a.planes),q=new Set(b.planes),forward=new Map(),back=new Map();
 for(let i=0;i<a.groups.length;i++){
  const x=a.groups[i],y=b.groups[i],u=x.faceId,v=y.faceId;
  if(x.start!==y.start||x.count!==y.count||p.has(u)!==q.has(v)||
     forward.has(u)&&forward.get(u)!==v||back.has(v)&&back.get(v)!==u)return false;
  forward.set(u,v);back.set(v,u);
 }
 return true;
}
function winding(a,b){
 if(!a.ix)return 1;
 let sign=0;
 const x=a.ix.array,y=b.ix.array;
 for(let i=0;i<x.length;i+=3){
  const u=x[i],v=x[i+1],w=x[i+2],r=y[i],s=y[i+1],t=y[i+2];
  if(u===r&&v===s&&w===t){
   if(sign<0&&u!==v&&v!==w&&u!==w)return 0;
   if(u!==v&&v!==w&&u!==w)sign=1;
   continue;
  }
  if(!((u===r&&v===t&&w===s)||(u===s&&v===r&&w===t)||(u===t&&v===s&&w===r)))return 0;
  if(u===v||v===w||u===w)continue;
  if(sign>0)return 0;
  sign=-1;
 }
 return sign;
}
function transform(a,b){
 const sign=winding(a,b);
 if(!sign||!sameFaces(a,b))return;
 const matrix=b.frame.clone();
 if(sign<0)matrix.scale(new THREE.Vector3(1,1,-1));
 matrix.multiply(a.frame.clone().invert());
 const u=new THREE.Vector3(),v=new THREE.Vector3();
 for(let i=0;i<a.p.count;i++){
  u.fromBufferAttribute(a.p,i).applyMatrix4(matrix);v.fromBufferAttribute(b.p,i);
  if(!(u.distanceToSquared(v)<1e-16))return;
  // A stale double-precision copy must not mask changes to the GPU surface.
  if(b.p!==b.v&&(Math.fround(v.x)!==b.v.getX(i)||Math.fround(v.y)!==b.v.getY(i)||Math.fround(v.z)!==b.v.getZ(i)))return;
  if(a.p!==a.v&&(Math.fround(a.p.getX(i))!==a.v.getX(i)||Math.fround(a.p.getY(i))!==a.v.getY(i)||Math.fround(a.p.getZ(i))!==a.v.getZ(i)))return;
  u.fromBufferAttribute(a.n,i).transformDirection(matrix);v.fromBufferAttribute(b.n,i).normalize();
  if(!(u.distanceToSquared(v)<1e-10))return;
 }
 return {matrix,mirrored:sign<0};
}
function indices(s){
 // Outline coordinates are endpoints on the original surface. Rebuild each
 // endpoint from the destination vertex, including any double precision data.
 const points=new Map(),key=(p,i)=>p.getX(i)+','+p.getY(i)+','+p.getZ(i);
 for(let i=0;i<s.v.count;i++){
  const k=key(s.v,i);
  if(!points.has(k))points.set(k,i);
 }
 const p=s.outline.attributes.position,out=new Uint32Array(p.count);
 for(let i=0;i<p.count;i++){
  const index=points.get(key(p,i));
  if(index===undefined)return;
  out[i]=index;
 }
 return out;
}
function copyDetail(a,b,{matrix,mirrored}){
 const route=a.route??=indices(a);
 if(!route)return;
 let order=route;
 // Reversing winding can change the renderer's enumeration of lines. Keep
 // native line order and direction for saved edge selections on a mirror.
 if(mirrored){
  const raw=new THREE.EdgesGeometry(b.g,28),p=raw.attributes.position;
  const key=(v,i)=>v.getX(i)+','+v.getY(i)+','+v.getZ(i);
  const pair=(u,v)=>u<v?u+'|'+v:v+'|'+u;
  const keep=new Map(),dest=[];
  for(let i=0;i<route.length;i+=2){
   const u=route[i],v=route[i+1],start=key(b.v,u);
   keep.set(pair(start,key(b.v,v)),{u,v,start});
  }
  for(let i=0;i<p.count;i+=2){
   const start=key(p,i),edge=keep.get(pair(start,key(p,i+1)));
   if(edge)edge.start===start?dest.push(edge.u,edge.v):dest.push(edge.v,edge.u);
  }
  raw.dispose();
  if(dest.length!==route.length)return;
  order=dest;
 }
 const positions=new Float32Array(order.length*3),native=b.p===b.v||b.faceted?null:new Float64Array(order.length*3);
 const point=new THREE.Vector3();
 for(let j=0;j<order.length;j++){
  point.fromBufferAttribute(b.v,order[j]).toArray(positions,j*3);
  if(native)point.fromBufferAttribute(b.p,order[j]).toArray(native,j*3);
 }
 let refs=a.refs.map(r=>({...r,point:point.fromArray(r.point).applyMatrix4(matrix).toArray(),
  normal:r.kind==='midpoint'?r.normal.slice():point.fromArray(r.normal).transformDirection(matrix).toArray()}));
 // Recognize rims from destination coordinates, before feature-specific
 // analytic measurements are attached. Never share a mutable map across IDs.
 const lookup=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(native||positions,3));
 const circles=b.faceted?new Map():circularEdges(lookup);
 lookup.userData.circularEdges=circles;
 const arcs=b.faceted?new Map():arcEdges(lookup);
 if(mirrored&&refs.some(ref=>ref.name==='円・円弧')){
  // The normal of a circular snap follows the destination rim's traversal.
  const centers=arcCenters(lookup);
  if(centers.length!==refs.filter(ref=>ref.name==='円・円弧').length){lookup.dispose();return;}
  refs=centers.concat(refs.filter(ref=>ref.name!=='円・円弧'));
 }
 lookup.dispose();
 return {positions,native,circles,arcs,refs};
}

export function createBodyDetailIndex(){
 const groups=new Map(),pending=new WeakMap();
 let reused=0,mirrored=0,registered=0;
 function add(s){
  if(registered>=96)return;
  const bucket=groups.get(s.key)||[];
  if(bucket.length>=4)return;
  bucket.push(s);registered++;
  groups.set(s.key,bucket);
 }
 return {
  include(g){
   const s=saved.get(g);
   if(s&&valid(s)&&s.outline.attributes.position===s.line&&s.line.version===s.lv)add(s);
  },
  find(g,faceted=false){
   const next=describe(g,faceted);
   if(!next)return;
   pending.set(g,next);
   for(const old of groups.get(next.key)||[]){
    if(!valid(old)||old.outline.attributes.position!==old.line||old.line.version!==old.lv)continue;
    const move=transform(old,next);
    if(!move)continue;
    const result=copyDetail(old,next,move);
    if(!result)continue;
    reused++;if(move.mirrored)mirrored++;
    next.matched=true;
    return result;
   }
  },
  remember(g,outline,refs){
   const s=pending.get(g);
   pending.delete(g);
   if(!s||!valid(s))return;
   const line=outline.attributes.position;
   Object.assign(s,{outline,line,lv:line.version,refs});
   saved.set(g,s);
   if(!s.matched)add(s);
  },
  get reused(){return reused;},
  get mirrored(){return mirrored;}
 };
}
