import {maskChoices} from './organic-mask-bank.js';
import {masks} from './organic-mounts.js';
import {balancePanel} from './organic-kit-balance.js';
import {recordFields,printControls} from './organic-kit-record-panel.js';
import {mountFields,readMountFields} from './organic-mount-panel.js';
import {fitFields,collectFits} from './organic-kit-fit-panel.js';
import {organicView} from './organic-view.js';
import {kitOptions,validateKit} from './organic-kit-plan.js';
import {inks} from './organic-regions.js';
import {saveStl} from './save-stl.js';
import {download} from './organic-proof.js';

export function kitFields(s,ready,{esc,button,num,main}){
 const {parts,marks}=kitOptions(s);
 if(s.tailStand)delete parts.tail;
 const k=s.kit||{parts:[],inlays:[],pin:3,depth:3,gap:.2,layout:'plate'};
 const tick=(kind,v,label,set,color='')=>'<label class="od-tick"><input type="checkbox" data-kit-'+kind+' value="'+esc(v)+'"'+(set.includes(v)?' checked':'')+'>'+
  (/^#[0-9a-f]{6}$/i.test(color)?'<i style="background:'+color+'"></i> ':'')+esc(label)+'</label>';
 return '<h4>軸で取り外すパーツ</h4><div class="od-kit-grid">'+
  Object.entries(parts).map(([id,name])=>tick('part',id,name,k.parts)).join('')+'</div>'+
  (s.tailStand?'<small>しっぽは自立用に本体と一体です。「補強・姿勢」で「元のしっぽへ」を押すと分割できます。</small>':'')+
  '<small>「小物」で帽子や持ち物を付けると、ここに追加されます。立ち耳の間に帽子を収め、断面がD形の軸で回り止めを作ります。</small>'+
  mountFields(s,k)+
  (k.stance?'<div class="od-choices">足裏を調整済み '+button('kit:unsole','足元の調整を解除')+'</div>':'')+
  (k.reliefs?.length?'<div class="od-choices">衣装の削り '+k.reliefs.length+'か所 '+button('kit:untrim','衣装の削りを解除')+'</div>':'')+
  '<h4>1色ずつ印刷してはめ込む部位</h4>'+
  (marks.length?'<div class="od-kit-grid">'+marks.map(r=>tick('ink',r.id,r.name,k.inlays,(s.inks||inks)[r.ink])).join('')+'</div>':'<p>先に色分けで、楕円の模様を作ってください。</p>')+
  '<small>選んだ模様は裏面が平らな別部品です。白目や光など、選んでいない模様は本体と同色になります。小さな部品は紛失に注意してください。</small>'+
  '<label class="od-tick"><input type="checkbox" data-kit-engrave'+(k.engrave?' checked':'')+'> 隠れる面に部品番号を刻印</label>'+
  '<small>取り付け面を0.36 mm彫ります。左右のある部品は正面から見てL・Rを付けます。軸や球受けに近い箇所、狭い面、薄い面は省きます。</small>'+
  recordFields+'<h4>共通の寸法</h4><div class="od-choices">'+num('kitPin','軸径',k.pin,2,6)+num('kitDepth','軸長さ',k.depth,1.5,7)+num('kitGap','片側すき間',k.gap,.05,.6,.05)+'</div>'+
  fitFields(k,parts,marks,{esc,num})+
  '<label class="od-inline">配置<select data-kit-layout><option value="plate">印刷用に並べる（180 mm）</option><option value="color"'+(k.layout==='color'?' selected':'')+'>1色ずつ最適配置（A1 mini）</option><option value="assembled"'+(k.layout==='assembled'?' selected':'')+'>組み立て位置のまま</option></select></label>'+
  '<div class="od-choices">'+button('kit:set',s.kit?'分割設定を更新':'分割を設定',main)+(s.kit?button('kit:clear','解除'):'')+'</div>'+
  (s.kit?'<p>分割後の部品を確認すると、組み立て再生、個別STL、一式のZIP保存が使えます。</p>'+
   button('kit:preview','分割した部品を確認',ready?'':'disabled')+'<div data-kit-result aria-live="polite"></div>':'');
}
export function applyKit(el,body,val,s){
 const checked=kind=>Array.from(body.querySelectorAll('[data-kit-'+kind+']:checked'),b=>b.value);
 const old=s.kit;
 s.kit={parts:checked('part'),inlays:checked('ink').map(Number),pin:val('kitPin'),depth:val('kitDepth'),gap:val('kitGap'),layout:el('[data-kit-layout]').value};
 readMountFields(el,s.kit,old);
 if(el('[data-kit-engrave]')?.checked)s.kit.engrave=true;
 if(old?.stance)s.kit.stance=old.stance;
 if(old?.reliefs?.length&&s.kit.moving===old.moving&&old.parts.every(p=>s.kit.parts.includes(p)))s.kit.reliefs=old.reliefs;
 collectFits(body,s.kit);
 validateKit(s);
 if(s.kit.inlays.length)delete s.monochrome;
}
// A part is rendered in its own view, so a small eye is just as easy to
// inspect as the whole body. Printed inserts face up (+Z) on the bed.
function fromAbove(o){
 const p=new Float32Array(o.vertices.length);
 for(let i=0;i<p.length;i+=3){p[i]=o.vertices[i];p[i+1]=-o.vertices[i+2];p[i+2]=o.vertices[i+1];}
 return {vertices:p,triangles:o.triangles};
}
export async function kitImages(target,ui,request,current,records,revise,resume){
 const s=ui.read().s;
 target.textContent='軸とすき間を計算しています…';
 const data=await ui.assemble(s,request.signal,p=>{if(current()&&p.stage)target.textContent=p.stage;});
 if(!current())return;
 const {outputs,analysis}=data,info=analysis.organic;
 const result=document.createElement('p'),items=document.createElement('div');
 items.className='od-kit-grid';
 const summary=outputs.length+'部品'+(info.packing?' ・ '+info.packing.plates.length+'プレート':' ・ 組み立て位置');
 const cost=info.packing?.byColor?' ・ '+info.packing.colors.length+'色'+(info.packing.beforeCount>info.packing.plates.length?'（'+(info.packing.beforeCount-info.packing.plates.length)+'枚削減）':''):'';
 result.textContent=summary+cost;
 const toolbar=document.createElement('div');toolbar.className='od-choices od-kit-actions';
 const large=document.createElement('button');large.type='button';large.textContent='部品を立体で見る';toolbar.append(large);
 target.replaceChildren(result,toolbar);
 if(s.kit.engrave){
  const list=document.createElement('details'),heading=document.createElement('summary');
  list.dataset.markList='';list.className='od-fits';
  const count=info.partNames.filter(p=>p.mark?.cut).length;
  heading.textContent='部品番号の刻印　'+count+' / '+outputs.length+'部品';
  list.append(heading);
  for(const p of info.partNames){
   const entry=document.createElement('div'),m=p.mark;
   entry.textContent=(m?m.text+'　':'')+p.name+'　'+(m?.cut?'刻印済み':m?.reason||'台座には刻印しません');
   if(m?.cut)entry.dataset.numbered=m.text;
   list.append(entry);
  }
  target.append(list);
 }
 const names=outputs.map((o,i)=>info.partNames.find(p=>p.id===o.id)?.name||'部品 '+(i+1));
 let viewer,layer,scene,assembled,preparing=false;
 const inPlace=async()=>{
  if(!assembled){
   const {assemblyParts}=await import('./organic-kit-motion.js');
   assembled=assemblyParts(data);
  }
  return assembled;
 };
 const usePlate=o=>info.packing?.plates.findIndex(b=>b.placements.some(p=>p.members.includes(o.id)))??0;
 const progress=t=>{if(current())result.textContent=t;};
 const fail=e=>{if(current()){result.dataset.petError='true';progress(e.message||'部品の処理ができませんでした。');}};
 const action=(btn,run)=>{
  btn.onclick=async e=>{
   e.stopPropagation();if(!current()||ui.unavailable()||preparing)return;
   preparing=true;result.dataset.petError='false';
   const enabled=Array.from(target.querySelectorAll('button:enabled'));
   for(const button of enabled)button.disabled=true;
   try{await run();}catch(err){fail(err);}
   finally{preparing=false;for(const button of enabled)button.disabled=false;}
  };
 };
 const replay=document.createElement('button'),bundle=document.createElement('button');
 replay.type=bundle.type='button';
 replay.dataset.kitReplay='';replay.textContent='組み立てを確認';
 bundle.dataset.kitZip='';bundle.textContent='印刷データ一式を保存（ZIP）';
 bundle.title='A1 mini用の色別STL、組み立て図、部品一覧、編集用ファイルをまとめます。選んだ配置にかかわらず色別に並べ直します。';
 const complete=document.createElement('button');
 complete.type='button';complete.dataset.kitFinish='';
 complete.textContent='完成形を見る';
 toolbar.append(complete,replay,bundle);
 action(complete,async()=>{
  await inPlace();
  if(!current())return;
  close();show(true);
 });
 if(info.kit.some(f=>f.joint)){
  const bend=document.createElement('button');bend.type='button';bend.dataset.testLimbs='';
  bend.textContent='関節を動かしてみる';toolbar.append(bend);
  action(bend,async()=>{
   const {bendKit}=await import('./organic-kit-bend.js');
   if(!current())return;
   close();layer=document.createElement('div');layer.className='od-inspect';ui.host.append(layer);
   const trim=async(requests,pose,signal,tell)=>{
    if(!current()||ui.unavailable())return;
    const next=structuredClone(s);
    next.kit.reliefs=[...next.kit.reliefs||[],...requests];
    if(next.kit.reliefs.length>12)throw Error('調整は合計12か所までです。いったん衣装の削りを解除してください。');
    const check=await ui.assemble(next,signal,p=>{if(p.stage)tell(p.stage);});
    const [{assemblyParts},{trimRequests,checkBendPath}]=await Promise.all([import('./organic-kit-motion.js'),import('./organic-kit-contact.js')]);
    if(!current()||signal.aborted)return;
    const adjusted=assemblyParts(check),active=()=>current()&&!signal.aborted;
    if(trimRequests(adjusted,pose.angles).length)throw Error('衣装の接触が残るため変更しません。角度を少し小さくしてください。');
    const path=await checkBendPath(adjusted,pose.angles,active,tell);
    if(active()&&path)revise(next.kit,{...pose,path});
   };
   try{viewer=bendKit(layer,data,close,{trim,spec:s,references:ui.poseReferences,printProfile:ui.printProfile,metadata:ui.poseMetadata,resume:resume?.angles?resume:null});resume=null;}catch(e){close();throw e;}
  });
 }
 if(s.kit.parts.includes('face')){
  const moods=document.createElement('button');moods.type='button';moods.dataset.faceSet='';
  moods.textContent='表情3種類をまとめて保存';moods.title='笑顔・怒り顔・眠り顔を同じ取付寸法で並べて保存します。';
  toolbar.append(moods);
  if(s.facePrints?.length){
   const panel=document.createElement('details');panel.className='od-fits';panel.dataset.faceBatch='';
   const cap=document.createElement('summary');cap.textContent='自作の顔を選んでまとめて保存';panel.append(cap);
   for(const [id,name] of Object.entries(maskChoices(s,masks))){
    const line=document.createElement('label'),box=document.createElement('input');line.className='od-tick';
    box.type='checkbox';box.value=id;box.checked=id.startsWith('own');box.dataset.batchId=id;
    line.append(box,document.createTextNode(name));panel.append(line);
   }
   panel.oninput=panel.onchange=e=>e.stopPropagation();
   const batch=document.createElement('button');batch.type='button';batch.dataset.saveBatch='';batch.textContent='選択した顔を印刷用に保存';
   panel.append(batch);target.append(panel);
   action(batch,async()=>{
    const order=Array.from(panel.querySelectorAll('input:checked'),box=>box.value);
    if(!order.length)throw Error('印刷する顔を選んでください。');
    progress(order.length+'種類の交換用の顔を作っています…');
    const {expressionSet}=await import('./organic-kit-reprint.js');
    const out=await expressionSet({s,ui,current,signal:request.signal,progress,order});
    if(!current())return;
    download(out.data,'FORMA-選択した顔'+order.length+'種類.'+out.ext,out.mime);
    progress(order.length+'種類の顔を同じ取付寸法で保存しました。');
   });
  }

  action(moods,async()=>{
   progress('交換式の顔を作っています…');
   const {expressionSet}=await import('./organic-kit-reprint.js');
   const out=await expressionSet({s,ui,current,signal:request.signal,progress});
   if(!current())return;
   download(out.data,'FORMA-表情3種類.'+out.ext,out.mime);
   progress('笑顔・怒り顔・眠り顔を一緒に保存しました。');
  });
 }
 let newRecord;
 function close(){
  if(!layer)return;
  viewer?.dispose();viewer=null;layer.remove();layer=null;
 }
 request.signal.addEventListener('abort',close,{once:true});
 function show(finished=false){
  if(layer||!current())return;
  ui.host.querySelector('.og-pair:not([hidden]) .pair-top button')?.click();
  layer=document.createElement('div');layer.className='od-inspect';
  layer.innerHTML='<div><select aria-label="確認する部品"><option value="-1">'+(info.packing?'印刷配置':'すべての部品')+'</option><option value="-2">完成形</option></select><button type="button" data-orient="iso">立体</button><button type="button" data-orient="top">上</button><button type="button" data-orient="bottom">裏</button><button type="button" data-replay>組み立て</button><button type="button" data-leave>編集へ戻る</button></div><section></section>';
  ui.host.append(layer);
  const sel=layer.querySelector('select');
  names.forEach((name,i)=>sel.add(new Option(name,String(i))));
  if(finished)sel.value='-2';
  try{
   viewer=organicView(layer.querySelector('section'),{inspect:true});
   const update=async()=>{
    const i=Number(sel.value),active=layer;
    try{
     const models=i===-2?await inPlace():i===-1?outputs:[outputs[i]];
     if(active!==layer||!current()||i!==Number(sel.value))return;
     const angle=i===-2||i===-1&&!info.packing?(s.quad?'quadruped':'iso'):i===-1?'top':'iso';
     viewer.show(models,true,angle);
    }catch(e){if(active===layer&&current()){close();fail(e);}}
   };
   sel.onchange=e=>{e.stopPropagation();update();};
   sel.oninput=e=>e.stopPropagation();
   layer.onclick=e=>{
    e.stopPropagation();
    if(e.target.hasAttribute('data-leave'))close();
    else if(e.target.hasAttribute('data-replay'))replay.click();
    else if(e.target.dataset.orient)viewer.frame(e.target.dataset.orient);
   };
   update();
  }catch(e){close();ui.message('拡大表示を開けません。下の部品一覧はそのまま使えます。',true);}
 }
 large.onclick=e=>{e.stopPropagation();show();};
 action(replay,async()=>{
  const {inspectMotion}=await import('./organic-kit-motion.js');
  const {playAssembly}=await import('./organic-kit-replay.js');
  if(!current())return;
  if(!scene)scene=await inspectMotion(await inPlace(),{current,progress:p=>progress(p.name+'の差し込みを確認しています…')});
  if(!current())return;
  progress(scene.alerts.length?'干渉の候補が'+scene.alerts.length+'件あります。再生画面で赤い部品を確認してください。':summary+' ・ 組み立て経路を確認しました');
  close();
  ui.host.querySelector('.og-pair:not([hidden]) .pair-top button')?.click();
  layer=document.createElement('div');layer.className='od-inspect';ui.host.append(layer);
  try{viewer=playAssembly(layer,scene,close,()=>{close();show();});}catch(e){close();throw e;}
 });
 action(bundle,async()=>{
  progress('一式を準備しています…');
  const {zipKit}=await import('./organic-kit-bundle.js');
  const record=newRecord?.();
  const out=await zipKit({s,ui,data,scene,signal:request.signal,current,progress,record});
  if(!current())return;
  download(out.zip,'FORMA-'+outputs.length+'部品-'+out.plates+'枚'+(out.warnings?'-干渉要確認':'')+'.zip','application/zip');
  const saved=record&&records.remember(record);
  progress('ZIPを保存しました。'+(record&&!saved?'ZIP内の Fit.json を保管してください。':'')+out.plates+'枚の色別STL、組み立て図、一覧、編集用データ。'+(out.warnings?'干渉候補があります。印刷前に赤い番号を確認してください。':''));
 });
 balancePanel({target,action,ui,s,data,current,signal:request.signal,revise,resume});
 const noteKit=document.createElement('small');noteKit.textContent='ZIPは色別に並べ直し、組み立て図・部品一覧・編集用データを含めて保存します。';target.append(noteKit);
 try{
  newRecord=await printControls({target,records,action,s,data,ui,current,signal:request.signal,progress,getScene:()=>scene});
 }catch(e){
  if(!current())return;
  const warn=document.createElement('small');warn.textContent='印刷記録は利用できません。'+e.message;target.append(warn);
 }
 if(!current())return;
 function saver(btn,parts,title){
  btn.onclick=async e=>{
   e.stopPropagation();if(!current()||ui.unavailable())return;
   const run=(input,op)=>ui.stl(input,op,request.signal);
   if(preparing)return;btn.disabled=true;result.dataset.petError='false';result.textContent='印刷データを検査中…';
   try{
    const msg=await saveStl(async()=>{
     const {plateStl}=await import('./organic-kit-bundle.js');
     return plateStl(parts,run,current,(info.packing?.pitch||0)*usePlate(parts[0]));
    },download,{suggestedName:'FORMA-'+title.replace(/[\\/:*?"<>|]/g,'-')+'.stl',isCurrent:current});
    if(current())result.textContent=msg||'保存を取り消しました。';
   }catch(err){fail(err);}
   finally{btn.disabled=false;}
  };
 }
 if(info.packing){
  const groups=document.createElement('div');groups.className='od-kit-grid';
  const label=document.createElement('h4');label.textContent='同じ色をまとめてSTL保存';target.append(label,groups);
  for(const [i,plate] of info.packing.plates.entries()){
   const members=new Set(plate.placements.flatMap(p=>p.members)),batches=new Map();
   for(const o of outputs)if(members.has(o.id)){
    const color=plate.color||o.materialColor?.color||inks[0];
    if(!batches.has(color))batches.set(color,[]);
    batches.get(color).push(o);
   }
   for(const [color,group] of batches){
    const btn=document.createElement('button'),sample=document.createElement('i');
    btn.type='button';btn.dataset.kitColor=color;sample.style.backgroundColor=color;
    const prefix=info.packing.plates.length>1?'P'+(i+1)+' ':'';
    btn.title=group.map(p=>names[outputs.indexOf(p)]).join('・');
    const text=document.createElement('span');text.textContent=prefix+group.length+'部品 ↓';
    const title=document.createElement('small');title.textContent=btn.title;text.append(title);
    btn.append(sample,text);
    btn.setAttribute('aria-label',prefix+color+' '+btn.title+' のSTLを保存');
    saver(btn,group,prefix+color.slice(1)+'-'+group.length+'部品');groups.append(btn);
   }
  }
 }
 const note=document.createElement('h4');note.textContent='1部品だけSTL保存';target.append(note,items);
 for(const [i,o] of outputs.entries()){
  const name=names[i];
  const btn=document.createElement('button'),canvas=document.createElement('canvas');
  canvas.width=canvas.height=200;btn.type='button';btn.dataset.printPart=i;
  const item=info.kit.find(p=>o.id.endsWith('-kit-'+p.id));
  const mesh=item&&info.packing?fromAbove(o):o;
  ui.picture(canvas,mesh,{inks:[o.materialColor?.color||inks[0],...inks.slice(1)]},'front');
  const mark=info.partNames.find(p=>p.id===o.id)?.mark;
  btn.append(canvas,(mark?mark.text+' ':'')+name+' ↓');items.append(btn);
  saver(btn,[o],(mark?.text||String(i+1).padStart(2,'0'))+'-'+name);
 }
 if(resume?.angles)toolbar.querySelector('[data-test-limbs]')?.click();
 else if(!resume)show();
}
