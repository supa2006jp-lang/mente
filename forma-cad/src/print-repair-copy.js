import * as THREE from 'three';
import {facePaintReference} from './body-face-paint.js';
import {colorChoiceRgb} from './color-choice.js';
import {bambuModelPlacement} from './bambu-a1-mini-project.js';

import {colorSurfaceAreas,filamentPalette,remapPartColors} from './filament-palette.js';

export function printRepairColors(part,mode='auto'){
 const count=part.colors?new Set(part.colors.map(c=>c.toLowerCase())).size:1;
 const limit=mode==='single'?1:mode==='four'||mode==='auto'&&count>32?4:count;
 if(limit>=count)return {part,count,originalCount:count};
 return {part:remapPartColors(part,filamentPalette(colorSurfaceAreas([part]),limit)),count:limit,originalCount:count};
}

export function printRepairFeature(result,ids,name,id=crypto.randomUUID()){
 const {vertices,triangles,colors,color}=result.part;
 const output={id,vertices,triangles,cadCoordinatePrecision:true,printRepairSurface:true};
 const feature={id,kind:'cadop',name:'印刷用に修復',remove:[...ids],outputs:[output],bodyNames:{[id]:name},bodyColors:{[id]:color}};
 if(colors){
  const buckets=new Map();
  for(let i=0;i<colors.length;i++){if(!buckets.has(colors[i]))buckets.set(colors[i],[]);buckets.get(colors[i]).push(triangles[3*i],triangles[3*i+1],triangles[3*i+2]);}
  // Keep one paint range per colour so the native document can reopen it cheaply.
  const order=[],ranges=[];let base=color,largest=0;
  for(const [shade,indices] of buckets){
   ranges.push({shade,start:order.length,count:indices.length});
   if(indices.length>largest){base=shade;largest=indices.length;}
   for(const i of indices)order.push(i);
  }
  output.triangles=order;feature.bodyColors[id]=base;
  const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(vertices,3)).setIndex(order);
  try{feature.bodyFaceColors={[id]:ranges.filter(r=>r.shade!==base).map(({shade,start,count})=>({...facePaintReference(g,[{start,count}]),color:shade}))};}finally{g.dispose();}
 }
 return feature;
}

export function printRepairEntry({label,ids,name,calculate,apply,saveBambu}){
 let cached=null,mode='auto';
 return {label,action:'修復結果をモデルに適用',rows:[],useFourColors(){mode='four';},controls(host,refresh){
  const field=document.createElement('label'),select=document.createElement('select');select.id='print-repair-colors';field.append('印刷用の色 ',select);
  select.add(new Option('自動（32色を超えたら4色）','auto'));select.add(new Option('元の面色を保持','original'));
  select.add(new Option('4色以内にまとめる','four'));select.add(new Option('単色','single'));select.value=mode;select.onchange=()=>{mode=select.value;refresh();};host.append(field);
 },async load(current,{signal,progress}){
  const raw=cached||await calculate(ids,{signal,progress});if(!current())throw Error('修復を中止しました。');cached=raw;
  const {part,count,originalCount}=printRepairColors(raw.part,mode);
  const placement=count<=32&&saveBambu?bambuModelPlacement([part],true):null;
  const scaleLabel=placement?.scale<1?'（'+(placement.scale*100).toFixed(1)+'%）':'';
  const detail=ids.length+' ボディを元の位置で修復しました。'+(raw.components===1?'接合部分を含む1つの閉じた立体です。':raw.components+' 個の離れた立体があります。隙間を維持したまま同じ出力ボディにまとめます。')+
    (count===originalCount?' 面の色は '+count+' 色です。':' 面の色を '+originalCount+' 色から '+count+' 色にまとめました。')+
    (count>32?' A1 mini用3MFを保存するには印刷用の色を4色以内または単色にしてください。':'')+
    (scaleLabel?' A1 mini用3MFはプレートに収まる '+placement.size.map(n=>n.toFixed(1)).join(' × ')+' mmで保存します。':'')+' 適用後は「元に戻す」で編集前に戻せます。';
  return {detail,alternateLabel:placement?'A1 mini用3MFを保存'+scaleLabel:undefined,rows:[{id:'print-copy',label:name}],parts:[{id:'print-copy',vertices:part.vertices,triangles:part.triangles,color:colorChoiceRgb(part.color),faceColors:part.colors?.map(colorChoiceRgb)}],data:{...raw,part}};
 },run:result=>apply(result,ids,name),alternate:result=>saveBambu({...result.part,id:'print-copy',name})};
}
