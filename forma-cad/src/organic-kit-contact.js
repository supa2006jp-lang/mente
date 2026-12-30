import {Box3} from 'three';
import {sculptTree} from './sculpt-surface.js';
import {wearIds,bentParts,requestPose} from './organic-kit-kinematics.js';

const trees=new WeakMap();
function tree(p){
 if(!trees.has(p)){
  const b=sculptTree({vertices:Array.from(p.vertices),triangles:Array.from(p.triangles)});
  b.geometry.boundsTree=b;trees.set(p,b);
 }
 return trees.get(p);
}
// Rigidly moving pairs retain their relative position. Cache their
// contacts and share the same BVHs for clothing and other parts.
const rigidPairs=new WeakMap(),lastPairs=new WeakMap();
function overlap(p,q,a,b,same){
 let fixed=rigidPairs.get(p);
 if(same&&fixed?.has(q))return fixed.get(q);
 const relative=a.clone().invert().multiply(b);
 let cache=lastPairs.get(p);
 const last=cache?.get(q);
 if(last&&relative.elements.every((x,i)=>Math.abs(x-last.position[i])<1e-10))return last.hit;
 const hit=tree(p).intersectsGeometry(tree(q).geometry,relative);
 if(!cache){cache=new WeakMap();lastPairs.set(p,cache);}
 cache.set(q,{position:relative.elements,hit});
 if(same){
  if(!fixed){fixed=new WeakMap();rigidPairs.set(p,fixed);}
  fixed.set(q,hit);
 }
 return hit;
}
const group=p=>p.joint?p.key:p.owner||'main';
const garment=p=>p.pin&&wearIds.includes(p.key);
export function kitContacts(parts,matrices,onlyClothing=false,onHit){
 const wear=[],other=[],boxes=parts.map((p,i)=>new Box3().copy(p.box).applyMatrix4(matrices[i]));
 for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){
  const p=parts[i],q=parts[j];
  if(group(p)===group(q)||!boxes[i].intersectsBox(boxes[j]))continue;
  const a=matrices[i],b=matrices[j],same=a.equals(b);
  const panel=!same&&(garment(p)?p:garment(q)?q:null);
  if(onlyClothing&&!panel)continue;
  if(!overlap(p,q,a,b,same))continue;
  onHit?.(i,j);
  if(panel){
   const mover=panel===p?q:p;
   wear.push({panel:panel.key,mover:mover.key,label:panel.name+' × '+mover.name});
  }else other.push(p.name+' × '+q.name);
 }
 return {wear,other};
}
export function wearContacts(parts,matrices){
 return kitContacts(parts,matrices,true).wear;
}
export function trimRequests(parts,angles){
 const pose=requestPose(angles,parts);
 return wearContacts(parts,bentParts(parts,pose)).map(({panel,mover})=>({panel,mover,pose}));
}

// Follow the same proportions on every axis, starting with the neutral
// assembly. Stop at the first contact so the user can inspect that pose.
export async function checkBendPath(parts,angles,active=()=>true,progress=()=>{}){
 const pose=requestPose(angles,parts),entries=Object.entries(pose);
 const steps=Math.ceil(Math.max(0,...Object.values(pose).flat().map(Math.abs)));
 let last=performance.now();
 for(let step=1;step<=steps;step++){
  if(!active())return null;
  const a=Object.fromEntries(entries.map(([k,v])=>[k,v.map(x=>Math.round(x*step/steps))]));
  const {wear,other}=kitContacts(parts,bentParts(parts,a));
  if(wear.length||other.length)return {step,steps,pose:a,hits:[...wear.map(p=>p.label),...other]};
  if(performance.now()-last>40){
   progress('途中の接触を確認中　'+step+' / '+steps);
   await new Promise(resolve=>setTimeout(resolve,0));last=performance.now();
  }
 }
 return {steps};
}
