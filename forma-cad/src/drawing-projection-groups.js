import {Vector3} from 'three';
import {frameMatrix} from './frames.js';
import {drawingIsometricProjection,drawingProjections} from './drawing-view-preferences.js';

// Conservatively project each 3D bounding box, then take connected
// components. Sorting by depth alone would lose hidden lines around holes.
export function projectionGroups(parts,name,frontFrame){
 const rotation=frontFrame&&frameMatrix({frame:frontFrame}).transpose();
 const {horizontal,normal}=drawingProjections[name]??drawingIsometricProjection;
 const u=new Vector3(...horizontal).normalize(),v=new Vector3(...normal).cross(u).normalize();
 const boxes=parts.map(({bounds},i)=>{
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  const q=new Vector3();
  for(let c=0;c<8;c++){
   q.set(bounds[c&1][0],bounds[(c>>1)&1][1],bounds[c>>2][2]);
   if(rotation)q.applyMatrix4(rotation);
   const x=q.dot(u),y=q.dot(v);
   x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x,x1);y1=Math.max(y,y1);
  }
  if(![x0,x1,y0,y1].every(Number.isFinite))throw Error('Missing drawing bounds');
  return {i,x0,x1,y0,y1};
 }).sort((a,b)=>a.x0-b.x0);
 const ids=parts.map((_,i)=>i);
 const root=i=>{while(ids[i]!==i){ids[i]=ids[ids[i]];i=ids[i];}return i;};
 for(let index=0;index<boxes.length;index++){
  const a=boxes[index];
  for(let j=index+1;j<boxes.length;j++){
   const b=boxes[j];
   if(b.x0>a.x1+.001)break;
   if(b.y0>a.y1+.001||a.y0>b.y1+.001)continue;
   ids[root(b.i)]=root(a.i);
  }
 }
 const groups=new Map();
 parts.forEach((p,i)=>{const k=root(i);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p);});
 return [...groups.values()];
}

function combine(rows){
 if(rows.length===1){
  const {visible,hidden,viewBox}=rows[0];
  return {visible:[...visible],hidden:[...hidden],viewBox:[...viewBox]};
 }
 const visible=[],hidden=[];
 let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
 for(const row of rows){
  const [x,y,w,h]=row.viewBox;
  if(![x,y,w,h].every(Number.isFinite)||w<0||h<0)throw Error('Invalid drawing bounds');
  x0=Math.min(x,x0);x1=Math.max(x+w,x1);y0=Math.min(y,y0);y1=Math.max(y+h,y1);
  for(const p of row.visible)visible.push(p);
  for(const p of row.hidden)hidden.push(p);
 }
 return {visible,hidden,viewBox:[x0,y0,x1-x0,y1-y0]};
}

// Keep plain paths only. Thread labels, cut sections, holes and user
// dimensions are resolved against the whole live assembly on every change.
export function createProjectionMemo(limit=16*1024*1024){
 const entries=new Map();
 let bytes=0;
 function save(key,value){
  const size=2*(key.length+value.visible.concat(value.hidden).reduce((n,s)=>n+s.length+16,128));
  if(size>limit/2)return;
  if(entries.has(key)){bytes-=entries.get(key).size;entries.delete(key);}
  while(entries.size&&(bytes+size>limit||entries.size>=240)){
   const first=entries.keys().next().value;bytes-=entries.get(first).size;entries.delete(first);
  }
  entries.set(key,{size,value});bytes+=size;
 }
 function project(parts,name,frontFrame,draw,force=false,session){
  const groups=projectionGroups(parts,name,frontFrame),rows=[];
  let reused=0,rebuilt=0,stored=0;
  for(const group of groups){
   const key=group.every(p=>p.key!=null)?JSON.stringify([name,frontFrame,group.map(p=>[p.id,p.key])]):null;
   const existing=!force&&key&&entries.get(key);
   const cached=!force&&!existing&&session?.read(name,group);
   const value=existing?.value||cached||draw(group);
   if(existing){entries.delete(key);entries.set(key,existing);}
   else if(key)save(key,value);
   if(existing||cached)reused+=group.length;else rebuilt+=group.length;
   if(cached)stored+=group.length;
   if(!cached)session?.put(name,group,value);
   rows.push(value);
  }
  return {view:combine(rows),reused,rebuilt,stored,groups:groups.length};
 }
 return {project,get bytes(){return bytes;},clear(){entries.clear();bytes=0;}};
}
