import {editCanvas} from './organic-canvas.js';
import {firstHandle,currentRow,partner,changeRow,resized,symmetry,insertAt,extend,addBlob,erase} from './organic-edit.js';
import {draftMesh} from './organic-lattice.js';
import {organicProfile,organicPreset} from './organic-profile.js';
import {organicView} from './organic-view.js';
import {organicStyle} from './organic-style.js';

const tabs={shape:'曲線・ふくらみ',merge:'なめらか結合',fit:'はめ合い',sizes:'サイズ展開',probe:'接触位置',audit:'干渉検査'};
const presetNames={tail:'しっぽ',ear:'耳',limb:'手足',torso:'胴体',u:'U字',grip:'グリップ',body:'頭と胴',formula:'数式'};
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
const presetArt={
 tail:'M5 18 Q10 4 23 13 Q36 21 39 4 Q42 23 25 19 Q13 14 9 22 Q3 25 5 18Z',
 ear:'M8 23 Q7 16 20 2 Q23 0 26 3 Q38 16 37 23Z M15 19 H30 L23 8Z',
 limb:'M15 2 H28 Q29 9 26 15 Q35 16 36 21 Q36 24 32 24 H16 Q11 24 14 16Z',
 torso:'M3 14 Q3 3 14 3 C22 3 23 5 31 3 C46 0 47 24 32 24 C22 23 20 21 13 23 Q3 23 3 14Z',
 u:'M6 20 V12 Q6 2 16 2 H29 Q39 2 39 12 V20 A3.5 3.5 0 0 1 32 20 V12 Q32 8 28 8 H17 Q13 8 13 12 V20 A3.5 3.5 0 0 1 6 20Z',
 grip:'M5 6 Q12 10 20 6 Q24 5 29 7 Q35 9 40 6 Q45 5 43 14 Q44 23 39 21 Q33 18 26 21 Q20 23 13 20 Q9 19 5 21 Q1 22 2 13 Q1 5 5 6Z',
 body:'M2 15 C2 6 16 4 23 9 Q31 -2 39 8 Q45 11 42 16 Q37 22 27 20 C17 25 2 25 2 15Z',
 formula:'M1 14 C9 -6 16 3 22 11 S32 27 42 8 L44 12 C35 31 26 25 20 16 S9 2 3 18Z'
};
function slider(label,name,value,max,step=.1,unit='mm'){
 return '<label class="og-slider"><span>'+label+'<output data-read="'+name+'">'+fmt(value)+' '+unit+'</output></span>'+
  '<input aria-label="'+label+'" data-adjust="'+name+'" type="range" min="'+(name==='diameter'?.2:0)+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>';
}
const actionBtn=(action,label,extra='')=>btn(label,'data-direct="'+action+'" '+extra);
function parameters(s,sel,expanded){
 const presets='<div class="og-presets">'+Object.entries(presetNames).map(([k,n])=>
  '<button type="button" data-preset="'+k+'" title="'+n+'から作り直す"><svg width="44" height="26" viewBox="0 0 46 26" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+presetArt[k]+'"/></svg>'+n+'</button>').join('')+'</div>';
 const row=currentRow(s,sel);
 const points=s.equations?grid(s.equations.map((q,i)=>field(['X(t)','Y(t)','Z(t)','直径(t)'][i],'equations.'+i,q,'text')).join(''))+
  hint('t は 0〜1。pi、四則演算、sin・cos・tan（ラジアン）・abs・sqrt・exp が使えます。例　6+8*sin(pi*t)'):
  (s.points.length?coordinates('points',s.points):'')+
  '<div class="og-flex">'+btn(s.points.length?'＋ 末尾に点を追加':'＋ 中心線を追加','data-add="points"')+
  (s.points.length?btn('中心線を消す','data-clear="points"'):'')+'</div>';
 const numbers='<details class="og-values"'+(expanded||s.equations?' open':'')+'><summary>'+
  (s.equations?'数式と寸法':'数値で編集')+'</summary>'+points+(s.blobs.length?'<b>楕円体</b>'+coordinates('blobs',s.blobs):'')+
  (s.points.length>2?field('曲がりの丸み（%）','percent',(s.roundness??1)*100):'')+
  field('なじませ幅（mm）','blend',s.blend)+'</details>';
 const tools=(!s.equations?'<div class="og-flex og-command">'+actionBtn('add','＋ 点を追加')+actionBtn('blob','＋ 楕円体')+
  actionBtn('erase','削除',row?'':'disabled')+'</div>'+
  '<label class="og-check og-sym" title="選んだ側に合わせて反対側を作り直します"><input type="checkbox" data-mirror '+(s.symmetric?'checked':'')+'>左右対称<span>X = 0</span></label>':'');
 const tune='<div data-selection></div>'+tools+
  (!s.equations&&s.points.length>2?slider('曲がりの丸み','round',(s.roundness??1)*100,100,1,'%'):'')+
  (s.blobs.length||s.targets.length?slider('なじませ幅','blend',s.blend,Math.max(15,s.blend)):'')+
  '<div class="og-detail">'+select('仕上げの細かさ','detail',[['draft','粗い'],['normal','標準'],['fine','細かい']],s.detail)+'</div>';
 return section('形を選ぶ',presets)+section(s.equations?'数式で作る':'形を調整',tune+numbers);
}
function directTools(){
 return '<div class="og-direct" role="group" aria-label="立体を編集">'+actionBtn('edit','点を動かす')+actionBtn('sketch','線を描く','title="ひと筆で今の中心線とふくらみを描き直す（元に戻せます）"')+
   actionBtn('guides','ガイド','title="制御点とリングを表示・非表示"')+
   actionBtn('undo','↶','aria-label="元に戻す" title="元に戻す（Ctrl+Z）"')+
   actionBtn('redo','↷','aria-label="やり直す" title="やり直す（Ctrl+Y）"')+'</div>';
}
function fields(mode,s,bodies,editing,sel,expanded){
 const choices=bodies.filter(b=>!b.imported),empty=hint('対象にできるソリッドがありません。先に立体を作成してください。');
 const target=choices.length?select('部品','target',choices.map(b=>[b.id,b.name]),s.target):empty;
 const multi=choices.length&&s.targets?'<div class="og-list">'+choices.map(b=>'<label class="og-check"><input type="checkbox" data-body="'+esc(b.id)+'" '+(s.targets.includes(b.id)?'checked':'')+'>'+esc(b.name)+'</label>').join('')+'</div>':empty;
 const profile=select('断面','square',[['false','丸'],['true','角']],String(s.square));
 if(mode==='shape'||mode==='merge'){
  const include=mode==='merge'||choices.length;
  return (mode==='shape'?parameters(s,sel,expanded):'')+
   (include?section(mode==='merge'?'つなぐ部品を2つ以上選択':'一緒につなぐ部品（任意）',multi+check('元の部品も残す','keep',s.keep)):'')+
   (mode==='shape'?'':section('つながりと仕上げ',slider('なじませ幅','blend',s.blend,Math.max(15,s.blend))+grid(field('なじませ幅（mm）','blend',s.blend)+select('細かさ','detail',[['draft','粗い'],['normal','標準'],['fine','細かい']],s.detail))+
   hint('幅を大きくすると重なりが滑らかになります。三角面で近似するため、細い突起や穴が消える場合があります。精密な穴は造形後にあけてください。')));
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
    [['iso','立体'],['top','上面'],['front','正面'],['side','右面']].map(([k,n])=>btn(n,'data-frame="'+k+'"')).join('')+'</div>'+
    directTools()+'<div class="og-legend"><span class="og-info">プレビュー</span><span class="og-instruction"></span></div></div>'+
    '<div class="og-edit"><div class="og-fields"></div><div class="og-report"></div></div></div>'+
   '<div class="og-foot"><div class="og-status" role="status"></div>'+btn('閉じる','data-action="close"')+
   btn('再計算','data-action="refresh"')+btn('作成','class="og-primary" id="organic-apply" disabled')+'</div>';
  document.body.append(d);
  const el=q=>d.querySelector(q),all=q=>[...d.querySelectorAll(q)];
  const status=el('.og-status'),apply=el('#organic-apply'),report=el('.og-report'),legend=el('.og-info');
  let view;
  try{view=organicView(el('.og-view'));}catch(e){d.remove();api.notify('プレビューを開始できません。'+e.message);return;}
  let timer,job,revision=0,busy=false,ready=false,last=null,reset=true,row=0;
  let sel=firstHandle(specs.shape),drawing=false,guides=true,expanded=false,raf=0;
  let pending=null,groupKey='',groupTime=0,orientation='iso';
  const undo=[],redo=[];
  function state(){return {s:mode==='shape'?specs.shape:null,sel,draw:drawing,guides,busy};}
  function snapshot(){return {s:structuredClone(specs.shape),sel:sel&&{...sel}};}
  function remember(prev,key=''){
   const stamp=performance.now();
   if(!key||key!==groupKey||stamp-groupTime>600){
    undo.push(prev);if(undo.length>60)undo.shift();
   }
   redo.length=0;groupKey=key;groupTime=stamp;
  }
  function restore(prev){
   specs.shape=prev.s;sel=prev.sel;drawing=false;guides=true;
   groupKey='';render(false);
  }
  function step(back){
   const queue=back?undo:redo;
   if(!queue.length||handles.dragging())return;
   (back?redo:undo).push(snapshot());restore(queue.pop());
  }
  function operation(change,reframe=false){
   const prev=snapshot();
   try{change(specs.shape);remember(prev);drawing=false;guides=true;render(reframe);}
   catch(e){specs.shape=prev.s;sel=prev.sel;sync();message(e.message,true);}
  }
  function sync(){
   const s=specs.shape;
   const shape=mode==='shape';
   const bar=el('.og-direct');
   bar.hidden=!shape;
   const tip=el('.og-instruction');
   tip.textContent=!shape?'余白をドラッグで回転 ・ ホイールでズーム':
    drawing?(s.symmetric?'中央の紫線から片側へ描く ・ Esc で取消':'ドラッグで中心線を描き直す ・ Esc で取消'):
    !guides||s.equations?'余白をドラッグで回転 ・ ホイールでズーム':
    '点をドラッグで移動 ・ 輪かホイールで太さを変更 ・ 線をダブルクリックで点を追加';
   if(shape){
    for(const [a,v] of [['edit',guides&&!drawing&&!s.equations],['sketch',drawing],['guides',guides]]){
     const b=el('[data-direct="'+a+'"]');b.setAttribute('aria-pressed',String(v));
     b.disabled=!!s.equations&&a!=='sketch';
    }
    el('[data-direct="undo"]').disabled=!undo.length;
    el('[data-direct="redo"]').disabled=!redo.length;
    const sym=el('[data-mirror]');if(sym)sym.checked=!!s.symmetric;
    const holder=el('[data-selection]'),r=currentRow(s,sel);
    if(holder){
     const tag=r?(sel.kind==='points'?'制御点 ':'楕円体 ')+(sel.i+1)+' / '+s[sel.kind].length:'';
     if(holder.dataset.tag!==tag){
      holder.dataset.tag=tag;
      holder.innerHTML=!r?'':'<div class="og-selection">'+actionBtn('prev','‹','aria-label="前の点"')+
        '<strong>'+tag+'</strong>'+actionBtn('next','›','aria-label="次の点"')+
        '<span data-coords></span></div>'+slider(sel.kind==='points'?'選択した点の太さ':'楕円体の幅（比率固定）','diameter',r[3],Math.max(40,Math.ceil((r[3]||1)*1.5)));
     }
     if(r)el('[data-coords]').textContent=['X','Y','Z'].map((k,i)=>k+' '+fmt(r[i])).join('    ');
    }
    for(const t of all('[data-adjust]')){
     const k=t.dataset.adjust,v=k==='round'?(s.roundness??1)*100:k==='blend'?s.blend:r?.[3];
     if(Number.isFinite(v)){
      if(v>Number(t.max))t.max=Math.ceil(v*1.25);
      t.value=v;
     }
     el('[data-read="'+k+'"]').textContent=fmt(v)+(k==='round'?' %':' mm');
    }
    for(const t of all('input[data-key]')){
     const k=t.dataset.key;if(t===document.activeElement||t.type==='checkbox'||t.type==='text')continue;
     const v=k==='percent'?(s.roundness??1)*100:k.split('.').reduce((p,i)=>p?.[i],s);
     if(Number.isFinite(v))t.value=v;
    }
    for(const tr of all('.og-values tr')){
     const key=tr.querySelector('input[data-key]')?.dataset.key;
     tr.classList.toggle('og-selected',!!sel&&!!key?.startsWith(sel.kind+'.'+sel.i+'.'));
    }
   }
   handles.sync();
  }
  function draft(){
   if(mode!=='shape'||raf)return;
   raf=requestAnimationFrame(()=>{
    raf=0;
    if(mode!=='shape'||!d.open||busy)return;
    try{
     const s=specs.shape,mesh=draftMesh(organicProfile(s));
     if(mesh){
      const refs=s.targets.map(k=>api.meshes.get(k)?.geometry).filter(Boolean).map(geometry=>({geometry}));
      view.show([mesh,...refs],reset);reset=false;
      legend.textContent=refs.length?'操作中 ・ 結合は操作後に計算':'操作中のプレビュー';
     }
    }catch{/* The full validation reports invalid or incomplete input. */}
   });
  }
  function pause(){
   cancel();ready=false;apply.disabled=true;last=null;report.replaceChildren();
   message('操作中…');draft();
  }
  function pick(h){sel=h;guides=true;sync();}
  const handles=editCanvas(view,{
   state,
   begin(h){pending=snapshot();if(h)pick(h);},
   move(h,v){changeRow(specs.shape,h,v);pause();sync();},
   ink(points){
    const s=specs.shape;
    delete s.equations;s.points=points;s.blobs=[];sel={kind:'points',i:points.length-1};
    pause();
   },
   finish(aborted,changed,ink){
    const prev=pending;pending=null;
    if(!prev)return;
    if(aborted){restore(prev);if(ink)message('描く前の形に戻しました。');return;}
    if(!changed)return;
    remember(prev);drawing=false;
    if(ink)render(false);else{sync();schedule(40);}
   },
   wheel(h,row){
    remember(snapshot(),'wheel.'+h.kind+h.i);
    sel=h;changeRow(specs.shape,h,row);sync();schedule(190);draft();
   },
   insert(i,row){operation(s=>{sel=insertAt(s,i,row);});}
  });
  function direct(action){
   if(handles.dragging()||mode!=='shape')return;
   const s=specs.shape;
   if(action==='undo'||action==='redo')return step(action==='undo');
   if(action==='edit'||action==='guides'||action==='sketch'){
    drawing=action==='sketch'&&!drawing;
    guides=action==='guides'?!guides:true;
    if(drawing){orientation='top';view.frame(orientation);}
    sync();return;
   }
   if(action==='erase')return operation(s=>{sel=erase(s,sel);});
   if(action==='blob')return operation(s=>{sel=addBlob(s,sel);});
   if(action==='add')return operation(s=>{
    if(sel?.kind==='points'&&sel.i>0&&sel.i<s.points.length-1){
     const path=organicProfile(s).path;
     const v=path[Math.round((sel.i+.5)*(path.length-1)/(s.points.length-1))];
     sel=insertAt(s,sel.i+1,v);
    }else sel=extend(s,sel?.kind==='points'&&sel.i===0);
   });
   if(action==='next'||action==='prev'){
    const seq=['points','blobs'].flatMap(kind=>s[kind].map((_,i)=>({kind,i})));
    const at=seq.findIndex(h=>h.kind===sel?.kind&&h.i===sel?.i);
    if(seq.length)pick(seq[(at+seq.length+(action==='prev'?-1:1))%seq.length]);
   }
  }
  function cancel(){
   cancelAnimationFrame(raf);raf=0;
   revision++;clearTimeout(timer);job?.abort();job=null;
  }
  function close(){
   if(active!==d)return;
   active=null;window.removeEventListener('keydown',keys,true);cancel();handles.dispose();view.dispose();d.close();d.remove();
  }
  function message(text,error=false){status.dataset.error=String(error);status.textContent=text;}
  function lock(value){
   busy=value;el('.og-direct').inert=value;el('.og-fields').inert=value;el('.og-tabs').inert=value;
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
     if(!commit){if(mode!=='shape')view.show([]);reset=true;legend.textContent='入力を確認してください';}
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
   const y=el('.og-edit').scrollTop;
   for(const b of all('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===mode));
   el('.og-fields').innerHTML=fields(mode,specs[mode],bodies,editing,sel,expanded);
   sync();if(!reframe)el('.og-edit').scrollTop=y;
   apply.hidden=specs[mode].type!=='organic';apply.textContent=editing?'更新':'作成';
   if(reframe){el('.og-edit').scrollTop=0;reset=true;row=0;view.show([]);}
   schedule(mode==='shape'?35:0);if(mode==='shape')draft();
  }
  d.addEventListener('toggle',event=>{
   if(event.target.matches('.og-values')&&event.target.isConnected&&!specs.shape.equations)expanded=event.target.open;
  },true);
  d.addEventListener('focusin',event=>{
   const a=event.target.dataset.key?.split('.');
   if(mode==='shape'&&a?.length===3)pick({kind:a[0],i:Number(a[1])});
  });
  d.addEventListener('input',event=>{
   if(busy)return;
   const t=event.target,s=specs[mode],{key,body,adjust}=t.dataset;
   if(t.hasAttribute('data-mirror'))return operation(o=>symmetry(o,sel,t.checked));
   if(!key&&!body&&!adjust)return;
   if(mode==='shape')remember(snapshot(),key||adjust||'');
   if(adjust){
    if(adjust==='diameter')changeRow(s,sel,resized(currentRow(s,sel),+t.value));
    else if(adjust==='round')s.roundness=+t.value/100;
    else s.blend=+t.value;
   }else if(body){
    s.targets=all('input[data-body]:checked').map(c=>c.dataset.body);reset=true;
    if(mode==='shape'){render(false);return;}
   }else if(key){
    const path=key.split('.'),name=path.pop(),item=path.reduce((v,k)=>v[k],s);
    const v=t.type==='checkbox'?t.checked:key==='square'?t.value==='true':t.type==='number'?num(t.value):
     ['sizes','diameters','clearances'].includes(key)?list(t.value):t.value;
    if(path.length===2&&mode==='shape'){
     const h={kind:path[0],i:+path[1]},copy=item.slice();copy[name]=v;
     sel=h;
     if(s.symmetric){
      const mate=partner(s,h);changeRow(s,h,copy);
      if(mate===h.i&&name==='0')t.value=0;
     }else item[name]=v;
    }else if(key==='percent')s.roundness=v/100;
    else item[name]=v;
    if(['target','sizes','clearances','gap','diameter','depth'].includes(key))reset=true;
   }
   schedule(adjust?210:310);
   if(mode==='shape'){sync();draft();}
   if(mode==='merge'&&(adjust==='blend'||key==='blend')){
    el('[data-read="blend"]').textContent=fmt(s.blend)+' mm';
    if(adjust)el('[data-key="blend"]').value=s.blend;
    else el('[data-adjust="blend"]').value=s.blend;
   }
  });
  d.addEventListener('click',event=>{
   const button=event.target.closest('button');if(!button)return;
   const {action,tab,frame,show,preset,add,remove,clear,direct:cmd}=button.dataset,s=specs[mode];
   if(action==='close')return close();
   if(unavailable())return;
   if(frame){orientation=frame;view.frame(frame);return;}
   if(cmd)return direct(cmd);
   if(button===apply)return run(true);
   if(action==='refresh')return schedule(0);
   if(action==='boss'){close();api.openBoss();return;}
   if(show!=null)return showRow(Number(show));
   if(tab){mode=tab;drawing=false;render();return;}
   if(preset)return operation(()=>{
    specs.shape={...organicPreset(preset),detail:s.detail,targets:s.targets,keep:s.keep};
    sel=firstHandle(specs.shape);expanded=false;orientation='iso';
   },true);
   if(add)return operation(()=>{sel=extend(s);});
   if(remove)return operation(()=>{
    const [kind,index]=remove.split('.');sel=erase(s,{kind,i:+index});
   });
   if(clear)return operation(()=>{
    if(!s.blobs.length)throw Error('楕円体を追加してから中心線を消してください。');
    s.points=[];sel=firstHandle(s);
   });
  });
  function unavailable(){return busy||handles.dragging();}
  function keys(event){
   if(!d.open||mode!=='shape'||event.isComposing)return;
   const k=event.key.toLowerCase();
   if(k==='escape'&&(drawing||handles.dragging())){
    event.stopImmediatePropagation();event.preventDefault();
    handles.cancel();drawing=false;sync();return;
   }
   if(event.target.closest('input:not([type=range]),select,textarea'))return;
   if((event.ctrlKey||event.metaKey)&&['z','y'].includes(k)){
    event.preventDefault();event.stopImmediatePropagation();
    if(!unavailable())step(k==='z'&&!event.shiftKey);
   }
   if(!event.repeat&&['delete','backspace'].includes(k)){
    event.preventDefault();event.stopImmediatePropagation();if(!unavailable()&&guides&&!drawing)direct('erase');
   }
  }
  window.addEventListener('keydown',keys,true);
  d.addEventListener('cancel',e=>{e.preventDefault();close();});d.addEventListener('close',close);
  active=d;d.showModal();render();
 }
 return {open,close:()=>active?.close()};
}
