// A decoded file already has typed coordinates. Keep them only until the
// opening's first verification, and only as witnesses for precomputed keys.
// The editor itself continues to own mutable JSON arrays.
import {reserveMeshBuffer} from './received-mesh.js';

let pending=new WeakMap(),timer;
function equal(a,b){
 if(a?.length!==b.length||!b.length)return false;
 for(let i=0;i<b.length;i++)if(!Object.is(a[i],b[i]))return false;
 return true;
}

export function bindDisplayInputs(rows,{budget=48*1024*1024,ttl=30000}={}){
 clearTimeout(timer);pending=new WeakMap();
 if(!rows?.length)return;
 for(const {output,vertices,triangles,file,index,revision} of rows){
  if(!file||!Number.isInteger(index)||!(vertices instanceof Float64Array)||!(triangles instanceof Uint32Array))continue;
  const bytes=vertices.byteLength+triangles.byteLength;
  if(bytes>budget)continue;
  budget-=bytes;
  reserveMeshBuffer(vertices);reserveMeshBuffer(triangles);
  const item={vertices,triangles,file,index,revision,brep:output.brep,settings:JSON.stringify(output.displayMesh||null)};
  pending.set(output.vertices,item);
 }
 // Only the latest open benefits from these hints. A timer must not keep
 // an abandoned file, its BReps or its typed buffers alive.
 timer=setTimeout(()=>{pending=new WeakMap();},ttl);
 timer.unref?.();
}

export function takeDisplayInput(output,ticket,{peek=false}={}){
 if(!ticket)return;
 const row=pending.get(output.vertices);
 if(!row)return;
 const {vertices,triangles,brep}=row;
 if(!peek){
  pending.delete(output.vertices);
  row.vertices=row.triangles=row.brep=null;
 }
 const reference=ticket.inputKeys?.[row.index];
 if(!reference||!vertices||ticket.revision!==row.revision||ticket.key!==row.file||
    output.brep!==brep||JSON.stringify(output.displayMesh||null)!==row.settings||
    !equal(output.vertices,vertices)||!equal(output.triangles,triangles))return;
 return reference;
}
