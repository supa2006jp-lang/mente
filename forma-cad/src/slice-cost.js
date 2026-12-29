import {unzipSync,strFromU8} from 'three/addons/libs/fflate.module.js';

function seconds(text){
 const match=[...text.matchAll(/([\d.]+)\s*([dhms])/gi)];
 const total=match.length?match.reduce((s,m)=>s+Number(m[1])*({d:86400,h:3600,m:60,s:1}[m[2].toLowerCase()]),0):null;
 return Number.isFinite(total)?Math.round(total):null;
}
const slotId=n=>Number.isInteger(n)&&n>=0&&n<64;
const color=v=>/^#[\da-f]{6}(?:[\da-f]{2})?$/i.test(v||'')?v.slice(0,7).toUpperCase():'';
export function readPlateCost(gcode,plate=1){
 const intro=gcode.slice(0,150000);
 const read=pattern=>intro.match(pattern)?.[1].trim()||'';
 const values=pattern=>read(pattern).split(/[,;]/).filter(v=>v.trim()).map(v=>v.trim());
 const weights=values(/^;\s*(?:total )?filament (?:weight|used)\s*\[g\]\s*[:=]\s*(.+)$/im).map(Number);
 const densities=values(/^;\s*filament_density\s*[:=]\s*(.+)$/im).map(Number);
 const diameters=values(/^;\s*filament_diameter\s*[:=]\s*(.+)$/im).map(Number);
 const ids=values(/^;\s*filament\s*:\s*(.+)$/im).map(x=>Number(x)-1);
 const types=values(/^;\s*filament_type\s*=\s*(.+)$/im),colors=values(/^;\s*filament_colou?r\s*=\s*(.+)$/im);
 const time=seconds(read(/(?:total estimated time|estimated printing time[^=;]*)\s*[:=]\s*([^\r\n;]+)/i));
 if(!weights.length||weights.length>64||weights.some(w=>!Number.isFinite(w)||w<0)||!weights.some(w=>w>0))throw Error('プレート '+plate+' の材料重量を読めません。Bambu Studioでスライスしてから保存してください。');
 const explicit=ids.length===weights.length&&ids.every(slotId)&&new Set(ids).size===ids.length;
 const items=weights.map((grams,k)=>{
  const index=explicit?ids[k]:k;
  const slotValue=arr=>arr.length===weights.length?arr[k]:arr[index];
  const param=arr=>arr.length===1?arr[0]:slotValue(arr);
  const density=param(densities),diameter=param(diameters);
  return {index,grams,color:color(slotValue(colors)),material:(slotValue(types)||'不明').slice(0,50),
   factor:density>0&&density<20&&diameter>0&&diameter<5?Math.PI*diameter*diameter/4*density/1000:null,
   purge:0,tower:0,support:0,other:0};
 });
 const byId=new Map(items.map(r=>[r.index,r]));
 let first=items.find(p=>p.grams>0).index,slot=first,started=false,flush=false,relative=false,pos=0,feature='custom',unknown=false;
 const pairs=new Map();
 let changes=0,marked=false,layer=0,hasPurge=false,towerMove=false;
 for(let start=0;start<gcode.length;){
  const end=gcode.indexOf('\n',start),line=gcode.slice(start,end<0?gcode.length:end).trim();
  start=end<0?gcode.length:end+1;
  if(!line)continue;
  if(line[0]===';'){
   if(/^;\s*(?:Z_HEIGHT:|LAYER_CHANGE\b|CHANGE_LAYER\b|LAYER:\s*\d)/i.test(line)){started=true;if(/Z_HEIGHT:|LAYER:\s*\d/i.test(line))layer++;continue;}
   const m=/^;\s*(?:FEATURE|TYPE)\s*:\s*(.*)/i.exec(line);
   if(m){feature=m[1].toLowerCase();marked=true;if(!started&&!/custom/.test(feature))started=true;continue;}
   if(/^;\s*FLUSH_START/i.test(line)){flush=true;continue;}
   if(/^;\s*FLUSH_END/i.test(line)){flush=false;continue;}
   if(/^;\s*WIPE_TOWER_START/i.test(line)){towerMove=true;continue;}
   if(/^;\s*WIPE_TOWER_END/i.test(line)){towerMove=false;continue;}
   continue;
  }
  const t=/^T(\d+)\b/i.exec(line)||!started&&/^M620\s+S(\d+)A\b/i.exec(line);
  if(t){
   const id=Number(t[1]);if(!slotId(id))continue; // Exclude setup and unload (T1000, T255).
   if(started&&slot!==id){
    const key=[slot,id].sort((a,b)=>a-b).join(',');
    if(changes>500000)throw Error('色の切替が多すぎます。プレートを分けてください。');
    if(!byId.has(slot)||!byId.has(id))unknown=true;
    pairs.set(key,(pairs.get(key)||0)+1);changes++;
   }
   slot=id;continue;
  }
  if(/^M8[23]\b/i.test(line)){relative=line[2]==='3';continue;}
  const cmd=/^G(0?[0-3]|92)\b/i.exec(line);
  if(!cmd)continue;
  const move=line.split(';',1)[0],e=move.match(/\bE\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+))/i);
  if(!e)continue;
  const val=Number(e[1]);
  if(cmd[1]==='92'){pos=val;continue;}
  const de=relative?val:val-pos;pos=relative?pos+val:val;
  if(!started||!(de>0))continue;
  const row=byId.get(slot);
  if(!row||!Number.isFinite(de)){unknown=true;continue;}
  const travel=/\b[XYIJ]\s*[+\-.\d]/i.test(move);
  const type=flush?'purge':!travel?null:towerMove||/prime tower|wipe tower/.test(feature)?'tower':
   /support/.test(feature)?'support':/skirt|brim|raft/.test(feature)?'other':null;
  if(!type)continue;
  if(!row.factor){unknown=true;continue;}
  if(type==='purge')hasPurge=true;
  row[type]+=de*row.factor;
 }
 if(!started)throw Error('積層開始位置が見つかりません。');
 const sum=k=>items.reduce((n,r)=>n+r[k],0),grams=sum('grams'),purge=sum('purge'),tower=sum('tower'),support=sum('support'),other=sum('other');
 const recorded=purge+tower+support+other;
 const complete=!unknown&&marked&&items.every(r=>r.factor)&&(!changes||hasPurge)&&recorded<=grams+.05;
 const options=[...pairs].map(([key,count])=>{
  const [a,b]=key.split(',').map(Number),A=byId.get(a),B=byId.get(b);
  return {a,b,count,compatible:!!A&&!!B&&A.material!=='不明'&&A.material===B.material};
 }).sort((a,b)=>b.count-a.count);
 return {plate,items,grams,purge,tower,support,other,complete,hasPurge,changes,options,time,layer};
}

export function readSliceCosts(bytes,progress){
 if(!(bytes instanceof Uint8Array)||!bytes.length||bytes.length>128*1024*1024)throw Error('128 MB以内のスライス済み3MFかG-codeを選んでください。');
 if(bytes[0]!==80||bytes[1]!==75)return [readPlateCost(strFromU8(bytes))];
 let size=0,count=0;
 const pattern=/^Metadata\/plate_(\d+)\.gcode$/i;
 const files=unzipSync(bytes,{filter:({name,originalSize})=>{
  if(!pattern.test(name))return false;
  if(++count>100||!Number.isSafeInteger(originalSize)||originalSize<1||(size+=originalSize)>256*1024*1024)throw Error('印刷経路のデータが大きすぎます。数枚ずつ保存してください。');
  return true;
 }});
 if(!count)throw Error('印刷経路がありません。スライス済みの .gcode.3mf を選んでください。');
 return Object.entries(files).map(([file,data],i)=>{
  progress?.({stage:'印刷材料の内訳を集計しています　'+(i+1)+' / '+count});
  return readPlateCost(strFromU8(data),Number(pattern.exec(file)[1]));
 }).sort((a,b)=>a.plate-b.plate);
}
export function estimateCosts(results,unitPrice,prices=new Map()){
 const sum={grams:0,cost:0,discard:0,discardCost:0,changes:0,seconds:0,complete:true,timeKnown:true};
 for(const p of results){
  sum.changes+=p.changes;
  if(!Number.isFinite(p.time))sum.timeKnown=false;else sum.seconds+=p.time;
  if(!p.complete)sum.complete=false;
  for(const entry of p.items){
   const price=prices.get(costKey(entry))??unitPrice;
   if(!Number.isFinite(price)||price<0||price>1e8)throw Error('材料の購入単価を円/kgで入力してください。');
   sum.grams+=entry.grams;sum.cost+=entry.grams*price/1000;
   if(!p.complete)continue;
   const waste=entry.purge+entry.tower+entry.support+entry.other;
   sum.discard+=waste;sum.discardCost+=waste*price/1000;
  }
 }
 return sum;
}
export const costKey=r=>JSON.stringify([r.index,r.material,r.color]);
