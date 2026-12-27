// History supplies only a *candidate* for a rigid copy. The worker must
// independently reproduce the destination BREP before reusing any mesh.
const axes={X:[1,0,0],Y:[0,1,0],Z:[0,0,1]};
const normals={XY:axes.Z,XZ:axes.Y,YZ:axes.X};
const vector=v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isFinite(x)&&Math.abs(x)<=1e7);
const direction=v=>vector(v)&&Math.hypot(...v)>1e-7;
const zero=[0,0,0];
export function displayPlacement(feature,index){
 const p=feature?.spec;
 if(!p||p.operation==='結合')return;
 const id=Array.isArray(p.targets)?p.targets[index]:p.target;
 if(p.type==='move'&&(p.copy||p.moveMode==='複製して移動')&&!p.reverseCopy){
  const offset=[p.x,p.y,p.z];
  if(vector(offset)&&(!p.rotation?!p.angle:vector(p.rotation)&&p.rotation.every(x=>!x)))
   return {id,offset};
 }
 if(p.type==='mirror'&&(!p.mirrorMode||['コピー','複製'].includes(p.mirrorMode))){
  const ref=p.mirrorFace?feature.analysis?.mirrorPlane:p;
  if(!ref)return;
  const normal=ref.mirrorNormal||(typeof p.plane==='string'&&normals[p.plane]),origin=ref.mirrorOrigin||zero,distance=p.offset??0;
  if(direction(normal)&&vector(origin)&&Number.isFinite(distance)&&Math.abs(distance)<=1e7)
   return {id,normal,origin,distance};
 }
 if(p.type==='rectangular'&&p.distribution!=='between'){
  const cols=p.count2||1,i=index+1;
  if(!Number.isSafeInteger(cols)||cols<1||!Number.isFinite(p.spacing)||!Number.isFinite(p.spacing2??0))return;
  const offset=[Math.floor(i/cols)*p.spacing,(i%cols)*(p.spacing2??0),0];
  if(vector(offset))return {id:p.target,offset};
 }
 if(p.type==='circular'&&Number.isFinite(p.angle)&&Number.isInteger(p.count)&&p.count>0){
  const axis=p.axisVector||(typeof p.axis==='string'&&axes[p.axis])||axes.Z,origin=p.origin||zero;
  const key=feature.outputs?.[index]?.id;
  if(typeof key!=='string'||typeof p.id!=='string'||!key.startsWith(p.id+'-'))return;
  const i=Number(key.slice(p.id.length+1)),angle=p.angle*i/p.count;
  if(direction(axis)&&vector(origin)&&Number.isInteger(i)&&i>0&&i<p.count&&Math.abs(angle)<=36000)
   return {id:p.target,axis,origin,angle};
 }
}

// Group direct, unique copies with their original only on a cache miss.
// Missing, ambiguous, custom precision and nested sources use normal meshing.
// Exact BREP duplicates keep the existing deduplication path.
export function groupDisplayPlacements(entries){
 if(!entries.some(e=>e.placement))return entries;
 const sources=new Map(),seen=new Set(),duplicates=new Set();
 for(const entry of entries){
  const {id,brep}=entry.output;
  if(seen.has(brep))duplicates.add(brep);
  seen.add(brep);
  sources.set(id,sources.has(id)?null:entry);
 }
 return entries.map(entry=>{
  const ref=entry.placement,source=ref&&sources.get(ref.id);
  if(!ref)return entry;
  const {placement,...plain}=entry;
  if(!source||source.featureIndex>=entry.featureIndex||source.placement||
     source.output.displayMesh||entry.output.displayMesh||duplicates.has(source.output.brep)||
     duplicates.has(entry.output.brep))return plain;
  return {...entry,family:source.output.brep};
 });
}
