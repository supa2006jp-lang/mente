// A bounded comparison snapshot in the editor plus serialized fragments in
// the worker. Never trust just a feature ID or object identity: coordinates
// and nested settings can be changed in place between saves.
const heavy=['outputs','cadResult','spec'];
function same(a,b){
 if(Object.is(a,b))return true;
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Object.getPrototypeOf(a)!==Object.getPrototypeOf(b))return false;
 if(Array.isArray(a)||ArrayBuffer.isView(a)){
  if(!Number.isInteger(a.length)||a.length!==b.length)return false;
  for(let j=0;j<a.length;j++)if(!Object.is(a[j],b[j])&&!same(a[j],b[j]))return false;
  return true;
 }
 const keys=Object.keys(a),old=Object.keys(b);
 return keys.length===old.length&&keys.every((k,i)=>old[i]===k&&same(a[k],b[k]));
}
function snapshot(item,budget){
 if(!item||typeof item!=='object'){
  if(typeof item==='string')budget.left-=item.length*2;
  return item;
 }
 if(budget.left<0)throw Error('budget');
 if(Array.isArray(item)){
  budget.left-=item.length*8;
  if(budget.left<0)throw Error('budget');
  const copy=item.slice();
  for(let i=0;i<item.length;i++){
   const value=item[i];
   if(typeof value==='object'||typeof value==='string')copy[i]=snapshot(value,budget);
  }
  return copy;
 }
 if(ArrayBuffer.isView(item)&&item.slice){
  budget.left-=item.byteLength;
  if(budget.left<0)throw Error('budget');
  return item.slice();
 }
 if(Object.getPrototypeOf(item)!==Object.prototype)throw Error('not plain');
 const copy={...item};
 for(const k of Object.keys(copy)){
  budget.left-=32+k.length*2;
  copy[k]=snapshot(copy[k],budget);
 }
 return copy;
}
export function createSavePlanner({capacity=128*1024*1024}={}){
 let previous,serial=0;
 function prepare(document){
  const source=document?.features;
  if(!Array.isArray(source)||!source.length||!source.every(f=>typeof f?.id==='string')||
     new Set(source.map(f=>f.id)).size!==source.length)return;
  const next=new Map(),budget={left:capacity},token=++serial,rows=[];
  const features=source.map((feature,i)=>{
   const old=previous?.items.get(feature.id);
   const whole=old&&same(feature,old.value);
   const keep=whole?null:old?heavy.filter(k=>Object.hasOwn(feature,k)&&feature[k]!==undefined&&same(feature[k],old.value[k])):[];
   let item;
   if(whole&&budget.left>=old.size){
    budget.left-=old.size;item={...old,index:i};
   }else if(budget.left>0){
    const start=budget.left;
    try{
     const value=snapshot(feature,budget);
     if(budget.left>=0)item={index:i,size:start-budget.left,value};
    }catch{budget.left=-1;}
   }
   if(item)next.set(feature.id,item);
   rows.push({before:whole||keep.length?old.index:-1,keep,cache:!!item});
   if(whole)return null;
   if(!keep.length)return item?.value??feature;
   const wire={...(item?.value??feature)};
   for(const k of keep)wire[k]=undefined; // preserve property order
   return wire;
  });
  const job={document:{...document,features},parts:{base:previous?.token,token,rows}};
  function commit(response){
   if(token===serial)previous=response?.savedToken===token?{items:next,token}:null;
  }
  return {job,commit};
 }
 return {prepare,clear(){previous=null;serial++;}};
}

function objectText(object,encode){
 const entries=[];
 for(const k of Object.keys(object)){
  const raw=encode(k,object[k]);
  if(raw!==undefined)entries.push(JSON.stringify(k)+':'+raw);
 }
 return '{'+entries.join(',')+'}';
}

// Worker lifetime is independent of the editor. A missing base must always
// ask the caller for a complete document, never write an incomplete file.
export function createSaveFragments({maxChars=160*1024*1024}={}){
 let current;
 return function assemble(document,{base,token,rows}){
  if(rows.some(row=>row.before>=0)&&(!current||current.token!==base))return;
  let reused=0,retained=0;
  const next=[];
  const texts=document.features.map((feature,i)=>{
   const {before,keep,cache}=rows[i],old=before>=0?current.items[before]:null;
   let part;
   if(keep===null){
    part=old;reused++;
   }else{
    const fields={};
    const text=objectText(feature,(k,value)=>{
     if(!heavy.includes(k))return JSON.stringify(value);
     if(keep.includes(k)){retained++;return fields[k]=old.fields[k];}
     return fields[k]=JSON.stringify(value);
    });
    part={fields,text};
   }
   if(cache)next[i]=part;
   return part.text;
  });
  const text=objectText(document,(key,value)=>key==='features'?'['+texts.join(',')+']':JSON.stringify(value));
  current=text.length<=maxChars?{items:next,token}:null;
  return {text,savedToken:current?.token,reusedFeatures:reused,reusedFields:retained};
 };
}
