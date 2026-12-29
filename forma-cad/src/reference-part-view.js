import {designId} from './design-revisions.js';
import {heading,field,button,row,card,note,select,el,stack,input} from './design-controls.js';
import {assemblySource,partName,partBounds,rounded} from './trial-core.js';
import {trialSession,legend,partStyles} from './trial-session.js';
import {orbitStage} from './trial-view.js';
import {readOffset,referenceInfo,fileDigest,confirmSource,makeSnapshot,prepareReferenceEdit} from './reference-part.js';

export async function render(scope){
 const {api,view,detail,status,run,close}=scope,s=trialSession(scope),before=api.features(),tabs=api.tabs(),access=api.sourceAccess();
 const links=before.flatMap((f,index)=>referenceInfo(f)?[{f,index,info:referenceInfo(f)}]:[]);
 const modes=[['file','外部ファイルと連動'],['copy','ファイルからコピー']];
 if(tabs.length)modes.unshift(['tab','別タブからコピー']);
 if(links.length)modes.push(['refresh','連動部品を更新']);
 const mode=select(modes,detail?.source==='tab'&&tabs.length?'tab':links.length?'refresh':detail?.source||modes[0][0]);
 const tab=select(tabs.map(t=>[t.key,t.name+(t.modified?'（未保存）':'')]));
 const entry=select(links.map(({f,info})=>[f.id,f.bodyNames?.[f.id]||f.name+'　'+info.name]));
 const body=select([]),description=el('small'),information=el('div'),sourceBox=stack(),settings=stack(),actions=row();
 const offsets=['X','Y','Z'].map(()=>input('number','0',{step:'any',min:-10000,max:10000}));
 const stage=orbitStage(scope,{height:235,fitProjection:true,onPick:id=>{
  if(mode.value==='refresh'||!parts.some(p=>p.id===id))return;
  body.value=id;draw();
 }});
 let ticket=0,source,parts=[],link,serial=0;
 const selected=()=>parts.find(p=>p.id===body.value);
 const current=n=>n===ticket&&s.current();
 const report=progress=>{if(progress?.stage)status(progress.stage);};
 const place=()=>readOffset(offsets.map(e=>e.valueAsNumber));
 const apply=button('比較して追加',()=>run(apply,async()=>{
  const at=ticket,choice=selected(),origin=source,updating=mode.value==='refresh',linked=updating||mode.value==='file';
  if(!choice||!origin)return;
  const offset=place(),old=link?.f,id=old?.id||designId(),mark=serial;
  const ready=()=>current(at)&&serial===mark;
  if(linked)confirmSource(link?.info,origin,choice);
  if(link?.info.hash===origin.hash&&updating&&offset.every((x,i)=>x===link.info.offset[i]))throw Error('参照元と移動量は前回と同じです。更新の必要はありません。');
  status('選択した部品の形状を取り込んでいます…');
  const snapshot=await s.client.request({features:origin.features,spec:{type:'snapshotPart',id,target:choice.id,offset}},240000,report);
  if(!ready())return;
  const feature=makeSnapshot({previous:old,id,source:origin,part:choice,offset,output:snapshot.outputs[0],link:linked});
  const next=await prepareReferenceEdit(before,feature,link?.index??s.source.length,s.client,report);
  if(!ready())return;
  if(!await api.acceptJob(feature,ready,next)){status('モデルは変更していません。');return;}
  if(linked&&origin.handle)access.set(id,origin.handle);
  close();api.notify((updating?'部品を更新':'部品を追加')+'しました。元に戻すことができます。');
 }),'primary');
 const file=input('file','',{accept:'.json,.forma'});
 file.setAttribute('aria-label','参照するFORMAファイル');
 file.style.maxWidth='100%';
 file.onchange=()=>{const item=file.files?.[0];file.value='';if(item)run(null,()=>readFile(item));};
 const browse=button('連動元を選ぶ',()=>run(browse,async()=>{
  try{
   const [handle]=await window.showOpenFilePicker({multiple:false,types:[{description:'FORMA CAD',accept:{'application/json':['.json','.forma']}}]});
   if(handle)await readFile(await handle.getFile(),handle);
  }catch(e){if(e.name!=='AbortError')throw e;}
 }));
 const refresh=button('最新版を読み込む',()=>run(refresh,async()=>{
  const handle=access.get(link?.f.id);if(!handle)return;
  try{await readFile(await handle.getFile(),handle);}
  catch(e){if(e.name==='NotFoundError'||e.name==='NotAllowedError')throw Error('元のファイルをもう一度選んでください。');throw e;}
 }));
 const originInfo=el('small');
 function draw(){
  serial++;actions.replaceChildren();information.replaceChildren();
  const p=selected();
  stage.show(parts.map(part=>({...part,outline:part===p,tint:part===p?0x118779:0x718b9f,opacity:part===p?1:.19})));
  if(!p)return;
  const box=partBounds(p);
  information.append(note('元の寸法　'+box.max.map((v,i)=>rounded(v-box.min[i],2)).join(' × ')+' mm'));
  if(link)information.append(note(link.info.hash===source.hash?'前回と同じファイルです。':'前回の取り込みからファイルの内容が変わっています。形状を比較してから反映してください。'));
  apply.textContent=link?'比較して更新':mode.value==='tab'||mode.value==='copy'?'比較してコピー':'比較して連動';
  actions.append(apply);
 }
 async function load(data,at){
  if(!current(at))return;
  const archive=assemblySource(data.features);
  const items=await s.client.request({features:archive.source,spec:{type:'trialParts'}},240000,report);
  if(!current(at))return;
  const styles=partStyles(archive.source);
  const options=items.parts.map((p,i)=>({...p,name:partName(archive.source,p.id,i),color:styles.color(p.id)}));
  if(!options.length)throw Error('参照元にソリッドがありません。');
  if(link)confirmSource(link.info,data,options.find(p=>p.id===link.info.body)||options[0]);
  source={...data,features:archive.source};parts=options;
  for(const p of parts)body.add(new Option(p.name,p.id));
  if(link)body.value=link.info.body;
  body.disabled=!!link;settings.hidden=false;
  originInfo.textContent=data.name+(archive.moved?' ／ 印刷配置前の位置を使用':'');
  draw();status('部品を選び、配置を確認してください。');
 }
 function reset(){
  ticket++;source=null;parts=[];body.replaceChildren();information.replaceChildren();originInfo.textContent='';
  actions.replaceChildren();settings.hidden=true;stage.show([]);return ticket;
 }
 async function readFile(item,handle){
  const at=reset();
  if(link&&link.info.name!==item.name)throw Error('参照元の「'+link.info.name+'」を選んでください。');
  status('ファイルを確認しています…');
  const data=await api.readSource(item);
  if(!current(at))return;
  await load({...data,name:item.name,handle,hash:await fileDigest(item)},at);
 }
 function change(){
  const at=reset();sourceBox.replaceChildren();status('');
  link=mode.value==='refresh'?links.find(x=>x.f.id===entry.value):null;
  offsets.forEach((e,i)=>e.value=link?.info.offset[i]??0);
  if(mode.value==='tab'){
   description.textContent='開いている別の設計から部品を1つコピーします。元の設計を変更してもコピーには影響しません。';
   sourceBox.append(field('コピー元タブ',tab));const data=tabs.find(t=>t.key===tab.value);
   run(null,()=>load(data,at));return;
  }
  if(link){
   description.textContent='同じファイル名と部品IDを照合します。更新すると後続の加工も再計算します。';
   sourceBox.append(field('更新する部品',entry),note('参照元　'+link.info.name+' ／ 照合用 SHA-256　'+link.info.hash.slice(0,12)+'…'));
   if(access.has(link.f.id))sourceBox.append(refresh);
  }else description.textContent=mode.value==='file'?'別の設計の部品を取り込みます。後から「連動部品を更新」で読み直せます。':'現在の形状だけを取り込みます。コピー後は元のファイルが不要です。';
  if(mode.value!=='copy'&&typeof window.showOpenFilePicker==='function'){
   browse.textContent=link?'連動元を選び直す':'連動元を選ぶ';
   const alternate=el('details');alternate.append(el('summary','通常のファイル選択を使う'),file);
   sourceBox.append(browse,alternate);
  }else sourceBox.append(file);
 }
 body.onchange=draw;mode.onchange=tab.onchange=entry.onchange=change;
 for(const e of offsets)e.oninput=()=>{serial++;};
 settings.append(field('取り込む部品',body),stage.pane,legend([['#118779','選択中'],['#718b9f','参照のみ']]),information,
  el('small','元の組立位置からの移動量（mm）。0なら同じ位置です。'),
  row(...offsets.map((e,i)=>field('XYZ'[i]+' 移動 mm',e))),actions);
 view.append(heading('部品コピー・外部連動','取り込む設計を選び、立体の形状を比較してから反映します。'),
  card(field('取り込み方法',mode),description,sourceBox,originInfo),settings,
  el('small','部品の立体を保存します。元ファイルの履歴は取り込みません。自動更新は行いません。設計を開き直した後は連動元を選び直してください。'));
 s.explain();change();
}
