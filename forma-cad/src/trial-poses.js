import {fitPanel} from './fit-series-view.js';
import {table,heading,field,input,el,button,select,stack,row,note,card} from './design-controls.js';
import {trialSession,legend} from './trial-session.js';
import {printPlans,placedParts,rounded,sampleRegion} from './trial-core.js';
import {printOrientations} from './print-layout.js';
import {orbitStage,diagramColor} from './trial-view.js';
import {outputControls} from './trial-export.js';

export function pickParts(items,selected,changed){
 const list=stack(),boxes=new Map(),name=el('strong');
 list.classList.add('dd-select-parts');
 function refresh(){
  name.textContent='対象部品　'+selected.size+' / '+items.length+' 点';
  for(const [id,c] of boxes)c.checked=selected.has(id);
 }
 for(const p of items){
  const c=input('checkbox','');boxes.set(p.id,c);
  c.onchange=()=>{if(c.checked)selected.add(p.id);else selected.delete(p.id);refresh();changed();};list.append(field(p.name,c));
 }
 const options=el('details');options.append(el('summary','部品を選ぶ'),row(
  button('すべて',()=>{for(const p of items)selected.add(p.id);refresh();changed();}),
  button('全解除',()=>{selected.clear();refresh();changed();})),list);
 refresh();const pane=stack(name,options);
 return {pane,include(id){selected.add(id);refresh();}};
}
export function selectedParts(api,parts,preferSelection,requested){
 const visible=requested?.length?requested:preferSelection&&api.ids().length?api.ids():api.exportIds();
 const ids=parts.filter(p=>visible.includes(p.id)).map(p=>p.id);
 return new Set(ids.length?ids:parts.map(p=>p.id));
}
const painted=(items)=>items.map((p,i)=>({...p,tint:diagramColor(i)}));

export async function posePane(scope){
 const {api,view,status,detail,close}=scope,session=trialSession(scope);
 view.append(heading('組立 ⇄ 印刷','組み立てた状態とプレート上の位置を切り替えます。表示と出力だけに使い、設計は動かしません。'));
 if(scope.open)view.append(row(...['split','foot','runner'].map((tool,i)=>button(['大型モデルの自動分割','第1層の広がり補正','ランナー生成'][i],()=>scope.open('workshop',{tool})))));
 session.explain();
 const items=await session.load();session.check();
 const ids=selectedParts(api,items,false,detail?.ids);
 const stage=orbitStage(scope,{height:310,onPick:id=>{target.value=id;sync();}});
 const target=select(items.map(p=>[p.id,p.name])),orientation=select(printOrientations);
 target.value=ids.values().next().value;
 const overrides=Object.create(null),plate=select([]),info=el('p','','dd-readout'),summary=el('small');
 let printing=detail?.print!==false,revision=0,layout=null;
 const assembly=button('組立状態',()=>switchTo(false)),print=button('印刷配置',()=>switchTo(true));
 assembly.dataset.pose='assembly';print.dataset.pose='print';
 if(detail?.preferred&&ids.size===1&&printOrientations.some(([up])=>up===detail.preferred))overrides[ids.values().next().value]=detail.preferred;
 const chosen=()=>items.filter(p=>ids.has(p.id));
 const controls=outputControls(scope,session,()=>{
  const v=revision;
  return {title:'印刷配置',parts:chosen(),layout,valid:()=>v===revision,meta:{byPlate:true}};
 },'配置を出力');
 const picker=pickParts(items,ids,plan);
 function sync(){
  orientation.value=overrides[target.value]||session.plan?.orientations?.[target.value]||'z+';
  orientation.disabled=!ids.has(target.value);
 }
 target.onchange=sync;
 orientation.onchange=()=>{overrides[target.value]=orientation.value;printing=true;plan();};
 const edit=row(field('部品',target),field('上向き',orientation),button('元の向き',()=>{for(const id of Object.keys(overrides))delete overrides[id];plan();}));
 function plan(){
  const prev=Number(plate.value)||0;
  revision++;layout=null;status('');plate.replaceChildren();sync();
  try{
   if(ids.size)layout=printPlans(chosen(),api.profile().bed,session.plan,overrides);
   if(layout)for(const [i,p] of layout.plates.entries())plate.add(new Option('P'+(i+1)+' / '+layout.plates.length+'　'+p.placements.length+' 点',i));
   if(layout)plate.value=String(Math.max(0,orientation===document.activeElement?layout.plates.findIndex(p=>p.placements.some(q=>q.id===target.value)):Math.min(prev,plate.length-1)));
  }catch(e){status(e.message+'　「組立状態」で対象や向きを変更できます。',true);}
  controls.save.disabled=!ids.size;
  switchTo(printing);
 }
 function switchTo(next){
  printing=next;
  assembly.classList.toggle('primary',!printing);print.classList.toggle('primary',printing);
  assembly.setAttribute('aria-pressed',String(!printing));print.setAttribute('aria-pressed',String(printing));
  plate.hidden=!printing||!layout;
  const p=layout?.plates[Number(plate.value)];
  if(printing&&p){
   stage.show(placedParts(p,chosen()),{bed:p.bed});
   info.textContent=p.bed.join(' × ')+' mm　／　使用範囲 '+rounded(p.used.width,1)+' × '+rounded(p.used.height,1)+' mm';
   summary.textContent=layout.fixed?'保存した配置を使用しています。':layout.repacked?'部品や向き、印刷条件に合わせて並べ直しました。':'対象部品を自動で配置しました。';
  }else{
   stage.show(items.map(p=>({...p,opacity:ids.has(p.id)?1:.14})));
   info.textContent=!ids.size?'印刷する部品を選んでください。':printing?'配置できないため組立位置を表示しています。':'組立位置　／　薄い部品は印刷対象外';
   summary.textContent='部品をクリックすると、印刷時に上へ向ける面の方向を変更できます。';
  }
 }
 plate.onchange=()=>switchTo(true);plate.setAttribute('aria-label','表示プレート');
 const modify=button('詳しい印刷配置を開く',()=>{close();api.openPrintLayout();});
 view.append(row(assembly,print,plate),stage.pane,stack(info,summary),picker.pane,card(edit,el('small','この画面の向きは今回の出力用です。位置を手動で調整して保存する場合は、通常の印刷配置を開いてください。'),row(modify)),controls.box);
 plan();
}

export async function samplePane(scope){
 const {api,view,status,run}=scope,session=trialSession(scope);
 view.append(heading('実物からテスト片','対象の部品をクリックして箱の中心を決めます。薄い色の部品は「部品を選ぶ」で追加できます。箱に入った部分だけを切り出して、元の穴や爪のかみ合わせを試せます。'));
 session.explain();
 const prior=scope.detail?.prior;
 const mixed=prior?{previous:prior.previous,editions:prior.editions,retained:prior.retained}:{};
 const old=new Set(prior?.retained||[]);
 const parts=prior?(await session.calculate({type:'trialParts',...mixed,targets:prior.targets})).parts.map((p,i)=>({...p,name:old.has(p.id)?prior.names.get(p.id):'現行 '+session.name(p.id,i)})):await session.load();
 session.check();
 if(prior)view.append(note('新旧の組み合わせ　'+parts.map(p=>p.name).join(' ／ ')+'。旧部品の形状も印刷時の版から切り出します。'));
 const ids=selectedParts(api,parts,true,scope.detail?.ids),base=sampleRegion(parts,[...ids]);
 const coords=(a,min,max)=>a.map(n=>input('number',n,{min,max,step:'any'}));
 const center=coords(base.center,-100000,100000),size=coords(base.size,.1,10000);
 const xyz=(label,fields,letters)=>stack(el('h4',label),row(...fields.map((c,i)=>field(letters[i],c))));
 const info=el('p'),report=stack(),example=select([]);
 const exampleField=field('見る候補',example);exampleField.hidden=true;
 example.onchange=()=>show(true,false,false);
 let samples=null,revision=0,showCut=false,calculating=false;
 const series=fitPanel(scope,session,parts,old,ids,changed,id=>picker.include(id));
 const loadBox=()=>({targets:[...ids],center:center.map(c=>c.valueAsNumber),size:size.map(c=>c.valueAsNumber)});
 const original=button('切り出す場所',()=>show(false)),output=button('切り出した形',()=>show(true)),plate=button('印刷配置で見る',()=>show(true,true));
 const viewer=orbitStage(scope,{fitProjection:true,onPick:(id,point,normal)=>{
  if(showCut||calculating)return;
  if(!ids.has(id)||!series.pickFace(id,point,normal))return;
  center.forEach((c,i)=>{c.value=rounded(point[i]);});changed(true);
 }});
 const picker=pickParts(parts,ids,()=>{series.followSelection();changed();});
 const buttons=outputControls(scope,session,()=>{
  const v=revision;return samples&&{sample:true,parts:samples,title:'テスト片',meta:{range:loadBox(),series:series.validate(),...(prior?{comparison:prior.origin,retained:prior.retained}:{})},valid:()=>revision===v};
 },'テスト片を出力');
 function box(){
  if([...center,...size].every(c=>c.value!==''&&c.checkValidity()))viewer.setBox(loadBox());
  else viewer.setBox(null);
 }
 function show(cut,print=false,fit=true){
  showCut=!!(cut&&samples);
  let displayed;
  if(!showCut){
   viewer.show(painted(parts).map(p=>({...p,pickable:ids.has(p.id)&&series.focus(p.id),opacity:ids.has(p.id)&&series.focus(p.id)?1:.1})));
   box();info.textContent='オレンジの枠が切り出す範囲です。枠内に必要な部品が入っているか確認してください。';
  }else if(print){
   try{const {plates}=printPlans(samples,api.profile().bed);
    const index=Number(pages.value)||0,p=plates[index]||plates[0];
    displayed=placedParts(p,painted(samples));viewer.show(displayed,{bed:p.bed});
    info.textContent='印刷用に独立した塊を離して配置します。';
   }catch(e){status(e.message,true);return show(true);}
  }else{
   // Adjustments share an origin. Render just one at a time with the mate.
   viewer.show(painted(samples).filter(p=>!p.code||p.code===example.value),{fit});
   info.textContent=example.value?'元の組立位置で候補と相手の部品を表示します。':'元の組立位置です。色の違いは別々のテスト片を表します。';
  }
  exampleField.hidden=!showCut||print||!example.value;
  pages.hidden=!print||!showCut||pages.options.length<2;
  for(const [b,active] of [[original,!showCut],[output,showCut&&!print],[plate,showCut&&print]])b.classList.toggle('primary',active);
 }
 function changed(e){
  revision++;samples=null;report.replaceChildren();status('');output.disabled=plate.disabled=buttons.save.disabled=true;
  if(showCut||!e)show(false);else box();
 }
 const pages=select([]);pages.setAttribute('aria-label','テスト片のプレート');pages.onchange=()=>show(true,true);
 const compute=button('箱で切り出す',()=>run(compute,async()=>{
  const spec={...loadBox(),series:series.validate()};
  if(!ids.size||[...center,...size].some(c=>!c.value||!c.checkValidity()))throw Error('部品を選び、箱の中心と大きさを入力してください。');
  const v=revision;stop.hidden=false;calculating=true;
  try{
   status('立体と箱の交差を計算中…');
   const data=await session.calculate({type:'trialSample',...mixed,...spec});
   if(v!==revision)return;
   const names=new Map(parts.map(p=>[p.id,p.name]));
   samples=data.parts.map(p=>({...p,name:(p.code?p.code+' '+rounded(p.value)+'mm ':'')+names.get(p.source)+' - '+(p.index+1),color:old.has(p.source)?prior.colors.get(p.source):session.style.color(p.source)}));
   pages.replaceChildren();example.replaceChildren();
   for(const c of data.options||[])example.add(new Option(c.code+'　'+rounded(c.value)+' mm',c.code));
   if(example.length)example.selectedIndex=Math.floor(example.length/2);
   try{const {plates}=printPlans(samples,api.profile().bed);for(const [i,p] of plates.entries())pages.add(new Option('P'+(i+1)+'　'+p.placements.length+'点',i));}catch{}
   report.replaceChildren(note(samples.length+' 点を切り出しました。'+(data.skipped.length?' 範囲外　'+data.skipped.map(id=>names.get(id)).join('、'):''),!!data.skipped.length));
   if(data.options){
    report.append(series.winner(data,()=>revision===v));
    try{
     const {plates}=printPlans(samples,api.profile().bed);
     report.append(table(['印刷位置','部品','中心 X / Y mm'],plates.flatMap((plate,i)=>plate.placements.map(p=>{
      const item=samples.find(s=>s.id===p.id);
      const bounds=sampleRegion(placedParts(plate,[item],{positive:true}),[p.id]);
      return ['P'+(i+1),item.name,bounds.center.slice(0,2).map(n=>rounded(n,1)).join(' / ')];
     }))));
    }catch(error){report.append(note(error.message,true));}
   }
   output.disabled=plate.disabled=buttons.save.disabled=false;status('');show(true,!!data.options);viewer.pane.scrollIntoView({block:'center'});
  }finally{stop.hidden=true;calculating=false;}
 }),'primary');
 const stop=button('中止',()=>{session.cancel();changed();});stop.hidden=true;
 for(const c of [...center,...size])c.oninput=changed;
 const auto=button('選択部品の境目に合わせる',()=>{
  const next=sampleRegion(parts,[...ids]);
  for(let i=0;i<3;i++){center[i].value=next.center[i];size[i].value=next.size[i];}
  changed();
 });
 view.append(series.memory,row(original,output,plate,pages,exampleField),viewer.pane,info,picker.pane,series.box,card(
  xyz('中心座標（mm）',center,['X','Y','Z']),xyz('箱の大きさ（mm）',size,['幅','奥行','高さ']),row(auto,compute,stop)),
  report,buttons.box,el('small','切り出しで離れた塊はそれぞれ別の部品として配置します。テスト片の3MFは各部品の基本色を使います。'));
 changed();
}
