import {readComparison} from './reference-comparison-data.mjs';
const id=v=>typeof v==='string'&&v.length>0&&v.length<=100;
const fail=message=>{throw Error(message);};
export function readReferenceImages(value=[]){
 if(!Array.isArray(value)||value.length>3)fail('参考画像は3枚までです。');
 return value.map(r=>{
  if(!r||!id(r.id)||typeof r.name!=='string'||r.name.length>120||typeof r.description!=='string'||r.description.length>500||typeof r.dataUrl!=='string'||r.dataUrl.length>2_800_000||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(r.dataUrl))fail('参考画像の形式が不正です（PNG・JPEG・WebP、1枚2MBまで）。');
  const originalDataUrl=r.originalDataUrl;if(originalDataUrl!==undefined&&(typeof originalDataUrl!=='string'||originalDataUrl.length>2_800_000||!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(originalDataUrl)))fail('指示画像の元画像が不正です。');
  return {id:r.id,name:r.name,description:r.description,dataUrl:r.dataUrl,...(originalDataUrl?{originalDataUrl}:{})};
 });
}
export function readDesign(value={}){
 if(!value||typeof value!=='object'||Array.isArray(value))fail('設計設定の形式が不正です。');
 const locks=value.locks||{},list=(key)=>{const v=locks[key]||[];if(!Array.isArray(v)||v.length>150||v.some(x=>!id(x)))fail('ロックの対象が不正です。');return [...new Set(v)];};
 const dimensions=locks.dimensions||[];if(!Array.isArray(dimensions)||dimensions.length>600||dimensions.some(d=>!d||!id(d.featureId)||typeof d.key!=='string'||!/^\w{1,32}$/.test(d.key)))fail('寸法ロックの形式が不正です。');
 const referenceScale=value.referenceScale??'';if(typeof referenceScale!=='string'||referenceScale.length>1000)fail('基準寸法は1000文字以内にしてください。');
 const references=readReferenceImages(value.references),comparison=readComparison(value.comparison);comparison.views=Object.fromEntries(Object.entries(comparison.views).filter(([id])=>references.some(r=>r.id===id)));
 return {locks:{bodies:list('bodies'),sizes:list('sizes'),dimensions:dimensions.map(d=>({featureId:d.featureId,key:d.key}))},references,referenceScale,sendReferences:value.sendReferences!==false,comparison};
}
