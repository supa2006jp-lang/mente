import {Box3,Mesh,MeshBasicMaterial,DoubleSide} from 'three';

const cut=id=>id==='body-quick-cut';
export const partnerKind=command=>({'join-tool':'join','offsetHinge-tool':'hinge','dovetail-tool':'dovetail','body-quick-cut':'cut'})[command];
export function partnerCandidates(ctx,command,unavailable){
 const [base]=ctx.ids,a=ctx.meshes.get(base);
 if(!a?.visible||unavailable(base))return [];
 const bounds=m=>{m.geometry.computeBoundingBox();return m.geometry.boundingBox;};
 const first=bounds(a),overlap=new Box3();
 return ctx.available.filter(id=>{
  const mesh=ctx.meshes.get(id);
  if(id===base||!mesh?.visible||unavailable(id))return false;
  const b=bounds(mesh);
  if(!cut(command))return overlap.copy(first).expandByScalar(.01).intersectsBox(b);
  return ['x','y','z'].every(k=>Math.min(first.max[k],b.max[k])-Math.max(first.min[k],b.min[k])>1e-7);
 });
}

export function checkedPartners(ids,base,command,report){
 const valid=new Set();
 for(const r of report.rows||[]){
  const id=r.source===base?r.target:r.target===base?r.source:null;
  const accept=r.status==='interference'?(cut(command)||command==='join-tool'):
   !cut(command)&&r.status==='contact'&&r.canAttach!==false;
  if(ids.includes(id)&&accept)valid.add(id);
 }
 return valid;
}

// Borrow the real geometry without making it selectable or taking ownership
// of its buffers. Hover previews may be cleared without clearing this layer.
export function partnerLights({scene,host,render}){
 let lit=new Map();
 const material=new MeshBasicMaterial({color:0x00f4e4,transparent:true,opacity:.46,side:DoubleSide,
  depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-3,forceSinglePass:true});
 function clear(){
  for(const m of lit.values())m.removeFromParent();
  if(lit.size)render();
  lit.clear();delete host.dataset.solidPartners;
 }
 function paint(ctx,ids){
  clear();
  for(const id of ids){
   const current=ctx.meshes.get(id);if(!current?.visible)continue;
   current.updateWorldMatrix(true,false);
   const m=new Mesh(current.geometry,material);
   m.matrixAutoUpdate=false;m.matrix.copy(current.matrixWorld);
   m.raycast=()=>{};m.renderOrder=907;lit.set(id,m);scene.add(m);
  }
  host.dataset.solidPartners=JSON.stringify([...lit.keys()]);render();
 }
 return {clear,paint};
}
