import {readMachiningRecipe,instantiateRecipe} from './machining-recipes.js';
import {validateCountersink} from './countersink.js';
import {validateCounterbore} from './counterbore.js';
export function recipeParameters(recipe){
 const clean=readMachiningRecipe(recipe),rows=[];
 for(const [index,step]of clean.steps.entries()){
  const data=step.feature||step.spec,add=(field,label,min=.1,max=10000)=>{if(Number.isFinite(data[field]))rows.push({key:index+':'+field,index,field,label:(index+1)+'. '+label,value:Math.abs(data[field]),min,max});};
  if(step.feature){if(data.profile==='circle')add('diameter',data.operation==='cut'?'穴径':'直径');else{add('width','幅');add('height','高さ');}add('depth','深さ・高さ');if(data.countersink){add('countersinkDiameter','皿径');add('countersinkAngle','皿角度 (°)',1,179);}if(data.counterbore){add('counterboreDiameter','座ぐり径');add('counterboreDepth','座ぐり深さ');}}
  else if(data.type==='fillet')add('radius','フィレット半径',.000001);else if(data.type==='chamfer')add('distance','面取り幅',.000001);else if(data.type==='shell')add('thickness','壁厚',.000001);
 }return rows;
}
export function adjustRecipe(recipe,values={}){
 const clean=readMachiningRecipe(recipe),parameters=new Map(recipeParameters(clean).map(p=>[p.key,p]));
 for(const [key,value]of Object.entries(values)){const p=parameters.get(key);if(!p||!Number.isFinite(value)||value<p.min||value>p.max)throw Error('加工寸法を確認してください：'+(p?.label||key));const step=clean.steps[p.index],data=step.feature||step.spec;data[p.field]=p.field==='depth'?Math.sign(data.depth)*value:value;}
 for(const s of clean.steps)if(s.feature){validateCountersink(s.feature);validateCounterbore(s.feature);}return clean;
}

export async function replayAdjustedRecipe({recipe,values,source,target,origin,options={},run,isCurrent=()=>true}){
 const adjusted=adjustRecipe(recipe,values),original=instantiateRecipe(recipe,target,origin,options);let index=0;
 const steps=instantiateRecipe(adjusted,target,origin,{...options,id:()=>original[index++].id}),changed=JSON.stringify(recipe.steps)!==JSON.stringify(adjusted.steps);
 if(recipe.steps.some(s=>s.spec?.edges?.length||s.spec?.faces?.length)){
  // First establish topology at the registered dimensions, then let replay follow references to the resized shape.
  const baseline=[...source];for(const step of original){if(!isCurrent())throw Error('加工プレビューを中止しました。');if(step.kind==='extrusion'){const cadResult=await run(baseline,{type:'extrusion',feature:step,target:step.target});baseline.push({...step,cadResult});}else{const result=await run(baseline,step.spec);baseline.push({...step,...result});}}const base={features:baseline};if(!isCurrent())throw Error('加工プレビューを中止しました。');if(!changed)return base;
  const next=base.features.map((f,i)=>i<source.length?f:{...f,...steps[i-source.length],...(f.cadResult?{cadResult:f.cadResult}:{}),...(f.kind==='cadop'?{outputs:f.outputs,remove:f.remove}:{})});
  return run(next,{type:'replay',before:base.features,start:source.length});
 }
 return run([...source,...steps],{type:'replay',before:source,start:source.length});
}
