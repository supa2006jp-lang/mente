import {Vector3} from 'three';
import {cadPosition} from './cad-coordinates.js';
import {basisFor} from './frames.js';
import {smoothEdgeChains} from './smooth-edge-chains.js';
import {edgeWire,matchesWireEdge} from './solid-edge-loop.js';

const vector=p=>p.isVector3?p.clone():new Vector3(...p);
const linear=e=>!e.circle&&!e.arc&&!e.curve;
const length=e=>vector(e.a).distanceTo(vector(e.b));
const key=v=>v.toArray().map(c=>Math.round(c*1e4)).join(',');
const other=(edge,node)=>edge.a===node?edge.b:edge.a;

// Work on the original displayed segments, before a fitted circle or arc is
// resampled for drawing. Each physical edge can be committed only once.
function collect(mesh,include){
 const g=mesh?.children[0]?.geometry,p=g&&cadPosition(g);
 if(!mesh?.visible||!p)return [];
 mesh.updateMatrixWorld(true);
 const chains=smoothEdgeChains(g),records=new Map();
 const at=i=>new Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
 for(let i=0;i<p.count;i+=2){
  const circle=g.userData.circularEdges?.get(i),curve=chains.get(i);
  const arc=curve?undefined:g.userData.arcEdges?.get(i);
  const a=at(i),b=at(i+1);
  if(a.distanceToSquared(b)<1e-14)continue;
  const id=curve||circle||arc||[key(a),key(b)].sort().join('/');
  let item=records.get(id);
  if(!item){
   const hit={mesh,a,b,point:a.clone().lerp(b,.5),circle,arc,curve};
   item={hit,group:undefined};records.set(id,item);
  }
  if(item.group===null)continue;
  const group=include(item.hit,a,b);
  if(group==null||item.group!==undefined&&group!==item.group)item.group=null;
  else item.group=group;
 }
 return [...records.values()].filter(r=>r.group!=null);
}

export function selectableEdges(mesh){
 return collect(mesh,()=>0).map(r=>r.hit);
}
export function matchingEdges(mesh,picked){
 if(!picked||picked.curve||!mesh?.visible)return [];
 const type=picked.arc?'arc':picked.circle?'circle':null;
 const target=type?picked[type].radius:length(picked);
 if(!Number.isFinite(target)||target<1e-7)return [];
 // Tolerate mesh roundoff, not differences hidden by two-decimal display.
 const eps=Math.max(.0001,target*1e-6);
 return collect(mesh,e=>{
  const value=type?e[type]?.radius:linear(e)?length(e):NaN;
  return Math.abs(value-target)<=eps?0:null;
 }).map(r=>r.hit);
}

const eps=.001;
function contourIndex(paths){
 // Index by horizontal bands so large perforated plates don't compare every
 // vertex against every edge of every hole.
 let low=Infinity,high=-Infinity;
 const lines=[],lengths=[];
 for(const [id,points] of paths.entries()){
  lengths[id]=0;
  for(let i=0;i<points.length;i++){
   const [x,y]=points[i],[u,v]=points[(i+1)%points.length];
   const dx=u-x,dy=v-y,d2=dx*dx+dy*dy;
   if(d2<1e-16)continue;
   const size=Math.sqrt(d2),start=lengths[id];lengths[id]+=size;
   low=Math.min(low,y);high=Math.max(high,y);
   lines.push({id,x,y,dx,dy,d2,start,size,left:Math.min(x,u)-eps,right:Math.max(x,u)+eps,
    top:Math.min(y,v)-eps,bottom:Math.max(y,v)+eps});
  }
 }
 const step=Math.max(eps*2,(high-low)/Math.min(512,Math.sqrt(lines.length)*3||1));
 const bins=new Map(),index=y=>Math.floor((y-low)/step);
 for(const l of lines)for(let j=index(l.top);j<=index(l.bottom);j++){
  if(!bins.has(j))bins.set(j,[]);
  bins.get(j).push(l);
 }
 function at(x,y){
  let best=eps*eps,location=null;
  for(const l of bins.get(index(y))||[]){
   if(x<l.left||x>l.right||y<l.top||y>l.bottom)continue;
   const a=x-l.x,b=y-l.y,t=Math.max(0,Math.min(1,(a*l.dx+b*l.dy)/l.d2));
   const d2=(a-t*l.dx)**2+(b-t*l.dy)**2;
   if(d2<=best){best=d2;location={id:l.id,along:l.start+t*l.size};}
  }
  return location;
 }
 return {at,lengths};
}

// CSG can expose a long edge and the shorter pieces that cover it. Walk
// the perimeter once, always taking the longest edge at the current start.
function completeRing(ring,total){
 if(ring.circle)return [ring.circle];
 const spans=ring.spans.sort((a,b)=>a.start-b.start||b.end-a.end);
 const hits=new Set();
 let cursor=0,i=0;
 while(cursor<total-eps){
  let best;
  while(i<spans.length&&spans[i].start<=cursor+eps){
   const span=spans[i++];
   if(!best||span.end>best.end)best=span;
  }
  if(!best||best.end<=cursor||best.start<cursor-eps)return [];
  cursor=best.end;hits.add(best.hit);
 }
 return [...hits];
}

// A ring can span many straight segments or a single closed curve. Ignore
// incomplete rings so an unrelated coplanar fragment cannot sneak into a cut.
export function faceEdgeGroups(mesh,face){
 if(!face?.outer?.length||!mesh?.visible)return {outer:[],inner:[],both:[]};
 const {u,v,n}=basisFor(face),paths=[face.outer,...(face.holes||[])];
 const {at,lengths}=contourIndex(paths),rings=paths.map(()=>({spans:[]}));
 const locate=p=>Math.abs(p.dot(n)-face.offset)>eps?null:at(p.dot(u),p.dot(v));
 const spans=new Map();
 for(const {hit,group} of collect(mesh,(hit,a,b)=>{
  if(hit.circle){
   // Feature circles may also include overlapping or slightly inset chords.
   // Match the whole fitted circle to the actual opening, on this face only.
   const c=hit.circle,center=vector(c.center).applyMatrix4(mesh.matrixWorld);
   if(Math.abs(center.dot(n)-face.offset)>eps)return null;
   let id;
   for(const point of c.points){
    id=locate(vector(point).applyMatrix4(mesh.matrixWorld))?.id;
    if(id!=null)break;
   }
   if(id==null||Math.abs(lengths[id]-2*Math.PI*c.radius)>Math.max(.005,.01*lengths[id]))return null;
   const x=center.dot(u),y=center.dot(v);
   if(!paths[id].every(([a,b])=>Math.abs(Math.hypot(a-x,b-y)-c.radius)<=Math.max(.002,c.radius*.003)))return null;
   rings[id].circle=hit;
   return null;
  }
  const mid=locate(a.clone().lerp(b,.5));
  if(!mid||locate(a)?.id!==mid.id||locate(b)?.id!==mid.id)return null;
  if(!spans.has(hit))spans.set(hit,[]);
  const half=a.distanceTo(b)/2,total=lengths[mid.id],start=mid.along-half,end=mid.along+half;
  const list=spans.get(hit);
  if(start< -eps)list.push({start:total+start,end:total,hit});
  if(end>total+eps)list.push({start:0,end:end-total,hit});
  list.push({start:Math.max(0,start),end:Math.min(total,end),hit});
  return mid.id;
 })){
  for(const span of spans.get(hit))rings[group].spans.push(span);
 }
 const [outer,...holes]=rings.map((r,i)=>completeRing(r,lengths[i]));
 const inner=holes.every(h=>h.length)?holes.flat():[];
 return {outer,inner,both:outer.length&&inner.length?[...outer,...inner]:[]};
}

function push(queue,entry){
 let i=queue.length;
 while(i>0){
  const parent=(i-1)>>1;
  if(queue[parent].cost<=entry.cost)break;
  queue[i]=queue[parent];i=parent;
 }
 queue[i]=entry;
}
function pop(queue){
 const result=queue[0],last=queue.pop();
 if(queue.length){
  let i=0;
  while(2*i+1<queue.length){
   let next=2*i+1;
   if(next+1<queue.length&&queue[next+1].cost<queue[next].cost)next++;
   if(queue[next].cost>=last.cost)break;
   queue[i]=queue[next];i=next;
  }
  queue[i]=last;
 }
 return result;
}
function distance(edge){
 if(edge.mm===undefined){
  edge.mm=0;
  for(let i=1;i<edge.points.length;i++)edge.mm+=edge.points[i-1].distanceTo(edge.points[i]);
 }
 return edge.mm;
}

// Find routes along real connected endpoints. Do not pass through the
// opposite end of either terminal edge, which would introduce a spur.
export function edgeRoutes(mesh,start,end,graph){
 if(!mesh?.visible||!start||!end||[start,end].some(e=>e.circle||e.curve?.closed||
    (e.bodyId??e.mesh?.userData.bodyId)!==mesh.userData.bodyId))return [];
 const edges=graph||edgeWire(mesh);
 const first=edges.find(e=>matchesWireEdge(e,start)),last=edges.find(e=>matchesWireEdge(e,end));
 if(!first||!last||first===last)return [];
 const routes=[],targets=new Set([last.a,last.b]);
 for(const source of [first.a,first.b]){
  const queue=[{node:source,cost:0}],visited=new Set(),costs=new Map([[source,0]]);
  while(queue.length){
   const item=pop(queue),{node,cost}=item;
   if(visited.has(node))continue;
   visited.add(node);
   if(targets.has(node)){
    const route=[last];
    for(let at=item;at.via;at=at.previous)route.push(at.via);
    route.push(first);route.reverse();
    const id=route.map(e=>e.hit).map(h=>key(h.point)).join('/');
    if(!routes.some(p=>p.id===id))routes.push({id,hits:route.map(e=>e.hit),length:cost+distance(first)+distance(last)});
    // Keep the shortest route in each direction from the first edge.
    // Going around the back of a box to reach the other end adds detours.
    break;
   }
   for(const via of node.edges){
    if(via===first||via===last)continue;
    const next=other(via,node);
    if(visited.has(next)||next===other(first,source))continue;
    const value=cost+distance(via);
    if(value>=(costs.get(next)??Infinity))continue;
    costs.set(next,value);push(queue,{node:next,previous:item,via,cost:value});
   }
  }
 }
 return routes.sort((a,b)=>a.length-b.length||a.hits.length-b.hits.length);
}
