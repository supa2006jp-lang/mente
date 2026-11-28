import {rebuild,validateFeature} from '../src/geometry.js';
import {linkedDimensionFields,readNamedDimensions,namedDimensionBinding} from '../src/named-dimensions.js';
import {evaluateDimensionExpression} from '../src/dimension-expression.js';
import {customBodyName} from '../src/body-names.js';
import {bodyAppearances} from '../src/body-appearance.js';
const labels={width:'幅',height:'奥行',depth:'押し出し距離',diameter:'直径',counterboreDiameter:'座ぐり径',counterboreDepth:'座ぐり深さ',wall:'肉厚',radius:'丸め半径',thickness:'壁厚',cutClearance:'切り取り隙間',distance:'移動量・面取り幅'};
export function parameterRows(features){return features.flatMap(f=>{
 const fields=linkedDimensionFields(f);if(f.kind==='extrusion'&&f.mode==='thin')fields.push({key:'wall',data:f,min:.1,max:10000});if(f.kind==='cadop'&&['chamfer','pull'].includes(f.spec?.type))fields.push({key:'distance',data:f.spec,min:.001,max:2000,signed:f.spec.type==='pull'});
 return fields.filter(p=>Number.isFinite(p.data[p.key])).map(p=>({featureId:f.id,key:p.key,name:f.name,label:labels[p.key]||p.key,value:p.data[p.key],expression:f.dimensionLinks?.[p.key]||String(p.data[p.key]),min:p.min,max:p.max,signed:!!p.signed,spec:p.data===f.spec}));
 });}
const sameArray=(a,b)=>a?.length===b?.length&&(!a||a.every((v,i)=>v===b[i]));
export const geometryChanged=(a,b)=>!a||!b||!sameArray(a.attributes.position.array,b.attributes.position.array)||!sameArray(a.index?.array,b.index?.array);
export const disposeBodies=bodies=>{for(const b of bodies.values()){b.geometry.dispose();b.material?.dispose();}};
export function bodySizes(bodies,features){return [...bodies].map(([id,b])=>{b.geometry.computeBoundingBox();const box=b.geometry.boundingBox;return {id,name:customBodyName(features,id)||features.find(f=>f.id===id)?.name||id,size:box.max.toArray().map((v,i)=>v-box.min.toArray()[i])};});}
export function dimensionChanges(before,after,left,right,beforeDimensions={},afterDimensions={}){
 const rows=[],old=new Map(parameterRows(before).map(r=>[r.featureId+'/'+r.key,r]));for(const r of parameterRows(after)){const prev=old.get(r.featureId+'/'+r.key);if(!prev||Math.abs(prev.value-r.value)>1e-6)rows.push({name:r.name+' · '+r.label,before:prev?.value??null,after:r.value});old.delete(r.featureId+'/'+r.key);}for(const r of old.values())rows.push({name:r.name+' · '+r.label,before:r.value,after:null});
 const sizes=new Map(bodySizes(left,before).map(r=>[r.id,r]));for(const r of bodySizes(right,after)){const prev=sizes.get(r.id);if(prev)r.size.forEach((v,i)=>{if(Math.abs(v-prev.size[i])>1e-4)rows.push({name:r.name+' · 外寸'+['X','Y','Z'][i],before:prev.size[i],after:v});});}
 for(const name of new Set([...Object.keys(beforeDimensions),...Object.keys(afterDimensions)]))if(beforeDimensions[name]!==afterDimensions[name])rows.push({name:'設計値 · '+name,before:beforeDimensions[name]??null,after:afterDimensions[name]??null});return rows;
}
export function enforceDesignLocks(before,after,locks={}){
 if(!locks.bodies?.length&&!locks.sizes?.length&&!locks.dimensions?.length)return;
 const rows=new Map(parameterRows(before).map(r=>[r.featureId+'/'+r.key,r])),nextRows=new Map(parameterRows(after).map(r=>[r.featureId+'/'+r.key,r]));
 for(const d of locks.dimensions||[]){const key=d.featureId+'/'+d.key,a=rows.get(key),b=nextRows.get(key);if(!a||!b||Math.abs(a.value-b.value)>1e-6)throw Error('寸法ロックにより反映を停止しました：'+(a?.name||d.featureId)+'・'+(a?.label||d.key));}
 if(!locks.bodies?.length&&!locks.sizes?.length)return;const left=rebuild(before);let right;try{right=rebuild(after);const oldColors=bodyAppearances(before),newColors=bodyAppearances(after),sizesA=new Map(bodySizes(left,before).map(r=>[r.id,r])),sizesB=new Map(bodySizes(right,after).map(r=>[r.id,r]));
  for(const id of locks.bodies||[]){const name=sizesA.get(id)?.name||id;if(!left.has(id)||!right.has(id)||geometryChanged(left.get(id).geometry,right.get(id).geometry)||customBodyName(before,id)!==customBodyName(after,id)||JSON.stringify(oldColors.get(id))!==JSON.stringify(newColors.get(id)))throw Error('部品ロックにより反映を停止しました：'+name);}
  for(const id of locks.sizes||[]){const a=sizesA.get(id),b=sizesB.get(id);if(!a||!b||a.size.some((v,i)=>Math.abs(v-b.size[i])>1e-4))throw Error('外寸ロックにより反映を停止しました：'+(a?.name||id));}
 }finally{disposeBodies(left);if(right)disposeBodies(right);}
}
export async function recalculateDesign(before,namedDimensions,values,edits,{run,isCurrent=()=>true}={}){
 const dimensions=readNamedDimensions(values),next=structuredClone(before),available=new Map(parameterRows(next).map(r=>[r.featureId+'/'+r.key,r]));let start=before.length;
 for(const edit of edits){const row=available.get(edit.featureId+'/'+edit.key);if(!row)throw Error('編集できる寸法が見つかりません。');const f=next.find(f=>f.id===row.featureId);f.dimensionLinks={...f.dimensionLinks};const binding=namedDimensionBinding(edit.expression,dimensions);if(binding)f.dimensionLinks[row.key]=binding.expression;else delete f.dimensionLinks[row.key];row.expression=edit.expression;}
 for(const [index,f]of next.entries())for(const row of parameterRows([f])){const edit=edits.find(e=>e.featureId===f.id&&e.key===row.key),expression=edit?.expression??f.dimensionLinks?.[row.key];if(expression===undefined)continue;const value=evaluateDimensionExpression(expression,dimensions),measure=row.signed?Math.abs(value):value;if(measure<row.min||measure>row.max)throw Error(f.name+'・'+row.label+'の値が範囲外です。');if(value!==row.value){(row.spec?f.spec:f)[row.key]=value;if(f.cadResult)delete f.cadResult;start=Math.min(start,index);}validateFeature(f);}
 if(!isCurrent())throw Error('モデルが変更されました。');let features=next;if(start<next.length){const result=await run(next,{type:'replay',before,start});if(!Array.isArray(result.features))throw Error('設計表の再計算に失敗しました。');features=result.features;}if(!isCurrent())throw Error('モデルが変更されました。');return {features,dimensions};
}
