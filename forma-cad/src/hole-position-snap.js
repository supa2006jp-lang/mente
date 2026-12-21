import {Vector3} from 'three';
import {basisFor,worldPoint} from './frames.js';
import {pointInRing} from './regions.js';
import {containsPoint,edgeWall,entryDiameter,localPoint,spacing} from './hole-layout.js';
import {displayedHole,laterPose} from './solid-source.js';
import {machiningSuppressed} from './machining-suppression.js';

const midpoint=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-5;
const clean=a=>a.map(x=>Number(x.toFixed(8))||0);
const cache=new WeakMap();
export const holeSnapLabels={
 'face-center':'面の中央','edge-mid':'辺の中点から垂直','hole-line':'穴の中心線',
 'hole-cross':'穴の中心線の交点','holes-mid':'2穴の中間'
};

// Extract straight runs, ignoring the short chords of tessellated arcs.
// The face centre uses the outer profile, so drilling a hole never moves it.
function outline(ring){
 let twice=0,sx=0,sy=0,total=0;
 const edges=[];
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],v=delta(b,a),d=Math.hypot(...v);
  const area=a[0]*b[1]-b[0]*a[1];
  twice+=area;sx+=(a[0]+b[0])*area;sy+=(a[1]+b[1])*area;
  if(d<1e-6)continue;
  total+=d;
  const unit=v.map(x=>x/d),last=edges.at(-1);
  if(last&&dot(unit,last.unit)>1-1e-9){last.b=b;last.length+=d;}
  else edges.push({a,b,length:d,unit});
 }
 if(edges.length>1&&dot(edges[0].unit,edges.at(-1).unit)>1-1e-9){
  const last=edges.pop();edges[0].a=last.a;edges[0].length+=last.length;
 }
 const center=Math.abs(twice)>1e-10?[sx/(3*twice),sy/(3*twice)]:null;
 const round=edges.length>16&&roundRim(ring);
 return {center:round||center,edges:round?[]:edges.filter(e=>edges.length<=16||e.length>total*.035)
  .map(({a,b,unit})=>({mid:midpoint(a,b),unit}))};
}

// A round opening on an imported solid or the exit side of a through hole
// may have no native history record. Verify the complete rim, not its box.
function roundRim(ring){
 if(ring.length<10)return null;
 const a=ring[0],b=delta(ring[Math.floor(ring.length/3)],a),c=delta(ring[Math.floor(2*ring.length/3)],a);
 const det=2*(b[0]*c[1]-b[1]*c[0]);
 if(Math.abs(det)<1e-8)return null;
 const r=dot(b,b),s=dot(c,c);
 const center=[a[0]+(c[1]*r-b[1]*s)/det,a[1]+(b[0]*s-c[0]*r)/det];
 const radius=Math.hypot(...delta(center,a));
 if(!pointInRing(center,ring)||ring.some(p=>Math.abs(Math.hypot(...delta(p,center))-radius)>Math.max(.002,radius*.0002)))return null;
 return center;
}

// Cache a conservative bounding box per opening. The exact contour test is
// still used for every rim within reach of the drill, slot or screw head.
function openingBounds(ring){
 let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity;
 for(const [x,y] of ring){
  left=Math.min(left,x);right=Math.max(right,x);top=Math.max(top,y);bottom=Math.min(bottom,y);
 }
 return {ring,left,right,bottom,top};
}
const nearby=(box,p,r)=>box.left<=p[0]+r&&box.right>=p[0]-r&&box.bottom<=p[1]+r&&box.top>=p[1]-r;
function reach(shape){
 const r=Math.max(entryDiameter(shape)/2+(shape.holeChamfer?.entry||0),
  shape.diameter/2+(shape.holeChamfer?.exit||0));
 return (shape.holeSlot?.travel||0)/2+r*(shape.holePrint?.type==='tear'?Math.SQRT2:1)+1e-5;
}
function buildReferences(face,bodyId,history,source){
 const {u,v,n}=basisFor(face),holes=[];
 const openings=(face.holes||[]).map(openingBounds);
 const pose=source&&laterPose(history,history.indexOf(source),bodyId)?.invert();
 for(const f of history){
  if(!f.hole||f.target!==bodyId||f.id===source?.id||f.suppressed||machiningSuppressed(f))continue;
  const h=displayedHole(history,f),p=new Vector3(h.x,h.y,h.z);
  const outward=basisFor(h).n.multiplyScalar(-Math.sign(h.depth));
  if(pose){p.applyMatrix4(pose);outward.transformDirection(pose);}
  if(outward.dot(n)<.99999||Math.abs(p.dot(n)-face.offset)>.001)continue;
  const uv=[p.dot(u),p.dot(v)];
  if(!pointInRing(uv,face.outer))continue;
  // Editing uses the face before the hole was drilled. Later holes won't
  // yet appear as cutouts on that face.
  if(!source&&!openings.some(box=>nearby(box,uv,0)&&pointInRing(uv,box.ring)))continue;
  const axis=basisFor(h).u;
  if(pose)axis.transformDirection(pose);
  holes.push({uv,radius:reach(h),feature:{...h,frame:{u:axis.toArray(),v:n.clone().cross(axis).toArray(),n:n.toArray()}}});
 }
 for(const ring of face.holes||[]){
  const uv=roundRim(ring);
  if(uv&&!holes.some(h=>Math.abs(h.uv[0]-uv[0])<.005&&Math.hypot(...delta(h.uv,uv))<.005))holes.push({uv});
 }
 return {face,bodyId,history,source,openings,...outline(face.outer),holes:holes.sort((a,b)=>a.uv[0]-b.uv[0])};
}

export function holeReferences({face,bodyId,history,source,others=[]}){
 let base=cache.get(face);
 if(!base||base.history!==history||base.bodyId!==bodyId||base.source!==source){
  base=buildReferences(face,bodyId,history,source);
  cache.set(face,base);
 }
 if(!others.length)return base;
 const {n}=basisFor(face);
 const replaced=new Set(others.map(p=>p.source?.id).filter(Boolean));
 const holes=base.holes.filter(h=>!replaced.has(h.feature?.id));
 for(const p of others){
  if(p.bodyId!==bodyId||basisFor(p.face).n.dot(n)<.99999||Math.abs(p.point.dot(n)-face.offset)>.001)continue;
  const uv=localPoint({face,point:p.point});
  if(pointInRing(uv,face.outer)&&!holes.some(h=>near(h.uv,uv)))holes.push({uv,draft:true});
 }
 return {...base,holes:holes.sort((a,b)=>a.uv[0]-b.uv[0])};
}

function fits(refs,uv,shape){
 const {bodyId,holes,openings}=refs;
 const radius=shape?reach(shape):0;
 if(!Number.isFinite(radius))return false;
 const face=openings.length>4?
  {...refs.face,holes:openings.filter(box=>nearby(box,uv,radius)).map(box=>box.ring)}:refs.face;
 if(!containsPoint(face,uv))return false;
 if(!shape)return true;
 const feature={...shape,frame:face.frame,plane:face.plane};
 if(edgeWall(face,feature,uv)<-1e-5)return false;
 // The original face has no cutout for later holes or unsaved centres.
 if(!refs.source&&!holes.some(h=>h.draft))return true;
 const sample={face,bodyId,point:worldPoint(face,uv),feature};
 for(const h of holes){
  if(!h.feature&&!h.draft)continue;
  const range=radius+(h.radius??radius);
  if(Math.abs(h.uv[0]-uv[0])>range||Math.abs(h.uv[1]-uv[1])>range)continue;
  const other=h.feature||feature;
  if(spacing(sample,{face:h.feature||face,point:worldPoint(face,h.uv),bodyId,feature:other})<-.0001)return false;
 }
 return true;
}

// Use the current orthographic projection to measure in screen pixels.
// Keep the unconstrained coordinate on the normal grid (if enabled).
export function snapHolePosition(refs,raw,base,project,{axis=null,shape,limit=8}={}){
 const {center,edges,holes}=refs;
 const origin=project(raw);
 const vectors=[0,1].map(i=>{
  const p=project(raw.map((x,k)=>x+(k===i?1:0)));
  return [p.x-origin.x,p.y-origin.y];
 });
 const [u,v]=vectors,det=Math.abs(u[0]*v[1]-u[1]*v[0]);
 if(!Number.isFinite(det)||det<1e-9)return null;
 const scale=vectors.map(a=>Math.hypot(...a));
 const distance=uv=>{
  const [x,y]=delta(uv,raw);
  return Math.hypot(u[0]*x+v[0]*y,u[1]*x+v[1]*y);
 };
 let best=null;
 function offer(uv,kind,from,rank,d=distance(uv)){
  if(!Number.isFinite(d)||d>limit||best&&(best.rank<rank||best.rank===rank&&best.d<=d+1e-7))return;
  if(axis!==null&&Math.abs(uv[1-axis]-raw[1-axis])>1e-6)return;
  const pos=clean(uv);
  if(axis!==null)pos[1-axis]=raw[1-axis];
  if(fits(refs,pos,shape))best={uv:pos,kind,from,rank,d};
 }
 // Find pairs whose midpoint lies close to the pointer. A sorted window
 // avoids generating every pair on every mouse move for a large array.
 const range=2*limit*scale[1]/det;
 for(let i=0;i<holes.length-1;i++){
  const a=holes[i].uv,x=2*raw[0]-a[0];
  let l=i+1,r=holes.length;
  while(l<r){const m=(l+r)>>1;if(holes[m].uv[0]<x-range)l=m+1;else r=m;}
  for(let j=l;j<holes.length&&holes[j].uv[0]<=x+range;j++){
   const b=holes[j].uv;
   offer(midpoint(a,b),'holes-mid',[a,b],0);
  }
 }
 if(center)offer(center,'face-center',[],0);
 if(best)return best;
 const adjacent=[null,null];
 for(const {uv} of holes)for(const i of [0,1]){
  if(axis!==null&&axis!==i)continue;
  const d=scale[i]*Math.abs(uv[i]-raw[i]),len=Math.abs(uv[1-i]-raw[1-i]);
  const prev=adjacent[i];
  if(d<=limit&&(!prev||d<prev.d-1e-6||Math.abs(d-prev.d)<1e-6&&len<prev.len))adjacent[i]={uv,d,len};
 }
 const [a,b]=adjacent;
 if(a&&b&&!near(a.uv,b.uv))offer([a.uv[0],b.uv[1]],'hole-cross',[a.uv,b.uv],1);
 for(const [i,h] of adjacent.entries()){
  if(!h)continue;
  offer(base.map((x,k)=>i===k?h.uv[i]:x),'hole-line',[h.uv],2,h.d);
 }
 // Parallel opposite sides can give exactly the same line. Draw the
 // guide from the nearer edge rather than across the whole model.
 const aligned=[];
 for(const {mid,unit} of edges){
  // Directly centring the drill on a rim would create an open notch.
  // Use the perpendicular through the midpoint, retaining the inset.
  const gap=dot(delta(raw,mid),unit);
  const uv=[...raw];
  if(axis!==null){
   if(Math.abs(unit[axis])<1e-6)continue;
   uv[axis]-=gap/unit[axis];
  }else for(const i of [0,1])uv[i]-=gap*unit[i];
  const d=distance(uv);
  if(d>limit)continue;
  const foot=dot(delta(base,mid),unit);
  const pos=axis===null?base.map((x,i)=>x-foot*unit[i]):uv;
  aligned.push({pos,mid,d,length:distance(mid)});
 }
 for(const {pos,mid,d} of aligned.sort((a,b)=>a.length-b.length))
  offer(pos,'edge-mid',[mid],2,d);
 return best;
}
