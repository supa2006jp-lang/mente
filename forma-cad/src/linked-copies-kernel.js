import {readLinkedCopy,liveLinkedCopies,linkedCopyMatrix} from './linked-copies.js';
import {rebuild} from './geometry.js';
import {cadPosition} from './cad-coordinates.js';
import {Matrix4,Vector3} from 'three';
export function placedLinkedShape(source,value){
 const spec=readLinkedCopy(value);let shape=source.clone();
 try{for(let i=0;i<3;i++)if(spec.rotation[i]){const next=shape.rotate(spec.rotation[i],spec.pivot,[[1,0,0],[0,1,0],[0,0,1]][i]);if(next!==shape)shape.delete();shape=next;}const moved=shape.translate(spec.translation);if(moved!==shape)shape.delete();return moved;}
 catch(e){shape.delete();throw e;}
}
export function linkedCopyOperation(features,operation,{bodies:build,mesh,serialize}){
 const links=liveLinkedCopies(features);let bodies;
 try{bodies=build(features);}catch(e){if(e.message==='このボディにはCAD形状データがありません')return linkedMeshOperation(features,operation,links);throw e;}
 let shape;
 const output=(id,solid)=>({id,...(operation.brepOnly?{}:mesh(solid,{tolerance:.08,angularTolerance:.15})),cadCoordinatePrecision:true,brep:serialize(solid)});
 try{
  if(operation.type==='snapshotLinkedCopies'){
   const ids=operation.targets||[...links.keys()];
   if(ids.some(id=>!links.has(id)))throw Error('現在の連動コピーを選択してください。');
   return {outputs:ids.map(id=>output(id,bodies.get(id))),remove:[]};
  }
  const spec=readLinkedCopy(operation),source=bodies.get(spec.target);
  if(!source)throw Error('連動コピーの元部品がありません。');
  if(bodies.has(spec.id)&&!links.has(spec.id))throw Error('連動コピーの識別情報が既存の部品と重複しています。');
  if(links.has(spec.id)&&links.get(spec.id).target!==spec.target)throw Error('配置編集では元部品を変更できません。');
  shape=placedLinkedShape(source,spec);return {outputs:[output(spec.id,shape)],remove:[]};
 }finally{shape?.delete();for(const value of bodies.values())value.delete();}
}
// Imported mesh solids also support linking; preserve their exact current mesh.
function linkedMeshOperation(features,operation,links){
 const bodies=rebuild(features),point=new Vector3();
 const output=(id,body,placement=new Matrix4())=>{if(!body)throw Error('連動コピーの元部品がありません。');const p=cadPosition(body.geometry),vertices=[],m=placement.multiply(body.matrixWorld);for(let i=0;i<p.count;i++)point.fromBufferAttribute(p,i).applyMatrix4(m).toArray(vertices,i*3);return {id,vertices,triangles:body.geometry.index?Array.from(body.geometry.index.array):Array.from({length:p.count},(_,i)=>i),cadCoordinatePrecision:true};};
 try{
  if(operation.type==='snapshotLinkedCopies'){const ids=operation.targets||[...links.keys()];if(ids.some(id=>!links.has(id)))throw Error('現在の連動コピーを選択してください。');return {outputs:ids.map(id=>output(id,bodies.get(id))),remove:[]};}
  const spec=readLinkedCopy(operation);if(bodies.has(spec.id)&&!links.has(spec.id))throw Error('連動コピーの識別情報が既存の部品と重複しています。');if(links.has(spec.id)&&links.get(spec.id).target!==spec.target)throw Error('配置編集では元部品を変更できません。');return {outputs:[output(spec.id,bodies.get(spec.target),linkedCopyMatrix(spec))],remove:[]};
 }finally{for(const body of bodies.values())body.geometry.dispose();}
}
