import {Matrix4,Vector3} from 'three';
const vector=(v,limit)=>Array.isArray(v)&&v.length===3&&v.every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=limit);
export function readLinkedCopy(spec){
 if(spec?.type!=='linkedCopy'||typeof spec.id!=='string'||!spec.id||spec.id.length>100||typeof spec.target!=='string'||!spec.target||spec.target.length>160||spec.id===spec.target)throw Error('連動コピーの元部品と識別情報が不正です。');
 const translation=spec.translation??[0,0,0],rotation=spec.rotation??[0,0,0],pivot=spec.pivot??[0,0,0];
 if(!vector(translation,10000)||!vector(rotation,360000)||!vector(pivot,1e6))throw Error('連動コピーの配置が不正です。');
 return {type:'linkedCopy',id:spec.id,target:spec.target,translation:[...translation],rotation:[...rotation],pivot:[...pivot]};
}
export function linkedCopyMatrix(spec){const {translation:t,rotation:r,pivot:p}=readLinkedCopy(spec),m=new Matrix4().makeTranslation(-p[0],-p[1],-p[2]);for(let i=0;i<3;i++)m.premultiply(new Matrix4().makeRotationAxis(new Vector3().setComponent(i,1),r[i]*Math.PI/180));return m.premultiply(new Matrix4().makeTranslation(p[0]+t[0],p[1]+t[1],p[2]+t[2]));}
export function linkedCopyVertices(vertices,spec){const m=linkedCopyMatrix(spec),v=new Vector3(),out=new Array(vertices.length);for(let i=0;i<vertices.length;i+=3)v.fromArray(vertices,i).applyMatrix4(m).toArray(out,i);return out;}
export function liveLinkedCopies(features){
 const live=new Set(),links=new Map();
 for(const f of features){
  if(['sketch','plane','referenceImage'].includes(f.kind))continue;
  const result=f.cadResult||(f.kind==='cadop'?f:null);
  if(f.spec?.type==='linkedCopy'){
   const spec=readLinkedCopy(f.spec);if(f.kind!=='cadop'||f.cadResult)throw Error('連動コピーの工程種別が不正です。');if(!live.has(spec.target))throw Error('連動コピーの元部品が前の工程にありません。');
   if(live.has(spec.id)||f.outputs?.length!==1||f.outputs[0].id!==spec.id||f.remove?.length)throw Error('連動コピーの出力が不正です。');
   live.add(spec.id);links.set(spec.id,{...spec,featureId:f.id});continue;
  }
  const writes=result?.outputs?.map(o=>o.id)||[f.operation==='new'?f.id:f.target];
  for(const id of writes)if(links.has(id))throw Error('連動コピーは直接加工できません。「連動コピー」で配置を変えるか、連動を解除してください。');
  for(const id of result?.remove||[]){live.delete(id);links.delete(id);}
  for(const id of writes)if(id)live.add(id);
 }
 for(const link of links.values())if(!live.has(link.target))throw Error('連動コピーの元部品を削除できません。先にコピーの連動を解除するか、コピーも削除してください。');
 return links;
}
export function resolveLinkedCopies(links,get,replace){
 const visiting=new Set(),done=new Set();
 const visit=id=>{if(done.has(id))return;if(visiting.has(id))throw Error('連動コピーが循環しています。');const spec=links.get(id);if(!spec)return;visiting.add(id);visit(spec.target);const source=get(spec.target);if(!source)throw Error('連動コピーの元部品がありません。');replace(id,source,spec);visiting.delete(id);done.add(id);};
 for(const id of links.keys())visit(id);
}
export function refreshLinkedMeshRecords(features,records){
 resolveLinkedCopies(liveLinkedCopies(features),id=>records.get(id),(id,source,spec)=>{
  const own=records.get(id),output=source.output?.vertices?{id,vertices:linkedCopyVertices(source.output.vertices,spec),triangles:source.output.triangles,cadCoordinatePrecision:true}:null;
  records.set(id,{...own,output,thread:source.thread,disableAutoSupport:source.disableAutoSupport,brimWidth:source.brimWidth,linkedSource:spec.target});
 });return records;
}
export function withLinkedSnapshots(features,outputs,{detach=[]}={}){
 const links=liveLinkedCopies(features),byId=new Map(outputs.map(o=>[o.id,o])),detached=new Set(detach);
 for(const id of detached)if(!links.has(id)||!byId.has(id))throw Error('連動解除するコピーの現在の形状がありません。');
 return features.map(f=>{if(f.spec?.type!=='linkedCopy'||!links.has(f.spec.id)||!byId.has(f.spec.id))return f;const next={...f,outputs:[{...byId.get(f.spec.id)}],remove:[]};if(detached.has(f.spec.id)){delete next.spec;next.name=f.name.replace(/（連動）$/,'')+'（独立）';}return next;});
}
export async function refreshLinkedExportBodies(features,bodies,run){
 const links=liveLinkedCopies(features),targets=bodies.filter(b=>links.has(b.id)).map(b=>b.id);
 if(!targets.length)return bodies;
 const result=await run(features,{type:'snapshotLinkedCopies',targets,brepOnly:true}),outputs=new Map(result.outputs.map(o=>[o.id,o]));
 return bodies.map(body=>outputs.get(body.id)?.brep?{...body,brep:outputs.get(body.id).brep}:body);
}
