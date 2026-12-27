import {exportRepairCache} from './export-repair-cache.js';
import {rememberChecks} from './shared-mesh-checks.js';
import {trianglePaintColors} from './body-face-paint.js';
import {cadPosition} from './cad-coordinates.js';
import {bodyColorHex,bodyColorValue} from './body-appearance.js';
import {colorChoiceRgb} from './color-choice.js';
import {indexedPrintSupportMesh,inspectIndexed3mfMesh} from './print-support-3mf-mesh.js';
import {inspectStlMesh} from './stl-mesh-health.js';
import {repairMeshOverlaps} from './stl-overlap-repair.js';
import {canOffload,exportWork} from './export-jobs.js';
import {featureEnabled} from './feature-switches.js';
import {checkColorParts} from './export-mesh-check.js';

export function colorMeshSnapshot(mesh,name,splitColor,{readOnly=false}={}){
 const geometry=mesh.geometry,position=cadPosition(geometry),index=geometry.index;
 const base=bodyColorHex(bodyColorValue(mesh.userData.bodyAppearance,splitColor));
 // The export dialog immediately indexes these positions into its own mesh.
 // Other consumers keep an independent snapshot, as do decoded attributes.
 const direct=readOnly&&!position.normalized&&!position.isInterleavedBufferAttribute&&position.itemSize===3&&
  (position.array instanceof Float64Array||position.array instanceof Float32Array);
 const vertices=direct?position.array:[];
 if(!direct)for(let i=0;i<position.count;i++)vertices.push(position.getX(i),position.getY(i),position.getZ(i));
 const shareIndex=readOnly&&index&&(index.array instanceof Uint32Array||index.array instanceof Uint16Array||index.array instanceof Uint8Array);
 const triangles=index?(shareIndex?index.array:Array.from(index.array)):Array.from({length:position.count},(_,i)=>i);
 const colors=trianglePaintColors(geometry,base);
 const uniform=colors?.every(color=>color===colors[0]);
 return {name,vertices,triangles,color:uniform?colors[0]:base,colors:uniform?null:colors,
  ...(geometry.userData.brushBaseColors?.length?{brushBaseColors:geometry.userData.brushBaseColors}:{})};
}

function preparedPart({id,name,color,group,disableAutoSupport,brimWidth,ribPlate},mesh){
 return {id,name,color,group,ribPlate,...mesh,...(brimWidth!==undefined?{brimWidth}:{}),...(disableAutoSupport===true?{disableAutoSupport:true}:{})};
}

function repairColorParts(entries,selection){
 if(!selection.some(entry=>entry.error&&entry.mesh&&entry.prepared===undefined))return;
 const outputs=[],rows=[];
 for(const entry of selection){
  if(!entry.mesh)continue;
  const {key,mesh,error}=entry;
  const audit=error?(entry.audit??inspectStlMesh(mesh)):{ok:true,complete:true,issues:[]};
  if(error&&(audit.ok||audit.removedDegenerate))continue;
  outputs.push({id:key,...mesh});
  rows.push({id:key,attempts:0,...audit});
 }
 const repaired=repairMeshOverlaps(outputs,rows,{color3mf:true});
 for(const result of repaired.outputs){
  if(!result.sourceFaces?.some(({id})=>entries[id].error&&entries[id].prepared===undefined))continue;
  let indexed;
  try{indexed=indexedPrintSupportMesh(result);}catch{continue;}
  const colors=[],ranges=[],names=[];
  for(const {id,indices} of result.sourceFaces){
   const {part,mesh}=entries[id];
   ranges.push({id:part.group?.id??part.id,color:part.color,start:colors.length,count:indices.length});
   names.push(part.name);
   for(const i of indices)colors.push(mesh.colors?.[i]??part.color);
  }
  const first=entries[result.id],part=preparedPart(first.part,indexed);
  if(colors.every(color=>color===colors[0]))part.color=colors[0];
  else part.colors=colors;
  part.name=names.join(' / ');
  part.sourceRanges=ranges;
  part.removedFaces=result.sourceFaces.reduce((n,{id,indices})=>n+entries[id].mesh.triangles.length/3-indices.length,0);
  for(const {id} of result.sourceFaces)entries[id].prepared=null;
  first.prepared=part;
 }
}

export async function prepareColor3mfParts(parts,{remesh,repair,isCurrent=()=>true,onReuse,cache=exportRepairCache}={}){
 if(!parts.length)throw Error('表示中のソリッドがありません');
 const checkCurrent=()=>{if(!isCurrent())throw Error('モデルが変更されたため3MF出力を中止しました。');};
 const entries=[];
 let checks;
 const reuse=featureEnabled('exportReuse')&&!!cache&&!!globalThis.crypto?.subtle;
 if(canOffload(parts)||reuse){
  checkCurrent();
  const inputs=parts.map(({vertices,triangles,colors})=>({vertices,triangles,colors}));
  const known=reuse?cache.checks:null;
  const result=await exportWork('3MFの面の検査','index',{parts:inputs,reuse,checks:known},()=>checkColorParts(inputs,reuse,known),isCurrent);
  checkCurrent();
  if(reuse)rememberChecks(cache,result.proofs);
  checks=result.results;
  onReuse?.(result.reused,result.sharedBodies,result.geometryReused);
 }
 let lastYield=performance.now();
 for(const [key,part] of parts.entries()){
  if(performance.now()-lastYield>50){
   await new Promise(resolve=>setTimeout(resolve,0));
   lastYield=performance.now();
  }
  checkCurrent();
  if(checks){
   const check=checks[key];
   if(check.error)check.error=Object.assign(Error(check.error.message),{code:check.error.code});
   entries.push({key,part,...check});
  }else try{entries.push({key,part,...inspectIndexed3mfMesh(part)});}catch(error){entries.push({key,part,error});}
 }
 if(entries.some(entry=>entry.error)){
  // Explicit filament volumes must stay independently closed, even where two
  // materials meet. Prefer repairing each body on its own, including painted
  // shells. Combine touching surface-coloured bodies only if they need it.
  for(const entry of entries)if(entry.error)repairColorParts(entries,[entry]);
  const surfaces=entries.filter(entry=>!entry.part.group&&!entry.part.ribPlate&&entry.part.brimWidth===undefined&&entry.part.disableAutoSupport!==true);
  if(surfaces.length>1)repairColorParts(entries,surfaces);
 }
 const prepared=[];
 for(const entry of entries){
  checkCurrent();
  const {part}=entry;
  if(entry.prepared===null)continue;
  if(entry.prepared){prepared.push(entry.prepared);continue;}
  let {mesh,error}=entry;
  if(error){
   if(!part.colors&&part.brep&&remesh){
    try{mesh=indexedPrintSupportMesh(await remesh(part));error=null;}catch(failure){error=failure;}
    checkCurrent();
   }
   if(error&&repair&&mesh){try{const repaired=await repair({...part,...mesh});mesh={...indexedPrintSupportMesh(repaired),exportRepair:repaired.exportRepair};error=null;}catch(failure){error=failure;}checkCurrent();}
   if(error){
    if(error.code==='cancelled')throw error;
    throw Object.assign(Error(part.name+' の3MF出力に失敗しました。'+error.message),{code:'color3mf-geometry'});
   }
  }
  prepared.push({...preparedPart(part,mesh),...(part.brushBaseColors?.length&&mesh.triangles.length===part.triangles.length&&!mesh.exportRepair?{brushBaseColors:part.brushBaseColors}:{})});
 }
 return prepared;
}

export function color3mfRepairMessage(parts){
 const count=parts.reduce((sum,part)=>sum+(part.removedFaces??0),0);
 const auto=parts.filter(p=>p.exportRepair?.inspection?.repairedBodies).length;return (count?'重複面・内部面を'+count+'枚取り除き、閉じた形状であることを確認しました。':'')+(auto?auto+' 部品を色を保って自動修復・再検査しました。元のモデルは変更していません。':'');
}

export function color3mfPreviewParts(parts,{rawColors=false}={}){
 let paintIndex=0;
 return parts.flatMap((part,sourcePart)=>{
  const ranges=part.sourceRanges??[{id:part.group?.id??part.id,color:part.color,start:0,count:part.triangles.length/3}];
  return ranges.filter(range=>range.count>0).map(({id,color,start,count})=>{
   const whole=count===part.triangles.length/3;
   const triangles=whole?part.triangles:part.triangles.slice(start*3,(start+count)*3);
   const paints=whole?part.colors:part.colors?.slice(start,start+count);
   const mixed=paints?.some(value=>value!==paints[0]);
   const base=mixed?color:(paints?.[0]??part.color);
   let brushUnderlay;
   if(rawColors&&part.brushBaseColors?.length){
    brushUnderlay=Array(count);for(const r of part.brushBaseColors){const a=Math.max(0,r.start-start),b=Math.min(count,r.start+r.count-start);if(b>a)brushUnderlay.fill(r.color,a,b);}
   }
   return {id,vertices:part.vertices,triangles,color:rawColors?base:colorChoiceRgb(base),
    ...(brushUnderlay?{brushUnderlay}:{}),
    ...(rawColors?{paintIndex:paintIndex++,sourcePart,faceStart:start,...(part.ribPlate?{ribPlate:part.ribPlate}:{})}:{}),
    ...(mixed?{faceColors:rawColors?paints:paints.map(colorChoiceRgb)}:{})};
  });
 });
}
