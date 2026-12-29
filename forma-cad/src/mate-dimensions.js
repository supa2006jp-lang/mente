import {allThreadPullSpec} from './thread-pull-spec.js';
import {extrusionHasFixedDepth} from './named-dimensions.js';

const fields={
 sphere:{radius:'球の直径'},shell:{thickness:'壁厚'},fillet:{radius:'丸み半径'},
 ballJoint:{ballDiameter:'球の直径',clearance:'球受け片側すき間（調整後）',threadClearance:'締めねじ片側すき間',wall:'球受け肉厚',neckDiameter:'首径'},
 snapLid:{clearance:'被せ蓋すき間',lidWall:'蓋の壁厚',bodyWall:'本体の壁厚'},
 slideLid:{clearance:'スライド蓋すき間',lidThickness:'蓋の厚さ',sideClearance:'左右すき間',verticalClearance:'上下すき間',wall:'壁厚'},
 offsetHinge:{pinDiameter:'ピン径',clearance:'ヒンジすき間',axialClearance:'軸方向すき間',bodyWall:'本体の壁厚'},
 thread:{threadCylinderOffset:'ねじの自動プル'},copiedThread:{copyDistance:'ねじの自動プル'},
 dovetail:{clearance:'蟻継ぎすき間'},enclose:{clearance:'囲みすき間',thickness:'壁厚'},
 insertCavity:{size:'封入部の寸法'},cablePath:{diameter:'外径',wall:'肉厚'}
};
const close=(a,b)=>Math.abs(a-b)<1e-8;
const rawNumber=v=>Number(v.toPrecision(13));
const validGap=(v)=>Number.isFinite(v)&&Math.abs(v)<=1000;
const keyOf=(id,field)=>JSON.stringify([id,field]);

// Display all diameters, including a sphere specified by its radius, in mm.
export function editableFields(features){
 const rows=[];
 features.forEach((f,index)=>{
  const native=f.kind==='cadop',data=native?f.spec:f;
  if(!data||f.machiningSuppressed||f.solidBoundaryLink?.enabled||f.sketchMirrorLink?.enabled||f.offsetLink)return;
  const add=(key,title,scale=1)=>{
   if(data.type==='slideLid'&&key==='clearance'&&(data.sideClearance!=null||data.verticalClearance!=null))return;
   const signed=key==='threadCylinderOffset'||key==='copyDistance';
   if(signed&&!(data.pitch>0))return;
   const inset=data.type==='ballJoint'&&key==='clearance'?data.socketInset??0:0;
   const v=signed?data[key]??0:data[key];
   if(!Number.isFinite(v)||f.dimensionLinks?.[key])return;
   const gap=/すき間/.test(title),value=rawNumber(v*scale-inset);
   if(!signed&&!gap&&value<=0)return;
   rows.push({key,title,index,scale,value,native,signed,inset,id:f.id,tag:keyOf(f.id,key),gap,
    description:(index+1)+'　'+(f.name||data.type||(f.kind==='sketch'?'スケッチ':'押し出し'))+'・'+title,
    follow:f.mateDimensions?.find?.(r=>r.field===key)});
  };
  if(native){
   if(!Object.hasOwn(fields,data.type))return;
   for(const [k,label] of Object.entries(fields[data.type]))add(k,label,k==='radius'&&data.type==='sphere'?2:1);
  }else if(f.kind==='extrusion'||f.kind==='sketch'){
   if(!f.region){
    if(f.profile==='circle')add('diameter',f.hole?'穴径':'直径');
    if(f.profile==='rect'){add('width','幅');add('height','高さ');}
    if(f.profile==='line')add('width','長さ');
   }
   if(extrusionHasFixedDepth(f))add('depth',f.symmetric?'両側の全厚':'押し出し距離',(f.symmetric?2:1)*Math.sign(f.depth));
   if(f.hole&&f.counterbore){add('counterboreDiameter','座ぐり径');add('counterboreDepth','座ぐり深さ');}
   if(f.hole&&f.countersink)add('countersinkDiameter','皿径');
  }
 });
 return rows;
}

export function setSize(feature,row,value){
 if(!Number.isFinite(value))throw Error('変更する寸法を確認してください。');
 if(row.signed){
  const diff=rawNumber(value-row.value);
  if(diff===0)return feature;
  return {...feature,spec:allThreadPullSpec(feature.spec,diff)};
 }
 const raw=rawNumber((value+row.inset)/row.scale);
 if(!Number.isFinite(raw)||Math.abs(raw)>10000||value<(row.gap?0:row.native ? .001 : .1))throw Error(row.description+' の寸法が範囲外です。');
 return row.native?{...feature,spec:{...feature.spec,[row.key]:raw}}:{...feature,[row.key]:raw};
}

export function followMates(next,before=[]){
 const present=next.some(f=>f.mateDimensions!==undefined);
 if(!present&&!before.some(f=>f.mateDimensions?.length))return {next,start:next.length};
 const previous=new Map(before.filter(f=>f.mateDimensions?.length).map(f=>[f.id,f]));
 let start=next.length;
 const rows=next.map((f,i)=>{
  if(f.mateDimensions===undefined&&previous.has(f.id)){
   start=Math.min(start,i);
   return {...f,mateDimensions:previous.get(f.id).mateDimensions};
  }
  if(f.mateDimensions!==undefined&&(!Array.isArray(f.mateDimensions)||f.mateDimensions.length>16||f.mateDimensions.some(r=>!r||typeof r.master!=='string'||typeof r.key!=='string'||typeof r.field!=='string'||![1,2].includes(r.sides)||!validGap(r.gap))))throw Error('関連部品の追従設定を確認してください。');
  return f;
 });
 const fields=new Map(editableFields(rows).map(r=>[r.tag,r])),deps=new Map(),seen=new Set();
 for(const f of rows)for(const r of f.mateDimensions||[]){
  const k=keyOf(f.id,r.field);
  if(deps.has(k))throw Error('同じ寸法を二重に連動できません。');
  deps.set(k,r);
 }
 const settled=new Set();
 function resolve(k){
  const to=fields.get(k),rule=deps.get(k);
  if(!to)throw Error('関連部品の元寸法がありません。削除・抑制や式の設定前に「関連部品の自動追従」で連動を解除してください。');
  if(!rule||settled.has(k))return to.value;
  if(seen.has(k))throw Error('連動が循環します。元になる寸法を変更してください。');
  seen.add(k);
  const value=rawNumber(resolve(keyOf(rule.master,rule.key))+rule.sides*rule.gap);
  seen.delete(k);settled.add(k);
  const i=to.index;
  if(!close(value,to.value)){
   const old=previous.get(to.id);
   if(old?.mateDimensions.some(r=>r.field===to.key&&r.master===rule.master&&r.key===rule.key&&r.sides===rule.sides&&r.gap===rule.gap)
    &&(to.native?old.spec:old)?.[to.key]!== (to.native?next[i].spec:next[i])[to.key])
    throw Error(to.description+' は追従中です。「関連部品の自動追従」で元寸法かすき間を変更してください。');
   rows[i]=setSize(rows[i],to,value);start=Math.min(start,i);
   to.value=value;
  }
  return to.value;
 }
 for(const key of deps.keys())resolve(key);
 return {next:start<rows.length?rows:next,start};
}

export function checkMates(next,before=[]){
 // Never change only metadata on a stale BREP. A change to a driver requires replay.
 if(followMates(next,before).start<next.length)throw Error('関連部品のすき間が変わります。「関連部品の自動追従」から元の寸法を変更してください。');
}

export function jointSizes(spec){
 if(spec?.type!=='ballJoint'||![spec.ballDiameter,spec.clearance,spec.socketInset??0].every(Number.isFinite))return null;
 const diameter=spec.ballDiameter,gap=rawNumber(spec.clearance-(spec.socketInset??0));
 return {diameter,gap,inner:rawNumber(diameter+2*gap)};
}

export function matePlan(features,source,value,pairs){
 const fields=editableFields(features),get=k=>fields.find(r=>r.tag===k);
 const master=get(source);
 if(!master||master.follow)throw Error('基準にできる寸法を選んでください。');
 const rows=features.slice();let start=rows.length;
 if(!close(master.value,value)){rows[master.index]=setSize(rows[master.index],master,value);start=master.index;}
 for(const pair of pairs){
  const b=get(pair.tag);
  if(!b||b===master)throw Error('相手に別の寸法を指定してください。');
  const old=rows[b.index],rules=old.mateDimensions||[],remaining=rules.filter(r=>r.field!==b.key);
  if(pair.remove){
   if(!b.follow||keyOf(b.follow.master,b.follow.key)!==source)continue;
  }else{
   if(b.follow&&keyOf(b.follow.master,b.follow.key)!==source)throw Error('別の基準に連動中です。既存の連動を解除してください。');
   remaining.push({field:b.key,master:master.id,key:master.key,gap:pair.gap,sides:pair.sides});
  }
  rows[b.index]={...old,mateDimensions:remaining};start=Math.min(start,b.index);
 }
 if(start===rows.length)throw Error('相手の寸法を選ぶか、基準値を変更してください。');
 const applied=followMates(rows);
 return {next:applied.next,start:Math.min(start,applied.start)};
}
