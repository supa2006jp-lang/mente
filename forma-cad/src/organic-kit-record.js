import {readTuning} from './organic-joint-fit.js';
import {checkFit,mountNames} from './organic-kit-fit.js';
import {assemblyParts} from './organic-kit-motion.js';

const format='forma-organic-fit',version=1;
const sha=/^[0-9a-f]{64}$/;
const keyName=/^(?:main|base|hat|prop|ear[LR]|tail|face|shirt|flank[LR]|pack|ink\d+_\d+|neck|tailJoint|(?:shoulder|hip|elbow|knee|frontAnkle|rearAnkle)[LR]|ball\d+)$/;
const fail=()=>{throw Error('印刷の記録を確認できません。保存した Fit.json か、着せ替えセットの .forma.json を選んでください。');};
const title=text=>String(text??'').replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,64);
const dim=n=>{
 if(!Number.isFinite(n)||Math.abs(n)>1e6)fail();
 return Math.round(n*1000+1e-6);
};
async function hash(text){
 if(!globalThis.crypto?.subtle)throw Error('印刷の記録は HTTPS または localhost で使えます。');
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
// Use assembly coordinates at 1 micron, independent of the bed, part IDs,
// face order, vertex numbering, split normals and triangle winding.
export async function shapeStamp({vertices:v,triangles:t,faceGroups}){
 if(!v?.length||!t?.length||v.length%3||t.length%3||v.length>12000000||t.length>12000000)fail();
 const points=[],faces=[];
 for(let i=0;i<v.length;i+=3)points.push(dim(v[i])+','+dim(v[i+1])+','+dim(v[i+2]));
 // OCC sometimes chooses the other diagonal of a planar quad after
 // rotation. Keep each face boundary and its surface samples, dropping
 // paired interior edges. A change to a pocket or a hole still registers.
 const groups=faceGroups?.length?faceGroups:[{start:0,count:t.length}];
 if(!Array.isArray(groups)||groups.length>t.length/3)fail();
 let cursor=0;
 for(const {start,count} of groups){
  if(start!==cursor||!Number.isInteger(count)||count<0||count%3||start+count>t.length)fail();
  const edgeSet=new Set(),samples=new Set();
  const edge=(a,b)=>{
   const token=a<b?a+';'+b:b+';'+a;
   if(!edgeSet.delete(token))edgeSet.add(token);
  };
  for(;cursor<start+count;cursor+=3){
   const a=points[t[cursor]],b=points[t[cursor+1]],c=points[t[cursor+2]];
   if(!a||!b||!c)fail();
   samples.add(a);samples.add(b);samples.add(c);
   edge(a,b);edge(b,c);edge(c,a);
  }
  faces.push([...samples].sort().join(';')+'/'+[...edgeSet].sort().join('~'));
 }
 if(cursor!==t.length)fail();
 return hash(faces.sort().join('|'));
}
export const fitSlot=id=>/^flank[LR]$/.test(id)?'shirt':id.replace(/^(ink\d+)_\d+$/,'$1');
function fitValues(f){
 checkFit(f);return {pin:f.pin,depth:f.depth,gap:f.gap};
}
function jointValues(f){
 if(!f)return;
 const {diameter,seat,mouth,stem}=f;
 if(![diameter,seat,mouth,stem].every(n=>Number.isFinite(n)&&n>0&&n<50))fail();
 return {diameter,seat,mouth,stem};
}
export function parseRecord(v){
 if(v?.format!==format||v.version!==version||v.units!=='mm'||!Array.isArray(v.parts)||v.parts.length>100||
    !Number.isSafeInteger(v.date)||v.date<0||v.date>8640000000000000)fail();
 const parts=[],ids=new Set();
 for(const p of v.parts){
  if(!p||!keyName.test(p.key)||typeof p.key!=='string'||ids.has(p.key)||typeof p.geometry!=='string'||!sha.test(p.geometry)||
    typeof p.color!=='string'||!/^#[0-9a-f]{6}$/i.test(p.color)||typeof p.name!=='string'||!title(p.name))fail();
  ids.add(p.key);
  const row={key:p.key,name:title(p.name),geometry:p.geometry,color:p.color.toLowerCase()};
  if(p.key!=='main'){
   if(!keyName.test(p.owner)||typeof p.owner!=='string'||p.owner===p.key||typeof p.seat!=='string'||!sha.test(p.seat))fail();
   row.owner=p.owner;row.seat=p.seat;
   if(/^(?:ball|shoulder|hip|elbow|knee|frontAnkle|rearAnkle|neck|tailJoint)/.test(p.key)){
    if(!p.ball)fail();row.ball=jointValues(p.ball);
   }else if(p.key!=='base')row.fit=fitValues(p.fit);
  }
  parts.push(row);
 }
 if(!ids.has('main')||parts.length<2)fail();
 const parents=new Map(parts.map(p=>[p.key,p.owner]));
 for(const part of parts){
  let id=part.key;
  for(let level=0;id!=='main';level++){
   if(!ids.has(id)||level>=parts.length)fail();
   id=parents.get(id);
  }
 }
 const out={format,version,units:'mm',label:title(v.label)||'着せ替えセット',date:v.date,common:fitValues(v.common),parts};
 if(v.moving!=null){
  if(!['arms','legs','all','full'].includes(v.moving)||!Number.isFinite(v.adjust)||v.adjust<-.12||v.adjust>.03)fail();
  out.moving=v.moving;out.adjust=v.adjust;
  if(v.tuning!=null){
   out.tuning=readTuning(v.tuning);
   if(Object.keys(out.tuning).some(key=>!parts.some(r=>r.key===key&&r.ball)))fail();
  }
 }
 return out;
}
export async function kitRecord(s,data,label='',current=()=>true){
 const info=data.analysis.organic,k=s.kit;
 const rows=assemblyParts(data,Float64Array),parts=[];
 for(const p of rows){
  if(!current())throw Error('印刷の照合を中止しました。');
  const f=info.kit.find(r=>r.id===p.key);
  const row={key:p.key,name:p.name,color:p.materialColor.color,geometry:await shapeStamp({...p,faceGroups:data.outputs[p.i].faceGroups})};
  if(!p.main){
   row.owner=p.joint?.parent||p.owner||'main';
   const frame=[p.origin||[],p.normal||[],f?.right||[],f?.up||[],...(f?.loop||[])].flat().map(dim);
   const joint=jointValues(p.joint);
   row.seat=await hash(JSON.stringify([row.owner,frame,f?.depth??null,joint||p.fit||info.pedestal?.offset||null,...(joint&&k.tuning?.[p.key]?[p.joint.wall,p.joint.depth]:[])]));
   if(joint)row.ball=joint;
   if(p.fit)row.fit=fitValues(p.fit);
  }
  parts.push(row);
 }
 return parseRecord({format,version,units:'mm',label,date:Date.now(),common:k,parts,moving:k.moving,adjust:k.adjust??0,tuning:k.tuning});
}
export async function readPrintRecord(v,label){
 if(v?.format!=='forma-cad')return parseRecord(v);
 const sets=v.features?.filter(f=>f?.spec?.type==='organic'&&f.spec.kit&&f.outputs?.length&&f.analysis?.organic?.kit);
 if(sets?.length!==1||!Array.isArray(sets[0].outputs)||sets[0].outputs.length>100)throw Error('着せ替えセットが1組だけ入った .forma.json か Fit.json を選んでください。');
 const f=sets[0],info=f.analysis.organic;
 if(!Array.isArray(info.kit)||info.kit.length>100||!Array.isArray(info.partNames)||info.partNames.length!==f.outputs.length)fail();
 for(const item of info.kit){
  const unit=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
  if(!unit(item.normal)||Math.abs(Math.hypot(...item.normal)-1)>1e-5||!unit(item.origin))fail();
 }
 for(const o of f.outputs)if(!Array.isArray(o.vertices)||!Array.isArray(o.triangles)||o.vertices.length%3||
   o.triangles.length%3||o.vertices.length>12000000||o.triangles.length>12000000||!o.vertices.every(Number.isFinite))fail();
 return kitRecord(f.spec,f,label||f.name);
}
// The original common dimensions also apply to newly added parts. Copy a
// local override only when its matching seat was present in the old kit.
export function recalledFits(record){
 const k={...record.common,fits:{}};
 for(const p of record.parts)if(p.fit){
  const id=fitSlot(p.key),f=p.fit;
  const own=Object.hasOwn(mountNames,id);
  if(f.gap!==k.gap||own&&(f.pin!==k.pin||f.depth!==k.depth))k.fits[id]=own?{...f}:{gap:f.gap};
 }
 if(record.moving){
  k.adjust=record.adjust;
  if(record.tuning)k.tuning=readTuning(record.tuning);
 }
 return k;
}
export function differences(previous,next){
 const prior=new Map(previous.parts.map(p=>[p.key,p])),fresh=new Map(next.parts.map(p=>[p.key,p]));
 const changed=[],same=[],removed=previous.parts.filter(p=>!fresh.has(p.key));
 for(const p of next.parts){
  const q=prior.get(p.key),why=[];
  if(!q)why.push('追加');
  else{
   if(p.geometry!==q.geometry)why.push('形状');
   if(p.color!==q.color)why.push('色');
   if(p.seat!==q.seat)why.push('取付部');
  }
  if(why.length)changed.push({...p,why});else same.push(p);
 }
 const bodySame=prior.get('main').geometry===fresh.get('main').geometry;
 const mounts=changed.filter(p=>p.owner&&(!prior.has(p.key)||prior.get(p.key).seat!==p.seat||
  prior.get(p.owner)?.geometry!==fresh.get(p.owner)?.geometry));
 return {changed,same,removed,bodySame,mounts};
}
