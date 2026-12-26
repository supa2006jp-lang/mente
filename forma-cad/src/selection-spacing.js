import {Vector3} from 'three';
import {hitShape,itemKey} from './selection-derived.js';
import {physicalEdges} from './selection-neighbors.js';
import {sameFaces} from './selection-similar.js';

const tau=Math.PI*2,tol=.004;
const v=a=>new Vector3(...a);
const axisName=dir=>['X','Y','Z'][dir.toArray().findIndex(n=>Math.abs(n)>.999999)]||'斜め';
const signed=n=>n.toArray().find(x=>Math.abs(x)>1e-6)<0?n.negate():n;
const mm=x=>Number(x.toFixed(3));
function record(kind,h){
 const s=hitShape(kind,h);
 if(!s||s.type==='curve')return;
 const center=s.type==='line'?v(s.points[0]).lerp(v(s.points[1]),.5):v(s.points[s.type==='arc'?3:kind==='face'?1:0]);
 const dir=v(s.direction);
 return {h,center,dir,s,key:itemKey(kind,h)};
}
function sameSize(a,b){
 if(!b||a.s.type!==b.s.type||Math.abs(a.s.measure-b.s.measure)>Math.max(.0001,a.s.measure*1e-5))return false;
 if(a.s.type==='arc'){
  const chord=s=>v(s.points[0]).distanceTo(v(s.points[1]));
  if(Math.abs(chord(a.s)-chord(b.s))>tol||Math.abs(a.h.arc.length-b.h.arc.length)>tol)return false;
 }
 return true;
}
function rotationFits(source,candidate,axis,angle){
 if(!source.dir.lengthSq())return true;
 const dir=axis?source.dir.clone().applyAxisAngle(axis,angle):source.dir;
 const d=dir.dot(candidate.dir);
 return (source.s.type==='plane'?d:Math.abs(d))>.99999;
}
function positionLookup(items){
 const index=new Map(),cell=n=>Math.floor(n/tol);
 const code=(x,y,z)=>x+','+y+','+z;
 for(const item of items){
  const id=code(...item.center.toArray().map(cell));
  if(!index.has(id))index.set(id,[]);
  index.get(id).push(item);
 }
 return (p,accept)=>{
  const [x,y,z]=p.toArray().map(cell);
  let found;
  for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++)for(let k=z-1;k<=z+1;k++){
   for(const item of index.get(code(i,j,k))||[]){
    if(item.center.distanceTo(p)>tol||!accept(item))continue;
    if(found)return null;
    found=item;
   }
  }
  return found;
 };
}
// Starting from a real selection, only keep complete, equally spaced runs.
// A missing member stops a row; a partial ring is never silently completed.
export function detectRuns(kind,hit,similar){
 const seed=record(kind,hit);
 if(!seed)return [];
 const mesh=kind==='face'?hit.object:hit.mesh;
 if(!mesh?.visible)return [];
 const items=kind==='face'?(similar||sameFaces(hit)):physicalEdges(mesh);
 const candidates=items.map(h=>record(kind,h)).filter(b=>sameSize(seed,b)&&b.key!==seed.key&&b.center.distanceTo(seed.center)>tol);
 if(candidates.length<2)return [];
 const origin=seed.center,near=candidates.sort((a,b)=>a.center.distanceToSquared(origin)-b.center.distanceToSquared(origin)).slice(0,24);
 const find=positionLookup(candidates),runs=[],seen=new Set();
 const add=(shape,path,indices,pitch,dir)=>{
  const keys=path.map(x=>x.key);
  if(new Set(keys).size!==keys.length||keys.length<3)return;
  const id=[...keys].sort().join('|');
  if(seen.has(id))return;
  seen.add(id);
  const title=(shape==='row'?axisName(dir)+'方向 '+mm(pitch)+' mm':'円周 '+mm(pitch*360/tau)+'°')+'（'+path.length+'個）';
  runs.push({shape,title,pitch,dir,hits:path.map(x=>x.h),indices});
 };
 const tried=[];
 for(const target of near){
  if(!rotationFits(seed,target))continue;
  const delta=target.center.clone().sub(origin),pitch=delta.length(),dir=signed(delta.normalize());
  if(tried.some(d=>d.dot(dir)>.999999))continue;
  tried.push(dir);
  const path=[seed],indices=[0];
  for(const sign of [1,-1])for(let i=1;i<=candidates.length;i++){
   const item=find(origin.clone().addScaledVector(dir,sign*pitch*i),r=>rotationFits(seed,r));
   if(!item)break;
   path.push(item);indices.push(sign*i);
  }
  add('row',path,indices,pitch,dir);
 }
 const circles=[];
 for(let i=0;i<near.length;i++)for(let j=i+1;j<near.length;j++){
  const a=near[i].center.clone().sub(origin),b=near[j].center.clone().sub(origin);
  const n=a.clone().cross(b),area2=n.lengthSq();
  if(area2<1e-10)continue;
  const offset=b.clone().cross(n).multiplyScalar(a.lengthSq()).add(n.clone().cross(a).multiplyScalar(b.lengthSq())).divideScalar(2*area2);
  const center=offset.add(origin),axis=signed(n.normalize()),radius=origin.distanceTo(center);
  const first=origin.clone().sub(center),other=near[i].center.clone().sub(center);
  const angle=first.angleTo(other),count=Math.round(tau/angle);
  if(count<3||count>candidates.length+1||Math.abs(angle-tau/count)*radius>tol)continue;
  if(circles.some(c=>c.count===count&&c.center.distanceTo(center)<tol&&Math.abs(c.axis.dot(axis))>.999999))continue;
  circles.push({axis,center,count});
  const path=[seed],indices=[0],step=tau/count;
  for(let k=1;k<count;k++){
   const pos=first.clone().applyAxisAngle(axis,step*k).add(center);
   const item=find(pos,r=>rotationFits(seed,r,axis,step*k));
   if(!item)break;
   path.push(item);indices.push(k);
  }
  if(path.length===count)add('ring',path,indices,step,axis);
 }
 // A subset of the same ring is already available via the interval input.
 // Keep genuinely different rows and rings sharing the current seed.
 const full=[];
 for(const run of runs.sort((a,b)=>b.hits.length-a.hits.length)){
  if(run.shape==='ring'&&full.some(r=>r.shape==='ring'&&run.hits.every(h=>r.hits.includes(h))))continue;
  full.push(run);
 }
 return full;
}
export function spacedHits(run,interval){
 if(!Number.isInteger(interval)||interval<1||interval>=run.hits.length)return [];
 return run.hits.filter((_,i)=>run.indices[i]%interval===0);
}
