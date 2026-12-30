import {Box3,BufferAttribute,BufferGeometry,Matrix4,Vector3} from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {printPlacementMatrix} from './print-layout.js';
import {inks} from './organic-regions.js';

const point=new Vector3();
function restored(output,normal,bed,info,base,ArrayType){
 const m=new Matrix4();
 if(bed){
  const {p,dx}=bed;
  m.copy(printPlacementMatrix(p)).invert().multiply(new Matrix4().makeTranslation(-dx,0,0));
  if(normal&&!base){
   const axis=new Vector3(normal[1],-normal[0],0);
   if(axis.length()<1e-5)axis.set(1,0,0);
   const angle=Math.acos(Math.min(1,Math.max(-1,normal[2])));
   if(angle>1e-5*Math.PI/180)m.premultiply(new Matrix4().makeRotationAxis(axis.normalize(),-angle));
  }
 }else if(info.grasp?.delta)m.makeTranslation(...info.grasp.delta.map(n=>-n));
 if(base)m.premultiply(new Matrix4().makeTranslation(...info.pedestal.offset.map(n=>-n)));
 const a=output.vertices,b=new ArrayType(a.length);
 for(let i=0;i<a.length;i+=3)point.fromArray(a,i).applyMatrix4(m).toArray(b,i);
 return b;
}
function extent(parts,d){
 let lo=Infinity,hi=-Infinity;
 for(const {vertices:v} of parts)for(let i=0;i<v.length;i+=3){
  const t=v[i]*d[0]+v[i+1]*d[1]+v[i+2]*d[2];
  if(t<lo)lo=t;if(t>hi)hi=t;
 }
 return [lo,hi];
}
// Undo bed pitch, placement and the keyed back rotation, in that order.
// This gives the preview and the guide the same tessellation as the CAD kit.
export function assemblyParts(data,ArrayType=Float32Array){
 const info=data.analysis.organic,beds=new Map();
 info.packing?.plates.forEach((bed,i)=>{
  for(const p of bed.placements)for(const id of p.members)beds.set(id,{i,p,dx:i*info.packing.pitch});
 });
 const names=new Map(info.partNames.map(p=>[p.id,p]));
 const parts=data.outputs.map((o,i)=>{
  const {name,section,mark}=names.get(o.id),base=section==='kit-base',main=section==='kit-main';
  const f=info.kit.find(k=>section==='kit-'+k.id),bed=beds.get(o.id);
  if(!main&&!base&&!f||info.packing&&!bed)throw Error(name+'の取り付け位置を確認できません。');
  const normal=base?[0,0,-1]:f?.normal;
  const vertices=restored(o,normal,bed,info,base,ArrayType);
  const color=o.materialColor?.color||f?.color||info.regions?.find(r=>r.id===o.id)?.color||inks[0];
  const box=new Box3().setFromArray(vertices);
  return {id:o.id,key:section.slice(4),i,name,main,base,normal,mark,fit:f?.fit,pin:f?.pin,inlay:f&&!f.pin&&!f.joint?f.depth:undefined,origin:f?.origin,owner:f?.owner,joint:f?.joint,
   plate:bed?bed.i+1:0,materialColor:{color},vertices,triangles:o.triangles,box,center:box.getCenter(new Vector3()).toArray()};
 });
 if(parts.filter(p=>p.main).length!==1)throw Error('組み立ての本体を確認できません。');
 const main=parts.find(p=>p.main);
 const size=main.box.getSize(new Vector3()).length();
 for(const p of parts){
  if(p.main){p.distance=0;p.shift=[0,0,0];continue;}
  const [min]=extent([p],p.normal),end=extent([main],p.normal)[1];
  const room=Math.max(9,size*.105);
  p.distance=Math.max(end-min+room,room*1.6);
  // Two mounting planes can sit nearly level. Keep the hat above the
  // loose ears so all three keys stay legible in the exploded view.
  if(p.key==='hat'&&parts.some(k=>/^ear[RL]$/.test(k.key)))p.distance+=room*1.6;
  p.shift=p.normal.map(x=>x*p.distance);
 }
 // A child attached along the same axis as its parent must start
 // outside the parent's exploded position as well as the torso.
 const byKey=new Map(parts.map(p=>[p.key,p]));
 for(const p of parts){
  let q=byKey.get(p.joint?.parent);
  if(!q?.joint||p.normal.some((x,i)=>Math.abs(x-q.normal[i])>1e-6))continue;
  const width=extent([q],p.normal)[1]-extent([p],p.normal)[0]+Math.max(6,size*.065);
  p.distance=Math.max(p.distance,q.distance+width);
  p.shift=p.normal.map(x=>x*p.distance);
 }
 return parts;
}

function indexed(part,omit){
 const geo=new BufferGeometry();
 geo.setAttribute('position',new BufferAttribute(part.vertices,3));
 // Building a BVH can reorder indices. Never mutate a saved model.
 let triangles=part.triangles;
 if(omit){
  // The throat elastically passes over the ball. Ignore contacts only on
  // its spherical surface. The root, cup and all other parts stay in play.
  const v=part.vertices,keep=[],r=omit.diameter*.5+.002,c=omit.center;
  const within=i=>Math.hypot(v[i*3]-c[0],v[i*3+1]-c[1],v[i*3+2]-c[2])<=r;
  for(let i=0;i<triangles.length;i+=3){
   const a=triangles[i],b=triangles[i+1],d=triangles[i+2];
   if(!within(a)||!within(b)||!within(d))keep.push(a,b,d);
  }
  triangles=keep;
 }
 geo.setIndex(new BufferAttribute(new Uint32Array(triangles),1));
 geo.boundingBox=part.box.clone();
 geo.boundsTree=new MeshBVH(geo,{targetLeafSize:8});
 return geo;
}
function offsets(length){
 const a=[.07,.2,.4];
 for(let d=.7;d<length;d+=d<8 ? .4 : .8)a.push(d);
 a.push(length);return a;
}
// A successful removal in the current subset gives a valid insertion in
// reversed order. A blocked part is retried after the obstacle has left.
export async function inspectMotion(parts,{current=()=>true,progress}={}){
 const meshes=new Map(),moves=parts.filter(p=>!p.main),pairs=new Map();
 const sweep=new Box3(),box=new Box3(),step=new Vector3(),m=new Matrix4();
 const check=()=>{if(!current())throw Error('組み立ての確認を中止しました。');};
 const yieldFrame=()=>new Promise(resolve=>setTimeout(resolve,0));
 let last=performance.now();check();
 try{
  for(const p of parts)meshes.set(p,indexed(p));
  for(const [index,p] of moves.entries()){
   progress?.(p,index,moves.length);check();
   const hits=new Map();pairs.set(p,hits);
   sweep.copy(p.box).union(box.copy(p.box).translate(step.fromArray(p.shift)));
   const against=parts.filter(other=>p!==other&&sweep.intersectsBox(other.box));
   const parent=p.joint&&against.find(other=>other.key===p.joint.parent);
   if(parent)meshes.set(p.joint,indexed(parent,p.joint));
   const geo=meshes.get(p),dir=new Vector3(...p.normal);
   for(const d of offsets(p.distance)){
    step.copy(dir).multiplyScalar(d);box.copy(p.box).translate(step);m.makeTranslation(step.x,step.y,step.z);
    for(const other of against){
     if(hits.has(other)||!box.intersectsBox(other.box))continue;
     if(meshes.get(other===parent?p.joint:other).boundsTree.intersectsGeometry(geo,m))hits.set(other,{part:p,other,d});
    }
    if(hits.size===against.length)break;
    if(performance.now()-last>22){await yieldFrame();check();last=performance.now();}
   }
  }
 }finally{for(const geo of meshes.values())geo.dispose();}
 const fixed=new Set(parts),removed=[],alerts=[],waits=[];
 while(fixed.size>1){
  const eligible=moves.filter(p=>fixed.has(p)).map(p=>({
   p,blocks:[...pairs.get(p).values()].filter(hit=>fixed.has(hit.other))
  })).sort((a,b)=>a.blocks.length-b.blocks.length||Number(a.p.base)-Number(b.p.base));
  const {p,blocks}=eligible[0];alerts.push(...blocks);
  for(const hit of pairs.get(p).values())if(!fixed.has(hit.other))waits.push(hit);
  removed.push(p);fixed.delete(p);
 }
 check();
 return {parts,order:removed.reverse(),alerts,waits};
}
export function insertion(normal){
 const d=['左','手前','下','右','奥','上'];
 return normal.map((v,i)=>Math.abs(v)<.12?'':d[i+(v>0?3:0)]).filter(Boolean).join('斜め')+'から';
}
export function motionFrame(scene,amount,only=-1){
 const {order,parts}=scene;
 const moves=only<0?order:order.filter(p=>p.i===only);
 const t=Math.max(0,Math.min(1,amount))*moves.length;
 const active=moves[Math.min(moves.length-1,Math.floor(t))],shifts=parts.map(()=>[0,0,0]);
 for(const [j,p] of moves.entries()){
  const x=Math.max(0,Math.min(1,j+1-t));
  shifts[p.i]=p.shift.map(d=>d*x);
 }
 const hits=only<0?scene.alerts:[...scene.alerts,...scene.waits].filter(h=>h.part.i===only);
 return {active,shifts,hits};
}
