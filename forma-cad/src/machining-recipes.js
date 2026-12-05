import {Matrix4,Vector3} from 'three';
import {basisFor,validateFrame} from './frames.js';
const vector=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=1e6);
export function readRecipeFrame(value){if(!value||!vector(value.origin))throw Error('基準面の位置が不正です。');validateFrame(value);return {origin:[...value.origin],...Object.fromEntries(['u','v','n'].map(k=>[k,[...value[k]]]))};}
export function recipeStep(feature){
 if(feature.kind==='extrusion'&&['cut','join'].includes(feature.operation)&&['circle','rect'].includes(feature.profile)&&['XY','XZ','YZ','CUSTOM'].includes(feature.plane)&&!feature.region&&!feature.barrier&&!feature.untilSolid&&!feature.faceBatch&&!feature.throughAll&&!feature.endPlane&&!feature.gridExtentPlane&&!feature.targetBodies?.length&&!feature.targetAllBodies&&!feature.cutAllBodies&&!feature.machiningSuppressed){
  if(!vector([feature.x,feature.y,feature.z])||!Number.isFinite(feature.depth)||!feature.target)throw Error('押し出しの位置・距離・対象が不正です。');if(feature.frame)validateFrame(feature.frame);
  const f=structuredClone(feature);for(const key of ['cadResult','dimensionLinks','sourceSketchIds','sketchConstraints','bodyNames','bodyColors','bodyAppearance','bodyFaceColors'])delete f[key];return {kind:'extrusion',feature:f};
 }
 const spec=feature.kind==='cadop'&&feature.spec;
 if(spec&&['fillet','chamfer','shell'].includes(spec.type)&&!spec.face&&!spec.targets?.length&&!spec.partialMode&&!spec.suppressed&&!feature.machiningSuppressed){
  const s=structuredClone(spec);if(s.edges?.some(e=>e.bodyId&&e.bodyId!==s.target)||s.faces?.some(e=>e.bodyId&&e.bodyId!==s.target))throw Error('複数部品にまたがる工程は登録できません。');
  for(const ref of [...(s.edges||[]),...(s.faces||[])]){if(!vector(ref.point))throw Error('加工参照の位置が不正です。');if(ref.normal&&!vector(ref.normal))throw Error('加工参照の向きが不正です。');}
  return {kind:'cadop',spec:s};
 }
 throw Error('この工程は手順登録の対象外です。固定距離の円・長方形の切り取り・結合（穴・座ぐりを含む）、辺指定または全辺の面取り・フィレット、シェルを選択してください。');
}
export function readMachiningRecipe(value){
 if(!value||typeof value.id!=='string'||!value.id||value.id.length>100||typeof value.name!=='string'||!value.name.trim()||value.name.length>60||!vector(value.origin)||!Array.isArray(value.steps)||!value.steps.length||value.steps.length>12)throw Error('加工手順の保存データが不正です。');
 const steps=value.steps.map(s=>recipeStep(s.kind==='extrusion'?s.feature:{kind:'cadop',spec:s.spec}));if(JSON.stringify(steps).length>100000)throw Error('加工手順のデータが大きすぎます。');
 return {id:value.id,name:value.name.trim(),origin:[...value.origin],...(value.frame?{frame:readRecipeFrame(value.frame)}:{}),steps};
}
export function makeMachiningRecipe(features,ids,{id=crypto.randomUUID(),name,origin,frame}){
 const selected=features.filter(f=>ids.includes(f.id));if(selected.length!==new Set(ids).size)throw Error('登録する工程が見つかりません。');const steps=selected.map(recipeStep),targets=new Set(steps.map(s=>s.feature?.target||s.spec.target));if(targets.size!==1||targets.has(undefined)||targets.has(''))throw Error('同じ部品に行った加工だけを選択してください。');return readMachiningRecipe({id,name,origin,frame,steps});
}
export function instantiateRecipe(recipe,target,origin,{offset=[0,0,0],frame,angle=0,id=()=>crypto.randomUUID()}={}){
 const clean=readMachiningRecipe(recipe);if(typeof target!=='string'||!target||!vector(origin)||!vector(offset)||!Number.isFinite(angle)||Math.abs(angle)>360000)throw Error('加工先と基準位置を確認してください。');
 let matrix;
 if(frame){if(!clean.frame)throw Error('登録元の基準面がありません。基準面を選んで登録し直してください。');const dest=readRecipeFrame(frame),source=clean.frame;
  const basis=f=>new Matrix4().makeBasis(...['u','v','n'].map(k=>new Vector3(...f[k]))).setPosition(...f.origin);
  matrix=basis(dest).multiply(new Matrix4().makeTranslation(...offset)).multiply(new Matrix4().makeRotationZ(angle*Math.PI/180)).multiply(basis(source).invert());
 }else matrix=new Matrix4().makeTranslation(...origin.map((v,i)=>v-clean.origin[i]+offset[i]));
 const point=v=>new Vector3(...v).applyMatrix4(matrix).toArray(),direction=v=>new Vector3(...v).transformDirection(matrix).toArray();
 const ref=r=>{const n={...r,bodyId:target};for(const k of ['point','start','end','center','a','b'])if(vector(n[k]))n[k]=point(n[k]);for(const k of ['normal','direction','axis'])if(vector(n[k]))n[k]=direction(n[k]);for(const k of ['edgeId','faceId','topologyId','key'])delete n[k];return n;};
 return clean.steps.map((step,index)=>{const key=id();if(step.kind==='extrusion'){const f={...structuredClone(step.feature),id:key,name:clean.name+' '+(index+1),target};[f.x,f.y,f.z]=point([f.x,f.y,f.z]);if(frame){f.frame=Object.fromEntries(Object.entries(basisFor(f)).map(([k,v])=>[k,direction(v.toArray())]));f.plane='CUSTOM';}return f;}
  const spec={...structuredClone(step.spec),id:key,target};if(spec.edges)spec.edges=spec.edges.map(ref);if(spec.faces)spec.faces=spec.faces.map(ref);if(spec.edgePoint)spec.edgePoint=point(spec.edgePoint);return {kind:'cadop',id:key,name:clean.name+' '+(index+1),spec,outputs:[],remove:[]};});
}
