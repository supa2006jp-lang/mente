import {entryButton} from './organic-start-menu.js';
import {startStyle} from './organic-start-style.js';
import {startFlow} from './organic-start-flow.js';
import {hasShape,seedLabels,seedShape,guidedOrigin} from './organic-start-shapes.js';
import {animalNames} from './organic-animals.js';
import {hasAccent} from './organic-wardrobe.js';
import {designDock} from './organic-design-ui.js';
import {proofSpec,downloadProof,exportProofStl} from './organic-proof.js';
import {workBar,workCopies,workKey} from './organic-workcopies.js';
import {fitPreview,lockInfo} from './organic-size-lock.js';
import {previewSize} from './organic-beginner.js';
import {fixDetails,detailMarkers} from './organic-print-detail.js';
import {standUp,footChoices,contactStatus} from './organic-stance.js';
import {brushMask} from './organic-mask.js';
import {bindPiecePick,clearPartPick,pieceController} from './organic-piece-controls.js';
import {currentJoint,newJoint,removeJoint} from './organic-joints.js';
import {initialize,selection,toggleLocks,deform,smoothTrack,readings,redraw,branch,removeBranch,presets,template,saveTemplate,deleteTemplate} from './organic-studio.js';
import {fabrication} from './organic-fabrication.js';
import {trialSpec,downloadTrial} from './organic-ball-trial.js';
import {gapPanel} from './organic-clearance.js';
import {proportionsPanel} from './organic-proportions.js';
import {characterDefaults,characterTools,extraBrush,extraTabs} from './organic-character-tools.js';
import {openSculptForBody} from './sculpt-command.js';
import {applyWidths,redistribute,resizeSelection,fineFeature} from './organic-track.js';
import {moldEdit,moldChoice,clayMenu} from './organic-clay-menu.js';
import {positionEditor} from './organic-position-editor.js';
import {preciseTools,adjustStyle} from './organic-position-panel.js';
import {changePreference,preferenceControls} from './organic-mesh-choices.js';
import {steadyLine} from './organic-clay-adjust.js';
import {wallPreview} from './organic-wall-preview.js';
import {clayStyle} from './organic-clay-style.js';
import {meshStyle} from './organic-mesh-import.js';
import {updateWidthChart} from './organic-width-view.js';
import {initialRoute,updateRoute,changeRoute,routes} from './organic-guided.js';
import {panelHTML,planeText,nav} from './organic-workbench.js';
import {rowsOf,anchored,keyOf,fixed,isBranch,kinds,bindRoots} from './organic-edit.js';
import {axes} from './organic-shapes.js';
import {massProperties} from './organic-analysis.js';
import {editCanvas} from './organic-canvas.js';
import {firstHandle,currentRow,partner,changeRow,symmetry,insertAt,extend,addBlob,erase} from './organic-edit.js';
import {draftMesh} from './organic-lattice.js';
import {organicProfile,organicPreset} from './organic-profile.js';
import {organicView} from './organic-view.js';
import {quickTools,surfaceHint} from './organic-panels.js';
import {paintInput,bindOutlinePads} from './organic-paint-input.js';
import {commitPaint,organicActions,surfacePick,recallSettings} from './organic-actions.js';
import {attachLayers} from './organic-follow.js';
import {bindPhotoComparison} from './organic-photo-compare.js';
import {bindPhotos,restorePhotos} from './organic-reference.js';
import {reach,endpoint} from './organic-reach.js';
import {patchStroke,patchWire} from './organic-patch.js';
import {paintPair,readGestures,readGuards} from './organic-brush.js';
import {organicStyle} from './organic-style.js';
import {beginnerStart,rememberBeginner,beginnerSwitch,beginnerSteps,beginnerFooter} from './organic-beginner.js';
import {brushReview} from './organic-brush-preview.js';
import {mountPanel} from './organic-pedestal.js';
import {workshopStyle} from './organic-workshop-style.js';
import {beginnerStyle} from './organic-beginner-style.js';
import {beginnerSession} from './organic-beginner-session.js';
import {tutorButtonStyle,tutorEntry} from './organic-tutorial-entry.js';

const tabs={shape:'曲線・ふくらみ',merge:'なめらか結合',fit:'はめ合い',sizes:'サイズ展開',probe:'接触位置',audit:'干渉検査'};
const presetNames={tail:'しっぽ',ear:'耳',limb:'手足',torso:'胴体',u:'U字',grip:'グリップ',body:'頭と胴',cub:'こぐま',...animalNames,doll:'関節人形',coral:'サンゴ',formula:'数式'};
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
 rabbit:'M17 10 Q10 -4 17 1 L22 9 H24 L28 1 Q35 -4 29 10 C41 26 6 28 17 10Z',
 cat:'M12 17 L11 3 L20 8 H25 L34 3 L33 17 Q23 30 12 17Z',
 dog:'M15 6 Q23 1 31 6 Q42 22 32 19 Q23 30 14 19 Q4 22 15 6Z',
 penguin:'M13 14 C14 -3 32 -3 33 14 L38 20 L32 18 Q23 30 14 18 L8 20 Z M20 12 L26 12 L23 16Z',
 kakapo:'M13 22 Q4 6 20 3 Q35 0 35 13 L40 21 Q30 27 13 22Z M18 12 L24 12 L21 18Z',
 doll:'M22 1 A3.5 3.5 0 1 0 22.1 1 M4 9 H40 V12 H27 L26 19 L28 27 H24 L22 20 L20 27 H16 L18 19 L17 12 H4 Z',
 cub:'M14 9 C8 3 16 -2 19 4 Q23 2 27 4 C32 -2 37 4 32 9 Q34 14 29 16 L33 21 Q33 24 29 22 C29 28 23 25 23 22 C21 26 16 27 16 22 Q11 25 13 20 L17 16 Q11 14 14 9Z M18 9 H20 V11 H18Z M26 9 H28 V11 H26Z',
 tail:'M5 18 Q10 4 23 13 Q36 21 39 4 Q42 23 25 19 Q13 14 9 22 Q3 25 5 18Z',
 ear:'M8 23 Q7 16 20 2 Q23 0 26 3 Q38 16 37 23Z M15 19 H30 L23 8Z',
 limb:'M15 2 H28 Q29 9 26 15 Q35 16 36 21 Q36 24 32 24 H16 Q11 24 14 16Z',
 torso:'M3 14 Q3 3 14 3 C22 3 23 5 31 3 C46 0 47 24 32 24 C22 23 20 21 13 23 Q3 23 3 14Z',
 u:'M6 20 V12 Q6 2 16 2 H29 Q39 2 39 12 V20 A3.5 3.5 0 0 1 32 20 V12 Q32 8 28 8 H17 Q13 8 13 12 V20 A3.5 3.5 0 0 1 6 20Z',
 grip:'M5 6 Q12 10 20 6 Q24 5 29 7 Q35 9 40 6 Q45 5 43 14 Q44 23 39 21 Q33 18 26 21 Q20 23 13 20 Q9 19 5 21 Q1 22 2 13 Q1 5 5 6Z',
 body:'M2 15 C2 6 16 4 23 9 Q31 -2 39 8 Q45 11 42 16 Q37 22 27 20 C17 25 2 25 2 15Z',
 coral:'M17 25 Q21 20 17 16 Q9 16 6 9 Q6 6 9 7 Q10 11 13 11 L12 5 Q13 2 15 4 Q16 12 20 13 L20 3 Q21 0 24 2 L25 16 Q31 16 30 6 Q32 3 34 6 L34 10 Q38 10 39 6 Q42 5 42 9 Q41 14 34 14 Q30 20 25 20 L28 25Z',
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
  (s.equations?'数式と寸法':'数値で編集')+'</summary>'+points+(s.blobs.length?'<b>'+(s.blobShapes?.length?'基本形・楕円体':'楕円体')+'</b>'+coordinates('blobs',s.blobs):'')+
  (s.points.length>2?field('曲がりの丸み（%）','percent',(s.roundness??1)*100):'')+
  field('なじませ幅（mm）','blend',s.blend)+'</details>';
 const tools=(!s.equations?'<div class="og-flex og-command">'+actionBtn('add','＋ 点を追加')+actionBtn('blob','＋ 楕円体')+
  actionBtn('erase','削除',row?'':'disabled')+'</div>'+
  '<label class="og-check og-sym" title="選んだ側に合わせて反対側を作り直します"><input type="checkbox" data-mirror '+(s.symmetric?'checked':'')+'>左右対称<span>'+planeText(s)+'</span></label>':'');
 const tune='<div data-selection></div>'+tools+
  (!s.equations&&s.points.length>2?slider('曲がりの丸み','round',(s.roundness??1)*100,100,1,'%'):'')+
  (s.blobs.length||s.targets.length?slider('なじませ幅','blend',s.blend,Math.max(15,s.blend)):'')+
  '<div class="og-detail">'+select('仕上げの細かさ','detail',[['draft','粗い'],['normal','標準'],['fine','細かい']],s.detail)+'</div>';
 return section('形を選ぶ',presets)+'<div class="og-shaping"></div>'+section(s.equations?'数式で作る':'形を調整',tune+numbers);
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
  return (mode==='shape'?nav()+'<div class="og-more"></div><div class="og-basic">'+parameters(s,sel,expanded):'')+
   (include?section(mode==='merge'?'つなぐ部品を2つ以上選択':'一緒につなぐ部品（任意）',multi+check('元の部品も残す','keep',s.keep)):'')+
   (mode==='shape'?'</div>':section('つながりと仕上げ',slider('なじませ幅','blend',s.blend,Math.max(15,s.blend))+grid(field('なじませ幅（mm）','blend',s.blend)+select('細かさ','detail',[['draft','粗い'],['normal','標準'],['fine','細かい']],s.detail))+
   hint('幅を大きくすると重なりが滑らかになります。三角面で近似するため、細い突起や穴が消える場合があります。精密な穴は造形後にあけてください。')));
 }
 if(mode==='fit'&&s.ballTrial){
  const j=s.ballTrial;
  if(Array.isArray(j.batch))return section('関節の一括試し刷り',hint('台の番号が同じ球と受けが1組です。受け口径の調整量を変えて更新できます。')+
   j.batch.slice(0,16).map((row,i)=>field(String(i+1).padStart(2,'0')+' '+esc(row?.label)+' ・ 受け口の調整（mm）','ballTrial.batch.'+i+'.spec.adjust',row?.spec?.adjust??0)).join(''));
  return section('球体関節の試験片',hint('球は共通。受けの手前の突起の数が番号です。受け口は直径で0.05 mm刻みです。')+
   field('受け口の直径調整（mm）','ballTrial.adjust',j.adjust??0)+
   hint('径を変えると比較する組み合わせが変わります。印刷後は元の人形で、同じ番号と直径を選びます。'));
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
 if(mode==='fit'&&s.ballTrial?.batch)return table(['番号','部位','球径','受け口 Ø','内径 Ø'],data.info.rows.map(r=>[r.mark,esc(r.label),fmt(r.diameter),fmt(r.mouth),fmt(r.seat)]));
 if(mode==='fit'&&s.ballTrial)return table(['番号','受け口 Ø','内径 Ø'],data.info.rows.map(r=>[r.number,fmt(r.mouth),fmt(r.seat)]));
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
 if((data.info?.pitch||data.info?.direct)&&data.outputs?.length){
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(const {vertices} of data.outputs)for(let i=0;i<vertices.length;i++){
   const a=i%3;
   min[a]=Math.min(min[a],vertices[i]);max[a]=Math.max(max[a],vertices[i]);
  }
  const finish=data.info.finish;
  return (finish?'<div class="og-finish">'+(finish.refined?'細分化で '+finish.refined+' 面追加　':'')+
   (finish.scale<1?'折り返しを防ぐため変形を '+fmt(finish.scale*100)+' % に調整　':'')+
   (finish.rebuilt?'面の再構築 '+finish.rebuilt+' 回　':'')+
   (finish.limited?'細分化は面数上限まで　':'')+
   (finish.unchanged?'変化なし '+finish.unchanged+' 回。位置・保護範囲・半径を確認してください。':'')+'</div>':'')+
   '<b>仕上がりの目安（mm）</b>'+table(['幅 X','奥行 Y','高さ Z'],[max.map((v,i)=>fmt(v-min[i]))])+
   hint('プレビューで測った外寸です。角ピンの分割前の形を基準にします。');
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
  const ownOutputs=new Set([editing?.id,...(editing?.outputs||[]).map(p=>p.id)]);
  const poseReferences=()=>api.bodies(original).filter(b=>!ownOutputs.has(b.id)).map(b=>({
   id:b.id,name:b.name||b.id,geometry:api.meshes.get(b.id)?.geometry
  })).filter(b=>b.geometry?.attributes?.position);
  const valid=bodies.filter(b=>!b.imported).map(b=>b.id),selected=valid.filter(id=>ids.includes(id));
  const target=selected[0]||valid[0]||'',lookup=id=>bodies.find(b=>b.id===id)?.name||id;
  const specs={
   shape:organicPreset('tail'),merge:{...organicPreset('merge'),targets:selected.length?selected:valid.length===2?valid:[]},
   fit:organicPreset('fit'),sizes:{...organicPreset('sizes'),target},probe:{...organicPreset('probe'),target},
   audit:{type:'assemblyAudit',gapLimit:2,targets:selected.length>=2?selected:valid.slice(0,10)}
  };
  let mode=editing?editing.spec.mode:selected.length>=2?'merge':'shape';
  if(!Object.hasOwn(tabs,mode))return api.notify('この工程を編集できません。');
  const startEasy=beginnerStart(mode,!!editing);
  if(editing)specs[mode]=structuredClone(editing.spec);
  else if(startEasy)specs.shape=organicPreset('cub');
  const id=editing?.id||crypto.randomUUID();
  const d=document.createElement('dialog');d.id='organic-dialog';d.setAttribute('aria-label','有機造形');
  d.innerHTML='<style>'+organicStyle+beginnerStyle+tutorButtonStyle+workshopStyle+startStyle+meshStyle+clayStyle+adjustStyle+'</style><div class="og-title"><strong>有機造形</strong>'+
   '<small>'+(editing?'履歴を編集 ・ ':'')+'単位 mm</small>'+entryButton+tutorEntry+beginnerSwitch+'<button type="button" data-extra="compare" aria-pressed="false">変更前と比較</button>'+btn('×','aria-label="閉じる" data-action="close"')+'</div>'+
   beginnerSteps+'<div class="og-tabs" role="group" aria-label="操作">'+
   Object.entries(tabs).filter(([k])=>!editing||k===mode).map(([k,n])=>btn(n,'data-tab="'+k+'"')).join('')+'</div>'+
   '<div class="og-body"><div class="og-stage"><div class="og-view"><div class="og-views">'+
    [['iso','立体'],['top','上面'],['front','正面'],['side','右面']].map(([k,n])=>btn(n,'data-frame="'+k+'"')).join('')+'</div>'+
    directTools()+'<div class="og-reading"></div><div class="og-legend"><span class="og-info">プレビュー</span><span class="og-instruction"></span></div></div>'+
    preciseTools+quickTools()+'</div><div class="og-edit"><div class="og-adjust" hidden></div><div class="og-fidelity" hidden></div>'+workBar+'<div class="og-beginner" hidden></div><div class="og-fields"></div><div class="og-report"></div></div></div>'+
   '<div class="og-foot"><div class="og-leave" role="alert" hidden>調整した形はまだ確定していません。'+
    btn('編集を続ける','data-beginner="stay"')+btn('下書きを残して閉じる','data-beginner="keep"')+btn('破棄して閉じる','data-beginner="discard"')+'</div><div class="og-status" role="status"></div>'+btn('閉じる','data-action="close"')+
   btn('再計算','data-action="refresh"')+btn(editing?'更新してスカルプト':'作成してスカルプト','id="organic-sculpt" title="形を確定して、続けて表面をブラシで加工します" disabled')+beginnerFooter+btn('作成','class="og-primary" id="organic-apply" disabled')+'</div>';
  document.body.append(d);
  const el=q=>d.querySelector(q),all=q=>[...d.querySelectorAll(q)];
  const status=el('.og-status'),apply=el('#organic-apply'),sculpt=el('#organic-sculpt'),report=el('.og-report'),legend=el('.og-info');
  let view;
  try{view=organicView(el('.og-view'));}catch(e){d.remove();api.notify('プレビューを開始できません。'+e.message);return;}
  let tutorial=null,openingTutorial=false;
  let timer,job,revision=0,busy=false,ready=false,last=null,reset=true,row=0;
  let sel=firstHandle(specs.shape),drawing=false,guides=true,expanded=false,raf=0;
  let pending=null,groupKey='',groupTime=0;
  const undo=[],redo=[];
  let adjustment;
  const tool=initialize();tool.source=target;tool.route=initialRoute();tool.routeAt=0;
  if(routes[tool.route])tool.panel=routes[tool.route][0];
  const profile=api.getPrintProfile?.();
  tool.checkNozzle=profile?.nozzleDiameter??.6;tool.warnMm=+Math.max(1.2,2*tool.checkNozzle).toFixed(2);tool.checkLayer=profile?.layerHeight??.24;
  function loadDetails(){
   const s=specs.shape;
   try{attachLayers(s,organicProfile(s));}catch{/* Full preview reports invalid saved parameters. */}
   characterDefaults(tool);if(s.articulations?.length)tool.ballGroups=[...new Set(s.articulations.map(j=>j.kind))];
   clearPartPick(tool);tool.jointIndex=0;tool.overlay='';
   tool.footA=tool.footB='';tool.footFloor=null;tool.footSpan=100;tool.footTrim=.7;tool.footPole='auto';
   restorePhotos(tool,s);tool.layer='';tool.regionIndex=0;tool.ik=false;
  }
  loadDetails();
  const savedFigure=editing&&mode==='shape'&&!specs.shape.targets?.length&&specs.shape.articulations?.length&&
   editing.analysis?.organic?.articulations?.length===specs.shape.articulations.length&&
   editing.outputs?.length&&editing.outputs.every(o=>o.vertices?.length&&o.triangles?.length&&
    editing.analysis.organic.partNames?.some(p=>p.id===o.id&&p.section))?JSON.stringify(specs.shape):null;
  let previous=null,pendingMesh=null,frozen=null,inspectorId='';
  const activeMesh=()=>mode==='shape'&&last?.outputs?.[0];
  const lesson=beginnerSession(d,startEasy,!!editing,tool,{
   el,all,read:()=>({mode,s:specs.shape,busy,ready,outputs:last?.outputs,hasUndo:!!undo.length,info:last?.info}),
   bodies:bodies.filter(b=>!b.imported),drawing:()=>drawing,
   startBlocked:()=>entry.blocked(),updateNext:()=>entry.updateNext(),runNext:()=>entry.runNext(),onStep:(...args)=>entry.onStep(...args),
   view,dirty:()=>copies.changed(),draft:previewShape,refresh:()=>last&&display(last),
   snapshot,operation,message,extra,unavailable,sourceName:()=>esc(lookup(tool.source)),
   sources:()=>valid.length>1?valid.map(id=>option(id,lookup(id),tool.source)).join(''):'',
   contacts:()=>contactStatus(specs.shape,tool,activeMesh()),
   stop(){
    stopBrush();stopSurface();drawing=false;tool.group=[];tool.multi=false;tool.inspect='none';
    if(tool.compare){tool.compare=false;view.previous(null);el('[data-extra=compare]').setAttribute('aria-pressed','false');frozen=null;}
   },
   switchMode(simple,page){
    if(simple){tool.homePanel=tool.panel;tool.panel='base';}
    else if(page){
     changeRoute(tool,'route',page==='photo'?'photo':'all',n=>{tool.panel=n;});
     if(page!=='photo')tool.panel=page;
    }else tool.panel=tool.homePanel||routes[tool.route]?.[0]||'base';
    guides=!Object.hasOwn(extraTabs,tool.panel)&&!['surface','print','layers','colors','parts','library'].includes(tool.panel);
    el('.og-edit').scrollTop=0;render(false);
   },
   replace(name){
    return operation(s=>{
     const next=name==='source'?{...organicPreset('tail'),points:[],targets:[tool.source],keep:true}:organicPreset(name);
     specs.shape={...next,detail:s.detail};
     loadDetails();sel=firstHandle(specs.shape);tool.pads=null;expanded=false;
    },true);
   },
   reset(prev){remember(snapshot());restore(structuredClone(prev));},
   update(){panel(true);sync();review();}
  });
  // Starting a stroke or picking a photo does not yet produce a shape.
  // Do not let that temporary empty view replace the last usable local draft.
  const lastShape=()=>hasShape(specs.shape)?null:undo.findLast(p=>hasShape(p.s));
  const copies=workCopies(d,workKey(editing,before),valid,{
   el,read:()=>({busy,mode,ready,s:specs.shape}),unavailable,message,operation,
   snapshot(){const old=lastShape();return old?structuredClone(old):snapshot();},
   step(){
    const m=lastShape()?.lesson;
    return m?{easy:m.easy,page:m.page}:lesson.step();
   },
   size:()=>lastShape()?.lesson?.typed??lesson.size(),
   resume(record){
    const s=record.copy.s;
    const blank=!hasShape(s)&&record.step?.easy&&record.step.page===1&&['basics','ink','photo'].includes(record.copy.lesson?.way);
    if(!blank)organicProfile(s);
    const initial=entry.menu.visible()&&!ready&&!undo.length;
    entry.menu.leave();lesson.stop();
    const prev=snapshot();if(!initial)remember(prev);
    specs.shape=s;loadDetails();sel=firstHandle(s);tool.pads=null;
    lesson.recover(record);expanded=false;
    drawing=blank&&lesson.way()==='ink';if(drawing)tool.ink='new';
    render(true);
   },
   thumbnail:view.thumbnail,dimensions:()=>previewSize(last.outputs)
  });
  async function openSheet(items,profile){
   try{
    const {trialSheet}=await import('./organic-trial-sheet.js');
    if(!d.open||unavailable()||el('.og-trial-sheet'))return;
    trialSheet(d,items,profile,(input,op,signal,onProgress)=>api.kernel.run(input,op,{foreground:true,signal,onProgress,timeout:240000}));
   }catch(e){message(e.message,true);}
  }
  let kitCache=null;
  // A three-axis view and weighing notes do not change the model. Keep
  // the current mesh and proved joints, but include the metadata in undo
  // and in the next saved feature.
  function poseMetadata(change){
   const prev=snapshot(),s=specs.shape;
   const valid=kitCache?.key===JSON.stringify({...s,id,type:'organic'});
   change(s);remember(prev);
   if(valid)kitCache.key=JSON.stringify({...s,id,type:'organic'});
  }
  const designer=designDock(d,{
   id,poseMetadata,poseReferences,openSheet,printProfile:profile,
   async assemble(s,signal,onProgress,{transient=false}={}){
    const spec=structuredClone({...s,id,type:'organic'}),key=JSON.stringify(spec);
    if(kitCache?.key===key)return kitCache.data;
    const data=await api.kernel.run(before,spec,{foreground:true,signal,timeout:300000,onProgress});
    if(!transient&&!signal.aborted&&d.open&&!s.kit?.faceSet)kitCache={key,data};
    return data;
   },
   stl:(input,op,signal)=>api.kernel.run(input,op,{foreground:true,signal,timeout:180000}),
   el,read:()=>({s:specs.shape,mode,busy,ready,mesh:activeMesh(),info:last?.info,step:lesson.step()}),
   operation(change,reframe){
    const scroll=el('.og-edit').scrollTop,old=specs.shape.outlines,validated=kitCache;
    const ok=operation(s=>{
     change(s);
     if(old!==s.outlines){tool.pads=null;sel=firstHandle(s);tool.traced={};}
    },reframe);
    if(reframe)el('.og-edit').scrollTop=scroll;
    if(ok&&validated&&specs.shape.kit&&validated.key===JSON.stringify({...specs.shape,id,type:'organic'}))kitCache=validated;
    return ok;
   },
   preview:(s,signal)=>api.kernel.run(before,{...s,id,type:'organicPreview'},{foreground:true,signal,timeout:120000}),
   picture:view.picture,bodies,source:id=>api.meshes.get(id)?.geometry,host:el('.og-view'),
   message,unavailable,frame:view.frame,compare:()=>copies.click('compare'),
   proof:(key,whole,single,clip)=>run(true,false,'piece-'+key,whole,single,clip)
  });
  const entry=startFlow(d,lesson,tool,{
   el,view,editing,bodies:bodies.filter(b=>!b.imported),message,unavailable,operation,
   allBodies:bodies,geometry:id=>api.meshes.get(id)?.geometry,
   positions:id=>api.meshes.get(id)?.geometry?.attributes?.position?.array,
   read:()=>({mode,busy,ready,s:specs.shape,mesh:activeMesh()}),
   preview:(s,signal)=>api.kernel.run(before,{...s,id,type:'organicPreview'},{foreground:true,signal,timeout:120000}),
   redraw(){
    if(last)display(last);else view.show([],true,'front');
    entry.sync();
   },
   exit:requestClose,drawing:()=>drawing,
   off:stopBrush,draw:()=>direct('sketch'),points:()=>direct('edit'),
   puff(){startBrush('clayPuff');},
   grab(){if(!tool.brush)startBrush('grab');},
   full(initial){
    if(!initial&&lesson.active())lesson.stop();
    specs.shape=organicPreset('tail');sel=firstHandle(specs.shape);loadDetails();
    lesson.recover({step:{easy:false,page:2},copy:{}});
    rememberBeginner(false);render(true);
   },
   keepClay(){
    lesson.stop();
    const marker=lesson.mark();
    lesson.begin('clay',marker.seed,2,marker.fresh);
    expanded=false;render(false);startBrush('grab');
   },
   replace({way,seed,spec,page,initial,edited}){
    const prev=snapshot();
    lesson.stop();
    if(!initial)remember(prev);
    specs.shape=spec;
    lesson.begin(way,seed,page,!edited);
    sel=firstHandle(spec);tool.pads=null;tool.panel='base';tool.homePanel='base';
    tool.brushMirror=false;tool.pullMode='screen';tool.axis=false;tool.snap=0;
    tool.radius=seed==='sphere'?Math.max(2,Math.min(40,Math.round(spec.blobs[0][3]*.25))):8;
    tool.power=65;
    if(way==='solid'&&spec.targets.length)tool.source=spec.targets[0];
    loadDetails();expanded=false;guides=true;
    drawing=way==='ink'&&!hasShape(spec);tool.ink='new';
    ready=false;last=null;render(true);
    if(page===2&&way==='clay')startBrush('grab');
    el('.og-steps [aria-current="step"]')?.focus({preventScroll:true});
   }
  });
  const numOpt=k=>Number(el('[data-opt="'+k+'"]')?.value);
  // A <details> toggle is queued. Preserve its current state even when
  // a field inside immediately causes the form to be replaced.
  function rememberExpanders(){
   const saved=tool.openBlocks??={};
   for(const block of all('details[data-og-open]')){
    const key=block.dataset.ogOpen;
    if(block.open||Object.hasOwn(saved,key))saved[key]=block.open;
   }
  }
  function panel(force=false){
   if(mode!=='shape')return;
   if(lesson.active()){
    el('[data-extra="compare"]').setAttribute('aria-pressed',String(tool.compare));
    return;
   }
   const s=specs.shape,basic=tool.panel==='base',box=el('.og-more');
   const signature=[tool.panel,keyOf(sel),tool.group.map(keyOf),tool.grow,tool.brush,!!tool.firstHit,tool.inspect,tool.axis,tool.multi,tool.body,tool.confirm].join('|');
   if(force||inspectorId!==signature){
    rememberExpanders();
    inspectorId=signature;
    updateRoute(el('.og-fields'),tool,bodies.some(b=>!b.imported));
    for(const b of all('[data-panel]'))b.setAttribute('aria-pressed',String(b.dataset.panel===tool.panel));
    el('.og-basic').hidden=!basic;box.hidden=basic;
    el('.og-shaping').innerHTML=basic?proportionsPanel(s,tool)+gapPanel(s,tool):'';
    box.innerHTML=basic?'':(tool.panel==='print'?mountPanel(s,last?.info?.pedestal):'')+panelHTML(s,sel,tool,bodies.filter(b=>!b.imported))+
     (tool.route==='existing'&&tool.panel==='surface'?gapPanel(s,tool):'');
    if(tool.panel==='parts'&&tool.picked){
     const list=el('.og-pieces'),row=el('[data-opt="pieceItem-'+tool.picked+'"]')?.closest('label');
     if(list&&row)list.scrollTop=Math.max(0,row.getBoundingClientRect().top-list.getBoundingClientRect().top-(list.clientHeight-row.clientHeight)/2);
    }
   }
   if(tool.panel==='width'&&!drawing)updateWidthChart(box,s,sel);
   const p=currentRow(s,sel),display=el('[data-pos]');
   if(display&&p)display.textContent=p.slice(0,3).map(fmt).join('  ·  ');
   if(p)for(let i=0;i<p.length;i++){
    const n=el('[data-opt="coord'+i+'"]');
    if(n){n.disabled=fixed(s,sel);if(document.activeElement!==n)n.value=fmt(p[i]);}
   }
   const measure=el('.og-reading');
   measure.textContent=p&&(pending||tool.panel==='move')&&!drawing&&!tool.grow?readings(s,sel):'';
   const b=el('[data-extra="compare"]');b.setAttribute('aria-pressed',String(tool.compare));b.title=tool.compare?'紫が変更前の形です':'直前の形を半透明で重ねます';
   if(el('[data-adjust="diameter"]'))el('[data-adjust="diameter"]').disabled=!!fixed(s,sel);
   for(const cell of all('.og-values tr')){
    const fields=cell.querySelectorAll('[data-key]');
    if(!fields.length)continue;
    const [kind,i]=fields[0].dataset.key.split('.'),lock=fixed(s,{kind,i:Number(i)});
    for(const input of fields)input.disabled=lock;
    const del=cell.querySelector('button');if(del)del.disabled=lock;
   }
  }
  function review(){
   if(printTools.before())return;
   const m=activeMesh();
   if(!m||tool.grow)return;
   const s=specs.shape;
   if(tool.brush==='bridge'&&tool.body)return;
   const checking=tool.panel==='print'&&tool.inspect==='details';
   const label=view.review(m,tool.panel==='print'&&!checking?tool.inspect:'none',tool,s.joint);
   const inkBrush=tool.panel==='surface'&&tool.sculptColors!==false&&!['guard','mask'].includes(tool.brush)&&s.regions?.some(r=>!r.hidden);
   if(tool.panel==='surface'&&!inkBrush){
    view.tint(s.guards,brushMask(s,s.maskStack?.length?organicProfile(s):null));
    if(tool.brush==='guard'&&s.guards?.length)view.showGuard(s.guards[Math.min(tool.guardIndex,s.guards.length-1)]);
   }else if((s.regions?.some(r=>!r.hidden)||hasAccent(s))&&(tool.panel!=='print'||tool.inspect==='none'||tool.inspect==='balance'||checking))view.painted(s,last.info.inkMotion);
   else view.tint([]);
   walls.sync();
   characters.flowWire();printTools.review();
   if(checking)view.indicate(detailMarkers(s,tool));
   if(tool.panel==='parts')view.indicate(pieces.markers(s));
   if(tool.firstHit)view.highlight({points:[tool.firstHit.point]});
   if(el('[data-result]'))el('[data-result]').textContent=[label,tool.inspect==='balance'?contactStatus(s,tool,m):''].filter(Boolean).join('　');
   if(el('[data-fits]')){
    const ok=last.info.keyFits;
    el('[data-fits]').textContent=ok?'穴の周囲に加工スペースがあります。':last.info.keyError||'周囲の厚みが不足しています。中心か軸を変えてください。';
    el('[data-fits]').dataset.error=String(!ok);
   }
   if(last.info.jointError){ready=false;sculpt.disabled=apply.disabled=true;message(last.info.jointError,true);}
   if(s.joint&&!last.info.keyFits){ready=false;sculpt.disabled=apply.disabled=true;message(last.info.keyError||'B4の位置を「仕上げ」で調整してください。',true);}
  }
  function stopSurface(){
   if(!tool.grow)return;
   message('面の選択を終了しました。');
   tool.grow=false;sculpt.disabled=apply.disabled=!ready;
   if(activeMesh())view.show(last.outputs,!!tool.body);
   if(tool.compare)view.previous(frozen);
   panel(true);review();sync();
  }
  function sprout(hit){
   if(!hit){message('立体の表面を選択してください。',true);return;}
   const external=tool.body;tool.grow=false;sculpt.disabled=apply.disabled=!ready;if(tool.compare)view.previous(frozen);
   operation(s=>{sel=branch(s,tool,hit.point,hit.normal,null,external);tool.body='';},true);
  }
  const actions=organicActions(tool,{
   shape:()=>specs.shape,panel:()=>panel(true),review,sync,
   appearance(k,fn){
    remember(snapshot(),'appearance.'+k);
    fn(specs.shape);printTools.reset();sync();if(k.startsWith('ink'))review();
   },
   change(fn,reframe){operation(s=>{const next=fn(s,sel);if(next!==undefined)sel=next;},reframe);},
   adjust(k,fn){
    remember(snapshot(),'detail.'+k+'.'+keyOf(sel));
    fn(specs.shape,sel);sync();schedule(135);draft();
   }
  });
  function patchPreview(){
   const m=activeMesh(),s=specs.shape;
   if(!m||!tool.patch)return;
   apply.disabled=sculpt.disabled=true;
   try{
    const stroke=patchStroke(tool);readGestures([stroke]);
    const mask=brushMask(s,s.maskStack?.length?organicProfile(s):null);
    const guards=readGuards(s.guards);if(mask)guards.push(mask);
    const draft=paintPair(m,stroke,s,guards,undefined,s.floorZ);
    view.live(draft.vertices);review();view.boundary(patchWire(stroke));
    message(draft.moved?'変形案 ・ 「変形を反映」で面を検査します。':'移動量、回転、倍率を変更してください。変化しない場合は範囲や深さを広げます。');
    return draft.moved?stroke:null;
   }catch(e){view.live(m.vertices);message(e.message,true);return null;}
  }
  function resetPatch(){
   tool.patch=null;tool.patchDelta=[0,0,0];tool.patchTurn=0;tool.patchScale=100;
   if(activeMesh())view.live(activeMesh().vertices);
   apply.disabled=sculpt.disabled=!ready;
  }
  function stopBrush(){
   if(!tool.brush)return;
   paint.cancel();paint.hide();if(tool.patch)resetPatch();
   if(tool.brush==='bridge'){
    if(tool.body&&last?.outputs)view.show(last.outputs,true);
    tool.firstHit=null;sculpt.disabled=apply.disabled=!ready;
   }
   if(tool.brush==='faceSeed')tool.seedFace=false;
   tool.brush='';guides=!Object.hasOwn(extraTabs,tool.panel)&&!['surface','print','layers','colors','parts','library'].includes(tool.panel);
   panel(true);sync();review();
   if(lesson.pointEdit())message('緑の点で形を曲げ、オレンジの輪で線の太さを変えます。');
  }
  function startBrush(brush){
   adjustment?.exit(false);
   if(mode!=='shape')return;
   stopSurface();drawing=false;
   const toggle=tool.brush===brush;
   stopBrush();
   if(toggle){if(!lesson.pointEdit())message('表面の操作を終了しました。');return;}
   if(brush==='bridge'){
    if(!ready||!activeMesh()){message('プレビューの計算が終わってから選択してください。',true);return;}
    if(tool.body){
     const targets=[tool.body,tool.otherBody].filter(Boolean).map(id=>({geometry:api.meshes.get(id)?.geometry}));
     if(targets.some(m=>!m.geometry)){message('部品を選び直してください。',true);return;}
     view.show(targets,true);
    }
    sculpt.disabled=apply.disabled=true;
   }else{
    tool.panel=brush==='gapPick'?tool.panel:extraBrush[brush]||(brush==='region'?'colors':brush==='stamp'?'library':brush==='repin'?'parts':'surface');el('.og-edit').scrollTop=0;
    if(['ridge','groove','crease','carve'].includes(brush)){
     if(tool.radius===8)tool.radius=3;
    }else if(brush==='grab'&&tool.radius===3)tool.radius=8;
   }
   recallSettings(specs.shape,tool,brush);
   tool.brush=brush;guides=false;tool.group=[];tool.multi=false;
   panel(true);sync();review();message(surfaceHint(tool));
  }
  async function autoGuard(hit){
   if(specs.shape.targets?.length!==1){message('先に部品を1つ選んでください。',true);return;}
   cancel();lock(true);
   const rev=revision,controller=job=new AbortController();
   const spec={type:'organicPreview',mode:'shape',targets:specs.shape.targets.slice(),guardHit:{point:hit.point,normal:hit.normal},guardMargin:tool.guardMargin};
   message('元の部品から穴・球・平面を調べています…');
   try{
    const data=await api.kernel.run(before,spec,{foreground:true,signal:controller.signal,timeout:60000});
    if(!d.open||rev!==revision)return;
    job=null;lock(false);
    const g=data.info.guard;
    operation(s=>{
     (s.guards??=[]).push(g);readGuards(s.guards);
     tool.guardIndex=s.guards.length-1;tool.guardRadius=g.radius;
    });
   }catch(e){
    if(!d.open||rev!==revision)return;
    job=null;lock(false);message(e.message||'認識できませんでした。保護の形を選んでください。',true);
   }
  }
  function pickSurface(hit){
   if(printTools.pick(hit)||characters.pick(hit))return;
   if(tool.brush==='patch'){
    tool.patch=hit;panel(true);sync();patchPreview();return;
   }
   if(tool.brush==='stamp'||tool.brush==='repin'){
    try{pieces.place(hit);}catch(e){message(e.message,true);}return;
   }
   if(tool.brush==='guard'&&tool.guardKind==='auto')return autoGuard(hit);
   const bridge=tool.brush==='bridge';
   if(bridge){
    if(!tool.firstHit){
     tool.firstHit=hit;view.highlight({points:[hit.point]});panel(true);sync();message(surfaceHint(tool));return;
    }
    if(tool.body&&tool.otherBody&&hit.index===tool.firstHit.index){message('もう一方の部品の面を選んでください。',true);return;}
   }
   operation(s=>{
    const h=surfacePick(s,tool,hit);
    if(h){sel=h;tool.firstHit=null;tool.brush='';tool.body='';tool.otherBody='';}
   },bridge);
  }
  function extra(action){
   const s=specs.shape,p=currentRow(s,sel);
   if(changeRoute(tool,action,null,n=>pieceApi.page(n)))return;
   try{if(printTools.action(action)||characters.action(action))return;}catch(e){message(e.message,true);return;}
   if(action==='load'||action==='useBody')tool.pads=null;
   if(action==='refine'&&mode==='shape')return operation(o=>{useWidths(o);o.detail='fine';});
   if(action==='compare'){
    tool.compare=!tool.compare;
    frozen=tool.compare?previous||activeMesh():null;view.previous(frozen);panel();return;
   }
   if(action==='footSuggest'){tool.footFloor=footChoices(s,tool).suggested;panel(true);return;}
   if(action==='stand')return operation(o=>{
    const mesh=activeMesh();if(!mesh||!ready)throw Error('プレビューの更新後に接地してください。');
    const pair=footChoices(o,tool).feet;
    specs.shape=standUp(o,tool,massProperties(mesh).center);
    tool.footA=pair[0].key;tool.footB=pair[1]?.key||'';tool.inspect='balance';
    tool.footSpan=100;tool.footFloor=specs.shape.floorZ;
   });
   if(action==='fixDetail'||action==='fixDetails')return operation(o=>fixDetails(o,tool,action==='fixDetails'));
   if(action==='resetPatch'){resetPatch();panel(true);sync();review();return;}
   if(action==='applyPatch'){
    const stroke=patchPreview();if(!stroke)return;
    stopBrush();return operation(o=>{characters.paint(o,stroke);tool.layer='surface'+(o.surface.length-1);});
   }
   if(action==='stopBrush'){stopBrush();message('表面の操作を終了しました。');return;}
   if(tool.brush==='bridge')stopBrush();
   if(photos.action(action)){panel(true);return;}
   try{if(pieces.action(action))return;}catch(e){message(e.message,true);return;}
   if(actions.action(action))return;
   if(action==='sprout'){
    if(tool.grow)return stopSurface();
    if(!activeMesh()&&!tool.body){message('プレビューの計算が終わってから選択してください。',true);return;}
    if(!(tool.diameter>=.5&&tool.diameter<=500&&tool.length>=1&&tool.length<=2000)){message('根元の直径は0.5〜500、長さは1〜2000 mmで指定してください。',true);return;}
    const geo=tool.body&&api.meshes.get(tool.body)?.geometry;
    if(tool.body&&!geo){message('選択した部品は現在の画面にありません。',true);return;}
    drawing=false;tool.grow=true;sculpt.disabled=apply.disabled=true;view.previous(null);
    if(geo)view.show([{geometry:geo}],true);
    panel(true);sync();message('表面を選択してください。Esc で中止できます。');return;
   }
   stopSurface();drawing=false;
   if(action==='widthApply'){
    const plan=updateWidthChart(el('.og-more'),s,sel);
    if(!plan?.changes)return;
    return operation(o=>applyWidths(o,plan.kind,plan.diameters));
   }
   if(['slim','full','even'].includes(action)){
    updateWidthChart(el('.og-more'),s,sel,action);return;
   }
   if(action==='space'){
    const k=el('[data-opt="track"]').value;
    const target=k===sel?.kind?sel:{kind:k,i:0};
    return operation(o=>{sel=redistribute(o,target,numOpt('nodes'));});
   }
   if(['new','append','patch','drawBranch'].includes(action)){
    const size=rowsOf(s,sel?.kind)?.length||0;
    tool.from=Math.min(size-1,tool.from);tool.to=Math.min(size-1,tool.to);
    tool.ink=action;drawing=true;guides=true;
    if(action==='new'){frameForInk();message('選んだ方向から線を描きます。今の形を置き換えます。');}
    else if(action==='drawBranch')message('オレンジの点を根元にして、好きな方向に枝を描いてください。');
    else if(action==='append')message('選択した端の近くからドラッグして伸ばします。');
    else message('指定した始点から終点までドラッグします。');
    sync();return;
   }
   if(['add','erase'].includes(action))return direct(action);
   if(action==='axis'||action==='multi'){
    tool[action]=!tool[action];guides=true;
    if(!tool.multi)tool.group=[];sync();return;
   }
   if(action==='lock')return operation(o=>{toggleLocks(o,selection(tool,sel));},false,true);
   if(action==='smooth')return operation(o=>smoothTrack(o,sel.kind));
   if(action==='branch'){
    const direction=view.orientation()==='top'?[0,1,0]:[0,0,1];
    return operation(o=>{sel=branch(o,tool,p,direction,sel);},true);
   }
   if(action==='prune')return operation(o=>{sel=removeBranch(o,sel.kind);},true);
   if(action==='mirror'||action==='unlink')return operation(o=>{
    if(action==='unlink'){symmetry(o,sel,false);return;}
    const index=numOpt('plane'),normal=index===-1?[0,1,2].map(i=>numOpt('normal'+i)):axes[index];
    o.plane={normal:[...normal],offset:numOpt('offset')};symmetry(o,sel,true);
   },true);
   if(action==='cut'||action==='unclip')return operation(o=>{
    delete o.flatFeet;tool.footFloor=null;
    if(action==='cut')o.floorZ=numOpt('floor');else delete o.floorZ;
   });
   if(action==='joint')return operation(o=>{
    const mesh=activeMesh(),center=mesh?massProperties(mesh).center.map(x=>+x.toFixed(2)):p?.slice(0,3)||[0,0,0];
    let axis='X';
    if(mesh){
     const extents=[0,1,2].map(i=>{const a=mesh.vertices.filter((_,j)=>j%3===i);return Math.max(...a)-Math.min(...a);});
     axis='XYZ'[extents.indexOf(Math.max(...extents))];
    }
    o.joint={axis,center};tool.jointIndex=0;
   });
   if(action==='removeJoint')return operation(o=>removeJoint(o,tool));
   if(action==='addJoint')return operation(o=>newJoint(o,tool,p));
   if(action==='jointHere'&&p)return operation(o=>{currentJoint(o,tool).center=p.slice(0,3);});
   if(action==='flip')return operation(o=>{const j=currentJoint(o,tool);j.flip=!j.flip;});
   try{
    if(action==='store'){
     saveTemplate(localStorage,el('[data-opt="name"]').value,s);tool.file=0;tool.confirm=false;
     panel(true);message('このブラウザに保存しました。');return;
    }
    if(action==='forget'){
     if(!tool.confirm){tool.confirm=true;panel(true);return;}
     deleteTemplate(localStorage,tool.file);tool.file=0;tool.confirm=false;panel(true);return;
    }
    if(action==='load')return operation(()=>{
     specs.shape=template(presets(localStorage)[tool.file].shape);loadDetails();sel=firstHandle(specs.shape);
     tool.panel='base';tool.confirm=false;
    },true);
   }catch(e){message(e.message,true);}
  }
  function optionChange(input){
   const k=input.dataset.opt,s=specs.shape,v=input.type==='checkbox'?input.checked:input.value;
   if(tool.grow)stopSurface();
   if(changeRoute(tool,k,v,n=>pieceApi.page(n)))return;
   if(printTools.option(k,v)||characters.option(input,k,v))return;
   if(k==='overlayLine'){tool.overlayLine=v;photos.refresh(true);return;}
   if(k==='snap'){tool.snap=+v;sync();return;}
   if(k==='carry'){tool.carry=v;return;}
   if(k==='nodes')return;
   if(k==='track'){
    if(!v)return;
    const lastIndex=(rowsOf(s,v)?.length||1)-1;
    sel=v==='points'&&s.equations?null:{kind:v,i:tool.panel==='line'?Math.floor(lastIndex/2):lastIndex};
    if(tool.panel==='line')guides=true;
    tool.group=[];panel(true);sync();return;
   }
   if(['startWidth','endWidth','belly'].includes(k)){
    updateWidthChart(el('.og-more'),s,sel,null,true);return;
   }
   if(k==='plane'){el('[data-normal]').hidden=+v!==-1;return;}
   if(k==='name'||k==='floor'||k==='offset'||k.startsWith('normal'))return;
   if(k==='file'){tool.file=+v;tool.confirm=false;panel(true);return;}
   if(k==='body'){tool.body=v;tool.otherBody='';panel(true);return;}
   if(k==='jointIndex'){tool.jointIndex=+v;panel(true);review();return;}
   if(k.startsWith('patch')){
    if(k==='patchAll'){tool.patchAll=v;panel(true);}
    else if(k.startsWith('patchDelta'))tool.patchDelta[+k.at(-1)]=v===''?0:+v;
    else tool[k]=v===''?NaN:+v;
    patchPreview();return;
   }
   if(k==='footA'||k==='footB'){
    tool[k]=v;if(k==='footA')tool.footB='';tool.footFloor=null;panel(true);review();return;
   }
   if(k==='footCenter'||k==='footPole'){tool[k]=v;return;}
   if(['footSpan','footTrim','footFloor'].includes(k)){tool[k]=v===''?NaN:+v;return;}
   if(['checkNozzle','checkLayer','checkItem'].includes(k)){
    tool[k]=k==='checkItem'?v:+v;panel(true);review();return;
   }
   if(k==='inspect'){tool.inspect=v;panel(true);review();return;}
   const output=el('[data-out="'+k+'"]');if(output)output.textContent=v+output.dataset.unit;
   if(tool.patch&&(k==='brushMirror'||k==='follow')){tool[k]=v;patchPreview();return;}
   try{if(pieces.option(k,v)||actions.option(k,v))return;}catch(error){message(error.message,true);return;}
   if(['wall','angle','diameter','length','from','to','soft'].includes(k)){
    tool[k]=+v;if(k==='wall'||k==='angle')review();return;
   }
   if(input.type==='number'&&!Number.isFinite(input.valueAsNumber))return;
   remember(snapshot(),'opt.'+k+'.'+keyOf(sel));
   if(['ratio','roll','twist'].includes(k)){
    s.section??={};s.section[k]=k==='ratio'?+v/100:+v;
    el('[data-oval]').hidden=(s.section.ratio??1)===1;
   }else if(k==='jointAxis')currentJoint(s,tool).axis=v;
   else if(k.startsWith('joint'))currentJoint(s,tool).center[+k.slice(-1)]=+v;
   else if(k==='autoBlend')s.autoBlend=v;
   else if(k.startsWith('coord')){
    const copy=currentRow(s,sel).slice();copy[+k.slice(-1)]=+v;changeRow(s,sel,copy);
   }
   sync();schedule(180);draft();
  }

  function state(){return {s:mode==='shape'?specs.shape:null,sel,draw:drawing,easy:lesson.active(),place:lesson.place(),width:lesson.pointEdit()?tool.penWidth||12:null,guides:(lesson.pointEdit()||!lesson.active()&&guides)&&!tool.brush&&!tool.arranging,busy:busy||staged.open()||entry.waiting()||drawing&&entry.penInvalid(),tool,grow:tool.grow,ready,motion:last?.info?.inkMotion,base:activeMesh()};}
  function snapshot(){return {s:structuredClone(specs.shape),sel:sel&&{...sel},lesson:lesson.mark()};}
  function remember(prev,key=''){
   lesson.changed();copies.changed();
   const stamp=performance.now();
   if(!key||key!==groupKey||stamp-groupTime>600){
    previous=pendingMesh||activeMesh()||previous;pendingMesh=null;
    undo.push(prev);if(undo.length>60)undo.shift();
   }
   redo.length=0;groupKey=key;groupTime=stamp;
  }
  function restore(prev){
   const switching=lesson.way()!==(prev.lesson?.way||'')||lesson.mark().seed!==(prev.lesson?.seed||'')||!hasShape(prev.s);
   const reframe=switching||lesson.active()&&lesson.mark().sample!==prev.lesson?.sample;
   if(switching){stopBrush();tool.panel='base';entry.cancel();}
   specs.shape=prev.s;sel=prev.sel;lesson.restore(prev.lesson);copies.changed();drawing=false;tool.group=[];tool.grow=false;tool.pads=null;
   clearPartPick(tool);
   restorePhotos(tool,specs.shape);
   recallSettings(specs.shape,tool,tool.brush);
   guides=!tool.brush&&!Object.hasOwn(extraTabs,tool.panel)&&!['surface','print','layers','colors','parts','library'].includes(tool.panel);
   if(!hasShape(specs.shape)&&lesson.way()==='ink'){tool.ink='new';drawing=true;}
   groupKey='';render(reframe);
  }
  function step(back){
   const queue=back?undo:redo;
   if(!queue.length||handles.dragging())return;
   (back?redo:undo).push(snapshot());restore(queue.pop());
  }
  function operation(change,reframe=false,keepGroup=false){
   const prev=snapshot();
   try{
    change(specs.shape);
    if(!keepGroup)tool.group=[];
    remember(prev);drawing=false;
    if(!tool.brush)guides=!Object.hasOwn(extraTabs,tool.panel)&&!['surface','print','layers','colors','parts','library'].includes(tool.panel);
    render(reframe);return true;
   }catch(e){specs.shape=prev.s;sel=prev.sel;panel(true);sync();message(e.message,true);return false;}
  }
  function sync(){
   const s=specs.shape;
   const shape=mode==='shape';
   const bar=el('.og-direct');
   el('.og-quick').hidden=bar.hidden=!shape;
   for(const b of all('[data-brush]'))b.setAttribute('aria-pressed',String(b.dataset.brush===tool.brush));el('[data-extra="compare"]').hidden=!shape;
   if(['clayTube','clayPuff'].includes(tool.brush))el('.og-quick [data-brush=clayAdd]').setAttribute('aria-pressed','true');
   const tip=el('.og-instruction');
   tip.textContent=!shape?'余白をドラッグで回転 ・ ホイールでズーム':
    tool.brush?surfaceHint(tool):tool.grow?'面をクリックして追加 ・ Esc で中止':
    drawing&&tool.ink==='drawBranch'?'オレンジの点から枝を描く ・ Esc で中止':
    drawing&&tool.ink!=='new'?(tool.ink==='append'?'端から描き足す ・ Esc で中止':'始点から終点まで描き直す ・ Esc で中止'):
    drawing?(s.symmetric?'中央の紫線から片側へ描く ・ Esc で取消':'ドラッグで中心線を描き直す ・ Esc で取消'):
    !guides||s.equations?'余白をドラッグで回転 ・ ホイールでズーム':
    '点をドラッグで移動 ・ 輪かホイールで太さを変更 ・ 線をダブルクリックで点を追加';
   if(shape&&tool.panel==='parts'&&!tool.brush)tip.textContent='部位をクリック ・ 表面でドラッグして移動 ・ 余白で回転';
   else if(shape&&!tool.brush&&!drawing&&!tool.grow&&tool.panel==='outlines')tip.textContent='正面・右面を描き、下のボタンで輪郭を反映';
   else if(shape&&!tool.brush&&!drawing&&!tool.grow&&!sel)tip.textContent='下のボタンで直接編集 ・ 余白で回転';
   if(shape){
    for(const [a,v] of [['edit',guides&&!drawing&&!s.equations&&!tool.brush],['sketch',drawing],['guides',guides&&!tool.brush]]){
     const b=el('[data-direct="'+a+'"]');b.setAttribute('aria-pressed',String(v));
     b.disabled=!!s.equations&&a!=='sketch';
    }
    el('[data-direct="undo"]').disabled=!undo.length;
    el('[data-direct="redo"]').disabled=!redo.length;
    const sym=el('[data-mirror]');if(sym)sym.checked=!!s.symmetric;
    const holder=el('[data-selection]'),r=currentRow(s,sel);
    if(holder){
     const tag=r?(isBranch(sel.kind)?'枝 '+(+sel.kind.slice(6)+1)+' の点 ':sel.kind==='points'?'制御点 ':(seedLabels[s.blobShapes?.[sel.i]]||'楕円体')+' ')+(sel.i+1)+' / '+rowsOf(s,sel.kind).length:'';
     if(holder.dataset.tag!==tag){
      holder.dataset.tag=tag;
      holder.innerHTML=!r?'':'<div class="og-selection">'+actionBtn('prev','‹','aria-label="前の点"')+
        '<strong>'+tag+'</strong>'+actionBtn('next','›','aria-label="次の点"')+
        '<span data-coords></span></div>'+slider(sel.kind!=='blobs'?'選択した点の太さ':(seedLabels[s.blobShapes?.[sel.i]]||'楕円体')+'の幅（比率固定）','diameter',r[3],Math.max(40,Math.ceil((r[3]||1)*1.5)));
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
   if(shape&&tool.snap&&!drawing&&!tool.grow&&guides)tip.textContent+=' ・ 吸着 '+tool.snap+' mm';
   panel();handles.sync();lesson.sync();copies.sync();designer.sync();staged.sync(mode,tool.brush);entry.sync();
   adjustment?.panel();
   const out=el('.og-fidelity');
   out.hidden=!shape||!s.meshSource||lesson.active()&&lesson.step().page!==3;
   if(!out.hidden)out.innerHTML=preferenceControls(s);
  }
  const startAngle=()=>specs.shape.quad?'quadruped':lesson.active()&&['cub','stance'].includes(specs.shape.figureGuide)?'portrait':null;
  function previewShape(s){
   const mesh=draftMesh(organicProfile(s));
   if(!mesh)return;
   const refs=s.targets.map(k=>api.meshes.get(k)?.geometry).filter(Boolean).map(geometry=>({geometry}));
   view.show([mesh,...refs],reset,startAngle());if(!s.pedestal)reset=false;
   if((s.regions?.length||hasAccent(s))&&!s.monochrome)view.painted(s);
   legend.textContent=refs.length?'操作中 ・ 結合は操作後に計算':'操作中のプレビュー';
  }
  function draft(){
   if(mode!=='shape'||!hasShape(specs.shape)||raf||tool.brush==='bridge'||tool.arranging)return;
   raf=requestAnimationFrame(()=>{
    raf=0;
    if(mode!=='shape'||!d.open||busy)return;
    try{
     previewShape(specs.shape);
    }catch{/* The full validation reports invalid or incomplete input. */}
   });
  }
  function pause(){
   cancel();ready=false;sculpt.disabled=apply.disabled=true;last=null;report.replaceChildren();
   message('操作中…');draft();
  }
  function pick(h,multiple=false){
   if(!multiple&&h&&tool.group.length&&selection(tool,sel).some(c=>keyOf(c)===keyOf(h))){
    tool.group=selection(tool,sel).filter(c=>keyOf(c)!==keyOf(h));sel=h;
   }else if((multiple||tool.multi)&&sel&&h){
    const chosen=selection(tool,sel);
    if(chosen.some(c=>keyOf(c)===keyOf(h))&&chosen.length>1){
     tool.group=chosen.filter(c=>keyOf(c)!==keyOf(h));sel=tool.group.shift();
    }else{tool.group=chosen.filter(c=>keyOf(c)!==keyOf(h));sel=h;}
   }else{sel=h;if(!multiple)tool.group=[];}
   guides=true;sync();
  }
  let placement;
  function commitStroke(stroke){
   // Volume edits can disconnect a solid. Keep the last good preview and
   // both history branches until this particular placement is verified.
   const prior=['form','reinforce','refine'].includes(stroke.brush)&&last&&ready?
    {last,previous,layer:tool.layer,undo:[...undo],redo:[...redo]}:null;
   const ok=operation(s=>{
    commitPaint(s,stroke);if(stroke.brush!=='mask')tool.layer='surface'+(s.surface.length-1);
   });
   if(ok&&prior)placement={...prior,revision};
   return ok;
  }
  function rejectPlacement(prior,reason){
   const before=undo.at(-1);
   undo.splice(0,undo.length,...prior.undo);redo.splice(0,redo.length,...prior.redo);
   previous=prior.previous;tool.layer=prior.layer;
   restore(before);cancel();display(prior.last);lock(false);
   message((reason||'粘土の加工に失敗しました。')+' 今の一手だけ取り消しました。',true);
  }
  const staged=brushReview(d,view,{commit:commitStroke,note:message,unavailable});
  const walls=wallPreview(view,{state,adjusting:()=>adjustment?.active()==='thicken',editing:()=>lesson.active()&&lesson.step().page===2});
  adjustment=positionEditor(d,view,{
   state,tool,blocked:unavailable,note:message,commit:commitStroke,thin:walls.thin,checkWall:walls.sync,
   tools:()=>mode==='shape'&&hasShape(specs.shape)&&!entry.menu.visible()&&!lesson.closing()&&(!lesson.active()||lesson.step().page===2),
   begin(){stopSurface();stopBrush();drawing=false;guides=false;tool.grow=false;tool.group=[];},
   refresh(){sync();review();},
   edit(i,next){
    if(!last||!ready)return;
    const prior={last,previous,layer:tool.layer,undo:[...undo],redo:[...redo]};
    if(operation(s=>{s.surface[i]=next;tool.layer='surface'+i;}))placement={...prior,revision};
   }
  });
  const paint=paintInput(view,{state,thickness:walls.sync,pillow:entry.pillow,
   valid(){
    const bad=all('[data-mold]:invalid').find(n=>n.offsetWidth);
    if(!bad)return true;
    bad.focus();message('入力欄の赤い数値を確認してください。',true);return false;
   },guide:path=>characters.guide(path),pick:pickSurface,note:message,commit:commitStroke,review:staged.review});
  const clayActions={start:startBrush,hide:paint.hide,note:message,thickness:walls.sync,
   allowed:()=>mode==='shape'&&ready&&!unavailable()&&!tool.patch&&!lesson.closing()&&!entry.menu.visible()&&(!lesson.active()||lesson.step().page===2),
   refresh(){panel(true);sync();review();}
  };
  const palette=clayMenu(d,view,tool,clayActions);
  const photos=bindPhotoComparison(d,view,tool,state);view.after(()=>{photos.refresh();lesson.grip.align();adjustment.draw();});
  bindPhotos(d,tool,()=>{panel(true);photos.refresh(true);},message);
  const pads=bindOutlinePads(d,tool,message);
  const handles=editCanvas(view,{
   state,place:p=>entry.place(p),
   begin(h,multi){pending=snapshot();pendingMesh=activeMesh();if(h)pick(h,multi);},
   move(h,v){
    if(tool.ik&&tool.panel==='move'&&endpoint(pending.s,h)&&v[3]===currentRow(pending.s,h)[3]){
     try{
      const next=reach(pending.s,h,v,tool);
      specs.shape=next.s;pending.ikError='';pause();sync();
      if(next.miss>.05)message('手足が届く位置まで移動しました。残り '+fmt(next.miss)+' mm');
     }catch(e){pending.ikError=e.message;message(e.message,true);}
     return;
    }
    deform(specs.shape,pending.s,h,v,tool);pause();sync();
   },
   sprout,
   ink(points){
    const s=structuredClone(pending.s);
    if(lesson.pointEdit()&&tool.ink==='new'){
     const base=seedShape('empty');
     for(const k of Object.keys(s))delete s[k];
     Object.assign(s,base);
    }
    sel=redraw(s,steadyLine(points,tool.steady),tool,pending.sel);
    specs.shape=s;pause();
   },
   finish(aborted,changed,ink,error){
    const prev=pending;pending=null;
    if(!prev)return;
    if(prev.ikError&&!aborted){
     pendingMesh=null;restore(prev);message(prev.ikError,true);return;
    }
    if(aborted){pendingMesh=null;restore(prev);if(ink)message(error||'描く前の形に戻しました。',!!error);return;}
    if(!changed){pendingMesh=null;sync();return;}
    remember(prev);drawing=false;
    if(ink){tool.group=[];guides=true;render(false);}else{sync();schedule(40);}
   },
   wheel(h,row){
    remember(snapshot(),'wheel.'+h.kind+h.i);
    if(!selection(tool,sel).some(c=>keyOf(c)===keyOf(h)))tool.group=[];
    const peers=selection(tool,sel).filter(c=>keyOf(c)!==keyOf(h));
    if(tool.group.length)tool.group=peers;
    sel=h;resizeSelection(specs.shape,specs.shape,h,row[3],tool.group);sync();schedule(190);draft();
   },
   insert(i,row,kind){operation(s=>{sel=insertAt(s,i,row,kind);});}
  });
  const trace=document.createElementNS('http://www.w3.org/2000/svg','svg');trace.classList.add('og-piece-trace');
  el('.og-view').append(trace);
  const pieceApi={
   state,onGuide:p=>guides&&handles.onGuide(p),shape:()=>specs.shape,mesh:activeMesh,stop:stopBrush,note:message,change:operation,
   repaint(){panel(true);sync();review();},
   page(name){stopBrush();stopSurface();drawing=false;tool.panel=name;guides=['line','move','base','width'].includes(name);
    el('.og-edit').scrollTop=0;panel(true);sync();review();},
   branch(h){sel=h;this.page('line');},
   handle(h){sel=h;tool.group=[];this.page('move');},
   top(){el('.og-edit').scrollTop=0;},
   scrollInk(){el('[data-opt="regionIndex"]')?.scrollIntoView({block:'center'});},
   trace(a,b){
    trace.replaceChildren();if(!a)return;
    const line=document.createElementNS(trace.namespaceURI,'line');
    for(const [k,p] of [a,b].entries()){line.setAttribute('x'+(k+1),p[0]);line.setAttribute('y'+(k+1),p[1]);}
    trace.append(line);
   }
  };
  const printTools=fabrication(tool,{...pieceApi,view,el,poseMetadata,poseReferences,openSheet,printProfile:profile,start:startBrush,prove:k=>run(true,false,k),
   metadata(change){
    const prev=snapshot();change(specs.shape);remember(prev);sync();
   }
  });
  const characters=characterTools(tool,{...pieceApi,review,view,photos,start:startBrush});
  const pieces=pieceController(tool,pieceApi),piecePicker=bindPiecePick(view,pieceApi);
  function frameForInk(){
   if(view.orientation()==='iso')view.frame('top');
  }
  function direct(action){
   if(handles.dragging()||mode!=='shape')return;
   const s=specs.shape;
   stopSurface();
   if(action==='undo'||action==='redo'){
    if(tool.patch){stopBrush();return;}
    if(tool.brush==='bridge')stopBrush();
    return step(action==='undo');
   }
   adjustment.exit(false);stopBrush();
   if(action==='edit'||action==='guides'||action==='sketch'){
    drawing=action==='sketch'&&!drawing;
    guides=action==='guides'?!guides:true;
    if(drawing){tool.ink='new';frameForInk();message('新しく描くと今の形を置き換えます。Esc で中止できます。');}
    sync();return;
   }
   if(action==='erase')return operation(s=>{sel=erase(s,sel);});
   if(action==='blob')return operation(s=>{sel=addBlob(s,sel);});
   if(action==='add')return operation(s=>{
    if(isBranch(sel?.kind)){
     const pts=rowsOf(s,sel.kind),end=pts.length-1;
     if(anchored(s,{kind:sel.kind,i:end})||sel.i>0&&sel.i<end){
      const index=Math.min(sel.i,end-1);
      const p=pts[index].map((v,j)=>(v+pts[index+1][j])/2);
      sel=insertAt(s,index+1,p,sel.kind);
     }else sel=extend(s,false,sel.kind);
     return;
    }
    if(sel?.kind==='points'&&sel.i>0&&sel.i<s.points.length-1){
     const path=organicProfile(s).path;
     const v=path[Math.round((sel.i+.5)*(path.length-1)/(s.points.length-1))];
     sel=insertAt(s,sel.i+1,v);
    }else sel=extend(s,sel?.kind==='points'&&sel.i===0);
   });
   if(action==='next'||action==='prev'){
    const seq=kinds(s).flatMap(kind=>rowsOf(s,kind).map((_,i)=>({kind,i}))).filter(h=>!anchored(s,h));
    const at=seq.findIndex(h=>h.kind===sel?.kind&&h.i===sel?.i);
    if(seq.length)pick(seq[(at+seq.length+(action==='prev'?-1:1))%seq.length]);
   }
  }
  function cancel(){
   cancelAnimationFrame(raf);raf=0;
   revision++;clearTimeout(timer);job?.abort();job=null;
  }
  function usePractice(s,sample){
   if(mode!=='shape'||!d.open||unavailable()||tool.patch)return false;
   organicProfile(s);
   const prev=snapshot();
   const initial=entry.menu.visible()&&!ready&&!undo.length;
   entry.menu.leave();lesson.stop();if(!initial)remember(prev);specs.shape=s;
   loadDetails();sel=firstHandle(s);tool.pads=null;
   lesson.recover({step:{easy:true,page:sample==='kakapo'?3:2},copy:{lesson:{sample}}});
   expanded=false;render(true);return true;
  }
  async function practice(){
   if(openingTutorial||tutorial||lesson.closing())return;
   openingTutorial=true;
   try{
    const {openTutorial}=await import('./organic-tutorial.js');
    if(!d.open||active!==d||unavailable())return;
    tutorial=openTutorial({kernel:api.kernel,profile,editing:!!editing,
     transfer:mode==='shape'&&!tool.patch?usePractice:null,
     finish:()=>{tutorial=null;}});
   }catch(error){message('練習画面を開けませんでした。'+error.message,true);}
   finally{openingTutorial=false;}
  }
  function requestClose(){
   if(entry.menu.visible())entry.menu.leave();
   if(staged.open()){staged.finish(false);return;}
   if(!busy&&lesson.confirmExit())return;
   close();
  }
  function close(){
   if(active!==d)return;
   tutorial?.close();entry.dispose();designer.dispose();lesson.dispose();copies.finish();
   active=null;window.removeEventListener('keydown',keys,true);cancel();printTools.reset();piecePicker.dispose();palette.dispose();adjustment.dispose();walls.dispose();paint.dispose();pads.cancel();handles.dispose();view.dispose();d.close();d.remove();
  }
  function message(text,error=false){status.dataset.error=String(error);status.textContent=text;}
  function lock(value){
   busy=value;el('.og-detail-tools').inert=el('.og-adjust').inert=value;el('.og-quick').inert=el('.og-direct').inert=value;el('.og-fields').inert=value;el('.og-tabs').inert=value;
   el('[data-action="refresh"]').disabled=value;sculpt.disabled=apply.disabled=value||!ready||!!tool.patch||tool.grow||tool.brush==='bridge';
   lesson.sync();copies.sync();designer.sync();entry.sync();adjustment?.panel();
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
   view.show(outputs,reset,startAngle(),data.info?.pedestal,data.info?.fittings,data.info?.grasp,s.grasp&&api.meshes.get(s.grasp.id)?.geometry);reset=false;last=data;
   if(mode==='shape'&&!lesson.active()&&tool.panel==='print'&&s.pedestal)panel(true);
   report.innerHTML=results(mode,s,data,lookup);showRow(row);
   legend.textContent=data.info?.direct?'元の部品の表面 ・ '+data.info.faces+' 三角面':data.info?.pitch?'格子間隔 約 '+fmt(data.info.pitch)+' mm  ・  '+data.info.faces+' 三角面':
    mode==='probe'?'支持面と棒の接触位置':mode==='audit'?'選択中の '+s.targets.length+' 部品':outputs.length+' 個のソリッド';
   ready=s.type==='organic';review();adjustment.panel();photos.refresh(true);
   if(tool.patch){patchPreview();return;}
   if((s.joint||data.info?.jointError)&&!ready)return;
   if(data.info?.finish?.detached){message('接続先を見つけられない加工を省きました。「レイヤー」で位置を確認してください。',true);return;}
   if(data.info?.finish?.unchanged){message('変化がない表面操作があります。保護範囲や半径を確認してください。');return;}
   if(data.info?.finish?.limited){message('部分的な細分化を面数の上限まで行いました。');return;}
   if(tool.brush==='guard'&&tool.guardKind==='auto'&&s.guards?.at(-1)?.label){
    message(s.guards.at(-1).label+' を認識して保護しました。');return;
   }
   if(tool.brush==='rebuild'&&data.info?.finish?.rebuilt){message('選んだ範囲の面をつなぎ直しました。');return;}
   const thin=mode==='shape'&&fineFeature(s,data.info?.pitch);
   if(thin){
    message(thin.target+'（幅 '+fmt(thin.width)+' mm）は格子2つ分未満です。形が欠ける場合は'+
     (s.detail==='fine'?'少し太くしてください。':'細かくして確認してください。'));
    if(s.detail!=='fine'){
     const refine=document.createElement('button');
     refine.type='button';refine.dataset.extra='refine';refine.textContent='細かく再計算';
     status.prepend(refine);
    }
    return;
   }
   message(mode==='audit'&&!data.complete?'一部を確認できませんでした。結果を確認してください。':
    ready?'プレビューを更新しました。確定時に立体を検査します。':'検査結果を更新しました。モデルは変更されません。',mode==='audit'&&!data.complete);
  }
  function useWidths(spec){
   if(!el('[data-width-panel][data-dirty]'))return;
   const plan=updateWidthChart(el('.og-more'),spec,sel);
   if(!plan)throw Error('「太さ」の入力を確認してください。');
   if(plan.changes)applyWidths(spec,plan.kind,plan.diameters);
  }
  async function run(commit,thenSculpt=false,inspect='',wholeBase=false,single=false,clip=null){
   if(busy||!d.open||mode==='shape'&&!hasShape(specs.shape)||commit&&(tool.patch||!ready||tool.grow||tool.brush==='bridge'))return;
   const prior=placement?.revision===revision&&mode==='shape'&&!commit&&!inspect?placement:null;
   placement=null;
   cancel();
   const rev=revision,controller=job=new AbortController();
   const isCurrent=()=>d.open&&rev===revision&&!controller.signal.aborted;
   const current=specs[mode],source=current.meshSource;
   // An interactive preview needs the editable mesh and the presence of
   // its original, but never the multi-megabyte lossless payload.
   const spec=structuredClone(!commit&&source?.master?{...current,meshSource:{...source,master:{...source.master,bytes:undefined}}}:current);
   if(spec.type==='organic'){spec.id=id;if(!commit)spec.type='organicPreview';}
   lock(commit);
   try{
    if(inspect.startsWith('piece-')){
     useWidths(spec);
     const sample=proofSpec(spec,inspect.slice(6),wholeBase,clip);
     message('元の作品を残して、試し刷りの立体を切り出しています…');
     const compute=(input,operation)=>api.kernel.run(input,operation,{foreground:true,signal:controller.signal,timeout:180000,
      onProgress:p=>{if(isCurrent()&&p.stage)message(p.stage);}});
     if(single){
      const saved=await exportProofStl(sample,compute,isCurrent);
      if(isCurrent())message(saved||'試し刷りの保存を取り消しました。');
      return;
     }
     const parts=await compute([],sample);
     if(!isCurrent())return;
     downloadProof(sample,parts);
     message('部分試し刷りを保存しました。「開く」で読み込んでから出力できます。');
     return;
    }
    if(inspect==='trial'){
     const sample=trialSpec(spec,tool);
     message('球と受け口の試験片を作成しています…');
     const parts=await api.kernel.run([],sample,{foreground:true,signal:controller.signal,timeout:120000});
     if(!isCurrent())return;
     const stored=downloadTrial(sample,parts,tool);tool.trialIndex=null;panel(true);
     message(stored?'試験片を別ファイルに保存しました。開いて出力してください。':'試験片を保存しました。端末に番号を記録できないため、直径を控えてください。',!stored);
     return;
    }
    if(commit&&mode==='shape')useWidths(spec);
    if(api.getFeatures()!==original)throw Error('モデルが変更されました。開き直してください。');
    if((mode==='probe'||mode==='sizes')&&!spec.target)throw Error('先に対象の立体を作成してください。');
    if(mode==='merge'&&spec.targets.length<2)throw Error('つなぐ部品を2つ以上選んでください。');
    if(mode==='audit'&&spec.targets.length<2)throw Error('検査する部品を2つ以上選んでください。');
    message(inspect?'加工後の形を計算しています…':commit?'ソリッドを作成しています…':'計算しています…');
    if(inspect==='proofShape'&&savedFigure&&JSON.stringify(spec)===savedFigure){
     printTools.receive(spec,editing,inspect,true);return;
    }
    let data=(commit&&!inspect&&spec.kit&&kitCache?.key===JSON.stringify(spec)&&kitCache.data)||(commit&&printTools.prior(spec))||await api.kernel.run(before,spec,{foreground:true,signal:controller.signal,timeout:spec.articulations?.length||spec.kit?300000:120000,
     onProgress:p=>{if(isCurrent()&&p.stage)message(p.stage);}});
    if(!isCurrent())return;
    if(inspect){printTools.receive(spec,data,inspect);return;}
    if(commit){
     // Removing the last source/stamp colour must clear its face ranges
     // when the updated result is merged over an older history record.
     const old=editing?.spec;
     if(!data.bodyFaceColors&&editing?.bodyFaceColors?.[id]&&(old?.meshSource?.colors||old?.surface?.some(f=>f.ink))){
      data.bodyFaceColors={...editing.bodyFaceColors};delete data.bodyFaceColors[id];
     }
     await api.apply(spec,data,editing,original,isCurrent);
     // First-time users may finish without ever pressing the mode switch.
     // Reopen their saved feature on the adjustment step in the same editor.
     if(lesson.active())rememberBeginner(true);
     if(mode==='shape')copies.finish(true);
     close();
     if(thenSculpt){
      try{
       if(!api.bodies(api.getFeatures()).some(b=>b.id===spec.id))throw Error('後続の加工で対象が変わりました。仕上げる部品を選んでスカルプトを開いてください。');
       await openSculptForBody(spec.id,'有機造形');
      }catch(error){api.notify(error.message);}
     }
     return;
    }
    if(mode==='shape'&&lockInfo(specs.shape)){
     const fit=await fitPreview(specs.shape,data,async shape=>{
      message('仕上がり寸法を合わせています…');
      return api.kernel.run(before,{...shape,id,type:'organicPreview'},{foreground:true,signal:controller.signal,timeout:120000});
     },isCurrent);
     if(!isCurrent())return;
     if(fit.s!==specs.shape){
      specs.shape=fit.s;data=fit.data;copies.changed();
      if(!lesson.active()){el('.og-fields').innerHTML=fields(mode,specs.shape,bodies,editing,sel,expanded);sync();}
     }
     if(fit.error>.05){
      display(data);ready=false;
      message('指定寸法との差が大きいため、仕上げで固定を解除するか、指定値を調整してください。',true);return;
     }
    }
    display(data);
   }catch(e){
    if(isCurrent()){
     if(prior&&undo.length)return rejectPlacement(prior,e.message);
     if(!commit){if(mode!=='shape')view.show([]);reset=true;legend.textContent='入力を確認してください';}
     message(e.message||'計算を完了できませんでした。',true);
    }
   }finally{if(isCurrent()){job=null;lock(false);}}
  }
  function schedule(ms=310){
   walls.off();kitCache=null;printTools.reset();cancel();ready=false;sculpt.disabled=apply.disabled=true;last=null;report.replaceChildren();
   if(mode==='shape'&&!hasShape(specs.shape)&&lesson.isGuided()){
    const way=lesson.way();
    view.show([],true,way==='basics'?'top':'front');reset=false;
    legend.textContent='';message(way==='ink'?'押したまま線を描き、離して立体にします。':way==='photo'?'まず正面の写真を選びます。':'球を置くか、描きたい形を選びます。');
    lesson.sync();designer.sync();entry.sync();return;
   }
   message('プレビューを更新中…');legend.textContent='再計算中';lesson.sync();designer.sync();
   timer=setTimeout(()=>run(false),ms);
  }
  function render(reframe=true){
   palette.close();printTools.reset();inspectorId='';tool.grow=false;tool.confirm=false;
   if(mode!=='shape'){tool.compare=false;view.previous(null);el('.og-reading').textContent='';}
   const y=el('.og-edit').scrollTop;
   for(const b of all('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===mode));
   rememberExpanders();
   el('.og-fields').innerHTML=lesson.active()?'':fields(mode,specs[mode],bodies,editing,sel,expanded);
   sync();if(!reframe)el('.og-edit').scrollTop=y;
   const colored=mode==='shape'&&!specs.shape.monochrome&&(specs.shape.regions?.some(r=>!r.hidden)||hasAccent(specs.shape));
   sculpt.hidden=!['shape','merge'].includes(mode)||!!(specs[mode].joint||specs[mode].printPack||specs[mode].articulations?.length)&&!colored;
   sculpt.textContent=colored?'色付きスカルプト':editing?'更新してスカルプト':'作成してスカルプト';
   sculpt.title=colored?'この画面で色と一緒に表面を動かします。最後に作成または更新します。':'形を確定して、続けて表面をブラシで加工します';
   apply.hidden=specs[mode].type!=='organic';apply.textContent=editing?'更新':specs[mode].kit?(specs[mode].kit.layout!=='assembled'?'部品を並べて作成':'組み立て部品を作成'):specs[mode].printPack?'並べて作成':specs[mode].articulations?.length?'可動部品を作成':colored?(specs.shape.joint?'色別に分割して作成':'色別に作成'):specs[mode].joint?'分割して作成':'作成';
   if(reframe){el('.og-edit').scrollTop=0;reset=true;row=0;view.show([]);}
   schedule(mode==='shape'?35:0);
   if(mode==='shape'&&(reframe||!tool.brush||tool.brush==='cut'))draft();
  }
  d.addEventListener('toggle',event=>{
   if(event.target.dataset.ogOpen&&event.target.isConnected)(tool.openBlocks??={})[event.target.dataset.ogOpen]=event.target.open;
   if(event.target.matches('.og-values')&&event.target.isConnected&&!specs.shape.equations)expanded=event.target.open;
  },true);
  d.addEventListener('focusin',event=>{
   const a=event.target.dataset.key?.split('.');
   if(mode==='shape'&&a?.length===3)pick({kind:a[0],i:Number(a[1])});
  });
  d.addEventListener('change',event=>{
   if(specs.shape.meshSource&&event.target.matches('[data-detail-mode],[data-keep-ink]'))return operation(s=>changePreference(s.meshSource,event.target));
   if(entry.change(event.target)||lesson.change(event.target))return;
   const k=event.target.dataset.opt;
   if(k&&printTools.finish(k,event.target.value))return;
   if(k?.startsWith('face-')||k?.startsWith('body-')){characters.finish(k,event.target.value);return;}
   if(k!=='layerName'&&k!=='partName')return;
   const title=event.target.value.trim()||event.target.placeholder;
   const target=el('[data-extra="layerPick-'+tool.layer+'"]');
   if(k==='layerName'&&target)target.textContent=title;
   const row=el('[data-opt="regionIndex"]')?.selectedOptions[0];
   if(k==='partName'&&row)row.textContent=title+' ・ 色 '+(specs.shape.regions[tool.regionIndex].ink+1);
  });
  d.addEventListener('input',event=>{
   if(busy)return;
   const t=event.target,s=specs[mode],{key,body,adjust}=t.dataset;
   if(moldEdit(tool,t,clayActions)||entry.input(t))return;
   if(t.hasAttribute('data-beginner-size')){lesson.sizing(true);return;}
   if(t.dataset.beginnerRange){t.closest('label').querySelector('output').textContent=t.value+' '+t.dataset.unit;lesson.slide(t);return;}
   if(tool.brush==='bridge'&&['otherBody','body'].includes(t.dataset.opt))stopBrush();
   if(t.dataset.opt)return optionChange(t);
   if(t.hasAttribute('data-mirror'))return operation(o=>symmetry(o,sel,t.checked));
   if(!key&&!body&&!adjust)return;
   if(mode==='shape')remember(snapshot(),key||adjust||'');
   if(adjust){
    if(adjust==='diameter')resizeSelection(s,s,sel,+t.value,tool.group);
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
      if(mate===h.i)t.value=currentRow(s,h)[name];
     }else{item[name]=v;bindRoots(s);}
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
   if(action==='close')return requestClose();
   if(unavailable()&&!(frame&&staged.open()))return;
   if(adjustment.active()&&!frame&&cmd!=='undo'&&cmd!=='redo'&&action!=='refresh')adjustment.exit(false);
   if(button.dataset.start)return entry.choose(button.dataset.start);
   if(button.dataset.origin)return entry.click(button.dataset.origin);
   if(entry.waiting())return;
   if(button.dataset.tutor==='open')return practice();
   if(button.dataset.copy)return copies.click(button.dataset.copy);
   if(button.dataset.beginner==='discard'){copies.finish(true);return close();}
   if(button.dataset.beginner==='keep')return copies.save().then(ok=>{
    if(ok)close();
    else{lesson.click('stay');message('下書きを保存できません。端末の空き容量を確認してください。',true);}
   });
   if(button.dataset.beginner)return lesson.click(button.dataset.beginner);
   if(button.dataset.moldChoice)return moldChoice(tool,button.dataset.moldChoice,clayActions);
   if(button.dataset.brush)return startBrush(button.dataset.brush);
   if(button.dataset.panel){
    stopBrush();stopSurface();drawing=false;tool.panel=button.dataset.panel;guides=!Object.hasOwn(extraTabs,tool.panel)&&!['surface','print','layers','colors','parts','library'].includes(tool.panel);tool.confirm=false;tool.multi=false;tool.group=[];
    el('.og-edit').scrollTop=0;panel(true);sync();review();
    if(ready&&status.dataset.error!=='true')message(({layers:'編集する加工を右の一覧から選びます。',colors:'色と範囲を決めて部位を追加できます。',outlines:'正面と右面に外周を描きます。',move:'動かす点を選んでください。'})[tool.panel]||'プレビューを確認し、作成するときに立体を検査します。');
    return;
   }
   if(button.dataset.extra)return extra(button.dataset.extra);
   if(frame){view.frame(frame==='iso'&&startAngle()||frame);return;}
   if(cmd)return direct(cmd);
   if(button===sculpt&&mode==='shape'&&!s.monochrome&&s.regions?.some(r=>!r.hidden)){
    tool.sculptColors=true;stopBrush();startBrush('grab');return;
   }
   if(button===apply||button===sculpt){if(!lesson.sizing())return run(true,button===sculpt);message('「かんたん」の仕上げで寸法を反映または取り消してください。',true);return;}
   if(action==='refresh')return schedule(0);
   if(action==='boss'){close();api.openBoss();return;}
   if(show!=null)return showRow(Number(show));
   if(tab){stopBrush();stopSurface();mode=tab;drawing=false;render();return;}
   if(preset)return operation(()=>{
    specs.shape={...organicPreset(preset),detail:s.detail,targets:s.targets,keep:s.keep};
    loadDetails();sel=firstHandle(specs.shape);tool.pads=null;expanded=false;
   },true);
   if(add)return operation(()=>{sel=extend(s);});
   if(remove)return operation(()=>{
    const [kind,index]=remove.split('.');sel=erase(s,{kind,i:+index});
   });
   if(clear)return operation(()=>{
    if(!s.blobs.length)throw Error('楕円体を追加してから中心線を消してください。');
    if(s.branches?.some(b=>b.anchor?.kind==='points'||b.endAnchor?.kind==='points')||s.locks?.some(k=>k.startsWith('points.')))throw Error('枝か固定点が残っています。');
    s.points=[];if(s.pointSections)for(const name of Object.keys(s.pointSections))if(name.startsWith('points.'))delete s.pointSections[name];sel=firstHandle(s);
   });
  });
  function unavailable(){return busy||adjustment?.dragging()||staged.open()||lesson.grip.dragging()||handles.dragging()||piecePicker.dragging()||paint.dragging()||pads.dragging();}
  function keys(event){
   if(!d.open||tutorial||mode!=='shape'||event.isComposing||copies.opened()||el('dialog[open]'))return;
   const k=event.key.toLowerCase();
   if(k==='escape'&&adjustment.escape()){event.stopImmediatePropagation();event.preventDefault();return;}
   if(event.target.dataset.arr&&k==='enter'){event.stopImmediatePropagation();event.preventDefault();event.target.blur();return;}
   if(palette.key(event,k))return;
   if(entry.menu.visible()){
    if(k==='escape'){event.stopImmediatePropagation();event.preventDefault();if(!entry.menu.cancel())requestClose();}
    return;
   }
   if(entry.waiting()){
    if(k==='escape'){event.stopImmediatePropagation();event.preventDefault();entry.cancel();}
    return;
   }
   if(k==='enter'&&event.target.dataset.originMm){
    event.preventDefault();event.stopImmediatePropagation();
    const field=event.target.dataset.originMm;
    if(!unavailable()&&field!=='pen')entry.click(field==='puff'?'puff-resize':['first','last'].includes(field)?'widths':'resize');
    return;
   }
   if(staged.key(event,k))return;
   if(lesson.closing()){
    if(k==='escape'){event.preventDefault();event.stopImmediatePropagation();lesson.click('stay');}
    return;
   }
   const returnFromPose=el('.od-joint-test [data-leave]');
   if(returnFromPose){
    if(k==='escape'){
     event.preventDefault();event.stopImmediatePropagation();
     const back=el('.od-joint-test [data-pose-tools]:not([hidden]) [data-hide-tools]');
     (back||returnFromPose).click();
    }
    return;
   }
   if(k==='escape'&&lesson.grip.dragging()){event.preventDefault();event.stopImmediatePropagation();lesson.grip.cancel();return;}
   if(k==='escape'&&piecePicker.dragging()){event.preventDefault();event.stopImmediatePropagation();piecePicker.cancel();return;}
   if(k==='escape'&&(tool.brush||pads.dragging())){
    event.stopImmediatePropagation();event.preventDefault();
    if(pads.dragging())pads.cancel();else if(paint.dragging())paint.cancel();else{stopBrush();if(!lesson.pointEdit())message('表面の操作を終了しました。');}
    return;
   }
   if(k==='escape'&&(drawing||handles.dragging()||tool.grow)){
    stopSurface();
    event.stopImmediatePropagation();event.preventDefault();
    handles.cancel();drawing=false;sync();return;
   }
   if(k==='enter'&&event.target.hasAttribute('data-beginner-size')){
    event.preventDefault();event.stopImmediatePropagation();if(!unavailable())lesson.click('scale');return;
   }
   if(event.target.closest('input:not([type=range]),select,textarea'))return;
   if((event.ctrlKey||event.metaKey)&&['z','y'].includes(k)){
    event.preventDefault();event.stopImmediatePropagation();
    if(!unavailable())direct(k==='z'&&!event.shiftKey?'undo':'redo');
   }
   if(!event.repeat&&['delete','backspace'].includes(k)){
    event.preventDefault();event.stopImmediatePropagation();if(!unavailable()&&!lesson.active()&&guides&&!drawing)direct('erase');
   }
  }
  window.addEventListener('keydown',keys,true);
  d.addEventListener('cancel',e=>{e.preventDefault();requestClose();});d.addEventListener('close',close);
  if(editing&&mode==='shape'&&startEasy){
   const origin=guidedOrigin(specs.shape);
   if(origin)lesson.begin(...origin,2);
  }
  active=d;d.showModal();
  if(!editing&&startEasy){copies.sync();entry.menu.open(true);}
  else render();
 }
 return {open,close:()=>active?.close()};
}
