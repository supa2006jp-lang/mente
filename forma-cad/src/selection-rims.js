import {Vector3} from 'three';
import {basisFor} from './frames.js';
import {entryDiameter,seatDepth} from './hole-layout.js';
import {solidHoles} from './solid-actions.js';
import {selectableEdges} from './selection-edge-groups.js';
import {surfaceOf,surfaceTable,facesOfEdge} from './selection-surfaces.js';
import {edgeShape,sameShape} from './selection-derived.js';

const v=a=>new Vector3(...a);
const close=(a,b)=>Math.abs(a-b)<=Math.max(.003,Math.abs(b)*1e-4);
function ringInfo(h){
 const {points,direction,measure}=edgeShape(h);
 let surfaces;
 return {h,center:v(points[0]),axis:v(direction),r:measure,
  faces:()=>surfaces??=facesOfEdge(h)};
}
function aligned(r,origin,axis){
 if(Math.abs(r.axis.dot(axis))<.99999)return false;
 const d=r.center.clone().sub(origin);
 return d.addScaledVector(axis,-d.dot(axis)).length()<.003;
}
function filled(mesh,ring){
 const table=surfaceTable(mesh),near=new Vector3();
 return ring.faces().some(f=>!f.curved&&f.indices.some(i=>
  table.triangle(i).closestPointToPoint(ring.center,near).distanceToSquared(ring.center)<1e-6));
}

// A hole may extend past the stock. Only offer complete rims that really
// exist, and stop at the first end of the bore, even in a hollow housing.
function recorded(mesh,rings,f){
 if(f.holeSlot||!f.depth)return;
 const axis=basisFor(f).n.clone().multiplyScalar(Math.sign(f.depth));
 const start=new Vector3(f.x,f.y,f.z),height=r=>r.center.clone().sub(start).dot(axis);
 const length=Math.abs(f.depth),step=seatDepth(f)||0;
 const entry=entryDiameter(f)/2+(f.holeChamfer?.entry||0);
 const exit=f.diameter/2+(f.holeChamfer?.exit||0);
 const inLine=rings.filter(r=>aligned(r,start,axis)&&height(r)>=-.003&&height(r)<=length+.003)
  .sort((a,b)=>height(a)-height(b));
 const first=inLine.find(r=>Math.abs(height(r))<.003&&close(r.r,entry));
 if(!first)return;
 const seat=step?inLine.filter(r=>close(height(r),step)&&(close(r.r,f.diameter/2)||close(r.r,entryDiameter(f)/2))):[];
 const last=inLine.find(r=>height(r)>Math.max(step,f.holeChamfer?.entry||0)+.003&&close(r.r,exit));
 const floor=last&&filled(mesh,last);
 // Chamfer shoulders belong to the same bore. Do not count the inner
 // cylindrical wall a second time as a separate, history-free through hole.
 const transitions=inLine.filter(r=>
  f.holeChamfer?.entry&&close(height(r),f.holeChamfer.entry)&&close(r.r,entryDiameter(f)/2)||
  f.holeChamfer?.exit&&last&&close(height(r),height(last)-f.holeChamfer.exit)&&close(r.r,f.diameter/2));
 return {entry:first,seat,transitions,exit:!floor?last:null,bottom:floor?last:null};
}

// Files without machining history may still have a well-defined inward
// cylinder. A protruding boss or two unrelated coaxial holes are not a bore.
function geometric(mesh,rings,first){
 const walls=first.faces().filter(f=>f.curved&&f.point.clone().sub(first.center).dot(f.normal)<-.001);
 if(!walls.length)return;
 const other=rings.filter(r=>r!==first&&close(r.r,first.r)&&aligned(r,first.center,first.axis)&&
   r.faces().some(s=>walls.includes(s)));
 if(other.length!==1)return;
 const second=other[0],floor=filled(mesh,first),end=filled(mesh,second);
 if(floor&&end)return;
 if(floor)return {entry:second,bottom:first,seat:[]};
 return {entry:first,bottom:end?second:null,exit:end?null:second,seat:[]};
}

export function rimChoices(mesh,history,kind,hit){
 if(!mesh?.visible||kind==='edge'&&!hit?.circle)return {};
 const id=mesh.userData.bodyId,rings=selectableEdges(mesh).filter(h=>h.circle).map(ringInfo);
 if(!rings.length)return {};
 const seed=kind==='edge'?rings.find(r=>sameShape(edgeShape(r.h),edgeShape(hit))):null;
 if(kind==='edge'&&!seed)return {};
 const face=kind==='face'?surfaceOf(hit):null;
 const families=[],used=new Set(),members=f=>[f.entry,...f.seat,...(f.transitions||[]),f.exit,f.bottom].filter(Boolean);
 function add(f){
  if(!f||used.has(f.entry))return;
  const items=members(f);
  for(const r of items)used.add(r);
  if(seed&&!items.includes(seed)||face&&!items.some(r=>r.faces().includes(face)))return;
  families.push(f);
 }
 for(const h of solidHoles(history,[id]))for(const f of h.mouths)if(f.target===id)add(recorded(mesh,rings,f));
 for(const r of seed?[seed]:rings){
  if(used.has(r)||face&&!r.faces().includes(face))continue;
  const family=geometric(mesh,rings,r);
  if(family&&!members(family).some(x=>used.has(x)))add(family);
 }
 const list=xs=>[...new Set(xs.filter(Boolean).map(r=>r.h))];
 const choices={entry:list(families.map(f=>f.entry)),exit:list(families.map(f=>f.exit)),
  both:list(families.filter(f=>f.exit).flatMap(f=>[f.entry,f.exit])),
  seat:list(families.flatMap(f=>f.seat)),bottom:list(families.map(f=>f.bottom))};
 return Object.fromEntries(Object.entries(choices).filter(([,v])=>v.length));
}
