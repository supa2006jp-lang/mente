import {button,el,field,row,select,stack,table,note} from './design-controls.js';
import {versions,revisionLabel} from './design-revisions.js';
import {savedProduction,setProduction,codedName} from './production-records.js';
import {partStyles} from './trial-session.js';
import {assemblySource,partName} from './trial-core.js';

export function inventoryRows(items,record,chosen){
 const map=new Map(record.map(r=>[r.id,r]));
 for(const {id,name} of items){
  const entry=chosen.get(id);
  if(entry)map.set(id,{id,ref:entry.id,project:entry.project,number:entry.number,name:name.slice(0,512)});
  else map.delete(id);
 }
 return [...map.values()];
}
export async function loadInventory(records,entries,read,current){
 if(!records.length)throw Error('印刷に使った版を部品ごとに指定してください。');
 const groups=new Map();
 for(const row of records){
  const item=entries.find(e=>e.id===row.ref&&e.project===row.project);
  if(!item)throw Error(row.name+' の '+revisionLabel(row.number)+' がありません。バックアップから復元するか、印刷した版を選び直してください。');
  if(!groups.has(row.ref))groups.set(row.ref,{item,ids:[]});
  groups.get(row.ref).ids.push(row.id);
 }
 const editions=[],origin=[],names=new Map(),signatures=new Map(),colors=new Map();
 for(const {item,ids} of groups.values()){
  const {source,earlier}=assemblySource(await read(item.id));
  if(!current())throw Error('印刷済み部品の読込を中止しました。');
  const style=partStyles(source);
  editions.push({source,ids,earlier});
  for(const id of ids){
   const label=revisionLabel(item.number);
   const name=records.find(r=>r.id===id).name;
   names.set(id,label+' '+codedName(id,name));
   origin.push({id,ref:item.id,number:item.number});
   colors.set(id,style.color(id));signatures.set(id,style.signature.get(id));
  }
 }
 return {editions,origin:{printed:origin},names,colors,signatures,earlier:editions.some(e=>e.earlier)};
}
export function inventoryPanel(scope,entries,reference,version,start){
 const {api,run,status}=scope;
 const root=el('details'),summary=el('summary'),line=stack();
 root.className='dd-inventory';
 const current=api.features();
 const items=[...api.meshes().keys()].map(id=>({id,name:api.bodyName(id)}));
 const pick=button('比較元の版を全点に指定',()=>{
  if(!version.value)return;
  for(const c of choices.values())if([...c.options].some(o=>o.value===version.value))c.value=version.value;
  status('部品ごとに必要な版へ変更してから「記録を保存」を押してください。');
 });
 const choices=new Map();
 const apply=button('記録を保存',()=>run(apply,async()=>{
  const chosen=new Map();
  for(const [id,c] of choices){
   if(!c.value)continue;
   const v=entries.find(v=>v.id===c.value);
   if(!v)throw Error('見つからない版があります。版を復元するか選び直してください。');
   chosen.set(id,v);
  }
  const rows=inventoryRows(items,[],chosen);
  if(rows.length){
   status('選んだ版に各部品があるか確認しています…');
   const grouped=await read(rows);
   for(const {source,ids} of grouped.editions){
    const result=await scope.session.calculate({type:'trialParts',targets:ids,revisionCheck:true,previous:source});
    const present=new Set(result.ids);
    const id=ids.find(id=>!present.has(id));
    if(id)throw Error(grouped.names.get(id)+' が選んだ版に見つかりません。部品のIDを確認してください。');
   }
  }
  if(!scope.session.current()||api.features()!==current)throw Error('設計が変わりました。再度開いてください。');
  setProduction({printed:rows});
  update();status(rows.length+' 点の印刷済みの版を記録しました。設計ファイルにも保存してください。');
 }),'primary');
 const use=button('印刷済みの組み合わせと比較',()=>start(true));
 const clear=button('選択をクリア',()=>{for(const c of choices.values())c.value='';});
 const caption=el('small');
 function update(){
  const saved=savedProduction().printed;
  use.disabled=!saved.length;
  summary.textContent='印刷済みの部品　'+saved.length+' 点';
  caption.textContent=saved.length?saved.slice(0,6).map(r=>r.name+' '+revisionLabel(entries.find(v=>v.id===r.ref)?.number||r.number)).join(' ・ ')+(saved.length>6?' ほか':''):'手元の部品に使った版を選んでください。';
 }
 function render(){
  choices.clear();
  const saved=savedProduction().printed;
  const ordered=[...entries].sort((a,b)=>Number(b.project===reference?.project)-Number(a.project===reference?.project));
  const opts=ordered.map(e=>[e.id,revisionLabel(e.number)+' '+e.name+' '+(e.comment||new Date(e.time).toLocaleString('ja-JP'))]);
  const rows=items.map(({id,name})=>{
   const row=saved.find(r=>r.id===id),missing=row&&!entries.some(e=>e.id===row.ref);
   const options=[['','未登録'],...(missing?[[row.ref,'見つからない版 '+revisionLabel(row.number)]]:[]),...opts];
   const c=select(options,row?.ref||'');c.setAttribute('aria-label',name+' の印刷した版');choices.set(id,c);
   return [codedName(id,name),c];
  });
  const scroll=stack(table(['部品','印刷に使った版'],rows));scroll.classList.add('dd-scroll');
  const orphans=saved.filter(r=>!choices.has(r.id));
  line.replaceChildren(row(pick,clear),scroll);
  if(orphans.length)line.append(note('現在の設計にない '+orphans.map(r=>r.name).join('、')+' は記録の保存時に一覧から外れます。',true));
  line.append(row(apply),el('small','登録は部品IDで照合します。版のデータはこのブラウザーの版管理にあります。別の端末へ移す際は版のバックアップも復元してください。'));
  if(!entries.length)line.prepend(note('先に「設計の版管理」で、印刷に使った設計を保存してください。'));
  pick.disabled=!entries.length;
 }
 async function read(records){
  return loadInventory(records,entries,async id=>{
   const blob=await versions.read(id);
   if(!blob)throw Error('記録した版が見つかりません。');
   return api.readRevision(blob);
  },scope.session.current);
 }
 update();root.append(summary,caption,row(use),line);root.ontoggle=()=>{if(root.open&&!line.childElementCount)render();};
 return {root,read:()=>read(savedProduction().printed)};
}

export function editionInfo(previous,origin,ids){
 const style=partStyles(previous),names=new Map(),colors=new Map();
 ids.forEach((id,i)=>{
  names.set(id,(origin.number?revisionLabel(origin.number):'旧版')+' '+partName(previous,id,i));
  colors.set(id,style.color(id));
 });
 return {names,colors};
}
