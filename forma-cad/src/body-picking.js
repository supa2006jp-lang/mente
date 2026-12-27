import {Box3,Matrix4} from 'three';

// Reject only rays which cannot hit this solid. The exact BVH still decides
// the hit triangle, normal, depth order, sidedness and the active layer.
const bounds=new WeakMap();
function worldBounds(mesh){
 const g=mesh.geometry,p=g?.attributes?.position;
 if(!p||!p.count||!mesh.isMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh||g.morphAttributes?.position?.length||
    (mesh.userData.displayRaycast&&mesh.userData.displayMoved?.()!==false))return;
 let entry=bounds.get(mesh);
 const version=p.version??p.data?.version;
 if(!entry||entry.position!==p||entry.version!==version||entry.array!==p.array||entry.count!==p.count){
  const local=new Box3().setFromBufferAttribute(p);
  if(local.isEmpty()||!Number.isFinite(local.min.lengthSq()+local.max.lengthSq()))return;
  entry={local,position:p,array:p.array,version,count:p.count,world:new Box3(),matrix:new Matrix4()};
  bounds.set(mesh,entry);
 }
 if(entry.world.isEmpty()||!entry.matrix.equals(mesh.matrixWorld)){
  entry.matrix.copy(mesh.matrixWorld);
  entry.world.copy(entry.local).applyMatrix4(entry.matrix).expandByScalar(.00001);
 }
 return entry.world;
}
export function mightHitBody(ray,mesh){
 const box=worldBounds(mesh);
 return !box||ray.intersectsBox(box);
}

const collections=new WeakMap();
function group(rows){
 const box=new Box3();
 for(const row of rows)box.union(row.box);
 if(rows.length<=6)return {box,rows};
 const width=box.max.x-box.min.x,height=box.max.y-box.min.y,depth=box.max.z-box.min.z;
 const axis=width>=height&&width>=depth?'x':height>=depth?'y':'z';
 const center=row=>row.box.min[axis]+row.box.max[axis];
 rows.sort((a,b)=>center(a)-center(b));
 const mid=rows.length>>1;
 return {box,left:group(rows.slice(0,mid)),right:group(rows.slice(mid))};
}

export function invalidateBodyIndex(bodies){
 const entry=collections.get(bodies);
 if(!entry)return;
 collections.delete(bodies);
 for(const g of entry.geometries)g.removeEventListener('dispose',entry.release);
}

// The CAD viewport owns a stable map between rebuilds. Unmanaged collections,
// partially installed streams and exploded or animated views stay dynamic.
export function indexBodyCollection(bodies,stable=()=>true){
 invalidateBodyIndex(bodies);
 if((bodies.size??bodies.length)<24)return;
 const entry={stable,geometries:new Set(),release:()=>invalidateBodyIndex(bodies)};
 collections.set(bodies,entry);
}
function build(entry,bodies){
 const rows=[],dynamic=[];
 let i=0;
 for(const mesh of bodies.values()){
  mesh.updateWorldMatrix?.(true,false);
  const box=worldBounds(mesh);
  if(!box)dynamic.push({mesh,i});
  else{
   rows.push({mesh,i,box:box.clone()});
   entry.geometries.add(mesh.geometry);
  }
  i++;
 }
 for(const g of entry.geometries)g.addEventListener('dispose',entry.release);
 entry.tree=group(rows);entry.dynamic=dynamic;entry.count=i;
}
export function bodyCandidates(ray,bodies,{update=false,stats}={}){
 const entry=collections.get(bodies),size=bodies.size??bodies.length;
 if(entry&&entry.stable()){
  if(!entry.tree)build(entry,bodies);
  if(entry.count===size){
   const found=entry.dynamic.filter(r=>r.mesh.visible);
   function visit(node){
    if(stats)stats.boxes=(stats.boxes||0)+1;
    if(node.box.isEmpty()||!ray.intersectsBox(node.box))return;
    if(!node.rows){visit(node.left);visit(node.right);return;}
    for(const row of node.rows){
     if(stats)stats.bodies=(stats.bodies||0)+1;
     if(row.mesh.visible&&ray.intersectsBox(row.box))found.push(row);
    }
   }
   visit(entry.tree);
   // Three.js sorts hits stably by distance. Preserve coincident face order.
   found.sort((a,b)=>a.i-b.i);
   return found.map(row=>row.mesh);
  }
  invalidateBodyIndex(bodies);
 }
 const candidates=[],small=size<(update?16:8);
 for(const mesh of bodies.values()){
  if(!mesh.visible)continue;
  if(update&&!small)mesh.updateMatrixWorld(true);
  if(small||mightHitBody(ray,mesh))candidates.push(mesh);
 }
 return candidates;
}
export function pickBodies(raycaster,bodies){
 return raycaster.intersectObjects(bodyCandidates(raycaster.ray,bodies),false);
}
