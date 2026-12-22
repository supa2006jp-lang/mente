import {requestViewportRender,requestOverlayFrame} from './viewport-frames.js';
import {hingeCommandName} from './tool-catalog.js';
import {initialDovetailWidth} from './dovetail-edge.js';
import {motionRowColor,motionReportCsv} from './motion-report.js';
import {crossedCollision} from './motion-sampling.js';
import {featureEnabled} from './feature-switches.js';
import {showSwingReport,swingOverlay} from './offset-hinge-sweep-view.js';
import {hingeSupportView} from './offset-hinge-support-view.js';
import {hingeDimensions,hingeDefaults,hingeSizes,retentionSteps,latchEngagements,detentSteps} from './offset-hinge-section.js';
import {ridgeEditor} from './snap-lid-ridge-ui.js';
import {snapLidFields,coverKey,coverDefaults} from './snap-lid-fields.js';
import {sectionCap,sectionSegments} from './section-view.js';
import {getPrintProfile} from './project-session.js';
import * as THREE from 'three';
import {KernelClient} from './kernel-client.js';
import {draggableDialog} from './draggable-dialog.js';
import {floorLabelPattern} from './floor-label-pattern.js';
import {storageTrayHistory} from './storage-tray-history.js';
import {ratchetDimensions,ratchetNumbers,ratchetPreload,ratchetEndNumbers} from './ratchet-settings.js';

const names={storageTray:'専用収納トレー',dovetail:'蟻継ぎ',offsetHinge:hingeCommandName,motionSetup:'動作確認',ratchet:'ラチェット／クリック機構'};
const field=(key,label,value,min,max,step='any')=>`<label>${label}<input data-key="${key}" type="number" value="${value}" min="${min}" max="${max}" step="${step}" required></label>`;
const check=(key,label,checked=true)=>`<label class="workshop-check"><input data-key="${key}" type="checkbox" ${checked?'checked':''}>${label}</label>`;
function geometry(output){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(output.vertices,3));g.setIndex(output.triangles);g.computeVertexNormals();return g;}
export function createPartWorkshop({showDovetailAssembly,scene,meshes,host,camera,bodyName,getFeatures,apply,notify,fitPreview}){
 const worker=new KernelClient(),dialog=document.createElement('dialog');dialog.id='part-workshop-dialog';dialog.setAttribute('aria-label','部品作成・動作確認');document.body.append(dialog);
 const style=document.createElement('style');style.textContent=`#part-workshop-dialog label{color:#20485b}#part-workshop-dialog input:not([type=checkbox]),#part-workshop-dialog select{background:white;color:#20485b;border:1px solid #87acc3;border-radius:5px}#part-workshop-dialog button{background:#e4f3fa;color:#20485b;border:1px solid #87acc3;border-radius:6px}#part-workshop-dialog button:disabled{opacity:.5}#part-workshop-dialog label.workshop-check,#part-workshop-dialog .workshop-bodies label{display:flex;align-items:center;gap:5px}#part-workshop-dialog{position:fixed;inset:auto;box-sizing:border-box;width:390px;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);margin:0;padding:18px;overflow:auto;z-index:130;background:#f5fbff;color:#20485b;border:1px solid #86afc6;border-radius:12px;box-shadow:0 6px 30px #1234}#part-workshop-dialog .dialog-heading{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #b8cfda;margin-bottom:10px}#part-workshop-dialog h2{font-size:19px;margin:0 0 12px}#part-workshop-dialog label{display:block;margin:8px 0}#part-workshop-dialog input:not([type=checkbox]),#part-workshop-dialog select{box-sizing:border-box;width:100%;padding:7px}#part-workshop-dialog .workshop-fields{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}#part-workshop-dialog label[hidden]{display:none}#part-workshop-dialog input[type=checkbox]{width:auto;margin-right:8px}#part-workshop-dialog .workshop-bodies{max-height:160px;overflow:auto;border:1px solid #c1d6e1;padding:6px}#part-workshop-dialog button{padding:8px;margin:4px 3px 4px 0}#part-workshop-dialog [data-action=apply]{background:#0784a7;color:white}#part-workshop-dialog [data-role=error]{color:#b24324;white-space:pre-wrap}#part-workshop-dialog [data-role=status]{white-space:pre-wrap;font-size:13px}#part-workshop-dialog small{display:block;margin:8px 0}#part-workshop-handle{position:absolute;z-index:91;border:2px solid white;border-radius:10px;background:#087fa1;color:white;padding:8px;cursor:grab;touch-action:none;box-shadow:0 2px 9px #3457}#part-workshop-handle[hidden]{display:none}`;document.head.append(style);
 const handle=document.createElement('button');handle.id='part-workshop-handle';handle.type='button';handle.hidden=true;handle.title='ドラッグして動かす';host.append(handle);
 dialog.innerHTML=`<form><div class="dialog-heading"><h2 data-role="title">部品作成・動作確認</h2><button type="button" data-action="close" aria-label="閉じる">×</button></div><div data-role="fields"></div><p data-role="status" role="status"></p><p data-role="error" role="alert"></p><div data-role="range"></div><div><button type="button" data-action="preview">精密プレビュー</button><button type="button" data-action="fit" disabled>プレビューを全体表示</button></div><div><button type="button" data-action="cancel">キャンセル</button><button type="submit" data-action="apply" disabled>作成</button></div></form>`;
 const compact=document.createElement('style');
 compact.textContent=`
  body:has(#part-workshop-dialog[open][data-workshop=dovetail]) #edge-overlay {display:none!important}
  #part-workshop-dialog[data-workshop=dovetail] [data-role=entry-note] {font-size:12px;line-height:1.5;color:#315466;margin:5px 0}
  #part-workshop-dialog[data-workshop=dovetail] [data-role=run-info]:not(:empty) {font-size:12px;line-height:1.6;font-variant-numeric:tabular-nums;margin:5px 0 8px;color:#20546b;font-weight:600}
  #part-workshop-dialog[data-workshop=dovetail] label[hidden] {display:none!important}
  #part-workshop-dialog[data-workshop=offsetHinge] {padding:12px 16px;font-size:13px}
  #part-workshop-dialog[data-workshop=offsetHinge] label{margin:4px 0}
  #part-workshop-dialog[data-workshop=offsetHinge] :is(input:not([type=checkbox]),select){padding:5px}
  #part-workshop-dialog[data-workshop=offsetHinge] small{margin:5px 0;font-size:12px}
  #part-workshop-dialog[data-workshop=offsetHinge] summary{cursor:pointer;font-weight:600;padding:7px 0}
  #part-workshop-dialog[data-workshop=offsetHinge] button{padding:6px 8px}
  #part-workshop-dialog[data-workshop=offsetHinge] [data-role=status]:not(:empty){background:#e3f4f8;border-left:3px solid #0784a7;padding:6px 9px;margin:7px 0;line-height:1.48}
  #part-workshop-dialog[data-workshop=offsetHinge] .hinge-bodies{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:end}
  #part-workshop-dialog[data-workshop=offsetHinge] [hidden]{display:none!important}
  #part-workshop-dialog .hinge-check{border:1px solid #b4d4e0;background:#fff;border-radius:7px;margin:6px 0;padding:1px 8px}
  #part-workshop-dialog .hinge-check table{width:100%;font-size:12px;text-align:right;font-variant-numeric:tabular-nums;border-collapse:collapse}
  #part-workshop-dialog .hinge-check :is(td,th){padding:5px 3px;border-bottom:1px solid #e2edf2}
  #part-workshop-dialog .hinge-check :is(td,th):first-child{text-align:left}
  #part-workshop-dialog .hinge-check tr.recommended{background:#e1f5ee;color:#185b4c;font-weight:600}
  #part-workshop-dialog .hinge-check [data-role=print-issues]{color:#914600}
  #part-workshop-dialog .hinge-pair{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
  #part-workshop-dialog[data-workshop=offsetHinge]{scroll-padding-bottom:62px}
  #part-workshop-dialog[data-workshop=offsetHinge] form>div:has([data-action=apply]){position:sticky;bottom:-12px;background:#f5fbff;padding:6px 0;border-top:1px solid #c7dbe5}
  #part-workshop-dialog[data-workshop=offsetHinge] [data-role=hinge-open]{accent-color:#1182a4;display:block}`;
 document.head.append(compact);
 draggableDialog(dialog);
 let type,original,history,requestHistory,editing,id,version=0,timer,group,hidden=[],cached=null,busy=false,playing=false,playFrame,lastFrame=0,restoreAssemblyView=null,entryEdge=null,pickedAxis=null,face=null,drag=null,rangeRows=[],rangeSignature=null,config=null;
 const resultCache=new Map(),patternCache=new Map();let cacheBytes=0,computations=0,cacheHits=0,lastMs=0;
 const stats=()=>host.dataset.workshopPerformance=JSON.stringify({computations,cacheHits,lastMs,inflight:busy,cacheEntries:resultCache.size});
 function pattern(text){if(patternCache.has(text))return patternCache.get(text);const value=floorLabelPattern(text);patternCache.set(text,value);while(patternCache.size>32)patternCache.delete(patternCache.keys().next().value);return value;}
 function remember(signature,spec,result){
  const bytes=JSON.stringify(spec).length*2+result.outputs.reduce((n,o)=>n+(o.brep?.length||0)*2+((o.vertices?.length||0)+(o.triangles?.length||0)+(o.normals?.length||0))*8,0);if(bytes>24*1024*1024)return;
  if(resultCache.has(signature)){cacheBytes-=resultCache.get(signature).bytes;resultCache.delete(signature);}resultCache.set(signature,{spec,result,bytes});cacheBytes+=bytes;
  while(resultCache.size>3||cacheBytes>24*1024*1024){const [key,value]=resultCache.entries().next().value;resultCache.delete(key);cacheBytes-=value.bytes;}
 }
 const $=key=>dialog.querySelector(`[data-key="${key}"]`),action=key=>dialog.querySelector(`[data-action="${key}"]`),role=key=>dialog.querySelector(`[data-role="${key}"]`);
 let supports=null,swingMarks=null,comparison=null;
 let fitFirstRatchet=false,hingePoseKey='',hingeAngle=null,coverFocus=null,coverRidgeEditor;
 function syncRatchet(){
  const oneWay=$('mode').value==='ratchet';
  const inside=$('pawlSide').value==='inside',print=$('layout').value==='print';
  $('preload').disabled=!inside;
  $('preload').parentElement.hidden=!inside;
  const cap=$('capSide').value,post=$('postSide').value,wheelSide=inside?'pawl':'teeth';
  for(const select of [$('capSide'),$('postSide')]){
   select.querySelector('[value=pawl]').textContent=inside?'爪側（中心ハブ・上面）':'爪側（外枠・底面）';
   select.querySelector('[value=teeth]').textContent=inside?'歯側（内歯リング・底面）':'歯側（爪車・上面）';
  }
  for(const key of Object.keys(ratchetEndNumbers)){
   const input=$(key),active=(key==='capThickness'?cap:post)!=='none';
   input.disabled=!active;input.parentElement.hidden=!active;
  }
  role('ratchet-diameter').textContent=inside?'外輪の外径 (mm)':ratchetNumbers.wheelDiameter.label;
  role('ratchet-thickness').textContent=inside?'中心ハブの厚み (mm)':ratchetNumbers.thickness.label;
  role('ratchet-direction').textContent=inside?'中心ハブを回せる方向（外輪を固定し、上から見て）':'回せる方向（上から見て）';
  $('direction').disabled=!oneWay;
  $('direction').parentElement.hidden=!oneWay;

  const count=$('teeth').valueAsNumber;
  role('ratchet-pitch').textContent=Number.isInteger(count)&&count>=ratchetNumbers.teeth.min&&count<=ratchetNumbers.teeth.max?'1クリック '+Number((360/count).toFixed(2))+'°':'';
  if(inside){
   role('ratchet-help').textContent=print?'ばね爪を自由な形で平らに印刷します。爪を中心側へ押しながら、ハブを外輪の支軸に差し込んでください。':'爪が内歯に当たり、押し付け量の分だけ内側にたわんだ形です。印刷には「印刷用に並べる」を選んでください。';
  }else role('ratchet-help').textContent=print?'外枠と爪車を平らに並べます。印刷後、爪車の中心穴を外枠の支軸に差し込みます。':'爪車を外枠の支軸に載せた位置で表示します。';
  if(!print&&post===wheelSide)role('ratchet-help').textContent+=' 円柱の根元には支軸が入るすき間があります。長さは台座から先端までです。';
  if(print&&cap===wheelSide&&post!==wheelSide)role('ratchet-help').textContent+=' 中心側の部品は蓋を下に配置します。蓋の上に浮く部分はスライサーでサポートを確認してください。';
  if(print&&post!=='none'&&post!==wheelSide)role('ratchet-help').textContent+=' 外枠は縁を下に、円柱を上に配置します。';
  if(print&&cap===wheelSide&&post===wheelSide)role('ratchet-help').textContent+=' 蓋と円柱は上向きです。蓋の張り出しはスライサーでサポートを確認してください。';
 }
 function ratchetFields(){
  const size=key=>{
   const f=key==='preload'?ratchetPreload:ratchetNumbers[key]||ratchetEndNumbers[key];
   const dynamic={wheelDiameter:'ratchet-diameter',thickness:'ratchet-thickness'}[key];
   return field(key,dynamic?`<span data-role="${dynamic}">${f.label}</span>`:f.label,f.value,f.min,f.max,f.step);
  };
  const endSide=(key,label)=>`<label>${label}<select data-key="${key}"><option value="none">なし</option><option value="pawl">爪側</option><option value="teeth">歯側</option></select></label>`;
  return `<label>ばね爪の位置<select data-key="pawlSide"><option value="inside">内側から押す（内歯リング・外周は円）</option><option value="outside">外側から押す（中央に爪車）</option></select></label>
   <label>機構<select data-key="mode"><option value="ratchet">片方向ラチェット（逆転防止）</option><option value="detent">両方向クリック（デテント）</option></select></label>
   <label><span data-role="ratchet-direction"></span><select data-key="direction"><option value="cw">時計回り</option><option value="ccw">反時計回り</option></select></label>
   <div class="workshop-fields">${['wheelDiameter','teeth','thickness','shaftDiameter'].map(size).join('')}</div><small data-role="ratchet-pitch"></small>
   ${size('preload')}
   <details><summary>歯・ばね爪・はめ合いの寸法</summary><div class="workshop-fields">${['toothDepth','springThickness','clearance'].map(size).join('')}</div></details>
   <div class="workshop-fields">${endSide('capSide','円形の蓋')}${endSide('postSide','中心円柱')}</div>
   <div class="workshop-fields">${['capThickness','postDiameter','postLength'].map(size).join('')}</div>
   <label>配置<select data-key="layout"><option value="assembled">組み付けた状態</option><option value="print">印刷用に並べる</option></select></label><small data-role="ratchet-help"></small>`;
 }
 function hingeFields(){
  const s=hingeDefaults;
  return `<small>接している2部品に、軸と軸受けを一体で付けます。</small>
   <div class="workshop-fields hinge-bodies">
    <label>軸側（金）<select data-key="target"></select></label>
    <button type="button" data-action="swap" aria-label="軸側と軸受け側を交換" title="軸側と軸受け側を交換">⇄</button>
    <label>軸受け側（青）<select data-key="other"></select></label>
   </div>
   <div class="workshop-fields">
    <label>本体の加工<select data-key="bodyMode">
     <option value="container">入れ物（仕切りなし）</option>
     <option value="keep">元のまま</option>
    </select></label>
    ${field('bodyWall','本体の壁厚 (mm)',s.bodyWall,.1,1000)}
   </div>
   <small data-role="wall-help"></small>
   <div class="workshop-fields">
    <label>多角形の取付位置<select data-key="polygonMount">
     <option value="auto">自動（従来）</option><option value="corner">角に直角</option><option value="edge">辺に平行</option>
    </select></label>
    <label hidden>取付先<select data-role="polygon-place"></select></label>
   </div>
   <div class="hinge-pair" data-role="polygon-guide" hidden>
    <canvas data-role="polygon-plan" role="img" width="200" height="200" style="width:100px;height:100px;cursor:pointer" title="図の角または辺をクリックして選択"></canvas>
    <small style="flex:1" data-role="polygon-help"></small>
   </div>
   <div class="hinge-pair">
    <label class="workshop-check"><input type="checkbox" data-role="hinge-section">断面で中を確認</label>
    <label class="workshop-check"><input type="checkbox" data-role="hinge-support">サポート候補を色分け</label>
   </div>
   <div data-role="support-legend" class="hinge-check" hidden>
    <small><b style="color:#c01338">● 浮き</b>　<b style="color:#c84900">● 張り出し</b>　<b style="color:#7723c4">● ブリッジ</b></small>
    <small data-role="support-report" aria-live="polite"></small>
    <small>現在の配置で下から積層した場合の推定です。裏側の候補も透かして表示します。印刷前にスライサーで確認してください。</small>
   </div>
   <div class="workshop-fields">
    <label>ヒンジの個数<select data-key="hingeCount"><option value="1">1 個</option><option value="2">2 個</option><option value="3">3 個</option></select></label>
    ${field('hingePitch','中心間隔 (mm)　0＝自動',0,0,10000)}
   </div>
   <small data-role="hinge-spacing" hidden></small>
   <div class="hinge-pair">
    ${check('hingeDetent','クリック式（両方向）',false)}
    <button type="button" data-action="detent-view" hidden>ばねの断面</button>
   </div>
   <div data-role="detent-options" hidden>
    <div class="workshop-fields">
     <label>クリック間隔<select data-key="detentStep">${detentSteps.map(n=>'<option value="'+n+'">'+n+'° ごと</option>').join('')}</select></label>
     <label>クリックの強さ<select data-key="detentStrength"><option value="light">軽め</option><option value="standard" selected>標準</option><option value="firm">強め</option></select></label>
    </div>
    <small data-role="detent-help"></small>
   </div>
   <label>ヒンジのサイズ<select data-role="hinge-size">
    <option value="standard">標準（軸径 ${hingeSizes.standard.pinDiameter} mm）</option>
    <option value="large">強化（軸径 ${hingeSizes.large.pinDiameter} mm）</option>
    <option value="custom" disabled>個別指定（軸径・肉厚）</option>
   </select></label>
   <div class="workshop-fields">
    <label>ヒンジの断面<select data-key="profile"><option value="round">円形</option><option value="polygon">多角形</option></select></label>
    <label hidden>辺数<select data-key="sides">${[4,6,8,10,12].map(n=>'<option value="'+n+'" '+(n===s.sides?'selected':'')+'>'+n+'角形</option>').join('')}</select></label>
    ${field('length','1個の長さ (mm)　0＝自動',s.length,0,250)}
    ${field('offset','追加オフセット (mm)',s.offset,0,15)}
    ${field('clearance','回転すき間 (mm)',s.clearance,.2,.65)}
    ${field('axialClearance','軸の遊び・片側 (mm)',s.axialClearance,.2,.65)}
   </div>
   <div class="workshop-fields">
    <label>ヒンジの埋め込み<select data-role="hinge-embed">
     <option value="auto">自動（出幅を最小化）</option>
     <option value="0">0％（従来）</option><option value="25">25％</option><option value="50">50％</option>
     <option value="75">75％</option><option value="100">100％（出幅なし）</option><option value="custom">数値指定</option>
    </select></label>
    ${field('embedPercent','埋め込み量（％）',s.embedPercent,0,100,.1)}
   </div>
   <div class="hinge-pair">
    <button type="button" data-action="embed-view" hidden>埋め込み断面</button>
    <small data-role="embed-result" hidden></small>
   </div>
   <small data-role="embed-help" hidden></small>
   <small data-role="auto-depth" hidden></small>
   ${check('autoRelief','開閉時の干渉部分を自動切削',false)}
   <small data-role="cut-help" hidden></small>
   <div class="hinge-check" data-role="swing-check" hidden>
    <small><b>開閉チェック　0～180°</b></small>
    <small data-role="swing-summary" aria-live="polite"></small>
    <small data-role="swing-note" hidden></small>
    <div data-role="swing-positions"></div>
    <button type="button" data-action="swing-return" hidden></button>
    <small data-role="swing-legend"></small>
   </div>
   <div class="hinge-pair">${check('recess','薄型にする',s.recess)}${check('reinforce','根元補強（丸みと傾斜）')}</div>
   <div class="workshop-fields">
    <label>ヒンジの延長<select data-key="mount">
     <option value="side">横へ延長・横倒し</option>
     <option value="flat">底へ延長・平置き（従来）</option>
    </select></label>
    <label title="軸の先端が通り穴に掛かる片側の幅です。回転のすき間は変わりません。">抜け止めの強さ<select data-key="retention">
     ${Object.entries(retentionSteps).map(([key,n])=>'<option value="'+key+'">'+({standard:'標準',firm:'強め',strong:'強力'})[key]+'　'+n+' mm</option>').join('')}
    </select></label>
    <label>延ばし方<select data-key="extensionMode">
     <option value="single">片側のみ（非対称）</option>
     <option value="symmetric">両側（左右対称）</option>
     <option value="center">中央のみ（要サポート）</option>
    </select></label>
    <label>接地する端<select data-key="bedEnd">
     <option value="nearest">自動（近い端）</option>
     <option value="negative">軸の − 側</option>
     <option value="positive">軸の ＋ 側</option>
    </select></label>
   </div>
   <div class="workshop-fields" data-role="root-row">
    ${field('rootFillet','取付板の根元R (mm)',s.rootFillet,0,5,.1)}
    <small>0で丸みなし。斜面が短い箇所は自動で縮小します。<br><span data-role="root-result" aria-live="polite"></span></small>
   </div>
   <small data-role="hinge-mount-help"></small>
   <small data-role="center-warning" hidden style="color:#914600;font-weight:600"></small>
   ${check('roundEdges','仕上げ　ヒンジの取付部と爪の角を丸める',true)}
   <div data-role="cover-row" class="hinge-pair">
    ${check('cover','被せ蓋（山と溝で固定）',false)}
    <button type="button" data-action="cover-view" hidden>はめ合い断面</button>
   </div>
   <div data-role="supportless-row" hidden>
    ${check('coverSupportless','横倒しサポートレス加工',s.coverSupportless)}
    <small>固定山を削らずに接地側をリブで支え、蓋の内側に逃げ溝を作ります。リブは印刷後も残ります。</small>
    <div data-role="supportless-result" role="status" style="font-size:13px;line-height:1.6;font-weight:600"></div>
   </div>
   <div data-role="cover-repair-row" hidden>
    ${check('coverAutoFit','面取りと逃げで開閉干渉を自動修正',s.coverAutoFit)}
    <small data-role="cover-repair-help">本体の差し込み先端・蓋の入口や内側で、当たる範囲だけを加工します。固定山は残します。</small>
    <div data-role="cover-repair-result" role="status" style="font-size:13px;line-height:1.6;font-weight:600"></div>
   </div>
   <div data-role="cover-options" class="workshop-fields" hidden>
    ${Object.entries(snapLidFields).map(([key,[label,value]])=>{
     const small=key==='ridge'||key==='clearance';
     return field(coverKey(key),label,value,small ? .05 : key==='insertion'?2:1.2,key==='clearance'?1:1000,.05);
    }).join('')}
   </div>
   <small data-role="cover-help" hidden>金色の本体の山を、青色のふたの内溝に掛けます。接触面が同じ輪郭の2部品を選んでください。爪も併用できます。<span data-role="cover-size"></span></small>
   <div data-role="guide-row" class="hinge-pair">
    ${check('lidGuide','ふたの位置決め（横ずれ防止）',false)}
    <button type="button" data-action="guide-view" hidden>位置決め断面</button>
   </div>
   <div data-role="guide-options" hidden>
    ${field('guideClearance','位置決めのすき間・片側 (mm)',s.guideClearance,.2,.5,.01)}
    <small>閉じると外壁の突起が左右のガイドに入ります。<span data-role="guide-size"></span> 断面は閉じる 0° で確認できます。印刷時はサポートが必要な場合があります。</small>
   </div>
   <div data-role="latch-row" class="hinge-pair">
    ${check('latch','爪でロック（ヒンジの反対側）',false)}
    <button type="button" data-action="latch-view" hidden>爪を拡大</button>
   </div>
   <div data-role="latch-options" class="workshop-fields" hidden>
    <label>ロックの配置<select data-key="latchMode">
     <option value="single">片側（1か所）</option>
     <option value="symmetric">左右対称（一体爪）</option>
    </select></label>
    ${field('latchWidth','爪の幅 (mm)　0＝自動',s.latchWidth,0,20000)}
    ${field('latchArmThickness','腕の厚み (mm)',s.latchArmThickness,1.2,2.4)}
    <label>爪の掛かり<select data-role="latch-fit">
     ${Object.entries(latchEngagements).map(([key,n])=>'<option value="'+key+'">'+({shallow:'浅め',standard:'標準',deep:'深め'})[key]+'　'+n+' mm</option>').join('')}
     <option value="custom">数値指定</option>
    </select></label>
    ${field('latchEngagement','掛かり量 (mm)',latchEngagements.standard,.6,3,.01)}
    ${check('latchGrip','指掛かり＋滑り止め',true)}
    ${check('latchReinforce','爪の根元補強',true)}
   </div>
   <small data-role="latch-help" hidden><span data-role="latch-size"></span><span data-role="latch-release"></span>開閉表示は爪のたわみを含みません。爪と受けは外壁に直接取り付けます。印刷時は爪の下にサポートが必要な場合があります。</small>
   <details><summary>軸径・肉厚・取付位置</summary><div class="workshop-fields">
    ${field('pinDiameter','軸の根元径 (mm)',s.pinDiameter,2.2,12)}
    ${field('wall','軸受けの肉厚 (mm)',s.wall,.9,6)}
    ${field('azimuth','取付方向 (°)',s.azimuth,-360,360)}
    ${field('position','軸方向の移動 (mm)',s.position,-10000,10000)}
   </div><small>取付方向は接触面に沿って回転します。角・辺を指定すると、その方向に最も近い候補を選びます。</small></details>
   ${check('printPose','印刷用に自動配置（オフで元の向き）',s.printPose)}
   <details data-role="print-check" class="hinge-check" hidden>
    <summary data-role="print-summary"></summary>
    <table aria-label="印刷方向の比較"><thead><tr><th>向き</th><th>接地 mm²</th><th>浮き</th><th>ブリッジ mm</th></tr></thead><tbody data-role="print-rows"></tbody></table>
    <small data-role="print-issues"></small>
    <small>● は選択中。浮きは支えがない部分の数、ブリッジは天井などの推定最長距離です。スライス後も確認してください。</small>
    <button type="button" data-action="use-pose"></button>
   </details>
   <div class="hinge-pair">
    <label>作成時のふたの角度 (°)<input data-role="hinge-degrees" type="number" min="0" max="180" step="0.1" value="0" required></label>
    <button type="button" data-action="hinge-result">自動に戻す</button>
   </div>
   <input aria-label="ふたの開閉角度" data-role="hinge-open" type="range" min="0" max="180" step="0.1" value="0">
   <button type="button" data-action="hinge-closed">閉じる 0°</button>
   <span data-role="detent-before"></span><button type="button" data-action="hinge-half">90°</button><span data-role="detent-after"></span>
   <button type="button" data-action="hinge-flat">開く 180°</button>
   <small><span data-role="hinge-mode"></span><output data-role="hinge-angle">0°</output> でモデルに保存します。</small>`;
 }
 function reviewSwing(angle){
  leaveCoverDetail();
  if(!cached||!group)return;
  const info=cached.result.analysis.offsetHinge;
  showHingePose(info,false,angle);
  role('print-check').hidden=angle!=null||(cached.spec.openAngle??null)!==hingeAngle||!info.printCheck;
  fitWorkshop();
 }
 function showHingePose(info,typing=false,review=null){
  const saved=hingeAngle??info.autoAngle,angle=review??saved;
  const slider=role('hinge-open'),point=new THREE.Vector3(...info.pivot);
  slider.value=saved;
  if(!typing)role('hinge-degrees').value=saved;
  const back=action('swing-return');
  back.hidden=review==null;
  if(!back.hidden)back.textContent=angle+'° を確認中　作成角度 '+saved+'° に戻す';
  role('hinge-mode').textContent=hingeAngle===null?'自動　':'指定　';
  const rotation=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...info.axis),(angle-info.printAngle)*Math.PI/180);
  const moving=group.children[1];
  moving.quaternion.copy(rotation);
  moving.position.copy(point).applyQuaternion(rotation).negate().add(point);
  role('hinge-angle').textContent=saved+'°';
  if(info.swing&&!coverFocus){
   swingMarks??=swingOverlay(group,info);
   swingMarks.update(angle);
  }
  action('guide-view').disabled=angle!==0;
  slider.disabled=false;
  role('support-legend').hidden=!!coverFocus||!role('hinge-support').checked;
  supports?.update(coverFocus?null:group);
 }
 function chooseHingeAngle(angle,{fit=false,typing=false}={}){
  if(coverFocus)leaveCoverDetail();
  hingeAngle=angle;
  if(!cached||!group){
   role('hinge-degrees').value=angle??0;
   scheduleHinge();return;
  }
  const h=cached.result.analysis.offsetHinge;
  showHingePose(h,typing);
  if(fit)fitWorkshop();
  const pending=(cached.spec.openAngle??null)!==angle;
  role('print-check').hidden=pending||!h.printCheck;
  role('error').textContent='';
  action('apply').disabled=false;
  role('status').textContent=pending?'角度を変更しました。作成時に干渉を確認します。「精密プレビュー」で印刷方向も再診断できます。':previewStatus(cached.result);
 }
 function fitWorkshop(focus){
  if(!group)return;
  const box=focus instanceof THREE.Box3?focus:new THREE.Box3().setFromObject(group);
  fitPreview(box);
  if((type!=='offsetHinge'&&type!=='dovetail')||!camera.isOrthographicCamera)return;
  // Keep the two open leaves in the unobscured part of the viewport.
  const view=host.getBoundingClientRect(),panel=dialog.getBoundingClientRect();
  const bar=host.parentElement.querySelector('.navigation')?.getBoundingClientRect();
  const right=panel.left>view.left+view.width/2?Math.max(0,view.right-panel.left):0;
  const left=panel.right<view.right-view.width/2?Math.max(0,panel.right-view.left):0;
  const top=Math.min(48,view.height*.1);
  const bottom=bar?.height?Math.min(view.height*.36,Math.max(0,view.bottom-bar.top)):top;
  const scale=Math.min(1-(left+right)/view.width,1-(top+bottom)/view.height);
  if(!(scale>0&&scale<1))return;
  const dx=(right-left)*(camera.right-camera.left)/view.width;
  const dy=(top-bottom)*(camera.top-camera.bottom)/view.height;
  const center=box.getCenter(new THREE.Vector3()).add(new THREE.Vector3(dx,dy,0).applyQuaternion(camera.quaternion).divideScalar(2*camera.zoom*scale));
  fitPreview(box.setFromCenterAndSize(center,box.getSize(new THREE.Vector3()).divideScalar(scale)));
 }
 function setHingeSize(size){
  const dims=hingeSizes[size];
  $('pinDiameter').value=dims.pinDiameter;
  $('wall').value=dims.wall;
  $('reinforce').checked=true;
 }
 function syncHingeFields(){
  const modeKey=$('polygonMount').value,place=role('polygon-place');
  role('polygon-guide').hidden=place.parentElement.hidden=modeKey==='auto';
  const canvas=role('polygon-plan');
  const source=JSON.stringify([modeKey,$('target').value,$('other').value]);
  if(place.dataset.source!==source){
   place.dataset.source=source;
   place.replaceChildren();place.disabled=true;canvas.hidden=true;
  }
  if(modeKey!=='auto'){
   const corner=modeKey==='corner';
   role('polygon-help').textContent=(corner?'中心と角を結ぶ線に直角に':'選んだ辺の中央で、その辺と平行に')+
    'ヒンジ軸（青）を付けます。配置前の図をクリックして取付先を変えられます。';
  }
  const custom=role('hinge-embed').value==='custom',auto=role('hinge-embed').value==='auto';
  role('swing-check').hidden=role('auto-depth').hidden=true;
  $('embedPercent').parentElement.hidden=$('embedPercent').disabled=!custom;
  role('embed-help').hidden=!auto&&!custom&&!$('embedPercent').valueAsNumber;
  role('embed-help').textContent=(auto?'壁厚と開閉を確認し、100％から5％刻みで選びます。':$('embedPercent').valueAsNumber>50?
   '100％で元の外壁からの出幅がゼロになります。180°開くため、背面の重なる部分も削ります。':
   '外径の指定割合だけ軸を内側へ移動します。')+
   ($('bodyMode').value==='keep'?'元の壁に逃げを切ります。薄い壁は断面を確認してください。':'壁厚を残すため、収納部が部分的に狭くなります。');
  action('embed-view').hidden=role('embed-result').hidden=true;
  const click=$('hingeDetent').checked;
  if(click)$('mount').value='side';
  const centered=$('mount').value==='side'&&$('extensionMode').value==='center';
  const multiple=!centered&&Number($('hingeCount').value)>1;
  // Preserve the previous array and axial offset when the user switches back.
  for(const key of ['hingeCount','position'])$(key).disabled=$(key).parentElement.hidden=centered;
  role('center-warning').hidden=!centered;
  role('center-warning').textContent='中央のヒンジの下にはサポートが必要です。';
  $('hingePitch').parentElement.hidden=$('hingePitch').disabled=role('hinge-spacing').hidden=!multiple;
  role('hinge-spacing').textContent='同じ軸上に等間隔で配置します。軸方向の移動でまとめて移動できます。';
  role('detent-options').hidden=$('detentStep').disabled=$('detentStrength').disabled=!click;
  $('mount').querySelector('[value=flat]').disabled=click;
  const step=click?Number($('detentStep').value):.1;
  role('hinge-open').step=role('hinge-degrees').step=step;
  action('hinge-half').hidden=click&&90%step!==0;
  for(const slot of ['detent-before','detent-after'])role(slot).replaceChildren();
  if(click){
   const angles=Array.from({length:180/step+1},(_,i)=>i*step);
   for(const degree of angles.slice(1,-1)){
    if(degree===90)continue;
    const btn=document.createElement('button');btn.type='button';btn.textContent=degree+'°';
    btn.onclick=()=>chooseHingeAngle(degree,{fit:true});
    role(degree<90?'detent-before':'detent-after').append(btn);
   }
   if(hingeAngle!==null){
    hingeAngle=Math.round(hingeAngle/step)*step;
    role('hinge-degrees').value=role('hinge-open').value=hingeAngle;
   }
   role('detent-help').textContent='横倒し専用。'+(centered?'ヒンジの端':'接地側の1か所')+'にばねとくぼみを作ります。保持角度は '+angles.join('°・')+'°。強さは試し刷りで確認してください。';
  }
  role('hinge-size').value=Object.keys(hingeSizes).find(key=>{
   const dims=hingeSizes[key];
   return dims.pinDiameter===$('pinDiameter').valueAsNumber&&dims.wall===$('wall').valueAsNumber;
  })??'custom';
  $('sides').parentElement.hidden=$('profile').value!=='polygon';
  const side=$('mount').value==='side';
  for(const key of ['extensionMode','bedEnd','retention'])$(key).parentElement.hidden=!side;
  role('root-row').hidden=$('rootFillet').disabled=!side;
  role('root-result').textContent='';
  const symmetric=$('extensionMode').value==='symmetric';
  role('hinge-mount-help').textContent=centered?'中央に1個だけ取り付けます。「1個の長さ」で全長を調整できます。':side&&multiple?'接地側を端まで延長し、各軸受けを共通の軸でつなぎます。':!side?'本体とふたの底まで補強を延ばします。深さが違うと軸の位置が上下に移動します。':
   symmetric?'接地する端までの長さに合わせ、ヒンジの中心から反対側にも同じ長さを延ばします。':
   '横倒しにすると、選んだ端が印刷面に接します。';
  if(side)role('hinge-mount-help').textContent+='取付板は軸受けの端から外壁まで45°でつなぎます。壁に埋まる部分は省きます。';
  const mode=$('bodyMode').value;
  const cover=mode!=='keep'&&$('cover').checked;
  const fitCover=cover&&$('coverAutoFit').checked;
  role('supportless-row').hidden=$('coverSupportless').disabled=!cover||!side;
  role('supportless-result').textContent='';
  role('cover-repair-row').hidden=$('coverAutoFit').disabled=!cover;
  $('autoRelief').parentElement.hidden=$('autoRelief').disabled=fitCover;
  role('cut-help').hidden=!$('autoRelief').checked||fitCover;
  role('cover-repair-result').textContent='';
  role('cut-help').textContent=cover?'ふたの内側に逃げを作ります。固定山は残します。':'干渉する背面だけを削り、軸と軸受けは残します。';
  role('cover-row').hidden=mode==='keep';
  role('cover-options').hidden=role('cover-help').hidden=!cover;
  for(const key of Object.keys(coverDefaults))$(key).disabled=!cover;
  coverRidgeEditor.sync();
  role('cover-size').textContent='';
  role('guide-row').hidden=mode==='keep';
  const guide=mode!=='keep'&&$('lidGuide').checked;
  role('guide-options').hidden=$('guideClearance').disabled=!guide;
  role('guide-size').textContent='';
  role('latch-row').hidden=mode==='keep';
  const lock=mode!=='keep'&&$('latch').checked,centred=lock&&$('latchMode').value==='symmetric';
  role('latch-options').hidden=role('latch-help').hidden=$('latchMode').disabled=!lock;
  $('latchWidth').parentElement.hidden=$('latchWidth').disabled=!centred;
  for(const key of ['latchArmThickness','latchEngagement','latchGrip','latchReinforce'])$(key).disabled=!lock;
  role('latch-fit').value=Object.keys(latchEngagements).find(k=>latchEngagements[k]===$('latchEngagement').valueAsNumber)??'custom';
  role('latch-size').textContent='';
  const upgrade=centred&&editing?.analysis?.offsetHinge?.latch?.count===2;
  const oldBase=editing?.analysis?.offsetHinge?.latch;
  role('latch-release').textContent=(upgrade?'「変更を適用」で2つの爪を1つにまとめます。':'')+
   (oldBase&&!oldBase.mounting?'「変更を適用」で基準面まで延びる爪の土台を取り除きます。':'')+
   (oldBase?.mounting==='wall'&&editing?.spec.latchEngagement===undefined&&(oldBase.inward??.5)===.5&&Math.abs($('latchEngagement').valueAsNumber-oldBase.overlap-1)<.001?'「変更を適用」で爪の掛かりを1 mm深くします。':'')+
   (centred?'幅広の爪の中央を外に引いてふたを開けます。':'爪を外に引いてふたを開けます。');
  $('bodyWall').disabled=$('bodyWall').parentElement.hidden=mode==='keep'||cover;
  role('wall-help').textContent=mode==='keep'?'本体の中空加工を省きます。':'接触面を開け、閉じたときに1つの収納空間になるように外周に壁を残します。';
 }
 function showPolygonMount(mount){
  const select=role('polygon-place'),canvas=role('polygon-plan');
  if(!mount)return;
  const {outline,angles,selected,mode}=mount,corner=mode==='corner',index=mount.indices[selected];
  const name=corner?'角':'辺';
  select.replaceChildren(...angles.map((angle,i)=>new Option(
   name+' '+(i+1)+'（'+Number(angle.toFixed(1))+'°）',String(angle))));
  select.selectedIndex=selected;select.disabled=canvas.hidden=false;
  const ctx=canvas.getContext('2d');
  const a=outline[index],b=outline[(index+1)%outline.length],scale=36/Math.max(...outline.map(p=>Math.hypot(...p)));
  const angle=angles[selected]*Math.PI/180,dx=-Math.sin(angle),dy=Math.cos(angle);
  const x=scale*(corner?a[0]:(a[0]+b[0])/2),y=scale*(corner?a[1]:(a[1]+b[1])/2);
  canvas.setAttribute('aria-label',name+' '+(selected+1)+' の取付位置とヒンジ軸');
  ctx.setTransform(2,0,0,-2,100,100);ctx.clearRect(-50,-50,100,100);
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();
  for(const [x,y] of outline)ctx.lineTo(x*scale,y*scale);
  ctx.closePath();ctx.fillStyle='#fff0ce';ctx.fill();
  ctx.lineWidth=1.5;ctx.strokeStyle='#a67728';ctx.stroke();
  if(corner){
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(x,y);ctx.setLineDash([3,3]);ctx.stroke();ctx.setLineDash([]);
  }else{
   ctx.beginPath();ctx.moveTo(a[0]*scale,a[1]*scale);ctx.lineTo(b[0]*scale,b[1]*scale);
   ctx.lineWidth=3;ctx.strokeStyle='#df800a';ctx.stroke();
  }
  ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fillStyle='#ba5300';ctx.fill();
  ctx.strokeStyle='#007eaa';ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(x+7*dx-14*dy,y+7*dy+14*dx);
  ctx.lineTo(x+7*dx+14*dy,y+7*dy-14*dx);ctx.stroke();
  // The list remains keyboard accessible. A click on the plan finds
  // the nearest vertex or the nearest point along a selectable edge.
  canvas.onclick=event=>{
   if(select.disabled)return;
   const rect=canvas.getBoundingClientRect();
   const px=((event.clientX-rect.left)*100/rect.width-50)/scale;
   const py=(50-(event.clientY-rect.top)*100/rect.height)/scale;
   let distance=13/scale,choice=-1;
   for(const [j,i] of mount.indices.entries()){
    const [u,v]=outline[i],[u2,v2]=outline[(i+1)%outline.length];
    const du=u2-u,dv=v2-v;
    const t=corner?0:Math.max(0,Math.min(1,((px-u)*du+(py-v)*dv)/(du*du+dv*dv)));
    const delta=Math.hypot(px-u-t*du,py-v-t*dv);
    if(delta<distance){distance=delta;choice=j;}
   }
   if(choice<0||choice===select.selectedIndex)return;
   select.selectedIndex=choice;
   select.dispatchEvent(new Event('input',{bubbles:true}));
  };
 }
 function showPrintCheck(info){
  showPolygonMount(info.polygonMount);
  showSwingReport(info,role,reviewSwing);
  role('auto-depth').hidden=!info.optimisation;
  if(info.optimisation){
   const {percent,rejected}=info.optimisation;
   role('auto-depth').textContent='自動選択 '+percent+'％　出幅 '+Number(info.projection.toFixed(2))+' mm'+
    (rejected?' ／ '+rejected.percent+'％ では'+rejected.reason:'');
  }
  if(info.rootFillets){
   const radii=info.rootFillets,lo=Math.min(...radii),hi=Math.max(...radii);
   role('root-result').textContent=radii.length?
    '適用 '+radii.length+'か所　R'+lo+(hi>lo?'～'+hi:'')+' mm':'丸みを付けられる根元がありません。';
  }
  if(info.extensionMode==='center'){
   role('center-warning').textContent='要サポート　横倒しで印刷面からヒンジ下端まで '+Number(info.supportHeight.toFixed(2))+' mm';
  }
  action('detent-view').hidden=!info.detent;
  action('embed-view').hidden=role('embed-result').hidden=!info.embedding;
  if(info.embedding){
   const e=info.embedding;
   role('embed-result').textContent='出幅 '+e.originalProjection.toFixed(2)+' → '+info.projection.toFixed(2)+' mm';
   if(e.swing)role('embed-result').textContent+=' ／ 背面の逃げ '+e.swing.toFixed(2)+' mm';
   if(!e.depth)role('embed-result').textContent+='（外壁の切り込みなし）';
  }
  if(info.hingeCount>1)role('hinge-spacing').textContent=info.hingeCount+' 個を中心間隔 '+Number(info.hingePitch.toFixed(2))+' mm で等間隔に配置。'+(info.foundation==='side'?'共通の軸でつなぎます。':'');
  action('cover-view').hidden=!info.cover;
  if(info.coverAutoFit&&info.swing){
   const el=role('cover-repair-result'),{relief,rigid}=info.swing;
   const cuts=relief?.bevel?Object.entries(relief.bevel).filter(([,v])=>v>0).map(([k,v])=>(k==='body'?'本体先端':'蓋入口')+' C'+v.toFixed(2)).join(' ／ '):'';
   el.style.color=rigid.length?'#a73423':'#116848';
   el.textContent=rigid.length?'干渉が残るため未加工です。開閉チェックで位置を確認してください。':
    relief?(cuts||'蓋の内側を '+relief.depth.toFixed(2)+' mm逃がしました')+'。再検査で干渉なし。':'干渉なし。追加の加工はありません。';
  }
  const ribs=info.cover?.supportless,result=role('supportless-result');
  result.textContent=!ribs?'':ribs.applied?
   'リブ '+ribs.count+' 本・幅 '+ribs.width.toFixed(2)+' mm'+(ribs.span?'・リブ間 '+ribs.span.toFixed(2)+' mm':'')+'。ほかの張り出しやブリッジはスライサーで確認してください。':
   '未加工　'+ribs.reason;
  role('cover-size').textContent=info.cover?` 差し込み部の肉厚 ${+info.cover.neckWall.toFixed(2)} mm。`+
   (info.cover.entry?.pad?' 横ガタ防止の突起 '+info.cover.entry.pad.sites.length+' か所。':'')+
   (info.foundation==='side'&&!ribs?.applied?' 横倒し印刷では、接地側の差し込み部や固定山にサポートが必要な場合があります。':''):'';
  action('guide-view').hidden=!info.guide;
  if(info.guide){
   const g=info.guide;
   role('guide-size').textContent=' 閉じたときの設計上の遊びは片側 '+g.closedPlay.toFixed(2)+' mm。'+
    (g.clearance>=info.axialClearance?'軸の遊びより小さい値にすると横ずれを抑えられます。':'');
  }
  action('latch-view').hidden=!info.latch;
  const width=info.latch?.mode==='symmetric'?`爪の上端幅 ${+info.latch.width.toFixed(2)} mm。`:'';
  const spring=info.latch?.spring==='central'?'中央の腕で支えます。':'';
  role('latch-size').textContent=info.latch?width+`爪の掛かり ${info.latch.overlap.toFixed(2)} mm・ふた側への突き出し ${info.latch.toothDepth.toFixed(2)} mm・背板厚 ${+info.latch.armThickness.toFixed(2)} mm。`+spring+
   `解除の目安は外へ ${info.latch.release.toFixed(2)} mm。`+
   (info.latch.gripLength?'指掛かり ＋2.4 mm。':'')+
   (info.latch.rootRadius?'腕の根元 R'+info.latch.rootRadius+' mm。':''):'';
  showPrintRows(info);
 }
 function showPrintRows(info){
  const report=info.printCheck,panel=role('print-check');
  panel.hidden=!report;
  if(!report)return;
  const names={negative:'横倒し −',positive:'横倒し ＋',flat:'平置き'};
  const {rows,current,recommended}=report;
  const selected=rows.find(r=>r.key===current);
  const list=role('print-rows'),notes=[];
  if(info.extensionMode==='center')notes.push('中央のヒンジ下にサポートが必要です。');
  list.replaceChildren();
  for(const row of rows){
   const tr=list.insertRow();
   if(row.key===recommended)tr.className='recommended';
   tr.insertCell().textContent=(row.key===current?'● ':'')+names[row.key];
   if(row.error){
    const cell=tr.insertCell();cell.colSpan=3;cell.textContent='比較不可';
    notes.push(names[row.key]+'　'+row.error);
   }else for(const n of [row.bed,row.floating,row.bridge])tr.insertCell().textContent=String(n);
  }
  if(selected&&!selected.error){
   if(selected.floating)notes.push('浮きがあるため、向きやサポートを見直してください。');
   if(selected.overhang>1)notes.push('支えの少ない張り出し 約 '+selected.overhang+' mm²。');
   if(!info.aligned||!$('printPose').checked)notes.push('表は印刷用に自動配置した場合の予測です。');
  }
  if(recommended==='flat'&&current!=='flat')notes.push('平置きは従来の軸と支柱に変更します。横延長と先端の抜け止めは使いません。');
  role('print-issues').textContent=notes.join(' ');
  role('print-summary').textContent='印刷方向の診断　'+(report.pending?
   (comparison?'他の向きと比較中…':'開いて向きを比較'):recommended?'推奨 '+names[recommended]:'比較できません');
  const use=action('use-pose');
  use.hidden=!recommended||recommended===current&&$('printPose').checked;
  use.textContent=recommended?names[recommended]+' で再プレビュー':'';
  use.onclick=()=>{
   $('mount').value=recommended==='flat'?'flat':'side';
   if(recommended!=='flat')$('bedEnd').value=recommended;
   $('printPose').checked=true;scheduleHinge();
  };
 }
 // The displayed pose is already measured. Do not block editing or saving
 // on alternative solids that the user may never request.
 async function comparePrintDirections(){
  const panel=role('print-check'),entry=cached,info=entry?.result.analysis.offsetHinge;
  if(!info?.printCheck?.pending||!panel.open||panel.hidden||comparison||busy)return;
  const request={type:'hingePrintComparison',hinge:entry.spec,current:{
   foundation:info.foundation,bedEnd:info.bedEnd,extensionMode:info.extensionMode,
   embedding:info.embedding,printCheck:info.printCheck
  }};
  comparison=request;
  role('print-summary').textContent='印刷方向の診断　他の向きと比較中…';
  try{
   const {printCheck}=await worker.run(requestHistory,request,{document:original,foreground:true});
   if(comparison!==request||cached!==entry||!dialog.open||getFeatures()!==original||busy)return;
   info.printCheck=printCheck;
   showPrintRows(info);
   if((entry.spec.openAngle??null)!==hingeAngle||!action('swing-return').hidden)panel.hidden=true;
   host.dataset.workshopPreview=JSON.stringify({type,...info});
  }catch(error){
   if(comparison!==request||cached!==entry)return;
   role('print-summary').textContent='印刷方向の診断　開き直して再試行';
   role('print-issues').textContent=error.message;
  }finally{if(comparison===request)comparison=null;}
 }
 function showHingeSection(info){
  // The axial cut follows the lid. For the guide, cut across the wall
  // in the closed pose, accounting for a stored nonzero opening angle.
  const detail=coverFocus?.guide;
  const centre=coverFocus?.bearing==='detent'?info.detent.centre:coverFocus?.bearing==='embedding'?info.sectionPoint:
   detail?.section??info.cover?.point??info.sectionPoint??info.pivot;
  const axis=new THREE.Vector3(...(detail?.normal??info.axis)),pivot=new THREE.Vector3(...centre);
  if(axis.dot(camera.getWorldDirection(new THREE.Vector3()))<0)axis.negate();
  for(const [i,mesh] of group.children.entries()){
   const plane=new THREE.Plane().setFromNormalAndCoplanarPoint(axis,pivot);
   if(detail&&i===1&&info.printAngle){
    const p=new THREE.Vector3(...info.pivot),q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...info.axis),info.printAngle*Math.PI/180);
    const m=new THREE.Matrix4().makeRotationFromQuaternion(q);
    plane.applyMatrix4(m.setPosition(p.clone().sub(p.applyQuaternion(q))));
   }
   mesh.material.clippingPlanes=[plane];
   // A pure section makes the narrow clearance visible even when the
   // opposite wall would project through the opening.
   mesh.material.visible=!coverFocus;
   const cap=sectionCap(sectionSegments(mesh.geometry,plane),plane);
   const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,color:mesh.material.color});
   mesh.add(new THREE.Mesh(cap,material));
  }
 }
 function leaveCoverDetail(){
  if(!coverFocus)return;
  camera.position.copy(coverFocus.position);camera.quaternion.copy(coverFocus.quaternion);
  role('hinge-section').checked=coverFocus.section;
  action('cover-view').textContent='はめ合い断面';
  action('guide-view').textContent='位置決め断面';
  action('detent-view').textContent='ばねの断面';
  action('embed-view').textContent='埋め込み断面';
  coverFocus=null;
  if(cached&&group){
   render(cached.result);fitWorkshop();
   if((cached.spec.openAngle??null)!==hingeAngle)role('print-check').hidden=true;
  }
 }
 function scheduleHinge(){
  leaveCoverDetail();
  syncHingeFields();
  swingMarks?.dispose();swingMarks=null;
  role('print-check').hidden=true;action('guide-view').hidden=action('latch-view').hidden=action('cover-view').hidden=true;
  action('detent-view').hidden=true;
  invalidate();action('fit').disabled=true;
  role('status').textContent='形状を更新します…';
  timer=setTimeout(preview,320);
 }
 function stop(){playing=false;cancelAnimationFrame(playFrame);if(action('play'))action('play').textContent='▶ 再生';}
 function clear(){swingMarks?.dispose();swingMarks=null;supports?.clear();if(group){group.traverse(o=>{o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose();});scene.remove(group);group=null;}for(const [mesh,visible]of hidden)mesh.visible=visible;hidden=[];delete host.dataset.workshopPreview;}
 let assemblyViewKey,assemblyLift;
 function separatedLift(info){
  // Fit a visible gap between the projected silhouettes, even when a
  // short joint sits on a much larger body. Only the preview is moved.
  const axis=new THREE.Vector3(...info.insertionAxis).negate();
  const up=axis.clone().projectOnPlane(camera.getWorldDirection(new THREE.Vector3())).normalize();
  const p=new THREE.Vector3();
  function extent(mesh,sign){
   const attr=mesh.geometry.getAttribute('position');
   let max=-Infinity;
   for(let i=0;i<attr.count;i++)max=Math.max(max,sign*p.fromBufferAttribute(attr,i).dot(up));
   return max;
  }
  const gap=Math.max(3,Math.min(info.fullLength*.2,10));
  const distance=(extent(group.children[0],-1)+extent(group.children[1],1)+gap)/Math.max(.1,axis.dot(up));
  return axis.multiplyScalar(Math.max(info.fullLength+10,distance));
 }
 function endAssemblyView(){restoreAssemblyView?.();restoreAssemblyView=null;}
 function markDovetailStop(info){
  // The marker follows the actual clearance profile. It only exists in
  // the separated preview, never in the solids or their export.
  const points=info.endProfile.map(([x,y])=>new THREE.Vector2(x,y));
  const floor=new THREE.ShapeGeometry(new THREE.Shape(points));
  const pose=new THREE.Matrix4().makeBasis(new THREE.Vector3(...info.across),new THREE.Vector3(...info.normal),new THREE.Vector3(...info.insertionAxis).negate());
  floor.applyMatrix4(pose.setPosition(...info.endPoint));
  group.add(new THREE.Mesh(floor,new THREE.MeshBasicMaterial({color:0x5deed1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})));
 }
 function close(){endAssemblyView();leaveCoverDetail();version++;clearTimeout(timer);stop();comparison=null;worker.reset();clear();supports=null;handle.hidden=true;drag=null;cached=null;busy=false;resultCache.clear();patternCache.clear();cacheBytes=0;requestHistory=history=original=null;dialog.close();delete host.dataset.motionPose;}
 function invalidate(){version++;clearTimeout(timer);if(busy||comparison)worker.reset();comparison=null;busy=false;cached=null;action('preview').disabled=false;rangeRows=[];role('range').replaceChildren();
  supports?.clear();
  // Keep the last preview on screen while recalculating the same pair.
  // It cannot be applied until the new result is ready.
  const sources=group?.userData.hingeSources;
  if(sources?.every(id=>id===$('target').value||id===$('other').value))delete host.dataset.workshopPreview;
  else clear();
  role('error').textContent='';action('apply').disabled=type!=='motionSetup';role('status').textContent='設定を変更しました。プレビューで形状を確認してください';stats();}
 function addMesh(output,color,opacity=1){const mesh=new THREE.Mesh(geometry(output),new THREE.MeshStandardMaterial({color,transparent:opacity<1,opacity,roughness:.65,side:THREE.DoubleSide,depthWrite:opacity===1}));group.add(mesh);return mesh;}
 function render(result){clear();group=new THREE.Group();group.userData.commandAid={command:type,analysis:result.analysis[type]};scene.add(group);
  for(const [i,o]of result.outputs.entries()){
   addMesh(o,(type==='dovetail'||type==='ratchet'||type==='offsetHinge')?(i?0x4599c6:0xe6ad45):0xe0b96c);
   const mesh=meshes.get(o.id);if(mesh){hidden.push([mesh,mesh.visible]);mesh.visible=false;}
  }
  if(type==='dovetail'){
   const info=result.analysis.dovetail;
   showDovetailRun(info);
   if($('showExploded').checked&&info.entryPoint){
    const viewKey=[!!info.endPoint,...info.insertionAxis,...info.normal,...result.outputs.map(o=>o.id)].join(',');
    if(viewKey!==assemblyViewKey)endAssemblyView();
    assemblyViewKey=viewKey;
    const first=!restoreAssemblyView;
    if(first){
     restoreAssemblyView=showDovetailAssembly(info);
     assemblyLift=info.endPoint?separatedLift(info):new THREE.Vector3(...info.insertionAxis).multiplyScalar(-info.fullLength-10);
    }
    group.children[0].position.copy(assemblyLift);
    if(info.endProfile)markDovetailStop(info);
    if(first)fitWorkshop();
   }else{
    endAssemblyView();
    if($('showExploded').checked)group.children[0].position.fromArray(info.insertionAxis).multiplyScalar(info.fullLength+10);
   }
   requestViewportRender();
  }
  if(type==='storageTray'&&$('showParts').checked){for(const pocket of result.analysis.storageTray.pockets){const source=meshes.get(pocket.id);if(!source)continue;const ghost=new THREE.Mesh(source.geometry.clone(),new THREE.MeshStandardMaterial({color:0x37a5bd,transparent:true,opacity:.3,depthWrite:false}));ghost.position.fromArray(pocket.translation);group.add(ghost);}}
  if(type==='offsetHinge'||type==='dovetail'){
   // Selected bodies, faces and edges are drawn independently of the solids.
   const sources=result.outputs.map(o=>o.id);
   if(type==='offsetHinge')group.userData.hingeSources=sources;
   scene.traverseVisible(object=>{
    if(!sources.includes(object.userData.displayBodyId))return;
    hidden.push([object,object.visible]);
    object.visible=false;
   });
  }
  if(type==='offsetHinge'){
   const info=result.analysis.offsetHinge,key=[info.foundation,info.printAngle,info.bedEnd,info.extensionMode,info.polygonMount?.mode,info.polygonMount?.selected,$('printPose').checked,$('target').value,$('other').value].join(':');
   const changed=key!==hingePoseKey;
   hingePoseKey=key;
   if(role('hinge-section').checked)showHingeSection(info);
   if(info.cover)coverRidgeEditor.paint(result.outputs[0],info);
   showPrintCheck(info);
   showHingePose(info);
   if(changed)fitWorkshop();
  }
  host.dataset.workshopPreview=JSON.stringify({type,...(result.analysis[type]||{})});action('fit').disabled=false;
 }
 function selected(){return [...dialog.querySelectorAll('[data-body]:checked')].map(e=>e.dataset.body);}
 function read(){
  const spec={type,id};for(const input of dialog.querySelectorAll('[data-key]')){if(['showParts','showExploded','axis','pivotX','pivotY','pivotZ','axisX','axisY','axisZ'].includes(input.dataset.key))continue;spec[input.dataset.key]=input.type==='checkbox'?input.checked:input.type==='number'||input.type==='range'?Number(input.value):input.value;}
  if(type==='ratchet'){
   if(spec.mode==='detent')delete spec.direction;
   if(spec.pawlSide!=='inside')delete spec.preload;
   if(spec.capSide==='none')delete spec.capThickness;
   if(spec.postSide==='none'){delete spec.postDiameter;delete spec.postLength;}
   ratchetDimensions(spec);return spec;
  }
  if(type==='offsetHinge'){
   if(hingeAngle!==null)spec.openAngle=hingeAngle;
   if(role('hinge-embed').value==='auto'){spec.autoEmbed=true;delete spec.embedPercent;}
   else if(spec.embedPercent===0)delete spec.embedPercent;
   if(!spec.cover||spec.bodyMode==='keep')delete spec.coverAutoFit;
   if(!spec.cover||spec.bodyMode==='keep'||spec.mount!=='side')delete spec.coverSupportless;
   if(!spec.autoRelief||spec.coverAutoFit)delete spec.autoRelief;
   if(spec.polygonMount==='auto')delete spec.polygonMount;
   if(spec.mount==='side'&&spec.extensionMode==='center'){
    spec.hingeCount=1;spec.position=0;
   }else spec.hingeCount=Number(spec.hingeCount);
   if(spec.hingeCount===1){delete spec.hingeCount;delete spec.hingePitch;}
   if(spec.hingeDetent)spec.detentStep=Number(spec.detentStep);
   else{delete spec.hingeDetent;delete spec.detentStep;delete spec.detentStrength;}
   if(spec.mount!=='side'){delete spec.extensionMode;delete spec.retention;delete spec.rootFillet;}
   else if(!$('rootFillet').validity.valid)throw Error('取付板の根元Rは 0～5 mm を 0.1 mm 刻みで指定してください。');
   if(spec.bodyMode==='keep'){delete spec.bodyWall;delete spec.latch;delete spec.cover;}
   if(!spec.cover){
    delete spec.cover;
    for(const key of Object.keys(coverDefaults))delete spec[key];
    if(spec.bodyMode!=='keep'&&!$('bodyWall').validity.valid)throw Error('本体の壁厚は 0.1〜1000 mm で指定してください');
   }else{delete spec.bodyWall;Object.assign(spec,coverRidgeEditor.read());}
   if(spec.bodyMode==='keep')delete spec.lidGuide;
   if(!spec.lidGuide)delete spec.guideClearance;
   if(!spec.latch)for(const k of ['latchMode','latchArmThickness','latchEngagement','latchGrip','latchReinforce'])delete spec[k];
   if(spec.latchMode!=='symmetric')delete spec.latchWidth;
   if(!$('embedPercent').validity.valid)throw Error('埋め込み量は 0～100％ を 0.1％ 刻みで指定してください。');
   if(!dialog.querySelector('form').checkValidity())throw Error('寸法欄に範囲内の数値を入力してください');
   spec.sides=Number(spec.sides);
   hingeDimensions(spec);return spec;
  }
  if(type==='dovetail'){
   if(useEntryEdge()){spec.entryEdge=entryEdge;spec.twist=0;}
   else if(face?.bodyId===spec.target){spec.faceNormal=face.normal;if(face.point)spec.facePoint=face.point;}
   if(spec.lengthMode==='through'){
    for(const k of ['lengthMode','grooveLength','endWall','endGap','reverseEntry'])delete spec[k];
   }else{
    delete spec[spec.lengthMode==='length'?'endWall':'grooveLength'];
    if(spec.entryEdge||!spec.reverseEntry)delete spec.reverseEntry;
   }
   return spec;
  }
  spec.targets=selected();if(!spec.targets.length)throw Error('対象ボディを選択してください');
  if(type==='storageTray'){spec.columns=Math.min(spec.columns,spec.targets.length);spec.labelTexts=spec.targets.map(id=>dialog.querySelector('[data-label-body="'+CSS.escape(id)+'"]').value.trim());spec.labelPatterns=spec.labels?spec.labelTexts.map(pattern):[];return spec;}
  spec.pivot=['X','Y','Z'].map(a=>Number($('pivot'+a).value));spec.axisVector=$('axis').value==='picked'?pickedAxis:$( 'axis').value==='custom'?['X','Y','Z'].map(a=>Number($('axis'+a).value)):['X','Y','Z'].map(a=>a===$('axis').value?1:0);
  if(!spec.axisVector||!spec.axisVector.every(Number.isFinite)||Math.hypot(...spec.axisVector)<1e-8)throw Error('移動軸を指定してください');if(spec.motion==='rotate'&&(spec.min < -360||spec.max > 360))throw Error('回転範囲は−360〜360°です');const len=Math.hypot(...spec.axisVector);spec.axisVector=spec.axisVector.map(a=>a/len);if(!spec.pivot.every(Number.isFinite)||!Number.isFinite(spec.value)||!Number.isFinite(spec.min)||!Number.isFinite(spec.max)||spec.min>=spec.max||spec.value<spec.min||spec.value>spec.max)throw Error('開始値・終了値・現在位置を確認してください');if(!featureEnabled('adaptiveMotion'))spec.refine=false;if(!featureEnabled('motionReview')){spec.samples=13;spec.stopCollision=false;}return spec;
 }
 dialog.addEventListener('forma-preview-retry',()=>preview());
 function previewStatus(result,previous){
  if(type==='ratchet'){
   if(fitFirstRatchet){fitPreview(new THREE.Box3().setFromObject(group));fitFirstRatchet=false;}
   const info=result.analysis.ratchet;
   if(info.pawlSide==='inside')return '金色はばね爪付きの中心ハブ、青は内歯リングです。押し付け量 '+info.preload+' mm。';
   return '金色の爪車と青い外枠の2部品。外枠の直径 '+Number(info.outerDiameter.toFixed(2))+' mm。';
  }
  if(type==='offsetHinge'){
   const h=result.analysis.offsetHinge,mm=n=>Number(n.toFixed(2))+' mm';
   const row=h.printCheck?.rows.find(r=>r.key===h.printCheck.current);
   const diagnostic=row&&!row.error?'\n接地 '+Number(row.bed.toFixed(1))+' mm²　浮き '+row.floating+'　ブリッジ '+mm(row.bridge):'';
   const warning=h.poseGap<h.minGap-.002?'\nこの角度では最小すき間が '+mm(h.poseGap)+' になります。':'';
   const play=h.axialClearance==null?'':'\n軸方向の遊び　片側 '+mm(h.axialClearance)+'　左右合計 '+mm(2*h.axialClearance);
   const text=(h.embedding?'埋め込み '+h.embedding.percent+'％　軸の移動 '+mm(h.embedding.travel)+'\n':'')+
    (h.hingeCount>1?h.hingeCount+' 個　中心間隔 '+mm(h.hingePitch)+'\n':'')+
    (h.detent?'両方向クリック　'+h.detent.step+'° ごと　ばねの押し込み '+mm(h.detent.depth)+'\n':'')+
    '軸径 '+mm(h.pinDiameter)+'　軸受け外径 '+mm(h.outerDiameter)+'　長さ '+mm(h.length)+'\n本体からの出幅 '+mm(h.projection)+'　回転すき間 '+mm(h.clearance)+play+diagnostic+warning;
   const pose='ふたを '+h.printAngle+'° で作成します。'+(!$('printPose').checked?'本体の向きは元のままです。':h.onBed?'両部品が印刷面に接します。':h.extensionMode==='center'?'浮いた部品にもサポートが必要です。':'印刷面に接しない部品があります。印刷時は角度を自動に戻してください。');
   const hollow=h.bodyMode==='keep'?'':(h.cover?'被せ蓋　差し込み '+mm(h.cover.insertion)+'　':'')+'本体の壁厚 '+mm(h.bodyWall)+'　収納容積 約 '+Number((h.capacity/1000).toFixed(2))+' cm³\n';
   if(h.foundation==='side'){
    const end=h.bedEnd==='positive'?'＋':'−';
    const span=h.extensionMode==='center'?'中央のみ　全長 '+mm(h.totalLength)+'（要サポート）':(h.extensionMode==='symmetric'&&h.hingeCount===1?'両側に各 '+mm(h.extension):'軸の '+end+' 側に '+mm(h.extension))+' 延長　全長 '+mm(h.totalLength);
    return hollow+text+'\n'+span+'\n'+pose+(h.bodyMode==='container'&&$('printPose').checked?' 収納部の天井はブリッジを確認してください。':'');
   }
   const outline=h.foundation==='outline';
   const foot=outline?(h.sideReturns.every(Boolean)?'3辺に沿う帯 ':'外周の帯の出幅 ')+mm(h.footWidth)+'　根元の傾斜 45°':'この形状では根元を本体の取付面から支えます。';
   return hollow+text+'\n'+foot+'\n'+pose;
  }
  if(type==='dovetail'&&result.analysis.dovetail.entryPoint){
   const {insertionAxis:v,length,entry,endGap,lengthMode}=result.analysis.dovetail;
   const how=v[2]<-.99999?'上から下へ':v[2]>.99999?'下から上へ':v[0]>.99999?'左から右へ':v[0]<-.99999?'右から左へ':v[1]>.99999?'手前から奥へ':v[1]<-.99999?'奥から手前へ':entry?'選んだ辺から内側へ':'入口から内側へ';
   const stop=lengthMode==='through'?'':endGap?' 奥に '+Number(endGap.toFixed(3))+' mm のすき間が残ります。':' 凸部が溝の奥で止まります。';
   return '金色の凸部を青い溝に、'+how+' '+Number(length.toFixed(3))+' mm 差し込みます。'+stop;
  }
  if(type==='dovetail')return '金色：凸側 ／ 青：凹側。差し込み方向の両端に溝を開きます。';
  const tray=result.analysis.storageTray;
  return `外形 ${tray.width.toFixed(1)} × ${tray.height.toFixed(1)} mm。元の部品と離して配置します。`+(previous?' 計算済みの形状を再利用しました。':'');
 }
 async function preview(){
  stop();invalidate();const token=version,started=performance.now();let spec;
  try{
   if(getFeatures()!==original)throw Error('モデルが変更されました。開き直してください');
   spec=read();
   const signature=JSON.stringify(spec),reusable=type==='dovetail'||type==='storageTray'||type==='offsetHinge';
   const previous=reusable?resultCache.get(signature):null;
   let result;
   if(previous){cacheHits++;resultCache.delete(signature);resultCache.set(signature,previous);result=previous.result;}
   else{
    role('status').textContent='精密な形状を計算しています…';busy=true;computations++;stats();action('preview').disabled=true;
    const operation=type==='offsetHinge'?{...spec,diagnosePrint:'current',checkSwing:true}:spec;
    result=await worker.run(requestHistory,operation,{automaticPreview:true,document:original,onProgress:p=>{if(version===token)role('status').textContent=p.stage;}});
   }
   if(version!==token||!dialog.open)return;
   if(getFeatures()!==original)throw Error('モデルが変更されました。開き直してください');
   if(reusable&&!previous)remember(signature,spec,result);
   render(result);cached={spec,result};lastMs=performance.now()-started;
   role('status').textContent=previewStatus(result,previous);action('apply').disabled=false;
  }
  catch(error){if(token===version&&dialog.open){if(type==='offsetHinge')clear();role('status').textContent='';role('error').textContent=error.message;}}
  finally{if(token===version){busy=false;action('preview').disabled=false;stats();if(type==='offsetHinge'&&cached)comparePrintDirections();}}
 }
 function pose(){
  if(type!=='motionSetup'||!dialog.open)return;version++;if(busy){worker.reset();busy=false;}delete host.dataset.motionCheck;role('error').textContent='';let p;try{p=read();config=p;const key=JSON.stringify({...p,value:0});if(rangeSignature!==key){rangeRows=[];role('range').replaceChildren();rangeSignature=null;}}catch(error){role('error').textContent=error.message;return;}
  const signature=JSON.stringify(p.targets);if(group?.userData.motionSignature!==signature){clear();group=new THREE.Group();group.userData.motionSignature=signature;scene.add(group);for(const id of p.targets){const source=meshes.get(id);if(!source)continue;hidden.push([source,source.visible]);source.visible=false;const mesh=new THREE.Mesh(source.geometry.clone(),new THREE.MeshStandardMaterial({color:0x51a9c3,roughness:.6}));mesh.userData.motionPart=true;mesh.matrixAutoUpdate=false;group.add(mesh);}}for(const child of [...group.children])if(!child.userData.motionPart){child.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});group.remove(child);}const axis=new THREE.Vector3(...p.axisVector),pivot=new THREE.Vector3(...p.pivot),matrix=p.motion==='slide'?new THREE.Matrix4().makeTranslation(...p.axisVector.map(a=>a*p.value)):new THREE.Matrix4().makeTranslation(...p.pivot).multiply(new THREE.Matrix4().makeRotationAxis(axis,p.value*Math.PI/180)).multiply(new THREE.Matrix4().makeTranslation(...p.pivot.map(a=>-a)));
  const sampled=rangeRows.find(row=>Math.abs(row.value-p.value)<1e-6);for(const child of group.children){child.matrix.copy(matrix);child.matrixWorldNeedsUpdate=true;child.material.color.set(motionRowColor(sampled));}
  const span=Math.max(5,new THREE.Box3().setFromObject(group).getSize(new THREE.Vector3()).length()*.3),axisLine=new THREE.ArrowHelper(axis,pivot,span,0xff8c29);axisLine.line.material.depthTest=false;axisLine.cone.material.depthTest=false;axisLine.line.renderOrder=200;axisLine.cone.renderOrder=200;group.add(axisLine);
  const box=new THREE.Box3().setFromObject(group),center=box.getCenter(new THREE.Vector3());positionHandle(center);handle.textContent=p.motion==='rotate'?'⟳ ドラッグ':'↔ ドラッグ';handle.hidden=false;action('fit').disabled=false;host.dataset.motionPose=JSON.stringify(p);role('status').textContent=playing?'再生中。干渉は停止時に確認します。':'干渉は未検査です。';action('apply').disabled=false;
 }
 function positionHandle(center){const projected=center.clone().project(camera);handle.style.left=((projected.x+1)*host.clientWidth/2+24)+'px';handle.style.top=((1-projected.y)*host.clientHeight/2+24)+'px';}
 async function inspect(range=false){
  stop();clearTimeout(timer);worker.reset();version++;const token=version;let p;try{p=read();busy=true;action('apply').disabled=true;role('error').textContent='';role('status').textContent='干渉を検査しています…';const result=await worker.run(history,{...p,type:range?'motionRangeCheck':'motionCheck'},{onProgress:p=>{if(token===version)role('status').textContent=p.stage;}});if(version!==token||!dialog.open)return;
   if(range){rangeRows=result.rows;rangeSignature=JSON.stringify({...p,value:0});role('status').textContent='範囲内の'+result.rows.length+'位置を確認（位置の間は未検査）'+(result.adaptive?'\n'+result.adaptive.transitions.map(t=>(t.entering?'干渉開始':'干渉終了')+'：'+t.from.toFixed(3)+'〜'+t.to.toFixed(3)+(p.motion==='rotate'?'°':' mm')).join(' ／ ')+(result.adaptive.unresolved.length?'\n細部まで絞れていない区間：'+result.adaptive.unresolved.length+' 箇所':''):'');const list=role('range');list.replaceChildren();for(const row of result.rows){const button=document.createElement('button');button.type='button';button.style.background=motionRowColor(row);button.style.color='#102430';button.dataset.motionResult=row.status;button.textContent=row.value.toFixed(1)+(p.motion==='rotate'?'°':' mm')+'：'+status(row);button.onclick=()=>{$('value').value=row.value;syncRange();pose();inspect();};list.append(button);}const csv=document.createElement('button');csv.type='button';csv.textContent='検査結果をCSV保存';csv.dataset.motionCsv='';csv.onclick=()=>{const url=URL.createObjectURL(new Blob([motionReportCsv(p,result.rows)],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='動作確認.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};list.append(csv);}
   else{for(const o of result.highlights){const red=addMesh(o,0xee263b,.65);red.material.depthTest=false;red.renderOrder=90;}role('status').textContent=status(result.rows[0]);}
   host.dataset.motionCheck=JSON.stringify(result.rows);
  }catch(error){if(token===version&&dialog.open)role('error').textContent=error.message;}
  finally{if(token===version){busy=false;action('apply').disabled=false;}}
 }
 function status(row){return row.status==='interference'?'干渉あり（赤）':!row.complete?'一部を検査できませんでした':row.status==='contact'?'接触しています':row.status==='none'?'固定側のボディなし':'干渉なし';}
 function syncRange(){const slider=role('slider');slider.min=$('min').value;slider.max=$('max').value;slider.value=$('value').value;}
 function queueCheck(){clearTimeout(timer);timer=setTimeout(()=>inspect(),350);}
 handle.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();stop();worker.reset();version++;drag={id:e.pointerId,x:e.clientX,y:e.clientY,value:Number($('value').value)};handle.setPointerCapture(e.pointerId);});
 handle.addEventListener('pointermove',e=>{if(!drag)return;e.preventDefault();e.stopPropagation();let delta=(e.clientX-drag.x)-(e.clientY-drag.y);if($('motion').value==='slide'){const p=read(),axis=new THREE.Vector3(...p.axisVector),a=new THREE.Vector3(...p.pivot),b=a.clone().add(axis),pa=a.project(camera),pb=b.project(camera),dx=(pb.x-pa.x)*host.clientWidth/2,dy=-(pb.y-pa.y)*host.clientHeight/2,scale=dx*dx+dy*dy;delta=scale>1?((e.clientX-drag.x)*dx+(e.clientY-drag.y)*dy)/scale:delta*.2;}const value=Math.max(Number($('min').value),Math.min(Number($('max').value),drag.value+delta*(e.shiftKey?.1:1)));$('value').value=value.toFixed(3);syncRange();pose();});
 const endDrag=e=>{if(!drag)return;e.stopPropagation();drag=null;queueCheck();};handle.addEventListener('pointerup',endDrag);handle.addEventListener('pointercancel',endDrag);
 function awaitCollision(){void inspect();}
 async function play(){if(playing){stop();inspect();return;}clearTimeout(timer);worker.reset();version++;busy=false;try{read();}catch(e){role('error').textContent=e.message;return;}if($('stopCollision')?.checked&&featureEnabled('motionReview')){if(!rangeRows.length)await inspect(true);if(!dialog.open||!rangeRows.length)return;const here=rangeRows.find(r=>Math.abs(r.value-Number($('value').value))<1e-7&&(r.status==='interference'||r.complete===false));if(here){role('status').textContent='現在位置が干渉中または未検査です。開始位置を変えてください。';return;}}playing=true;action('play').textContent='■ 停止';lastFrame=0;function tick(t){if(!playing||!dialog.open)return;requestViewportRender();if(lastFrame){const min=Number($('min').value),max=Number($('max').value),next=Number($('value').value)+(max-min)*(t-lastFrame)/6000;const previous=Number($('value').value),value=next>max?min:next,hit=$('stopCollision')?.checked&&featureEnabled('motionReview')?crossedCollision(rangeRows,previous,value,min,max):null;$('value').value=hit?hit.value:value;syncRange();pose();if(hit){stop();awaitCollision();return;}}lastFrame=t;playFrame=requestAnimationFrame(tick);}playFrame=requestAnimationFrame(tick);}
 async function commit(){
  stop();if(busy)return;const token=version;
  // Dragging only transforms the preview mesh. Rebuild the actual solid
  // at the selected angle before applying it to history and exports.
  if(type==='offsetHinge'&&cached&&(cached.spec.openAngle??null)!==hingeAngle){
   await preview();if(!cached)return;
  }
  try{if(type!=='motionSetup'&&!cached){await preview();if(!cached)return;}busy=true;action('apply').disabled=true;const spec=type==='motionSetup'?read():cached.spec,result=type==='motionSetup'?await worker.run(history,spec):cached.result;if(token!==version&&type==='motionSetup')return;const current=version;await apply(spec,result,editing,original,()=>dialog.open&&current===version);close();notify(names[type]+'を保存しました');}
  catch(error){if(dialog.open){role('error').textContent=error.message;busy=false;action('apply').disabled=false;}}
 }
 function useEntryEdge(){return !!entryEdge&&role('entry-mode')?.value==='edge';}
 function showDovetailRun({fullLength,grooveLength,endWall,lengthMode}){
  const mm=n=>Number(n.toFixed(3));
  const through=lengthMode==='through';
  // Initialise from the measured contact and keep the stop in place when
  // changing between length measured from the entry and thickness left over.
  const summary=role('run-info');
  if(!through||!summary.dataset.stopped){
   if(lengthMode!=='length')$('grooveLength').value=mm(through?fullLength/2:grooveLength);
   if(lengthMode!=='wall')$('endWall').value=mm(through?Math.min(3,fullLength/2):endWall);
  }
  if(!through)summary.dataset.stopped='1';
  summary.textContent='全長 '+mm(fullLength)+' mm'+(through?'　両端に開口':'　溝 '+mm(grooveLength)+' mm　残り '+mm(endWall)+' mm');
  if(!through&&$('showExploded').checked)summary.append(document.createElement('br'),'青緑の面が溝の突き当たりです。');
 }
 function syncDovetail(){
  const active=useEntryEdge();
  const mode=$('lengthMode').value,stopped=mode!=='through';
  for(const [key,enabled]of Object.entries({grooveLength:mode==='length',endWall:mode==='wall',endGap:stopped,reverseEntry:stopped&&!active})){
   const input=$(key);input.parentElement.hidden=input.disabled=!enabled;
  }
  role('run-info').textContent='';
  $('twist').parentElement.hidden=$('twist').disabled=active;
  $('offset').parentElement.firstChild.nodeValue=active?'辺の中央からのずれ (mm)':'横位置 (mm)';
  role('entry-note').textContent=active
   ?'選んだ辺の中央に台形が見えます。上面の境目を選ぶと、上から下へ差し込めます。'
   :'最大の接合面を使います。面を選んでから開くと、その面を優先します。';
 }
 function scheduleDovetail(){
  syncDovetail();invalidate();
  timer=setTimeout(preview,250);
 }
 function open(kind,selection=[],feature=null,picked={}){
  close();type=kind;original=getFeatures();editing=feature;history=feature?original.slice(0,original.findIndex(f=>f.id===feature.id)):original;requestHistory=kind==='storageTray'?storageTrayHistory(history):history;computations=cacheHits=lastMs=0;stats();id=feature?.spec.id||feature?.id||crypto.randomUUID();face=picked.face||(feature?.spec.faceNormal?{bodyId:feature.spec.target,normal:feature.spec.faceNormal,point:feature.spec.facePoint}:null);pickedAxis=picked.edge?.direction||null;
  entryEdge=kind==='dovetail'?(picked.entryEdge||feature?.spec.entryEdge||null):null;
  const ids=feature?[...new Set([...feature.spec.targets||[],feature.spec.target,feature.spec.other].filter(Boolean))]:picked.available||[...meshes.keys()];if(!ids.length&&kind!=='ratchet'){notify('先にソリッドを作成してください');return;}if(['dovetail','offsetHinge'].includes(kind)&&ids.length<2){notify(names[kind]+'には別々のソリッドが2個必要です');return;}
  const initial=feature?.spec.targets||selection,defaultTargets=initial.length?initial:kind==='motionSetup'?[ids[0]]:ids;
  const options=()=>ids.map(id=>{const o=document.createElement('option');o.value=id;o.textContent=bodyName(id);return o;});
  role('title').textContent=names[kind];role('fields').replaceChildren();role('range').replaceChildren();role('error').textContent='';role('status').textContent='';action('apply').textContent=feature?'変更を適用':'作成';action('apply').disabled=true;action('preview').disabled=false;action('preview').textContent='精密プレビュー';action('fit').disabled=true;
  dialog.dataset.workshop=kind;
  const container=role('fields');
  if(kind==='ratchet'){container.innerHTML=ratchetFields();}
  else if(kind==='dovetail'||kind==='offsetHinge'){
   if(kind==='offsetHinge')container.innerHTML=hingeFields();
   else{
    const clearance=getPrintProfile().clearance;
    container.innerHTML=`<p>接している2部品に、金色の凸部と青い差し込み溝を作ります。</p>
     ${entryEdge?'<label>位置の基準<select data-role="entry-mode"><option value="edge">選択した辺の中央</option><option value="face">接合面の中央</option></select></label>':''}
     <div data-role="entry-note"></div>
     <label>凸側<select data-key="target"></select></label><label>凹側<select data-key="other"></select></label>
     <button type="button" data-action="swap">凸・凹を入れ替える</button>
     <label>加工範囲<select data-key="lengthMode">
      <option value="through">端から端まで（貫通）</option>
      <option value="length">途中で止める（長さを指定）</option>
      <option value="wall">途中で止める（残す厚さを指定）</option>
     </select></label>
     ${field('grooveLength','入口からの溝の長さ (mm)',10,.1,100000)}
     ${field('endWall','反対端に残す厚さ (mm)',3,.1,100000)}
     ${check('reverseEntry','反対側から差し込む',false)}
     <div data-role="run-info" role="status"></div>
     <div class="workshop-fields">
      ${field('width','根元の幅 (mm)',initialDovetailWidth(entryEdge,clearance),1,500)}
      ${field('depth','蟻の深さ (mm)',4,.5,100)}${field('angle','開き角度 (°)',12,5,45)}
      ${field('clearance','片側のすき間 (mm)',clearance,.02,2)}
      ${field('twist','差し込み方向 (°)',0,-180,180)}${field('offset','横位置 (mm)',0,-1000,1000)}
      ${field('endGap','奥のすき間 (mm)',0,0,2)}
     </div>${check('showExploded','分解して形状を確認する（表示のみ）',false)}`;
    // Display-only switches reuse the finished CAD result, so no worker
    // completion event would remove a draft bounding box here.
    $('showExploded').dataset.skipDraft='';
   }
   $('target').replaceChildren(...options());$('other').replaceChildren(...options());$('target').value=selection[0]||ids[0];$('other').value=selection.find(id=>id!==$('target').value)||ids.find(id=>id!==$('target').value);action('swap').onclick=()=>{const a=$('target').value;$('target').value=$('other').value;$('other').value=a;face=null;if(kind==='offsetHinge')scheduleHinge();else scheduleDovetail();};
  }else{
   container.innerHTML='<div class="workshop-bodies" data-role="bodies"></div>';
   for(const id of ids){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.dataset.body=id;input.checked=defaultTargets.includes(id);label.append(input,document.createTextNode(bodyName(id)));role('bodies').append(label);}
   if(kind==='storageTray'){
    container.insertAdjacentHTML('beforeend',`<small>現在の向きの上から見た輪郭を使い、各部品の収納ポケットを作ります。深さは下の指定値です。</small><div class="workshop-fields">${field('columns','列数',Math.min(2,defaultTargets.length),1,24,1)}${field('clearance','片側のすき間 (mm)',.4,.1,5)}${field('wall','外壁の厚み (mm)',2,1,20)}${field('floor','底の厚み (mm)',2,1,20)}${field('depth','ポケット深さ (mm)',10,1,150)}${field('gap','ポケット間隔 (mm)',3,1,50)}${field('fingerRadius','指掛け半径 (mm)',4,2,20)}</div>${check('fingerAccess','指掛けを付ける')}${check('labels','部品名を浮き文字で入れる')}${check('showParts','収納した部品を半透明で表示',false)}<div data-role="labels"></div>`);
    for(const id of ids){const label=document.createElement('label'),input=document.createElement('input');label.textContent=bodyName(id)+' の表示名';input.dataset.labelBody=id;input.maxLength=12;input.value=[...bodyName(id)].slice(0,12).join('');label.append(input);role('labels').append(label);}
   }else{
    const box=new THREE.Box3();for(const id of defaultTargets){const m=meshes.get(id);if(m)box.union(new THREE.Box3().setFromObject(m));}const center=picked.edge?.point||box.getCenter(new THREE.Vector3()).toArray().map(v=>Number(v.toFixed(5)));
    container.insertAdjacentHTML('beforeend',`<label>動き<select data-key="motion"><option value="rotate">回転（ヒンジ）</option><option value="slide">直線（スライド）</option></select></label><label>軸<select data-key="axis"><option>X</option><option>Y</option><option selected>Z</option>${pickedAxis?'<option value="picked">選択した辺</option>':''}<option value="custom">任意の向き</option></select></label><div class="workshop-fields">${['X','Y','Z'].map((a,i)=>field('pivot'+a,'軸の位置 '+a+' (mm)',center[i],-10000,10000)).join('')}${['X','Y','Z'].map((a,i)=>field('axis'+a,'任意軸 '+a,i===2?1:0,-1,1)).join('')}${field('min','開始値 (° / mm)',0,-10000,10000)}${field('max','終了値 (° / mm)',90,-10000,10000)}${field('value','現在位置 (° / mm)',0,-10000,10000)}${field('samples','検査位置数',25,2,181,1)}${field('tolerance','境界を絞る間隔 (° / mm)',.25,.01,10)}${field('refineBudget','追加検査の上限',60,1,200,1)}</div>${check('refine','干渉しそうな区間を自動で詳しく検査する')}${check('stopCollision','再生前に範囲を検査し、干渉・未確認の位置で止める')}<input data-role="slider" type="range" min="0" max="90" value="0" step=".1" aria-label="動作位置"><div><button type="button" data-action="play">▶ 再生</button><button type="button" data-action="range">範囲を検査</button></div><small>橙色の矢印が回転・移動軸です。検査位置は赤＝干渉、黄＝接触または未完了、緑＝干渉なし。表示だけを動かします。閉じると元の位置に戻ります。設定を保存して履歴から呼び出せます。範囲検査は指定した位置だけの確認です。位置の間の接触は保証しません。</small>`);
    if(pickedAxis)$('axis').value='picked';action('preview').textContent='この位置の干渉を検査';action('preview').onclick=()=>inspect();action('range').onclick=()=>inspect(true);action('play').onclick=play;role('slider').oninput=()=>{$('value').value=role('slider').value;pose();queueCheck();};action('apply').textContent='動きの設定を保存';
   }
  }
  if(feature){for(const [key,value]of Object.entries(feature.spec)){const input=$(key);if(!input)continue;if(input.type==='checkbox')input.checked=value;else input.value=value;}if(kind==='storageTray')feature.spec.targets.forEach((id,i)=>{const input=dialog.querySelector('[data-label-body="'+CSS.escape(id)+'"]');if(input)input.value=feature.spec.labelTexts?.[i]||'';});if(kind==='motionSetup'){pickedAxis=feature.spec.axisVector;$('axis').add(new Option('保存した軸','picked'));$('axis').value='picked';['X','Y','Z'].forEach((a,i)=>$('pivot'+a).value=feature.spec.pivot[i]);}}
  if(kind==='dovetail')syncDovetail();
  if(kind==='offsetHinge'){
   coverRidgeEditor=ridgeEditor($('coverRidge'),$('coverClearance'),true,()=>group?.children[0]);
   coverRidgeEditor.write(feature?.spec);
   supports=hingeSupportView(role('hinge-support'),role('support-report'));
   role('print-check').ontoggle=comparePrintDirections;
   hingeAngle=feature?.spec.openAngle??null;
   role('hinge-degrees').value=hingeAngle??0;
   if(!feature){
    setHingeSize('standard');
    $('rootFillet').value=2;
   }else{
    // Keep the original finish and latch when reopening saved hinges.
    if(feature.spec.roundEdges===undefined)$('roundEdges').checked=false;
    if(feature.spec.cover){
     const prior=feature.analysis?.offsetHinge;
     if(feature.spec.coverAutoFit===undefined)$('coverAutoFit').checked=prior?.coverAutoFit===true;
     if(feature.spec.mount!=='flat'&&feature.spec.coverSupportless===undefined)
      $('coverSupportless').checked=!!prior?.cover?.supportless;
    }
    if(feature.spec.latch){
     for(const k of ['latchGrip','latchReinforce'])if(feature.spec[k]===undefined)$(k).checked=false;
     const prior=feature.analysis?.offsetHinge?.latch;
     if(feature.spec.latchEngagement===undefined&&prior?.inward===1.5)
      $('latchEngagement').value=Math.min(3,Number(prior.overlap.toFixed(2)));
    }
   }
   const embed=$('embedPercent').valueAsNumber;
   role('hinge-embed').value=feature?.spec.autoEmbed?'auto':[0,25,50,75,100].includes(embed)?String(embed):'custom';
   action('swing-return').onclick=()=>reviewSwing(null);
   if(feature&&feature.spec.bodyMode===undefined&&feature.spec.bodyWall===undefined&&feature.spec.hingeCount===undefined&&!feature.spec.hingeDetent&&!embed&&
    !feature.spec.autoEmbed&&!feature.spec.autoRelief&&!feature.spec.cover)$('bodyMode').value='keep';
   if(feature&&feature.spec.reinforce===undefined)$('reinforce').checked=false;
   if(feature&&feature.spec.mount===undefined&&feature.analysis?.offsetHinge?.foundation!=='side')$('mount').value='flat';
   coverFocus=null;
   const focusBearing=(name,label)=>{
    if(coverFocus?.bearing===name)return leaveCoverDetail();
    leaveCoverDetail();
    const h=cached?.result.analysis.offsetHinge;
    if(!h?.[name])return;
    coverFocus={bearing:name,position:camera.position.clone(),quaternion:camera.quaternion.clone(),section:role('hinge-section').checked};
    role('hinge-section').checked=true;action(label).textContent='全体に戻る';
    const click=name==='detent';
    const point=new THREE.Vector3(...(click?h.detent.centre:h.sectionPoint)),axis=new THREE.Vector3(...h.axis);
    const distance=click&&h.bedEnd==='positive'?150:-150;
    camera.position.copy(point).addScaledVector(axis,distance);
    // Avoid looking exactly along the up vector on a side print.
    if(!click&&Math.abs(axis.z)>.99999)camera.position.x-=.015;
    camera.lookAt(point);
    render(cached.result);
    if((cached.spec.openAngle??null)!==hingeAngle)role('print-check').hidden=true;
    const span=click?h.outerDiameter*1.3:h.outerDiameter*1.85+(h.bodyWall??0)*2;
    fitWorkshop(new THREE.Box3().setFromCenterAndSize(point,new THREE.Vector3().setScalar(span)));
   };
   action('detent-view').onclick=()=>focusBearing('detent','detent-view');
   action('embed-view').onclick=()=>focusBearing('embedding','embed-view');
   action('guide-view').onclick=()=>{
    if(coverFocus?.guide)return leaveCoverDetail();
    leaveCoverDetail();
    const h=cached?.result.analysis.offsetHinge;
    if(!h?.guide)return;
    coverFocus={guide:h.guide,position:camera.position.clone(),quaternion:camera.quaternion.clone(),section:role('hinge-section').checked};
    action('guide-view').textContent='全体に戻る';
    const point=new THREE.Vector3(...h.guide.section);
    const dir=new THREE.Vector3(...h.guide.normal).addScaledVector(new THREE.Vector3(...h.axis),.001);
    camera.position.copy(point).addScaledVector(dir,Math.max(100,camera.position.length()));camera.lookAt(point);
    role('hinge-section').checked=true;
    render(cached.result);
    if((cached.spec.openAngle??null)!==hingeAngle)role('print-check').hidden=true;
    fitWorkshop(new THREE.Box3().setFromCenterAndSize(point,new THREE.Vector3(12,12,12)));
   };
   action('cover-view').onclick=()=>{
    if(coverFocus&&!coverFocus.guide&&!coverFocus.bearing)return leaveCoverDetail();
    leaveCoverDetail();
    const h=cached?.result.analysis.offsetHinge;
    if(!h?.cover)return;
    coverFocus={position:camera.position.clone(),quaternion:camera.quaternion.clone(),section:role('hinge-section').checked};
    action('cover-view').textContent='全体に戻る';
    const point=new THREE.Vector3(...h.cover.point),axis=new THREE.Vector3(...h.axis);
    if(axis.dot(camera.getWorldDirection(new THREE.Vector3()))>0)axis.negate();
    const dir=point.clone().sub(new THREE.Vector3(...h.pivot)).projectOnPlane(axis).normalize().multiplyScalar(.001).add(axis);
    camera.position.copy(point).addScaledVector(dir,Math.max(100,camera.position.length()));camera.lookAt(point);
    role('hinge-section').checked=true;
    render(cached.result);
    if((cached.spec.openAngle??null)!==hingeAngle)role('print-check').hidden=true;
    const span=Math.max(12,h.cover.bodyWall*3,h.cover.insertion*2.5);
    fitWorkshop(new THREE.Box3().setFromCenterAndSize(point,new THREE.Vector3(span,span,span)));
   };
   action('latch-view').onclick=()=>{
    leaveCoverDetail();
    const h=cached?.result.analysis.offsetHinge;
    if(!h?.latch)return;
    role('hinge-section').checked=false;
    const pending=(cached.spec.openAngle??null)!==hingeAngle;
    render(cached.result);
    if(pending)role('print-check').hidden=true;
    const point=new THREE.Vector3(...h.latch.point),out=new THREE.Vector3(...h.latch.outward),axis=new THREE.Vector3(...h.axis);
    if(h.latch.hookIndex===1){
     const lid=group.children[1];
     point.applyQuaternion(lid.quaternion).add(lid.position);
     out.applyQuaternion(lid.quaternion);
    }
    const centred=h.latch.mode==='symmetric';
    const dir=out.clone().addScaledVector(axis,(centred ? .32 : 1.25)*(h.bedEnd==='positive'?-1:1)).addScaledVector(out.clone().cross(axis),-.45).normalize();
    camera.position.copy(point).addScaledVector(dir,Math.max(100,camera.position.length()));camera.lookAt(point);
    const fit=centred?new THREE.Box3().setFromPoints([point.clone().addScaledVector(axis,-h.latch.width/2),point.clone().addScaledVector(axis,h.latch.width/2)]).expandByScalar(10):
     new THREE.Box3().setFromCenterAndSize(point,new THREE.Vector3(24,24,24));
    fitWorkshop(fit);
   };
   hingePoseKey='';
   for(const [name,degree] of [['hinge-closed',0],['hinge-half',90],['hinge-flat',180],['hinge-result',null]]){
    action(name).onclick=()=>chooseHingeAngle(degree,{fit:true});
   }
   syncHingeFields();
  }
  if(kind==='ratchet'){if(feature&&!feature.spec.pawlSide)$('pawlSide').value='outside';fitFirstRatchet=true;syncRatchet();}
  if(kind==='storageTray'&&feature?.spec.labels)feature.spec.labelTexts?.forEach((text,i)=>{const value=feature.spec.labelPatterns?.[i];if(value?.text===text)patternCache.set(text,value);});
  action('close').onclick=action('cancel').onclick=close;action('fit').onclick=()=>kind==='offsetHinge'&&coverFocus?leaveCoverDetail():fitWorkshop();if(kind!=='motionSetup')action('preview').onclick=preview;
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();commit();};dialog.oninput=e=>{
   if(kind==='offsetHinge'){
    if(e.target===role('hinge-support')){
     if(coverFocus&&e.target.checked)leaveCoverDetail();
     role('support-legend').hidden=!e.target.checked;
     if(cached)supports.update(group);
     return;
    }
    if(e.target===role('polygon-place'))$('azimuth').value=e.target.value;
    if(e.target===role('hinge-embed')){
     if(coverFocus)leaveCoverDetail();
     const input=$('embedPercent');
     if(e.target.value==='custom'){
      input.parentElement.hidden=input.disabled=role('embed-help').hidden=false;
      input.focus();input.select();return;
     }
     if(e.target.value==='auto')$('autoRelief').checked=true;
     else input.value=e.target.value;
    }
    if(e.target===role('hinge-size'))setHingeSize(e.target.value);
    if(e.target===role('latch-fit')){
     if(e.target.value==='custom'){$('latchEngagement').select();return;}
     $('latchEngagement').value=latchEngagements[e.target.value];
    }
    if(e.target===role('hinge-section')){
     if(coverFocus){coverFocus.section=e.target.checked;leaveCoverDetail();return;}
     if(cached){
      render(cached.result);
      if((cached.spec.openAngle??null)!==hingeAngle)role('print-check').hidden=true;
     }
     return;
    }
    if(e.target===role('hinge-open')||e.target===role('hinge-degrees')){
     if(!e.target.validity.valid){
      role('error').textContent='ふたの角度は 0～180° を '+e.target.step+'° 刻みで指定してください。';
      action('apply').disabled=true;return;
     }
     chooseHingeAngle(e.target.valueAsNumber,{typing:e.target===role('hinge-degrees')});return;
    }
    scheduleHinge();return;
   }
   if(e.target===role('slider'))return;if((e.target===$('showParts')||e.target===$('showExploded'))&&cached){render(cached.result);return;}stop();if(kind==='motionSetup'){syncRange();pose();queueCheck();}else if(kind==='ratchet'){if(['layout','pawlSide','capSide','postSide','postLength'].includes(e.target.dataset.key))fitFirstRatchet=true;syncRatchet();invalidate();action('fit').disabled=true;timer=setTimeout(preview,350);}else if(kind==='dovetail')scheduleDovetail();else invalidate();};dialog.oncancel=e=>{e.preventDefault();close();};dialog.show();if(kind==='ratchet'||kind==='offsetHinge'||entryEdge||(kind==='dovetail'&&$('lengthMode').value!=='through')){void preview();}else if(kind==='motionSetup'){syncRange();pose();}else role('status').textContent='寸法を確認して精密プレビューを押してください';
 }
 function trackHandle(){if(dialog.open&&type==='motionSetup'&&group){positionHandle(new THREE.Box3().setFromObject(group).getCenter(new THREE.Vector3()));}requestOverlayFrame(trackHandle);}requestOverlayFrame(trackHandle);
 return {open,close,get active(){return dialog.open;},get kind(){return type;}};
}
