import {Unzip,UnzipInflate} from 'three/addons/libs/fflate.module.js';
import {readPrintProfile,setPrintProfile} from './project-session.js';
import {readFavoriteCommands} from './favorite-command-settings.js';
import {readCommandUsage} from './favorite-command-order.js';
import {normalizeSnapOptions} from './sketch-snap-options.js';
import {readCalibrations} from './fit-calibration.js';
import {versions,readDesignRevision} from './design-revisions.js';
import {fitTypes,ratingStorage} from './design-learning.js';
import {fitContext} from './trial-fit-profile.js';
import {packageZip} from './design-package.js';
import {PROJECT_MAX_BYTES} from './project-limits.js';

// Only explicitly supported preferences belong in a portable archive. File
// handles, drafts, clipboard data and application credentials never enter it.
const controls={
 'forma-command-toolbar-v1':readFavoriteCommands,
 'forma-command-usage-v1':readCommandUsage,
 'forma.design-commands.v1':v=>({enabled:v?.enabled!==false,usage:readCommandUsage(v?.usage)}),
 'forma-sketch-snap-options-v1':normalizeSnapOptions,
 'forma.top-menu.rows':v=>v===2?2:1,
 'forma.top-menu.size':v=>Number.isInteger(v)&&v>=80&&v<=140&&v%5===0?v:100
};
export function cleanPreferences(data){
 const out={};
 for(const [key,normalize] of Object.entries(controls)){
  if(Object.hasOwn(data||{},key))out[key]=normalize(data[key]);
 }
 return out;
}
const storageJSON=(store,key,fallback)=>JSON.parse(store.getItem(key)??JSON.stringify(fallback));
export function ratingRows(data){
 if(!Array.isArray(data))throw Error('印刷記録が不正です。');
 const items=[];
 for(const r of data){
  if(!r||typeof r.id!=='string'||!/^[a-z0-9-]{1,100}$/i.test(r.id)||!Object.hasOwn(fitTypes,r.kind)||
   !Number.isFinite(r.time)||r.time<=0||r.time>8.64e15||typeof r.key!=='string'||r.key.length>300||
   !['tight','ok','loose'].includes(r.rating)||!Number.isFinite(r.value)||r.value<fitTypes[r.kind][2]||r.value>fitTypes[r.kind][3])
   throw Error('印刷記録の寸法または機種が不正です。');
  const values=JSON.parse(r.key);
  if(!Array.isArray(values)||values.length!==3||typeof values[0]!=='string'||typeof values[1]!=='string'||!Number.isFinite(values[2]))
   throw Error('印刷記録の機種が不正です。');
  const {id,time,kind,key,rating,value}=r;
  items.push({id,time,kind,key,rating,value,context:fitContext(r.context)});
 }
 return items;
}
export function mergeRatings(previous,incoming){
 const found=new Map();
 for(const r of [...previous,...incoming])if(!found.has(r.id))found.set(r.id,r);
 return [...found.values()].sort((a,b)=>a.time-b.time);
}
function recordMetadata(r){
 const ids=readDesignRevision(r);
 if(!ids||!Number.isSafeInteger(r.number)||r.number<1||r.number>99999999||
    !Number.isFinite(r.time)||r.time<1||r.time>8.64e15||typeof r.name!=='string'||!r.name.trim()||
    typeof r.comment!=='string'||!Number.isSafeInteger(r.count)||r.count<0||
    (r.parent&&!readDesignRevision({...ids,id:r.parent})))throw Error('版情報が不正です。');
 return {...ids,name:r.name.slice(0,240),comment:r.comment.slice(0,180),time:r.time,number:r.number,parent:r.parent||null,count:r.count,
  image:typeof r.image==='string'&&r.image.length<140000&&/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(r.image)?r.image:null};
}
async function digest(blob){
 if(!globalThis.crypto?.subtle)throw Error('照合に必要な機能を使えません。HTTPSまたはローカルの開発画面で開いてください。');
 const hash=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
const fileOf=id=>'versions/'+id+'.forma.json';
export async function createBackup({profile,records,includeSettings=true,includePrint=true,store=localStorage,db=versions,check=()=>{},status=()=>{}}){
 const manifest={format:'forma-portable-backup',version:1,time:Date.now(),revisions:[]};
 if(includeSettings){
  const prefs={};
  for(const key of Object.keys(controls))prefs[key]=storageJSON(store,key,null);
  manifest.settings=cleanPreferences(prefs);
 }
 if(includePrint){
  manifest.print={profile:readPrintProfile(profile),ratings:ratingRows(storageJSON(store,ratingStorage,[])),
   calibrations:readCalibrations(storageJSON(store,'forma-fit-calibration-v1',[]))};
 }
 const files=[];
 for(const [i,r] of records.entries()){
  check();status('保存した版を照合中　'+(i+1)+' / '+records.length);
  const blob=await db.read(r.id);
  if(!blob||blob.size!==r.bytes)throw Error('版のファイルが見つかりません。'+r.name);
  manifest.revisions.push({...recordMetadata(r),bytes:blob.size,sha256:await digest(blob)});
  files.push([fileOf(r.id),blob]);
 }
 const index=new Blob([JSON.stringify(manifest)]);
 files.push(['backup.json',index],['backup.sha256',await digest(index)]);
 return packageZip(files,check);
}
async function unpack(file,check){
 if(!file.size||file.size>0xf0000000)throw Error('バックアップのサイズを確認してください。');
 const files=new Map(),names=new Set();
 let total=0;
 const zip=new Unzip(entry=>{
  const name=entry.name;
  if(names.has(name)||!['backup.json','backup.sha256'].includes(name)&&!/^versions\/[a-z0-9-]{8,72}\.forma\.json$/i.test(name))
   throw Error('想定外のファイルまたは重複があります。');
  names.add(name);
  const chunks=[];let n=0;
  entry.ondata=(err,data,final)=>{
   if(err)throw err;
   total+=data.length;n+=data.length;
   if(n>(name==='backup.sha256'?64:PROJECT_MAX_BYTES)||total>0xe0000000)throw Error('復元できる容量を超えています。');
   chunks.push(data);
   if(final){files.set(name,new Blob(chunks,{type:'application/json'}));chunks.length=0;}
  };
  entry.start();
 });
 zip.register(UnzipInflate);
 for(let i=0;i<file.size;i+=65536){
  check();const end=Math.min(i+65536,file.size);
  zip.push(new Uint8Array(await file.slice(i,end).arrayBuffer()),end===file.size);
 }
 if(files.size!==names.size||!files.has('backup.json')||!files.has('backup.sha256'))throw Error('FORMA CADのバックアップを選択してください。');
 return files;
}
export async function reviewBackup(file,{validate,check=()=>{},status=()=>{},db=versions}){
 const files=await unpack(file,check),index=files.get('backup.json');
 if(await digest(index)!==await files.get('backup.sha256').text())throw Error('バックアップの一覧が破損しています。');
 const meta=JSON.parse(await index.text());
 if(meta?.format!=='forma-portable-backup'||meta.version!==1||!Array.isArray(meta.revisions)||files.size!==meta.revisions.length+2)
  throw Error('バックアップの形式または版の件数が不正です。');
 const plan={settings:meta.settings?cleanPreferences(meta.settings):null,
  print:meta.print?{profile:readPrintProfile(meta.print.profile),ratings:ratingRows(meta.print.ratings),calibrations:readCalibrations(meta.print.calibrations)}:null,
  versions:[],duplicates:0};
 const local=new Map((meta.revisions.length?await db.list():[]).map(r=>[r.id,r]));
 const seen=new Set();
 for(const [i,raw] of meta.revisions.entries()){
  check();status('設計ファイルを確認中　'+(i+1)+' / '+meta.revisions.length);
  const record=recordMetadata(raw);
  const blob=files.get(fileOf(record.id));
  if(seen.has(record.id)||!blob||blob.size!==raw.bytes||await digest(blob)!==raw.sha256)throw Error('保存した版の照合に失敗しました。'+record.name);
  seen.add(record.id);
  if(local.has(record.id)){
   const existing=await db.read(record.id);
   if(!existing||local.get(record.id).project!==record.project||await digest(existing)!==raw.sha256)throw Error('同じ版IDに別の設計があるため復元を中止しました。');
   plan.duplicates++;continue;
  }
  const ref=await validate(blob);
  if(ref?.id!==record.id||ref?.project!==record.project)throw Error('版と設計の組み合わせが不正です。');
  plan.versions.push({record,blob});
 }
 check();return plan;
}
export async function restoreBackup(plan,{settings=true,print=true,history=true,store=localStorage,db=versions}={}){
 const values=new Map();
 if(settings&&plan.settings)for(const [key,v] of Object.entries(cleanPreferences(plan.settings)))values.set(key,JSON.stringify(v));
 if(print&&plan.print){
  const existing=ratingRows(storageJSON(store,ratingStorage,[]));
  values.set(ratingStorage,JSON.stringify(mergeRatings(existing,plan.print.ratings)));
  const saved=readCalibrations(storageJSON(store,'forma-fit-calibration-v1',[]));
  const merged=new Map();
  for(const c of [...plan.print.calibrations,...saved])merged.set(JSON.stringify([c.printer,c.material,c.nozzleDiameter,c.kind]),c);
  values.set('forma-fit-calibration-v1',JSON.stringify(readCalibrations([...merged.values()])));
 }
 const restore=new Map([...values.keys()].map(name=>[name,store.getItem(name)]));
 let result={added:0,skipped:0,renumbered:0};
 try{
  for(const [key,value] of values)store.setItem(key,value);
  if(history&&plan.versions.length)result=await db.importMany(plan.versions);
 }catch(e){
  for(const [key,old] of restore)if(store.getItem(key)===values.get(key)){
   if(old==null)store.removeItem(key);else store.setItem(key,old);
  }
  throw e;
 }
 if(print&&plan.print)setPrintProfile(plan.print.profile);
 if(settings&&plan.settings)window.dispatchEvent(new CustomEvent('forma-preferences-restored',{detail:plan.settings}));
 return result;
}
