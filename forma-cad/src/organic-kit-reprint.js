import {cell,encode,num,packArchive,plateStl} from './organic-kit-bundle.js';
import {assemblyParts,inspectMotion} from './organic-kit-motion.js';
import {differences} from './organic-kit-record.js';

function guard(signal,current){
 const ensure=()=>{if(signal.aborted||!current())throw Error('モデルか比較元が変わったため保存を中止しました。');};
 ensure();return ensure;
}
function archiveName(i,plate,n){
 if(!/^#[0-9a-f]{6}$/i.test(plate.color))throw Error('印刷する部品の色を確認してください。');
 return 'Print/P'+num(i)+'-'+plate.color.slice(1)+'-'+n+'pcs.stl';
}
async function printBeds(result,files,run,ensure,current,progress){
 const info=result.analysis.organic,{plates,pitch}=info.packing,seen=new Map();
 for(const [i,plate] of plates.entries()){
  ensure();
  const parts=plate.placements.flatMap(p=>p.members).map(id=>result.outputs.find(o=>o.id===id));
  if(!parts.length)throw Error('空のプレートです。');
  for(const p of parts){
   if(!p?.brep||seen.has(p.id)||p.materialColor.color.toLowerCase()!==plate.color.toLowerCase())throw Error('配置された印刷部品を確認できません。');
   seen.set(p.id,'P'+num(i+1));
  }
  progress('P'+num(i+1)+' / '+plates.length+'　'+parts.length+'部品のSTLを検査中…');
  files[archiveName(i+1,plate,parts.length)]=await plateStl(parts,run,current,i*pitch);
 }
 ensure();
 if(seen.size!==result.outputs.length)throw Error('出力されていない部品があります。');
 return seen;
}
export async function deltaKit({ui,data,reference,record,current,signal,progress,scene,selection,tracking}){
 const ensure=guard(signal,current);
 const diff=selection?printSelection(record,selection):differences(reference,record);
 const {changed,removed,same}=diff;
 if(!changed.length)throw Error('印刷が必要な変更部品はありません。');
 const all=assemblyParts(data);
 if(!scene)scene=await inspectMotion(all,{current,progress:p=>progress(p.name+'の差し込みを確認中…')});
 ensure();
 const packed=!!data.analysis.organic.packing;
 const pieces=[],outputs=[];
 for(const row of changed){
  const p=all.find(v=>v.key===row.key),o=p&&data.outputs[p.i];
  if(!o?.brep)throw Error('分割結果の部品を確認してください。');
  pieces.push({source:p.id,name:p.name,color:row.color,...(!packed&&!p.main&&!p.base?{normal:p.normal}:{})});
  outputs.push({id:o.id,brep:o.brep});
 }
 // A kernel-only operation on this subset. No source, saved model, undo
 // stack or plate in the design is edited by a replacement print.
 progress((selection?'選択した':'変更した')+changed.length+'部品だけを色別に配置しています…');
 const run=(input,op)=>ui.stl(input,op,signal);
 const result=await run([{id:ui.id,kind:'cadop',outputs,remove:[]}],{id:crypto.randomUUID(),type:'organic',mode:'kitPrint',pieces});
 ensure();
 if(result.outputs.length!==changed.length)throw Error('変更部品の数が一致しません。');
 const files={},info=result.analysis.organic;
 const map=await printBeds(result,files,run,ensure,current,progress);
 const rows=[['プレート','部品名','色','変更内容','部位']];
 const marks=new Map(all.filter(p=>p.mark).map(p=>[p.key,p.mark]));
 if(marks.size)rows[0].push('部品番号','刻印');
 for(const [i,row] of changed.entries()){
  const oldId=pieces[i].source;
  const plate=map.get(info.partNames.find(p=>p.source===oldId)?.id);
  if(!plate)throw Error('部品の配置先が分かりません。');
  rows.push([plate,row.name,row.color,row.why.join('・'),row.key]);
  const mark=marks.get(row.key);
  if(marks.size)rows.at(-1).push(mark?.text,mark?.cut?'あり':mark?.reason||'対象外');
 }
 const names=items=>items.map(p=>p.name).join('、')||'なし';
 const review=!diff.bodySame||diff.mounts.length>0;
 const lines=['FORMA CAD  /  '+(selection?'選んだ部品の印刷':'変更部品の再印刷'),'',
  selection?'対象　'+record.label:'比較元　'+reference.label+'　→　'+record.label,
  '印刷する部品　'+names(changed),(selection?'今回は印刷しない部品　':'再利用する部品　')+names(same),'取り外す部品（出力なし）　'+names(removed),'',
  selection?'印刷前の進捗は Progress.json から呼び戻せます。保存後も進捗は変わりません。':review?'本体形状または取付条件が異なります。交換だけで済むかを確認し、必要なら本体も印刷してください。':'本体の形状と交換部品の取付条件は記録と一致しています。',
  ...(diff.mounts.length?['特に確認する部位　'+names(diff.mounts)]:[]),
  ...scene.alerts.map(p=>'干渉候補　'+p.part.name+' と '+p.other.name),
  '寸法の一致は実機のはめ合いを保証しません。材料、印刷誤差と差し込み方向を試し刷りで確認してください。','',
  'Print の各 STL は A1 mini 向け、1色1プレートです。単位は mm、原寸で開いてサポートと接地を確認してください。',
  'Changes.csv は今回の印刷対象、Fit.json は交換後のセット全体の記録です。'];
 files['Readme.txt']=encode('\uFEFF'+lines.join('\r\n')+'\r\n');
 files['Changes.csv']=encode('\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n');
 files['Fit.json']=encode(JSON.stringify(record,null,2));
 if(selection)files['Progress.json']=encode(JSON.stringify(tracking,null,2));
 const plates=info.packing.plates.length;
 return {plates,parts:changed.length,review,warnings:scene.alerts.length,zip:await packArchive(files,plates,changed.length,ensure)};
}

export function printSelection(record,selection){
 const chosen=new Map(selection.map(p=>[p.key,p.status]));
 const same=record.parts.filter(p=>!chosen.has(p.key));
 const changed=record.parts.filter(p=>chosen.has(p.key)).map(p=>({...p,why:[chosen.get(p.key)]}));
 if(!changed.length||changed.length!==selection.length)throw Error('印刷したい部品を選び直してください。');
 return {same,changed,removed:[],mounts:[],bodySame:true};
}
export async function expressionSet({ui,s,signal,current,progress,order}){
 const ensure=guard(signal,current);
 const spec={...s,kit:{...s.kit,layout:'color',faceSet:true,...(order?{faceOrder:order}:{})}};
 const data=await ui.assemble(spec,signal,p=>{if(current()&&p.stage)progress(p.stage);});
 ensure();
 const info=data.analysis.organic,plates=info.packing.plates.length;
 const keys=order||['smile','angry','sleep'];
 if(data.outputs.length!==keys.length||!keys.every(k=>info.partNames.some(p=>p.section==='kit-face-'+k)))
  throw Error('表情の部品を確認できません。');
 const files={};
 await printBeds(data,files,(input,op)=>ui.stl(input,op,signal),ensure,current,progress);
 if(plates===1)return {data:Object.values(files)[0],ext:'stl',mime:'model/stl'};
 return {data:await packArchive(files,plates,keys.length,ensure),ext:'zip',mime:'application/zip'};
}
