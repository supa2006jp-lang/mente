import {el,button,field,select,input,row,stack,note,table,card,heading} from './design-controls.js';
import {versions,activeRevision,revisionLabel} from './design-revisions.js';
import {assemblySource,defaultExchange,exchangedRows,rounded} from './trial-core.js';
import {trialSession,legend,partStyles} from './trial-session.js';
import {orbitStage} from './trial-view.js';
import {inventoryPanel,editionInfo} from './trial-inventory.js';
import {outputControls} from './trial-export.js';

const stateLabel={added:'追加',removed:'削除',same:'同じ',appearance:'色の変更',changed:'形状・位置の変更',unknown:'差分未確認'};
const stateTag={added:'good',removed:'bad',changed:'accent',unknown:'warn',appearance:'accent'};
const fitLabel={within:'指定範囲内',collision:'干渉あり',tight:'狭い',loose:'広い',far:'近くに相手なし',unknown:'未確認'};

export async function reviewPane(scope){
 const {api,view,alive,detail,status,run}=scope,session=trialSession(scope);
 view.append(heading('差分と交換部品','前に印刷した版を選びます。形が変わった部品や追加部品だけを選んで、旧部品と合わせて確認できます。'));
 if(!api.meshes().size){view.append(note('現在の設計を開いてください。'));return;}
 const entries=await versions.list();
 if(!alive())return;
 const reference=activeRevision();
 const e=entries.find(v=>v.id===detail?.id)||entries.find(v=>v.id===reference?.id)||entries[0];
 const nameFor=item=>revisionLabel(item.number)+'　'+item.name+'　'+(item.comment||new Date(item.time).toLocaleString('ja-JP'));
 const version=select(entries.map(v=>[v.id,nameFor(v)]),e?.id);
 version.setAttribute('aria-label','比較元の版');version.classList.add('dd-grow');
 const upload=input('file','',{accept:'.json,.forma'});upload.hidden=true;
 const choose=button('ファイルと比較',()=>upload.click());
 const compare=button('差分を計算',()=>start(), 'primary');
 const stop=button('中止',()=>{session.cancel();epoch++;reset();status('比較を中止しました。');});
 let epoch=0,stage,external;
 const area=stack(),from=el('small');
 const reset=()=>{if(stage){stage.dispose();session.cancel();}stage=null;area.replaceChildren();stop.hidden=true;inventory.root.inert=false;compare.disabled=!external&&!entries.length;choose.disabled=false;version.disabled=!entries.length;};
 const inventory=inventoryPanel({...scope,session},entries,reference,version,start);
 reset();
 view.append(row(version,compare,choose,stop,upload),from,inventory.root,area);
 session.explain();
 function explain(){
  const entry=entries.find(v=>v.id===version.value);
  from.textContent=external?'比較元　'+external.name:!entry?'「ファイルと比較」で旧版の設計ファイルを選ぶか、版管理で保存してください。':
   entry.project!==reference?.project?'部品IDを照合します。別の設計の部品は自動で同じものとみなしません。':'比較元　'+nameFor(entry);
 }
 version.onchange=()=>{epoch++;external=null;reset();explain();status('');};
 upload.onchange=()=>{if(upload.files?.[0]){external=upload.files[0];upload.value='';explain();start();}};
 explain();
 async function start(useInventory=false){
  reset();
  const current=++epoch;compare.disabled=false;inventory.root.inert=true;
  await run(compare,async()=>{
   stop.hidden=false;choose.disabled=version.disabled=true;
   try{
    status('比較元の版を開いています…');
    let prior,origin,source,style;
    if(useInventory){
     prior=await inventory.read();
     source={editions:prior.editions};origin=prior.origin;style=prior.signatures;
    }else{
     const file=external||await versions.read(version.value);
     if(!file)throw Error('比較元の設計ファイルがありません。');
     prior=assemblySource(await api.readRevision(file));
     source={previous:prior.source};style=partStyles(prior.source).signature;
     origin=external?{file:external.name}:{id:version.value,number:entries.find(e=>e.id===version.value)?.number};
    }
    if(current!==epoch||!session.current())return;
    const {rows,parts}=await session.calculate({type:'trialReview',...source});
    if(current!==epoch||!session.current())return;
    const compared=exchangedRows(rows,style,session.style.signature);
    const {names,colors}=useInventory?prior:editionInfo(prior.source,origin,rows.filter(r=>r.state!=='added').map(r=>r.id));
    const ctx={scope,session,rows:compared,...source,parts,area,origin,names,colors,
     valid:()=>current===epoch&&session.current()};
    if(useInventory)area.append(note('印刷済みの組み合わせと比較中です。未登録の部品は「追加」として表示します。'));
    if(prior.earlier)area.append(note('旧版は印刷配置の後に加工があります。組立位置がそろっているか確認してください。',true));
    stage=reviewResult(ctx);status('');
   }catch(err){if(current===epoch)throw err;}
   finally{if(current===epoch){inventory.root.inert=false;stop.hidden=true;choose.disabled=false;version.disabled=!entries.length;}}
  });
 }
 if(detail?.id&&e)await start();
}

function reviewResult(ctx){
 const {scope,session,rows,previous,editions,parts,area,valid}=ctx,{api,run,status}=scope;
 const ids=new Set(defaultExchange(rows)),checks=new Map();
 const oldNames=ctx.names;
 const names=new Map(rows.map((r,i)=>[r.id,r.state==='removed'?oldNames.get(r.id):session.name(r.id,i)]));
 let revision=0,mode='delta';
 const count=el('strong','', 'dd-grow'),result=stack(),targets=stack(),matchBox=stack();
 const viewer=orbitStage(scope,{height:255,onPick(id){if(checks.has(id))checks.get(id).click();}});
 const opacity=input('range',24,{min:0,max:100,step:2});
 const choice=select([['delta','差分を重ねる'],['added','追加部分だけ'],['removed','削除部分だけ'],['choice','出力する部品'],['fit','新旧の組み合わせ']],'delta');
 choice.options[4].disabled=true;choice.setAttribute('aria-label','差分の表示');
 const appearance=new Set(rows.filter(r=>r.state==='appearance').map(r=>r.id));
 const delta=parts.map(p=>appearance.has(p.id)&&p.layer==='context'?{...p,layer:'appearance'}:p);
 const keys=legend([['#119663','追加'],['#df4148','削除'],['#93a6b2','基準形状'],...(appearance.size?[['#8057bf','色の変更']]:[]),...(parts.some(p=>p.layer==='unknown')?[['#d88918','未確認']]:[])]);
 const empty=el('small');
 const mixKeys=legend([['#207eb2','交換品'],['#c69b52','旧部品'],['#df4148','干渉']]);
 let mixed=[];
 function draw(fit=false){
  mode=choice.value;
  const items=mode==='fit'?mixed:mode==='choice'?rows.filter(r=>ids.has(r.id)).map(r=>currentPart(r.id)).filter(Boolean):
   mode==='delta'?delta:parts.filter(p=>p.layer===mode);
  empty.hidden=!!items.length;empty.textContent=mode==='choice'?'出力する部品を選んでください。':'該当する形状はありません。';
  const shade=mode==='fit'?items.map(p=>({...p,opacity:p.layer==='removed'?1:.5})):items;
  viewer.show(shade,{fit,fade:Number(opacity.value)/100});
  keys.hidden=mode==='fit'||mode==='choice';mixKeys.hidden=mode!=='fit';
  opacity.disabled=mode!=='delta';
 }
 function currentPart(id){
  const item=parts.find(p=>p.id===id&&p.layer!=='removed');
  return item?{...item,name:names.get(id),layer:'part',tint:api.meshes().has(id)?undefined:0x25859b}:null;
 }
 choice.onchange=()=>draw(true);opacity.oninput=()=>viewer.fadeContext(Number(opacity.value)/100);
 const bodies=rows.filter(r=>r.state!=='removed');
 const data=()=>{const v=revision;return {title:'交換用',parts:bodies.filter(r=>ids.has(r.id)).map(r=>currentPart(r.id)),valid:()=>valid()&&v===revision,
  meta:{comparison:ctx.origin,changes:rows.map(({id,state,gain,loss})=>({id,state,gain,loss}))}};};
 const out=outputControls(scope,session,data,'交換部品を出力');
 const layout=button('選択分を印刷配置で見る',()=>scope.open('poses',{ids:[...ids]}));
 const sample=button('選択分からテスト片',()=>scope.open('sample',{ids:[...ids]}));
 const hint=el('small');
 const partner=select([]),lo=input('number',0,{min:'0',step:'.05'}),hi=input('number',1,{min:'0',step:'.05'});
 let checking=false;
 const test=button('旧部品と検査',async()=>{
  if(checking)return;
  checking=true;
  try{await run(test,checkFit);}finally{checking=false;stopFit.hidden=true;syncOld();}
 },'primary');
 const stopFit=button('検査を中止',()=>{session.cancel();clearFit();status('検査を中止しました。');});stopFit.hidden=true;
 const detail=el('details');detail.append(el('summary','部品の対応を指定（作り直してIDが変わったとき）'),matchBox);
 const pairs=new Map();
 function retained(){
  const replaced=new Set([...ids].map(id=>pairs.get(id)||id));
  return [...oldNames].filter(([id])=>!replaced.has(id));
 }
 function syncOld(){
  const keep=partner.value;partner.replaceChildren(new Option('交換しない旧部品すべて',''));
  for(const [id,name] of retained())partner.add(new Option(name,id));
  if([...partner.options].some(o=>o.value===keep))partner.value=keep;
  test.disabled=checking||!ids.size||!retained().length;
  partner.disabled=!retained().length;
  hint.hidden=checking||!test.disabled;
  hint.textContent=!ids.size?'交換する部品にチェックを入れてください。':'照合する旧部品がありません。使い続ける部品のチェックを外してください。';
 }
 function clearFit(){
  revision++;if(valid())status('');result.replaceChildren();choice.options[4].disabled=true;mixed=[];
  if(mode==='fit'){choice.value='delta';draw(true);}
 }
 function sync(){
  clearFit();count.textContent='交換する部品　'+ids.size+' / '+bodies.length+' 点';
  layout.disabled=sample.disabled=out.save.disabled=!ids.size;matchBox.replaceChildren();const canMatch=[...oldNames].filter(([id])=>!ids.has(id));
  for(const id of ids){
   if(oldNames.has(id))continue;
   const sel=select([['','新規部品'],...canMatch],pairs.get(id)||'');
   sel.onchange=()=>{pairs.set(id,sel.value);clearFit();syncOld();};
   matchBox.append(field(names.get(id)+' の旧部品',sel));
  }
  detail.hidden=!matchBox.childElementCount;
  syncOld();if(mode==='choice')draw(true);
 }
 function setAll(changed){
  const defaults=new Set(defaultExchange(rows));
  for(const [id,c] of checks){c.checked=changed&&defaults.has(id);if(c.checked)ids.add(id);else ids.delete(id);}
  sync();
 }
 const list=table(['出力','部品','変更','追加 mm³','削除 mm³'],[...rows].sort((a,b)=>Number(a.state==='same')-Number(b.state==='same')).map(r=>{
  const c=input('checkbox','',{checked:ids.has(r.id)});c.setAttribute('aria-label',names.get(r.id)+' を交換');
  if(r.state!=='removed'){
   checks.set(r.id,c);c.onchange=()=>{if(c.checked)ids.add(r.id);else ids.delete(r.id);sync();};
  }
  const tag=el('span',stateLabel[r.state],'dd-pill '+(stateTag[r.state]||''));if(r.reason)tag.title=r.reason;
  return [r.state==='removed'?'—':c,names.get(r.id),tag,...[r.gain,r.loss].map(v=>r.state==='unknown'?'—':rounded(v))];
 }));
 targets.classList.add('dd-scroll');targets.append(list);
 const unknown=rows.filter(r=>r.state==='unknown').length;
 area.append(row(choice,field('基準の濃さ',opacity)),keys,mixKeys,empty,viewer.pane,
  row(count,button('変更分を選択',()=>setAll(true)),button('全解除',()=>setAll(false))),
  el('small','同じIDの形と色を比較します。位置の変更も含みます。画面の部品をクリックして選択を切り替えられます。'));
 if(unknown)area.append(note(unknown+' 点の差分を計算できませんでした。自動選択から外したため、必要な部品を選んでください。',true));
 const assembly=card(el('h4','前の版を使い続けられるか確認'),detail,field('相手',partner),
  row(field('すき間　最小 mm',lo),field('最大 mm',hi),test,stopFit),hint,result,
  el('small','組立位置での最短距離・重なりを調べます。全体の最短距離は、局所のはめ合い・挿入経路・実際の保持力を保証しません。'));
 area.append(targets,row(layout,sample),assembly,out.box);
 for(const ctrl of [partner,lo,hi])ctrl.oninput=clearFit;
 sync();draw(true);
 async function checkFit(){
  clearFit();const token=revision;
  if(!lo.value||!hi.value)throw Error('すき間の上下限を入力してください。');
  const matches=[...pairs].filter(([a,b])=>ids.has(a)&&b);
  if(new Set(matches.map(r=>r[1])).size!==matches.length)throw Error('同じ旧部品が重複しています。');
  const partners=partner.value?[partner.value]:retained().map(([id])=>id);
  stopFit.hidden=false;status('新しい交換品を旧部品と照合中…');
  let report;
  try{report=await session.calculate({type:'trialFit',previous,editions,targets:[...ids],partners,matches,gapMin:+lo.value,gapMax:+hi.value});}
  catch(e){if(valid()&&token===revision)throw e;return;}
  if(!valid()||token!==revision)return;
  mixed=report.parts;choice.options[4].disabled=false;choice.value='fit';draw(true);status('');
  const output=table(['交換品 ／ 旧部品','以前 mm','現在 mm','判定'],report.rows.map(r=>[
   names.get(r.id)+' ／ '+(oldNames.get(r.other)||'—'),rounded(r.before?.distance),rounded(r.distance),
   el('span',fitLabel[r.state]+(r.overlap>1e-7?' '+rounded(r.overlap)+' mm³':''),'dd-pill '+(r.state==='within'?'good':r.state==='collision'?'bad':'warn'))
  ]));
  const seen=stack(output);seen.classList.add('dd-scroll');
  const mixedSample=button('新旧部品からテスト片',()=>{
   if(!valid()||token!==revision)return;
   scope.open('sample',{ids:[...ids,...partners],prior:{previous,editions,retained:partners,names:ctx.names,colors:ctx.colors,origin:ctx.origin,targets:[...ids,...partners]}});
  },'primary');
  const gap=button('新旧の面を色分け',()=>scope.open('assembly',{gap:true,min:+lo.value,max:+hi.value,
   prior:{previous,editions,retained:partners,names:new Map([...ctx.names].filter(([id])=>partners.includes(id))),targets:[...ids,...partners]}}));
  result.append(row(mixedSample,gap,button('重ねた形を見る',()=>{choice.value='fit';draw(true);viewer.pane.scrollIntoView({block:'center'});})),note('上の表示に新旧部品を重ねました。'+(report.far?'離れた '+report.far+' 組は精密検査から除外しました。':'')),seen);
 }
 return viewer;
}
