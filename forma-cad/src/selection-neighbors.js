import {Vector3} from 'three';
import {surfaceTable,surfaceOf,faceHit} from './selection-surfaces.js';
import {selectableEdges} from './selection-edge-groups.js';

const cache=new WeakMap(),tol=1e-5;
const key=p=>[p.x,p.y,p.z].map(c=>Math.round(c/tol)).join(',');
const segment=(a,b)=>a<b?a+'|'+b:b+'|'+a;
const vec=p=>p.isVector3?p:new Vector3(...p);

// Only shared spans establish neighbours. A vertex or another body touching
// the same place never adds a neighbour. Winding gives the dihedral sign.
function topology(table){
 const remaining=new Map(),edges=new Map(),neighbours=new Map(),outline=new Map(),borders=new Set();
 for(const f of table.faces){neighbours.set(f,new Set());outline.set(f,[]);}
 function connect(x,y,a=x.a,b=x.b){
  if(x.f===y.f)return;
  neighbours.get(x.f).add(y.f);neighbours.get(y.f).add(x.f);
  const direction=b.clone().sub(a).normalize();
  const sign=x.n.clone().cross(y.n).dot(direction);
  const kind=sign>.0001?'convex':sign<-.0001?'concave':'smooth';
  const pair={a,b,kind,left:x.f,right:y.f};
  outline.get(x.f).push(pair);outline.get(y.f).push(pair);
  for(const k of [segment(key(a),key(b)),x.key,y.key]){
   if(!edges.has(k))edges.set(k,pair);
   else if(edges.get(k).kind!==kind)edges.set(k,{kind:'smooth'});
  }
 }
 for(const f of table.faces)for(const i of f.indices){
  const t=table.triangle(i),ps=[t.a,t.b,t.c],ids=ps.map(key);
  if(new Set(ids).size!==3)continue;
  const n=t.getNormal(new Vector3());
  for(let j=0;j<3;j++){
   const a=ps[j],b=ps[(j+1)%3],id=segment(ids[j],ids[(j+1)%3]);
   const x={a,b,n,key:id,f},prev=remaining.get(id);
   if(!prev)remaining.set(id,x);
   else{
    remaining.delete(id);
    if(b.clone().sub(a).dot(prev.b.clone().sub(prev.a))<0)connect(x,prev);
   }
  }
 }
 // A Boolean cut can split just one side of an edge. Match its pieces
 // along the dominant axis without joining merely parallel edges.
 const bins=[[],[],[]];
 for(const x of remaining.values()){
  const v=x.b.clone().sub(x.a),dims=v.toArray().map(Math.abs),axis=dims.indexOf(Math.max(...dims));
  const a=x.a.getComponent(axis),b=x.b.getComponent(axis);
  x.lo=Math.min(a,b);x.hi=Math.max(a,b);x.dir=v.normalize();x.covered=0;
  bins[axis].push(x);
 }
 for(const [axis,bin] of bins.entries()){
  bin.sort((a,b)=>a.lo-b.lo);
  for(let i=0;i<bin.length;i++){
   const x=bin[i];
   for(let j=i+1;j<bin.length;j++){
    const y=bin[j],end=Math.min(x.hi,y.hi);
    if(y.lo>=x.hi-tol)break;
    if(end-y.lo<=tol||x.dir.dot(y.dir)>-.999999)continue;
    if(y.a.clone().sub(x.a).cross(x.dir).length()>tol||y.b.clone().sub(x.a).cross(x.dir).length()>tol)continue;
    const pos=x.a.getComponent(axis),s=x.dir.getComponent(axis);
    const at=v=>x.a.clone().addScaledVector(x.dir,(v-pos)/s);
    const a=at(y.lo),b=at(end);
    x.covered+=end-y.lo;y.covered+=end-y.lo;
    if(s>0)connect(x,y,a,b);else connect(x,y,b,a);
   }
  }
 }
 for(const x of remaining.values())if(x.covered+tol<x.hi-x.lo){
  borders.add(x.f);outline.get(x.f).push({a:x.a,b:x.b,kind:'open',left:x.f});
 }
 return {neighbours,outline,edges,borders};
}
export function surfaceLinks(mesh){
 const table=surfaceTable(mesh);
 if(!cache.has(table))cache.set(table,topology(table));
 return cache.get(table);
}
export function adjacentSelection(hits,grow){
 const byMesh=new Map(),out=[];
 for(const h of hits){
  if(!h.object?.visible)continue;
  const f=surfaceOf(h);if(!f?.area)continue;
  if(!byMesh.has(h.object))byMesh.set(h.object,new Map());
  byMesh.get(h.object).set(f,h);
 }
 for(const [mesh,chosen] of byMesh){
  const {neighbours,borders}=surfaceLinks(mesh);
  const target=new Map(chosen);
  for(const f of chosen.keys()){
   if(!grow&&borders.has(f)&&!neighbours.get(f).size)target.delete(f);
   for(const g of neighbours.get(f)||[]){
    if(chosen.has(g))continue;
    if(grow)target.set(g,faceHit(mesh,g));else target.delete(f);
   }
  }
  out.push(...target.values());
 }
 return out;
}
// A Boolean model can carry a full analytic edge and shorter tessellation
// chords of that same edge. Never submit both to the machining command.
export function physicalEdges(mesh){
 const items=selectableEdges(mesh);
 if(mesh.geometry.userData.faceGroups?.length)return items;
 const round=n=>Math.round(n*1e4),groups=new Map(),omit=new Set(),circles=[];
 for(const h of items){
  if(h.circle){
   const c=vec(h.circle.center),pts=h.circle.points;
   const normal=vec(pts[0]).clone().sub(c).cross(vec(pts[Math.floor(pts.length/4)]).clone().sub(c)).normalize();
   circles.push({c,normal,r:h.circle.radius});
   continue;
  }
  if(h.arc||h.curve)continue;
  const d=h.b.clone().sub(h.a).normalize();
  if(d.toArray().find(v=>Math.abs(v)>1e-6)<0)d.negate();
  const a=d.dot(h.a),b=d.dot(h.b),foot=h.a.clone().addScaledVector(d,-a);
  const id=[...d.toArray(),...foot.toArray()].map(round).join(',');
  if(!groups.has(id))groups.set(id,[]);
  groups.get(id).push({h,lo:Math.min(a,b),hi:Math.max(a,b)});
 }
 for(const lines of groups.values()){
  lines.sort((a,b)=>a.lo-b.lo||b.hi-a.hi);
  let end=-Infinity;
  for(const {h,lo,hi} of lines){
   if(hi<=end+tol){omit.add(h);continue;}
   end=hi;
   // Short chords left over at a cut can straddle the real sampled rim.
   if(circles.some(({c,normal,r})=>{
    if(hi-lo>=r*.21||Math.abs(normal.dot(h.a)-normal.dot(c))>=.0001||
     Math.abs(normal.dot(h.b)-normal.dot(c))>=.0001)return false;
    const u=Math.abs(h.a.distanceTo(c)-r),v=Math.abs(h.b.distanceTo(c)-r);
    // Preserve nearby detail that never touches the fitted circle.
    return Math.min(u,v)<=Math.max(.002,r*.001)&&Math.max(u,v)<Math.max(.002,r*.02);
   }))omit.add(h);
  }
 }
 return items.filter(h=>!omit.has(h));
}
export function cornersOf(mesh,face=null){
 const result={convex:[],concave:[]};
 if(!mesh?.visible)return result;
 const {edges}=surfaceLinks(mesh),limit=face?surfaceOf(face):null;
 if(face&&!limit)return result;
 for(const h of physicalEdges(mesh)){
  const path=(h.circle||h.arc||h.curve)?.points;
  const pairs=new Set();
  const inspect=(a,b)=>{
   const e=edges.get(segment(key(vec(a)),key(vec(b))));
   if(e)pairs.add(e);
  };
  inspect(h.a,h.b);
  if(path)for(let i=1;i<path.length;i++)inspect(path[i-1],path[i]);
  if(!pairs.size)continue;
  const [first]=pairs;
  if(!result[first.kind]||[...pairs].some(p=>p.kind!==first.kind))continue;
  if(limit&&![...pairs].some(p=>p.left===limit||p.right===limit))continue;
  result[first.kind].push(h);
 }
 return result;
}
