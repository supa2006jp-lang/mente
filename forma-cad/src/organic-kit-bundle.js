import {zipSync} from 'three/addons/libs/fflate.module.js';
import {cleanBinaryStl} from './clean-stl.js';
import {insertion,assemblyParts,inspectMotion} from './organic-kit-motion.js';

export const encode=t=>new TextEncoder().encode(t);
const bytes=d=>d instanceof ArrayBuffer?new Uint8Array(d):new Uint8Array(d.buffer,d.byteOffset,d.byteLength);
export const num=i=>String(i).padStart(2,'0');
export const cell=value=>'"'+String(value??'').replace(/^[\t\r\n ]*[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"';
export function plateBytes(data,dx){
 const stl=bytes(cleanBinaryStl(data));
 if(!dx)return stl;
 // Only undo the drawing's inter-plate spacing. Keep the local XY
 // positions, normals, winding and triangle attributes of the checked STL.
 const a=stl.slice(),v=new DataView(a.buffer);
 for(let j=96;j<a.length;j+=50)for(let k=j;k<j+36;k+=12){
  v.setFloat32(k,v.getFloat32(k,true)-dx,true);
 }
 return a;
}
export async function plateStl(parts,run,current,dx=0){
 const {createPreciseStl}=await import('./stl-export-mesh.js');
 const data=await createPreciseStl(parts.map(({id,brep})=>({id,brep})),run,{isCurrent:current});
 return plateBytes(data,dx);
}

export function printRows(scene){
 const rows=[['順番','部品名','プレート','色','差し込み方向','D軸径 mm','軸長 mm','片側すき間 mm','取り付け前に確認','CAD ID','球径 mm','球受け内径 mm','受け口径 mm']];
 const numbered=scene.parts.some(p=>p.mark);
 if(numbered)rows[0].push('部品番号','刻印','深さ mm');
 const ordered=[scene.parts.find(p=>p.main),...scene.order];
 for(const [i,p] of ordered.entries()){
  const cautions=scene.alerts.filter(h=>h.part===p).map(h=>h.other.name+'と干渉 '+h.d.toFixed(2)+' mm');
  rows.push([i,p.name,'P'+num(p.plate),p.materialColor.color,p.main?'本体':insertion(p.normal),
   p.pin?p.fit.pin:'',p.pin?p.fit.depth:'',p.fit?.gap,cautions.join('、'),p.id,p.joint?.diameter,p.joint?.seat,p.joint?.mouth]);
  if(numbered)rows.at(-1).push(p.mark?.text||num(p.i+1),p.mark?.cut?'あり':p.mark?.reason||'対象外',p.mark?.depth);
 }
 return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
}
export function editableKit(s,id,data){
 const spec={...s,id,type:'organic'};
 const f={id,name:'有機造形 ・ 着せ替えセット',kind:'cadop',spec,...data};
 return JSON.stringify({format:'forma-cad',version:1,units:'mm',features:[f]},(_,v)=>ArrayBuffer.isView(v)?Array.from(v):v);
}
function directions(scene,plates){
 const note=['FORMA CAD   /   着せ替えセット','',
  '1. Assembly.png で完成形、差し込み方向、組み立て順を確認します。',
  '2. Print フォルダーの各 STL は1色・1プレートです。A1 mini で1つずつ開き、mm 単位、原寸で読み込みます。',
  '3. ファイル名の6桁は色です。Parts.csv で部品名と片側すき間を照合できます。',
  '4. 印刷前にスライサーで接地面、浮いた部分、サポート、細い突起を確認します。装着部の試し刷りをおすすめします。',
  '5. 本体を支え、D形の平らな側を合わせて順に押し込みます。小さなはめ込み部品の紛失にご注意ください。',
  '6. Kit.forma.json を FORMA CAD で開くと、部品や寸法を再調整できます。','',
  ...(scene.parts.some(p=>p.mark)?['Placement.png は上から見た印刷配置です。取り外す前に数字と左右を確認してください。','組み立て図の丸と Parts.csv の「部品番号」が対応しています。L は正面から左、R は右です。',
   '番号は部品の識別用です。取り付けは図の右側の表に沿って上から順に行います。刻印ありの部品は取り付け面に番号があります。',
   ...scene.parts.map(p=>(p.mark?.text||num(p.i+1))+'　'+p.name+'　'+(p.mark?.cut?'刻印あり':p.mark?.reason||'刻印なし')),'']:[]),
  ...(scene.parts.some(p=>p.joint)?['可動部は球受けと球の向きを合わせます。無理に押し込まず試し刷りで調整してください。','']:[]),
  '検査は差し込み方向だけの離散的な判定です。材料の収縮や、印刷誤差、保持力は実物でお確かめください。',
  scene.alerts.length?'次の衝突候補を解消してから印刷してください。':'この組み立て順で差し込み方向の干渉は検出されませんでした。',
  ...scene.alerts.map(h=>'・'+h.part.name+' と '+h.other.name+'　取付位置から約 '+h.d.toFixed(1)+' mm'),'',
  ...plates.map((plate,i)=>'P'+num(i+1)+' '+plate.color+'   '+scene.parts.filter(p=>p.plate===i+1).map(p=>p.name).join('、'))];
 return '\uFEFF'+note.join('\r\n')+'\r\n';
}
export async function zipKit({s,ui,data,signal,current,progress,scene,record}){
 const ensure=()=>{if(!current()||signal.aborted)throw Error('一式の保存を中止しました。');};
 ensure();
 if(!data.analysis.organic.packing?.byColor){
  s={...s,kit:{...s.kit,layout:'color'}};
  progress('色別に配置しています…');
  data=await ui.assemble(s,signal,p=>{if(current()&&p.stage)progress(p.stage);});ensure();
  scene=null;
 }
 const {plates,pitch}=data.analysis.organic.packing;
 if(!scene)scene=await inspectMotion(assemblyParts(data),{current,progress:p=>progress(p.name+'の差し込み方向を確認中…')});
 const run=(input,op)=>ui.stl(input,op,signal),files={},used=new Set();
 for(const [i,plate] of plates.entries()){
  ensure();
  const ids=plate.placements.flatMap(p=>p.members);
  const parts=ids.map(id=>data.outputs.find(o=>o.id===id));
  if(!/^#[0-9a-f]{6}$/i.test(plate.color)||!parts.length||parts.some(o=>!o?.brep||used.has(o.id)))throw Error('プレートの色と部品を確認してください。');
  ids.forEach(id=>used.add(id));
  progress('P'+num(i+1)+' / '+plates.length+'　'+parts.length+'部品のSTLを検査中…');
  files['Print/P'+num(i+1)+'-'+plate.color.slice(1)+'-'+parts.length+'pcs.stl']=await plateStl(parts,run,current,i*pitch);
 }
 ensure();
 if(used.size!==data.outputs.length)throw Error('印刷できていない部品があります。');
 progress('組み立て図を描いています…');
 const {assemblySheet}=await import('./organic-kit-sheet.js');
 files['Assembly.png']=await assemblySheet(scene,plates,current);ensure();
 if(s.kit.engrave){
  progress('プレートに部品番号を付けています…');
  const {plateSheet}=await import('./organic-kit-plate-sheet.js');
  for(let i=0;i<plates.length;i+=4){
   files[i?'Placement-'+num(i/4+1)+'.png':'Placement.png']=await plateSheet(scene,data.outputs,plates,pitch,i,current);ensure();
  }
 }
 files['Parts.csv']=encode(printRows(scene));
 files['Kit.forma.json']=encode(editableKit(s,ui.id,data));
 files['Readme.txt']=encode(directions(scene,plates)+(record?'\r\nFit.json は交換パーツ用の印刷記録です。組み立ての「印刷済みの本体」から読み込めます。\r\n':''));
 if(record)files['Fit.json']=encode(JSON.stringify(record,null,2));
 progress('一式をまとめています…');
 const zip=await packArchive(files,plates.length,scene.parts.length,ensure);
 return {zip,plates:plates.length,warnings:scene.alerts.length};
}
export async function packArchive(files,plates,parts,ensure){
 const receipt={units:'mm',bed:[180,180,180],plates,parts,files:[]};
 for(const [file,b] of Object.entries(files)){
  const hash=globalThis.crypto?.subtle?await crypto.subtle.digest('SHA-256',b):null;
  receipt.files.push({file,bytes:b.byteLength,...(hash?{sha256:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')}:{})});
 }
 ensure();
 files['Manifest.json']=encode(JSON.stringify(receipt,null,2));
 return zipSync(files,{level:2});
}
