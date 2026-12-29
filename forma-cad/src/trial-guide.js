import {button,el,field,group,select,row,stack,heading,note,card,input} from './design-controls.js';
import {trialSession} from './trial-session.js';
import {cleanName} from './trial-core.js';
import {suggestSplitSteps} from './split-guide.js';
import {resumeGuide,saveGuide} from './production-guide.js';
import {savedProduction} from './production-records.js';
import {directions,stepNo,guideSteps,guidePage} from './trial-guide-plan.js';
import {guideRenderer} from './trial-guide-render.js';

const encode=canvas=>new Promise((resolve,reject)=>canvas.toBlob(data=>data?resolve(data):reject(Error('画像を作成できませんでした。')),'image/png'));
export async function guidePane(scope){
 const {api,view,run,status,onLeave}=scope;
 const session=trialSession(scope);
 view.append(heading('組み立て説明書','分解図と取り付け手順を日本語・英語で作ります。矢印の向きと部品名を確認して保存してください。'));
 session.explain();
 const parts=await session.load();session.check();
 const {include,order,numbers,missing}=resumeGuide(parts);
 const split=session.source.slice().reverse().find(f=>f.analysis?.plateSplit&&(!scope.detail?.split||scope.detail.split===f.id));
 if(split&&(!savedProduction().guide||scope.detail?.split)){
  const applied=suggestSplitSteps(order,split.analysis.plateSplit);
  if(applied&&scope.detail?.split)for(const c of split.analysis.plateSplit.cells)include.add(c.id);
  if(applied) view.append(note('分割した部品の接合方向とプレート番号を手順に入れました。矢印と順番を確認してください。'));
 }
 let page=0,timer,update=0,editing=null,focused=false;
 const renderer=guideRenderer(parts);
 onLeave(()=>{clearTimeout(timer);renderer.dispose();update++;});
 const position=select([]);position.setAttribute('aria-label','説明書のページ');
 const frame=el('button',null,'dd-guide-preview');frame.type='button';frame.setAttribute('aria-label','説明書の拡大・縮小');
 const title=input('text',savedProduction().guide?.title||api.name(),{maxLength:70,className:'dd-grow'});
 const rows=stack(),warning=el('small'),area=stack(),actions=row();
 const columns=group('dd-guide-grid',stack(frame,el('small','図をクリックして拡大・縮小')),area);
 const enabled=()=>order.filter(p=>include.has(p.id));
 const steps=()=>guideSteps(enabled());
 const name=()=>title.value.trim()||api.name();
 const prefix=()=>cleanName(name())+'-組立説明書';
 const file=i=>prefix()+'-'+stepNo(i)+'.png';
 const count=()=>Math.ceil(include.size/3);
 const saved=el('small'),confirm=button('番号と手順を記録',()=>run(confirm,()=>record(true)));
 function record(explicit=false){
  session.check();
  saveGuide(title.value,order,include,numbers);
  saved.textContent='設計に記録済み　ファイルにも保存してください。';
  if(explicit)status('番号・手順・部品名を設計に記録しました。');
 }
 function changed(){
  try{record();status('');}
  catch(error){saved.textContent='未記録';status(error.message,true);}
 }
 const current=button('このページをPNG保存',()=>run(current,async()=>{
  record();
  render();const source=frame.querySelector('canvas');
  const i=update,blob=await encode(source);session.check();
  if(i===update)api.download(blob,file(page),'image/png');
 }));
 const all=button('全ページをZIP保存',()=>run(all,async()=>{
  record();
  const id=++update;clearTimeout(timer);const entries=[],plan=steps(),pages=count();
  const check=()=>{session.check();if(id!==update)throw Error('条件が変わったため、説明書の保存を中止しました。');};
  try{
   current.disabled=true;cancel.hidden=false;
   const {packageZip}=await import('./design-package.js');
   for(let i=0;i<pages;i++){
    check();status('説明書を作成中　'+(i+1)+' / '+pages+' ページ');
    const image=renderer.page(plan,i,name());
    const blob=await encode(image);image.width=1;image.height=1;
    check();entries.push([file(i),blob]);
   }
   const zip=await packageZip(entries,check);check();
   api.download(zip,prefix()+'.zip','application/zip');status(pages+' ページのPNGをまとめました。');
  }finally{cancel.hidden=true;current.disabled=false;}
 }),'primary');
 const cancel=button('中止',()=>{update++;});cancel.hidden=true;
 function render(){
  clearTimeout(timer);update++;
  const plan=steps();
  const group=guidePage(plan,page);
  const image=renderer.page(plan,page,name());image.setAttribute('aria-label','組み立て説明書 '+(page+1)+' ページ目');
  frame.replaceChildren(image);
  const blocked=group.batch.filter(s=>s.blockers.length);
  warning.textContent=blocked.length?'工程 '+blocked.map(item=>stepNo(item.index)).join('、')+' は外形の重なりがあります。「組み立て検査」で確認してください。':'部品の外形から推定した順番です。実際の取り付け方法を確認してください。';
 }
 function delayed(){changed();clearTimeout(timer);update++;timer=setTimeout(()=>run(null,render),250);}
 function swap(id,delta){
  const active=enabled(),i=active.findIndex(o=>o.id===id),entry=active[i+delta];
  if(!entry)return;
  const a=order.indexOf(active[i]),b=order.indexOf(entry);
  [order[a],order[b]]=[order[b],order[a]];editing=id;page=Math.floor((i+delta)/3);changed();refresh();
 }
 function refresh(){
  rows.replaceChildren();const plan=steps();page=Math.min(page,count()-1);
  const list=guidePage(plan,page);
  position.replaceChildren(...Array.from({length:list.pages},(_,i)=>new Option((i+1)+' / '+list.pages+' ページ',i)));
  position.value=String(page);all.hidden=count()<2;current.classList.toggle('primary',all.hidden);
  for(const s of list.batch){
   const item=order.find(v=>v.id===s.id);
   const up=button('↑',()=>swap(s.id,-1)),down=button('↓',()=>swap(s.id,1));
   up.disabled=!s.index;down.disabled=s.index===plan.length-1;
   up.setAttribute('aria-label',stepNo(s.index)+' を前へ');down.setAttribute('aria-label',stepNo(s.index)+' を後へ');
   const text=button('編集',()=>{editing=editing===s.id?null:s.id;refresh();});
   const entry=card(row(el('b',stepNo(s.index)+'　'+item.code+'　'+s.ja,'dd-grow'),up,down,text));
   if(s.index){
    const orientation=select(Object.entries(directions).map(([a,b])=>[a,b[0]+' （'+a+' 側から）']),s.direction);
    orientation.onchange=()=>{item.direction=orientation.value;changed();render();};
    entry.append(field('挿入',orientation));
   }else entry.append(el('small','土台にする部品'));
   if(editing===s.id){
    for(const [key,label,len] of [['code','部品番号',16],['ja','品名',26],['en','Part name',38],['noteJa','取付方法',48],['noteEn','Instruction',100]]){
     const editor=input('text',item[key],{maxLength:len,placeholder:key.startsWith('note')?s.instructions[key==='noteJa'?0:1]:s[key],className:'dd-grow'});
     editor.oninput=()=>{item[key]=editor.value;delayed();};
     editor.onchange=()=>{if(!item[key].trim()&&key==='ja')item[key]=item.name;
      if(!item[key].trim()&&key==='en')item[key]='';
      entry.querySelector('b').textContent=stepNo(s.index)+'　'+item.code+'　'+item.ja;delayed();};
     entry.append(field(label,editor));
    }
   }
   rows.append(entry);
  }
  render();
 }
 position.onchange=()=>{page=Number(position.value);editing=null;refresh();};
 title.oninput=delayed;frame.onclick=()=>{focused=!focused;columns.classList.toggle('large',focused);frame.scrollIntoView({block:'nearest'});};
 const filter=el('details'),list=stack();list.classList.add('dd-select-parts');
 for(const p of parts){
  const c=input('checkbox','',{checked:include.has(p.id)});
  c.onchange=()=>{
   if(!c.checked&&include.size===1){c.checked=true;status('少なくとも1点を残してください。',true);return;}
   if(c.checked)include.add(p.id);else include.delete(p.id);
   page=0;changed();refresh();
  };
  list.append(field(p.name,c));
 }
 filter.append(el('summary','掲載する部品を選択'),list);
 actions.append(position,current,all,cancel,confirm,saved);
 area.append(rows,warning);
 const stale=order.filter(p=>p.review);
 if(stale.length||missing.length)view.append(note((stale.length?'形が変わった部品・新しい部品　'+stale.map(p=>p.code).join('、')+'。':'')+
  (missing.length?'今の設計にない部品　'+missing.map(id=>numbers.get(id)||id).join('、')+'。':'')+'手順と挿入方向を確認してください。',true));
 view.append(actions,columns,row(field('表題',title)),filter,note('手順番号は組立順、部品番号は三面図・部品表・個別STL・3MFで共通です。編集・画像出力時に自動で記録します。設計ファイルを保存すると次回も使えます。'));
 refresh();
}
