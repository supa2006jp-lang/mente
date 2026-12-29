import {readWorkshop} from './workshop-settings.js';
import {fitSeries} from './fit-series-plan.js';

// Small portable project metadata. Revision geometry stays in the version store.
const empty=()=>({version:1,printed:[],numbers:[],guide:null});
let records=empty(),revision=0;
const text=(v,n=240)=>typeof v==='string'&&v.length<=n&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v);
const validId=v=>text(v,512)&&!!v.trim();
const fail=()=>{throw Error('印刷済み部品・部品番号・組立説明書の記録を確認してください。');};
function rows(items,read){
 if(!Array.isArray(items)||items.length>10000)fail();
 const ids=new Set();
 return items.map(item=>{
  if(!validId(item?.id)||ids.has(item.id))fail();
  ids.add(item.id);
  return {id:item.id,...read(item)};
 });
}
export function readProduction(value){
 if(value==null)return empty();
 if(value.version!==1)fail();
 const printed=rows(value.printed,({ref,number,project,name})=>{
  if(![ref,project].every(v=>typeof v==='string'&&/^[a-z0-9-]{8,72}$/i.test(v))||!Number.isSafeInteger(number)||number<1||!text(name,512))fail();
  return {ref,number,project,name};
 });
 const used=new Set();
 const numbers=rows(value.numbers,({code})=>{
  if(!text(code,16)||!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(code)||used.has(code.toUpperCase()))throw Error('部品番号は先頭を英数字にして半角英数字・ハイフン・下線の16文字以内で、重複しないようにしてください。');
  used.add(code.toUpperCase());return {code};
 });
 let guide=null;
 if(value.guide!=null){
  const {steps,title}=value.guide;
  if(!text(title,512))fail();
  guide={title,steps:rows(steps,({direction,ja,en,noteJa,noteEn,signature,included})=>{
   if(!/^[+-][XYZ]$/.test(direction)||![ja,en,noteJa,noteEn,signature].every(v=>text(v,1024)))fail();
   return {direction,ja,en,noteJa,noteEn,signature,included:included!==false};
  })};
 }
 let fit=null;
 if(value.fit!=null){
  const {face,mode,count,centerValue,step,initialGap,signature}=value.fit;
  const vector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
  if(!validId(face?.bodyId)||!vector(face.point)||!vector(face.normal)||Math.abs(Math.hypot(...face.normal)-1)>.01||
   !text(signature,100)||!Number.isFinite(initialGap))fail();
  fit={face:{bodyId:face.bodyId,point:[...face.point],normal:[...face.normal]},mode,count,centerValue,step,initialGap,signature};
  fitSeries(fit);
 }
 return {version:1,printed,numbers,guide,...(fit?{fit}:{}),...readWorkshop(value)};
}
export const productionRevision=()=>revision;
export const savedProduction=()=>structuredClone(records);
export const hasGuards=()=>!!records.guards?.some(r=>r.enabled);
export const productionFields=()=>records.chain||records.drive||records.guards||records.sequence||records.printed.length||records.numbers.length||records.guide||records.fit?{production:savedProduction()}:{};
export function restoreProduction(data){records=readProduction(data);revision++;}
export function setProduction(update){
 const next=readProduction({...records,...update});
 if(JSON.stringify(next)===JSON.stringify(records))return;
 const detail=Object.keys(update).filter(key=>JSON.stringify(records[key])!==JSON.stringify(next[key]));
 records=next;revision++;
 if(globalThis.window)window.dispatchEvent(new CustomEvent('forma-production-updated',{detail}));
}
export function partCodes(ids,existing=records.numbers){
 const map=new Map(existing.map(({id,code})=>[id,code])),used=new Set(existing.map(r=>r.code.toUpperCase()));
 let i=0;
 for(const id of ids){
  if(map.has(id))continue;
  let code;
  do{code='P'+String(++i).padStart(2,'0');}while(used.has(code));
  map.set(id,code);used.add(code);
 }
 return map;
}
export const savedCode=id=>records.numbers.find(r=>r.id===id)?.code||'';
export const codedName=(id,name)=>{const code=savedCode(id);return code&&!String(name).startsWith(code+' ')?code+' '+name:name;};

export function productionTitle(ids,title){
 const codes=[...new Set(ids.map(savedCode).filter(Boolean))];
 if(!codes.length)return title;
 const label='['+codes.slice(0,3).join(' / ')+(codes.length>3?' ほか'+(codes.length-3)+'点':'')+'] ';
 const original=String(title||'');
 const suffix=original.startsWith(label)?original.slice(label.length):original;
 return (label+suffix).slice(0,80);
}
export function productionStem(base,ids){
 const unique=[...new Set(ids)];
 const code=unique.length===1?savedCode(unique[0]):'';
 return code?base+'-'+code:base;
}
