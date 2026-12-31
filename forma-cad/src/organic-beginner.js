import {quickHints,checks} from './organic-clay-palette.js';
import {animalNames,bird} from './organic-animals.js';
import {poseAvailable,poseNames} from './organic-quick-pose.js';
import {targetNames,targetRanges} from './organic-target-controls.js';
import {hasExpression} from './organic-expression-print.js';
import {diagnosticPanel} from './organic-preflight.js';
import {proportion,resizeOrganic} from './organic-proportions.js';
import {organicProfile} from './organic-profile.js';
import {faceState} from './organic-face.js';

const key='forma.organic.beginner.v1';
// Explicit preferences take priority. Keep the original workspace for people
// who already chose a guided route, including “all”.
export function beginnerStart(mode,editing=false){
 if(mode!=='shape')return false;
 try{
  const pick=localStorage.getItem(key);
  if(pick==='easy'||pick==='full')return pick==='easy';
  if(localStorage.getItem('forma.organic.guide.v1')!==null)return false;
 }catch{/* A private session can still use both workspaces. */}
 return !editing;
}
export function rememberBeginner(on){
 try{localStorage.setItem(key,on?'easy':'full');}catch{}
}
export function previewSize(outputs){
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(const mesh of outputs||[]){
  const p=mesh.vertices;
  if(!p?.length||p.length%3)return null;
  for(let i=0;i<p.length;i+=3)for(let j=0;j<3;j++){
   const x=p[i+j];lo[j]=Math.min(x,lo[j]);hi[j]=Math.max(x,hi[j]);
  }
 }
 const dims=hi.map((v,i)=>v-lo[i]);
 return dims.every(n=>Number.isFinite(n)&&n>0)?dims:null;
}
export function canScale(s){
 return s.mode==='shape'&&!s.targets?.length&&!s.equations&&!s.locks?.length&&
  !!(s.pillow||s.meshSource||s.outlines||s.points?.length||s.blobs?.length||s.branches?.length);
}
function pathOnly(s){
 return canScale(s)&&!s.outlines&&!s.blobs?.length&&!s.branches?.length&&s.points?.length>2&&!s.pointSections;
}
export function simpleControls(s){
 if(!canScale(s))return [];
 const doll=s.figureGuide==='stance',cub=s.figureGuide==='cub';
 if((cub||doll)&&s.blobs?.length>= (doll?5:6)&&s.branches?.[1]?.points?.length){
  return [['head','頭の大きさ'],[doll?'legs':'belly',doll?'脚の長さ':'おなかの丸み']].map(([id,label])=>{
   const value=s.proportions?.[id]??100;
   return [id,label,value,Math.min(value,85),Math.max(value,120),1,'%'];
  });
 }
 if(!pathOnly(s))return [];
 const max=Math.max(...s.points.map(p=>p[3])),rounded=Math.round((s.roundness??1)*100);
 return [['width','一番太い部分',+max.toFixed(2),Math.min(4,max),Math.max(42,Math.ceil(max)),.1,'mm'],
  ['round','曲がりの丸み',rounded,0,100,1,'%']];
}
export function adjustSimple(s,key,value){
 const control=simpleControls(s).find(c=>c[0]===key);
 if(!control||!Number.isFinite(value)||value<control[3]||value>control[4])throw Error('スライダーの範囲内で調整してください。');
 if(key==='width'){
  const k=value/Math.max(...s.points.map(p=>p[3]));
  for(const p of s.points)p[3]*=k;
 }else if(key==='round')s.roundness=value/100;
 else return proportion(s,key,value);
 organicProfile(s);
}
export function setPreviewSize(s,dims,axis,mm){
 const length=dims?.[axis];
 if(!canScale(s)||!(length>0))throw Error('大きさを変更できません。');
 if(!(mm>0)||!Number.isFinite(mm)||mm<length*.25||mm>4*length)
  throw Error('今回は '+(Math.ceil(length*2.5)/10)+'〜'+(Math.floor(length*40)/10)+' mm の間で指定してください。');
 resizeOrganic(s,mm/length,true);
}
const button=(op,text,attrs='')=>'<button type="button" data-beginner="'+op+'" '+attrs+'>'+text+'</button>';
const svg=inner=>'<svg aria-hidden="true" viewBox="0 0 104 76" width="104" height="76">'+inner+'</svg>';
function animalArt(k){
 const [base,belly,dark]={
  rabbit:['#e9d4bb','#ffefda','#b35e53'],dog:['#c18b55','#ffddaf','#68402c'],
  cat:['#d97b37','#ffe1b0','#703920'],kakapo:['#739334','#d1e289','#42552a'],
  penguin:['#2c4059','#f2f9fc','#203149']
 }[k];
 const wings=k==='kakapo'||k==='penguin';
 return svg('<ellipse cx="52" cy="69" rx="26" ry="3" fill="#d5e4e8"/>'+
  '<g fill="'+base+'"><ellipse cx="52" cy="48" rx="20" ry="21"/><ellipse cx="52" cy="52" rx="13" ry="14" fill="'+belly+'"/>'+
  (wings?'<path d="M37 36Q23 39 24 58Q35 57 39 46M67 36Q82 39 80 58Q69 57 65 46" fill="'+dark+'"/>':'')+
  '<g fill="'+(wings?'#efaa39':base)+'"><ellipse cx="41" cy="65" rx="9" ry="5"/><ellipse cx="63" cy="65" rx="9" ry="5"/></g>'+
  (k==='rabbit'?'<ellipse cx="41" cy="16" rx="6" ry="15" transform="rotate(-9 41 16)"/><ellipse cx="63" cy="16" rx="6" ry="15" transform="rotate(9 63 16)"/><path d="M40 8L42 20M64 8L62 20" stroke-linecap="round" stroke="#d98879" stroke-width="4"/>':'')+
  (k==='cat'?'<path d="M30 30L32 7L49 18H55L72 7L74 30Z"/><path fill="#f0a38a" d="M34 23V13L42 19M70 23V13L62 19"/>':'')+
  '<ellipse cx="52" cy="32" rx="23" ry="17"/>'+
  (k==='dog'?'<path fill="'+dark+'" d="M33 21C20 22 20 50 30 46Q35 42 36 23M71 21C84 22 84 50 74 46Q69 42 68 23"/>':'')+
  (wings?'<g fill="'+belly+'"><ellipse cx="43" cy="34" rx="10" ry="11"/><ellipse cx="61" cy="34" rx="10" ry="11"/></g><path d="M44 35Q52 30 60 35L52 44Z" fill="#f3aa3f"/>':
   '<ellipse cx="52" cy="39" rx="11" ry="7" fill="'+belly+'"/><path d="M48 36Q52 34 56 36L52 40Z" fill="'+(k==='dog'?dark:'#bc635d')+'"/><path d="M48 41Q50 43 52 40Q54 43 56 41" fill="none" stroke="#593c37"/>')+
  '<g fill="#282131"><circle cx="42" cy="32" r="2.7"/><circle cx="62" cy="32" r="2.7"/></g>'+
  (k==='kakapo'?'<path d="M45 52L49 54M55 54L59 52M46 58L50 60M54 60L58 58" stroke="'+base+'" stroke-width="2" stroke-linecap="round"/>':'')+'</g>');
}
export const sampleArt={
 ...Object.fromEntries(Object.keys(animalNames).map(k=>[k,animalArt(k)])),
 cub:svg('<g fill="#a9613c"><circle cx="32" cy="17" r="10"/><circle cx="72" cy="17" r="10"/><ellipse cx="52" cy="51" rx="19" ry="18"/><path stroke="#a9613c" stroke-width="11" stroke-linecap="round" d="m41 41-13 10m35-10 13 10"/></g>'+
  '<g fill="#ffcca1"><circle cx="32" cy="17" r="5"/><circle cx="72" cy="17" r="5"/><ellipse cx="52" cy="53" rx="11" ry="12"/></g>'+
  '<g fill="#c9824c"><ellipse cx="52" cy="28" rx="25" ry="19"/><ellipse cx="38" cy="63" rx="9" ry="7"/><ellipse cx="66" cy="63" rx="9" ry="7"/></g>'+
  '<ellipse cx="52" cy="34" rx="10" ry="8" fill="#ffe0b2"/><g fill="#362535"><circle cx="42" cy="26" r="2.6"/><circle cx="62" cy="26" r="2.6"/><ellipse cx="52" cy="32" rx="4" ry="3"/></g><path stroke="#493134" stroke-linecap="round" fill="none" d="M52 34V36M47 36q2 4 5 0 3 4 5 0"/>'),
 doll:svg('<circle cx="52" cy="13" r="9" fill="#427392"/><path d="M42 24Q52 20 62 24L59 44H45Z" fill="#325574"/><g stroke="#467fa0" stroke-linecap="round" stroke-width="9" fill="none"><path d="m44 27-15 0-13 1m44-1 15 0 13 1M48 43l-4 22m12-22 4 22"/></g><g fill="#93c5d8"><circle cx="29" cy="27" r="4"/><circle cx="75" cy="27" r="4"/><circle cx="46" cy="54" r="4"/><circle cx="58" cy="54" r="4"/></g>'),
 tail:svg('<path fill="#aa6c24" d="M18 59C33 26 58 62 80 43Q95 30 76 14Q69 9 71 17C83 40 66 38 52 32Q27 22 13 42Q7 53 18 59Z"/><path fill="#e8a445" d="M16 55C34 24 56 60 78 41Q89 29 76 14Q69 9 71 17C83 40 66 38 52 32Q27 22 13 42Q8 51 16 55Z"/><path fill="#ffe0a3" d="M70 14Q70 9 76 14Q85 22 82 31L73 27Z"/>'),
 grip:svg('<g transform="rotate(-19 52 38)"><path d="M16 26C26 20 31 29 42 26Q52 22 62 26C73 29 78 20 88 26Q98 39 88 51C78 57 73 48 62 51Q52 55 42 51C31 48 26 57 16 51Q6 39 16 26Z" fill="#33766f"/><path d="M18 32C28 26 31 36 42 32Q52 28 62 32C73 36 78 26 86 32" stroke="#84bfb2" stroke-width="5" stroke-linecap="round" fill="none"/></g>')
};
const samples={cub:['こぐま','表情をつける'],rabbit:['うさぎ','長い耳'],cat:['ねこ','三角の耳'],dog:['いぬ','垂れ耳'],kakapo:['カカポ','丸い翼'],penguin:['ペンギン','くちばし'],doll:['人形','体型を変える'],tail:['しっぽ','カーブをつくる'],grip:['グリップ','太さを変える']};
export const beginnerSwitch=button('switch','かんたん','hidden');
export const beginnerSteps='<div class="og-steps" role="group" aria-label="かんたん造形の手順" hidden>'+
 ['形を選ぶ','形を整える','確認して作成'].map((label,i)=>button('step-'+(i+1),'<span>'+(i+1)+'</span>'+label)).join('')+'</div>';
export const beginnerFooter=button('back','前へ','hidden')+button('next','次へ','class="og-primary" hidden');
export function samplePanel(picked,canUseSource,name,pending,editing,sources=''){
 const choices=Object.entries(samples).map(([id,[label,info]])=>button('sample-'+id,sampleArt[id]+'<strong>'+label+'</strong><small>'+info+'</small>','aria-pressed="'+(id===picked)+'"')).join('');
 return '<h2>どんな形から始めますか？</h2><p>絵を押すと立体で確認できます。</p>'+
  '<div class="og-samples">'+choices+'</div>'+
  (sources?'<label class="og-source">使いたい部品<select data-beginner-source>'+sources+'</select></label>':'')+
  (canUseSource?button('sample-source','今の部品を使う <span>'+name+'</span>','class="og-use" aria-pressed="'+(picked==='source')+'"'):'')+
  (pending?'<div class="og-question" role="alert">「'+(samples[pending]?.[0]||name)+'」に替えると、今の調整がリセットされます。<div>'+button('cancel','今の形を残す')+button('confirm','形を替える')+'</div></div>':
  '<p class="og-note">'+(picked==='source'?'元の部品を残して、別の立体として加工します。':editing?'履歴の形で続けられます。作例を選ぶと作り直せます。':picked?'「形を整える」で次に進みます。ブラシは使わずに仕上げても大丈夫です。':'今の形で続けるには「形を整える」を押します。')+'</p>')+
  '<div class="og-links">'+button('photo','写真を下絵にする ↗')+button('more','他の作例を見る ↗')+'</div>';
}

const presetBrush={grab:'つまみたいところから、動かしたい方向へドラッグします。',inflate:'ふくらませたいところを軽くなぞります。',deflate:'へこませたいところを軽くなぞります。',smooth:'角やでこぼこの上を短くなぞります。'};
export function brushTip(brush){
 return presetBrush[brush]||quickHints[brush]||'余白をドラッグで回転 ・ ホイールで拡大縮小';
}
function range([id,name,value,min,max,step,unit]){
 return '<label class="og-slider"><span>'+name+'<output>'+Number(Number(value).toFixed(2))+' '+unit+'</output></span>'+
 '<input aria-label="'+name+'" data-beginner-range="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'" data-unit="'+unit+'"></label>';
}
function chooseTarget(s,part){
 const choices=Object.entries(targetNames(s)),direct=/^(branch|blobs|points)-\d+$/.test(part);
 if(!choices.length&&!direct)return '';
 return '<label class="og-pick">調整する部分<select aria-label="調整する部分" data-beginner-part><option value="">全体</option>'+
  (direct?'<option value="'+part+'" selected>選んだ部分</option>':'')+
  choices.map(([id,title])=>'<option value="'+id+'" '+(id===part?'selected':'')+'>'+title+'</option>').join('')+'</select></label>';
}
function posesPanel(s){
 if(!poseAvailable(s))return '';
 const pose=s.quickPose?.name??'stand';
 return '<div class="og-adjust"><b>ポーズ</b><div class="og-choices og-pose">'+
  Object.entries(poseNames).map(([id,name])=>button('pose-'+id,bird(s)?name.replace('両手','両翼').replace('手を','翼を'):name,'aria-pressed="'+(pose===id)+'" data-preview-required')).join('')+'</div></div>';
}
const toggle=(id,name,on,attr='')=>'<label class="og-setting"><input data-beginner-setting="'+id+'" type="checkbox" '+(on?'checked ':'')+attr+'>'+name+'</label>';
export function tunePanel(s,t,changed,part='',which='both',partTools=''){
 const controls=part?targetRanges(s,part,which):simpleControls(s);
 const face=faceState(s).eyes.length;
 const brush=t.brush;
 return '<h2>形を調整しましょう</h2>'+
  (controls.length||part?'<p>'+(brush?'ブラシを終了すると、立体を押して部位を選べます。':'立体の変えたい部分をクリックして、その部分か丸いつまみをドラッグします。')+'</p>':'')+
  chooseTarget(s,part)+partTools+controls.map(range).join('')+
  (face?'<div class="og-adjust"><b>表情</b><div class="og-choices">'+
   [['smile','笑顔'],['sleep','眠り顔'],['angry','怒り顔'],['neutral','ふつう']].map(([id,name])=>button('face-'+id,name,'data-preview-required')).join('')+'</div></div>':'')+
  posesPanel(s)+'<div class="og-adjust"><b>ブラシで自由に変える</b>'+
  (hasExpression(s)?toggle('protect','目・鼻・口をブラシから保護',s.protectFace!==false):'')+
  (brush?'<p>'+brushTip(brush)+'</p><div class="og-choices">'+[['small','小さめ',4],['medium','標準',8],['large','大きめ',16]]
   .map(([id,name,n])=>button('brush-'+id,name,'aria-pressed="'+(n===t.radius)+'"')).join('')+'</div>'+checks(t)+button('stop','ブラシを終了','class="og-wide"'):
   '<p>プレビュー下のブラシを選び、立体の上をドラッグします。もう一度同じボタンを押すと終了します。</p>')+
  '</div><p class="og-note">'+(changed?'直前の操作は「ひとつ戻す」で取り消せます。':'仕上げに進んでも、作成するまではここに戻れます。')+'</p>'+
  button('reset','調整前の形に戻す','class="og-wide" '+(changed?'':'disabled'));
}
function displayMm(v){return +(v.toFixed(1));}
export function finishPanel(s,dims,editing,contact='',check={},typed=null,standPanel='',totalHeight=null){
 const painted=s.regions?.some(r=>!r.hidden),colors=painted&&!s.monochrome,figure=s.figureGuide==='stance',cub=s.figureGuide==='cub';
 const labels=['幅','奥行き','高さ'];
 const longest=dims?.indexOf(Math.max(...dims));
 const lock=Number.isFinite(s.sizeLock?.mm)&&[0,1,2].includes(s.sizeLock.axis)?s.sizeLock:null;
 const axis=typed?.axis??lock?.axis??(figure||cub?2:longest);
 const complete=axis===2&&lock?.complete;
 if(complete)labels[2]='完成品の高さ';
 const shown=complete&&totalHeight?[dims[0],dims[1],totalHeight]:dims;
 const adjustable=dims&&canScale(s);
 return '<h2>大きさと仕上がりを確認</h2>'+
 '<p>立体を回して、裏側や底も見てみましょう。</p>'+
 (dims?'<div class="og-measures" aria-label="プレビュー寸法の目安">'+shown.map((v,i)=>'<span>'+labels[i]+'<strong>'+displayMm(v)+'</strong> mm</span>').join('')+'</div>':'<p>寸法はプレビューの更新後に表示します。</p>')+
 (adjustable?'<div class="og-scale"><label>'+labels[axis]+'を指定<input aria-label="仕上がりの'+labels[axis]+'" data-beginner-size="'+axis+'" type="number" inputmode="decimal" step="any" min="0.01" value="'+displayMm(shown[axis])+'">mm</label>'+button('scale','反映','data-preview-required')+'</div>'+
 toggle('lock','仕上がりの'+labels[axis]+'を固定'+(lock?'　'+lock.mm+' mm':''),!!lock)+
 '<p><span data-size-tip>比率を保って全体を調整します。寸法は目安です。</span>'+button('cancel-size','入力を取り消す','hidden')+(s.articulations?.length?'球と受け口の径はそのままです。':'')+'</p>':'')+
 (shown?.some(n=>n>180)?'<p class="og-alert">この向きでは 180 mm を超えます。A1 mini で印刷する場合は大きさや向きを確認してください。</p>':'')+
 ((cub||figure)&&s.branches?.length>=2&&!s.articulations?.length?button('stand',s.limbRatios?.legs?'脚の長さをそろえて接地':'両足の高さをそろえる','class="og-wide" data-preview-required'):'')+
 (painted?toggle('mono','単色印刷用に'+(hasExpression(s)?'表情':'色の境目')+'を凹凸にする',!!s.monochrome,'data-preview-required'):'')+
 (s.monochrome?'<p>色の境界で分割しません。チェックを外すと色分けが戻ります。</p>':'')+
 (contact?'<p role="status">'+contact+'</p>':'')+standPanel+
 '<div class="og-diagnostic"><b>印刷前の確認</b>'+diagnosticPanel(check.report,check.status)+'</div>'+
 '<p class="og-note">'+(s.targets?.length?(s.keep?'元の部品も残します。':'対象の部品は新しい形に置き換わります。'):'')+
 (colors?'色ごとに立体を分けます。多色印刷には「色付き3MF」で出力します。':figure&&!s.articulations?.length?'今は関節のない一体の人形です。':'')+
 (editing?'「更新」で編集中の工程に反映します。':'右下の作成ボタンでモデルに追加します。')+'</p>'+
 '<div class="og-links">'+button('print','印刷前の確認 ↗')+(colors?button('slices','色の断面を確認 ↗'):'')+(figure&&!s.quickPose?button('figure','関節を付ける ↗'):'')+'</div>';
}
