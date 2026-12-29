import {organicPreset} from './organic-profile.js';
import {organicView} from './organic-view.js';
import {organicStyle} from './organic-style.js';

const tabs={shape:'曲線・ふくらみ',merge:'なめらか結合',fit:'はめ合い',sizes:'サイズ展開',probe:'接触位置',audit:'干渉検査'};
const presetNames={tail:'しっぽ',u:'U字',body:'頭と胴',formula:'数式'};
const fmt=x=>Number.isFinite(x)?Number(x.toFixed(3)):'—';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=x=>x.trim()===''?NaN:Number(x);
const list=x=>x.trim().split(/[,，、\s]+/).map(num);
const option=(val,text,selected)=>'<option value="'+esc(val)+'"'+(selected===val?' selected':'')+'>'+esc(text)+'</option>';
const btn=(text,attr='')=>'<button type="button" '+attr+'>'+esc(text)+'</button>';
const field=(label,key,value,kind='number')=>'<label>'+label+'<input data-key="'+key+'" type="'+kind+'" '+(kind==='number'?'step="any"':'')+' value="'+esc(value)+'"></label>';
const check=(text,key,value)=>'<label class="og-check"><input type="checkbox" data-key="'+key+'" '+(value?'checked':'')+'>'+text+'</label>';
const select=(label,key,entries,value)=>'<label>'+label+'<select data-key="'+key+'">'+entries.map(([id,name])=>option(id,name,value)).join('')+'</select></label>';
const section=(title,contents)=>'<section><b>'+title+'</b>'+contents+'</section>';
const grid=contents=>'<div class="og-grid">'+contents+'</div>';
const hint=text=>'<p>'+text+'</p>';
const table=(titles,values)=>'<table><thead><tr>'+titles.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+values.map((row,i)=>'<tr data-index="'+i+'">'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
function coordinates(key,rows){
 const labels=key==='points'?['X','Y','Z','直径']:['X','Y','Z','径 X','径 Y','径 Z'];
 return '<table class="og-table"><thead><tr><th style="width:22px">#</th>'+labels.map(label=>'<th>'+label+'</th>').join('')+
  '<th style="width:29px"></th></tr></thead><tbody>'+rows.map((row,i)=>'<tr><th>'+(i+1)+'</th>'+
  row.map((v,j)=>'<td><input aria-label="'+(i+1)+'番 '+labels[j]+'" type="number" step="any" data-key="'+key+'.'+i+'.'+j+'" value="'+esc(v)+'"></td>').join('')+
  '<td>'+btn('×','aria-label="'+(i+1)+'番を削除" data-remove="'+key+'.'+i+'"')+'</td></tr>').join('')+'</tbody></table>';
}
function parameters(s){
 const presets='<div class="og-flex og-presets">'+Object.entries(presetNames).map(([k,n])=>btn(n,'data-preset="'+k+'"')).join('')+'</div>';
 const points=s.equations?grid(s.equations.map((q,i)=>field(['X(t)','Y(t)','Z(t)','直径(t)'][i],'equations.'+i,q,'text')).join(''))+
  hint('t は 0〜1。pi、四則演算、sin・cos・tan（ラジアン）・abs・sqrt・exp が使えます。例　6+8*sin(pi*t)'):
  (s.points.length?coordinates('points',s.points):'')+
  '<div class="og-flex">'+btn(s.points.length?'＋ 末尾に点を追加':'＋ 中心線を追加','data-add="points"')+
  (s.points.length?btn('中心線を消す','data-clear="points"'):'')+'</div>';
 return section('形の例から始める',presets+hint('例を選ぶと中心線と楕円体の入力を置き換えます。'))+
  section(s.equations?'中心線と直径の式':'中心線の制御点と太さ',points)+
  section('楕円体の中心と直径',(s.blobs.length?coordinates('blobs',s.blobs):'')+btn('＋ 楕円体を追加','data-add="blobs"'));
}
function fields(mode,s,bodies,editing){
 const choices=bodies.filter(b=>!b.imported),empty=hint('対象にできるソリッドがありません。先に立体を作成してください。');
 const target=choices.length?select('部品','target',choices.map(b=>[b.id,b.name]),s.target):empty;
 const multi=choices.length&&s.targets?'<div class="og-list">'+choices.map(b=>'<label class="og-check"><input type="checkbox" data-body="'+esc(b.id)+'" '+(s.targets.includes(b.id)?'checked':'')+'>'+esc(b.name)+'</label>').join('')+'</div>':empty;
 const profile=select('断面','square',[['false','丸'],['true','角']],String(s.square));
 if(mode==='shape'||mode==='merge'){
  const include=mode==='merge'||choices.length;
  return (mode==='shape'?parameters(s):'')+
   (include?section(mode==='merge'?'つなぐ部品を2つ以上選択':'一緒につなぐ部品（任意）',multi+check('元の部品も残す','keep',s.keep)):'')+
   section('つながりと仕上げ',grid(field('なじませ幅（mm）','blend',s.blend)+select('細かさ','detail',[['draft','粗い'],['normal','標準'],['fine','細かい']],s.detail))+
   hint('幅を大きくすると重なりが滑らかになります。三角面で近似するため、細い突起や穴が消える場合があります。精密な穴は造形後にあけてください。'));
 }
 if(mode==='fit')return section('穴とピンの試験片',grid(profile+field('ピン径・角幅','diameter',s.diameter)+field('差し込み長さ','depth',s.depth))+
  field('片側すきま（カンマ区切り、最大8組）','clearances',s.clearances.join(', '),'text')+
  hint('穴径・穴幅 ＝ ピン寸法 ＋ 片側すきま × 2。手前にピン、奥に穴を並べます。負の値は締め代です。')+
  grid(s.origin.map((v,i)=>field('配置 '+['X','Y','Z'][i],'origin.'+i,v)).join('')))+
  (!editing?section('実際の部品を接合',hint('ボス接合では、2つの部品に角穴をあけて別体のB4角ピンを作れます。')+btn('試験片を作らずボス接合へ','data-action="boss"')):'');
 if(mode==='sizes')return section('部品を複数の倍率でコピー',target+grid(field('倍率（%、最大12個）','sizes',s.sizes.join(', '),'text')+field('部品間隔','gap',s.gap))+
  hint('元の部品を残し、右側（+X）にコピーします。穴や厚みも同じ比率で変わります。プレビューにはコピーだけを表示します。'));
 if(mode==='probe')return section('箸や棒を水平に下ろす',target+
  grid(profile+select('長さ方向','axis',[['X','X 軸'],['Y','Y 軸']],s.axis)+field('全長','length',s.length)+
   field('軸方向の中心','center',s.center)+field('横方向の位置','offset',s.offset)+field('先端の太さ','tipDiameter',s.tipDiameter))+
  field('持ち手の太さ（カンマ区切り、最大10種類）','diameters',s.diameters.join(', '),'text')+
  hint('軸のマイナス側が先端。先端を 0 にすると一定の太さになります。丸は直径、角は一辺を指定します。')+
  hint('−Z 方向に下ろし、長さの前半と後半で最初に当たる位置を計算します。傾きやたわみは含みません。'));
 return section('部品同士の干渉とすきま',multi+grid(field('表示するすきまの上限','gapLimit',s.gapLimit))+
  hint('選択した部品のすべての組み合わせを検査します。上限より離れた組は一覧に表示しません。'));
}

function results(mode,s,data,lookup){
 if(mode==='fit')return table(['片側すきま','ピン','穴'],data.info.rows.map(r=>[fmt(r.gap),fmt(s.diameter),fmt(r.hole)]));
 if(mode==='sizes')return table(['倍率','幅 X','奥行 Y','高さ Z'],data.info.rows.map(r=>[esc(r.label),...r.size.map(fmt)]));
 if(mode==='probe'){
  const side=p=>!p?'範囲外':p.gap>=.01?'浮き '+fmt(p.gap):fmt(p.fromTip);
  return '<b>先端からの接触位置（mm）</b>'+table(['太さ','前半','後半','先端下面 Z'],data.rows.map((r,i)=>
   [btn(fmt(r.diameter),'data-show="'+i+'"'),...r.sides.map(side),fmt(r.tipZ)]))+
   hint('太さを押すと表示が変わります。橙の点は接触位置。「浮き」は最初の接触面までの鉛直距離です。');
 }
 if(mode==='audit'){
  const names={interference:'干渉',gap:'すきま',contact:'接触',unknown:'未確認'};
  return '<b>'+data.total+'組中 '+data.rows.length+'組を表示</b>'+
   (!data.complete?hint('一部未確認　未検査 '+data.untested+' 組 ／ 対象外 '+data.unavailable+' 組 ／ エラー '+data.errors+' 組'):'')+
   (data.rows.length?table(['部品 A','部品 B','状態','距離 mm','重複 mm³'],data.rows.map((r,i)=>
   [esc(lookup(r.source)),esc(lookup(r.target)),btn(names[r.status]||'未確認','data-show="'+i+'"'),fmt(r.distance),fmt(r.volume)])):hint('指定した範囲に表示できる組はありません。'));
 }
 return '';
}
export function createOrganicTool(api){
 let active=null;
 function open(editing=null,ids=[]){
  if(active)return;
  const original=api.getFeatures(),index=editing?original.findIndex(f=>f.id===editing.id):original.length;
  if(index<0)return api.notify('編集する工程が見つかりません。');
  const before=editing?original.slice(0,index):original,bodies=api.bodies(before);
  const valid=bodies.filter(b=>!b.imported).map(b=>b.id),selected=valid.filter(id=>ids.includes(id));
  const target=selected[0]||valid[0]||'',lookup=id=>bodies.find(b=>b.id===id)?.name||id;
  const specs={
   shape:organicPreset('tail'),merge:{...organicPreset('merge'),targets:selected.length?selected:valid.length===2?valid:[]},
   fit:organicPreset('fit'),sizes:{...organicPreset('sizes'),target},probe:{...organicPreset('probe'),target},
   audit:{type:'assemblyAudit',gapLimit:2,targets:selected.length>=2?selected:valid.slice(0,10)}
  };
  let mode=editing?editing.spec.mode:selected.length>=2?'merge':'shape';
  if(!Object.hasOwn(tabs,mode))return api.notify('この工程を編集できません。');
  if(editing)specs[mode]=structuredClone(editing.spec);
  const id=editing?.id||crypto.randomUUID();
  const d=document.createElement('dialog');d.id='organic-dialog';d.setAttribute('aria-label','有機造形');
  d.innerHTML='<style>'+organicStyle+'</style><div class="og-title">有機造形'+
   '<small>'+(editing?'履歴を編集 ・ ':'')+'単位 mm</small>'+btn('×','aria-label="閉じる" data-action="close"')+'</div>'+
   '<div class="og-tabs" role="group" aria-label="操作">'+
   Object.entries(tabs).filter(([k])=>!editing||k===mode).map(([k,n])=>btn(n,'data-tab="'+k+'"')).join('')+'</div>'+
   '<div class="og-body"><div class="og-view"><div class="og-views">'+
    [['iso','立体'],['top','上面'],['front','正面']].map(([k,n])=>btn(n,'data-frame="'+k+'"')).join('')+'</div>'+
    '<div class="og-legend"><span class="og-info">プレビュー</span><span>ドラッグで回転 ・ ホイールで拡大縮小</span></div></div>'+
    '<div class="og-edit"><div class="og-fields"></div><div class="og-report"></div></div></div>'+
   '<div class="og-foot"><div class="og-status" role="status"></div>'+btn('閉じる','data-action="close"')+
   btn('再計算','data-action="refresh"')+btn('作成','class="og-primary" id="organic-apply" disabled')+'</div>';
  document.body.append(d);
  const el=q=>d.querySelector(q),all=q=>[...d.querySelectorAll(q)];
  const status=el('.og-status'),apply=el('#organic-apply'),report=el('.og-report'),legend=el('.og-info');
  let view;
  try{view=organicView(el('.og-view'));}catch(e){d.remove();api.notify('プレビューを開始できません。'+e.message);return;}
  let timer,job,revision=0,busy=false,ready=false,last=null,reset=true,row=0;
  function cancel(){
   revision++;clearTimeout(timer);job?.abort();job=null;
  }
  function close(){
   if(active!==d)return;
   active=null;cancel();view.dispose();d.close();d.remove();
  }
  function message(text,error=false){status.dataset.error=String(error);status.textContent=text;}
  function lock(value){
   busy=value;el('.og-fields').inert=value;el('.og-tabs').inert=value;
   el('[data-action="refresh"]').disabled=value;apply.disabled=value||!ready;
  }
  function showRow(i){
   if(!last?.rows?.length)return;
   row=Math.min(i,last.rows.length-1);
   if(mode==='probe')view.probe(specs[mode],last.rows[row]);else view.highlight(last.rows[row]);
   for(const tr of report.querySelectorAll('tr[data-index]'))tr.classList.toggle('og-active',Number(tr.dataset.index)===row);
  }
  function display(data){
   const s=specs[mode];
   const outputs=mode==='audit'?s.targets.map(id=>({id,geometry:api.meshes.get(id)?.geometry})).filter(o=>o.geometry):data.outputs;
   view.show(outputs,reset);reset=false;last=data;
   report.innerHTML=results(mode,s,data,lookup);showRow(row);
   legend.textContent=data.info?.pitch?'格子間隔 約 '+fmt(data.info.pitch)+' mm  ・  '+data.info.faces+' 三角面':
    mode==='probe'?'支持面と棒の接触位置':mode==='audit'?'選択中の '+s.targets.length+' 部品':outputs.length+' 個のソリッド';
   ready=s.type==='organic';
   message(mode==='audit'&&!data.complete?'一部を確認できませんでした。結果を確認してください。':
    ready?'プレビューを更新しました。確定時に立体を検査します。':'検査結果を更新しました。モデルは変更されません。',mode==='audit'&&!data.complete);
  }
  async function run(commit){
   if(busy||!d.open||commit&&!ready)return;
   cancel();
   const rev=revision,controller=job=new AbortController();
   const isCurrent=()=>d.open&&rev===revision&&!controller.signal.aborted;
   const spec=structuredClone(specs[mode]);
   if(spec.type==='organic'){spec.id=id;if(!commit)spec.type='organicPreview';}
   lock(commit);
   try{
    if(api.getFeatures()!==original)throw Error('モデルが変更されました。開き直してください。');
    if((mode==='probe'||mode==='sizes')&&!spec.target)throw Error('先に対象の立体を作成してください。');
    if(mode==='merge'&&spec.targets.length<2)throw Error('つなぐ部品を2つ以上選んでください。');
    if(mode==='audit'&&spec.targets.length<2)throw Error('検査する部品を2つ以上選んでください。');
    message(commit?'ソリッドを作成しています…':'計算しています…');
    const data=await api.kernel.run(before,spec,{foreground:true,signal:controller.signal,timeout:120000,
     onProgress:p=>{if(isCurrent()&&p.stage)message(p.stage);}});
    if(!isCurrent())return;
    if(commit){await api.apply(spec,data,editing,original,isCurrent);close();return;}
    display(data);
   }catch(e){
    if(isCurrent()){
     if(!commit){view.show([]);reset=true;legend.textContent='入力を確認してください';}
     message(e.message||'計算を完了できませんでした。',true);
    }
   }finally{if(isCurrent()){job=null;lock(false);}}
  }
  function schedule(ms=310){
   cancel();ready=false;apply.disabled=true;last=null;report.replaceChildren();
   message('プレビューを更新中…');legend.textContent='再計算中';
   timer=setTimeout(()=>run(false),ms);
  }
  function render(reframe=true){
   for(const b of all('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===mode));
   el('.og-fields').innerHTML=fields(mode,specs[mode],bodies,editing);
   apply.hidden=specs[mode].type!=='organic';apply.textContent=editing?'更新':'作成';
   if(reframe){el('.og-edit').scrollTop=0;reset=true;row=0;view.show([]);}
   schedule(0);
  }
  d.addEventListener('input',event=>{
   if(busy)return;
   const t=event.target,s=specs[mode],{key,body}=t.dataset;
   if(body){
    s.targets=all('input[data-body]:checked').map(c=>c.dataset.body);reset=true;
   }else if(key){
    const path=key.split('.'),name=path.pop(),item=path.reduce((v,k)=>v[k],s);
    item[name]=t.type==='checkbox'?t.checked:key==='square'?t.value==='true':t.type==='number'?num(t.value):
     ['sizes','diameters','clearances'].includes(key)?list(t.value):t.value;
    if(['target','sizes','clearances','gap','diameter','depth'].includes(key))reset=true;
   }else return;
   schedule();
  });
  d.addEventListener('click',event=>{
   const button=event.target.closest('button');if(!button)return;
   const {action,tab,frame,show,preset,add,remove,clear}=button.dataset,s=specs[mode];
   if(action==='close')return close();
   if(frame)return view.frame(frame);
   if(busy)return;
   if(button===apply)return run(true);
   if(action==='refresh')return schedule(0);
   if(action==='boss'){close();api.openBoss();return;}
   if(show!=null)return showRow(Number(show));
   if(tab){mode=tab;render();return;}
   if(preset){
    specs.shape={...organicPreset(preset),detail:s.detail,targets:s.targets,keep:s.keep};render();return;
   }
   if(add){
    const p=s.points.at(-1)||s.blobs.at(-1)||[0,0,7,14],x=Number(p[0])||0;
    if(add==='points'){
     if(s.points.length>=32)return message('中心線は32点までです。',true);
     if(!s.points.length)s.points.push(p.slice(0,4));
     s.points.push([x+10,...p.slice(1,4)]);
    }else{
     if(s.blobs.length>=20)return message('楕円体は20個までです。',true);
     const b=s.blobs.at(-1)||p;
     s.blobs.push([b[0]+(s.blobs.length?b[3]*.38:0),b[1],b[2],14,14,14]);
    }
    reset=true;
   }else if(remove){
    const [key,index]=remove.split('.');s[key].splice(Number(index),1);
   }else if(clear)s[clear]=[];else return;
   render(false);
  });
  d.addEventListener('cancel',e=>{e.preventDefault();close();});d.addEventListener('close',close);
  active=d;d.showModal();render();
 }
 return {open,close:()=>active?.close()};
}
