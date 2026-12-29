const hex=/^[a-f0-9]{64}$/;
const validName=value=>typeof value==='string'&&value.length>0&&value.length<=255&&!/[\\/\x00-\x1f]/.test(value);
export function readOffset(values){
 if(!Array.isArray(values)||values.length!==3||!values.every(n=>Number.isFinite(n)&&Math.abs(n)<=10000))throw Error('X・Y・Zの移動量を±10000 mm以内で指定してください。');
 return [...values];
}
export async function fileDigest(file){
 const bytes=await file.arrayBuffer();
 const hash=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
}
export function referenceInfo(feature){
 const r=feature?.fileReference;
 if(!r||r.version!==1||feature.kind!=='cadop'||feature.spec||feature.outputs?.length!==1||feature.outputs[0].id!==feature.id||feature.remove?.length)return;
 if(!validName(r.name)||!hex.test(r.hash)||typeof r.body!=='string'||!r.body||r.body.length>100||r.project&&typeof r.project!=='string')return;
 try{return {...r,offset:readOffset(r.offset)};}catch{return;}
}
export function confirmSource(link,source,part){
 if(!validName(source.name)||!hex.test(source.hash)||!part?.id)throw Error('参照元のファイルと部品を確認してください。');
 if(!link)return;
 if(link.name!==source.name||link.project&&source.project!==link.project)
  throw Error('元の設計と違います。「'+link.name+'」の更新版を選び直してください。');
 if(link.body!==part.id)throw Error('同じ部品IDが見つかりません。別の部品には自動で置き換えません。');
}

export function makeSnapshot({previous,id,source,part,offset,output,link}){
 offset=readOffset(offset);
 if(!id||previous&&previous.id!==id||!output?.brep||output.id!==id)throw Error('部品の形状を生成できませんでした。');
 if(link)confirmSource(referenceInfo(previous),source,part);
 const name=(link?'外部部品　':'部品コピー　')+part.name;
 const feature={kind:'cadop',id,name:name.slice(0,100),remove:[],outputs:[output],
  bodyNames:previous?.bodyNames||{[id]:String(part.name).slice(0,78)}};
 if(previous?.historyGroup)feature.historyGroup=previous.historyGroup;
 if(previous?.bodyAppearance)feature.bodyAppearance=previous.bodyAppearance;
 if(previous?.bodyColors)feature.bodyColors=previous.bodyColors;
 else if(!output.materialParts&&/^#[0-9a-f]{6}$/i.test(part.color))feature.bodyAppearance??={[id]:{color:part.color}};
 if(link)feature.fileReference={version:1,name:source.name,body:part.id,hash:source.hash,offset,...(source.project?{project:source.project}:{})};
 return feature;
}

export async function prepareReferenceEdit(before,feature,index,client,progress){
 if(index<0||index>before.length||index<before.length&&before[index].id!==feature.id&&before.some(f=>f.id===feature.id))throw Error('参照先が変わりました。開き直してください。');
 const next=before.slice();
 if(next[index]?.id===feature.id)next[index]=feature;else next.splice(index,0,feature);
 if(index===next.length-1)return next;
 // A replaced BREP does not contain an editable spec. Invalidate every
 // following operation, even if its inputs happen to use the same ID.
 const result=await client.request({features:next,spec:{type:'replay',before,start:index,forceFull:true}},240000,progress);
 return result.features;
}
