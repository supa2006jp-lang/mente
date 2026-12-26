// A book can sit in a nested form or even outside its panel (editor title).
// Keep the owner supplied by the command instead of guessing from ancestors.
const panelOwners=new WeakMap();
export function bindManualPanel(button,root){panelOwners.set(button,root);}
let readSelection;
export function configureManual(selection){readSelection=selection;}
export const selectedState=()=>readSelection?.()||{};
export const activeDialogs=()=>[...document.querySelectorAll('dialog[open]:not(#forma-manual)')];
export function visible(element){
 if(!element?.isConnected||element.hidden||!element.getClientRects().length)return false;
 const css=getComputedStyle(element);
 return css.visibility!=='hidden'&&css.display!=='none';
}
export const commandOwners={
 ribFoot:['reinforcementRibSupport','ribAuto'],hingeLock:['offsetHinge'],drawingSize:['drawing'],drawingThreads:['drawing'],drawingHoles:['drawing'],
 drawingWindows:['drawing'],drawingDatum:['drawing'],drawingInspection:['drawing'],drawingLog:['drawing'],drawingOutput:['drawing'],
 drawingProduction:['drawing'],drawingCuts:['drawing'],drawingChanges:['drawing'],
 paint:['fourColors'],freeScrew:['thread'],thread:['freeScrew'],sketchMirror:['mirror'],ribMove:['ribAuto'],
 ribCompare:['ribAuto'],repairHistory:['repair'],finishSketch:['sketch'],
};
export function panelFor(key){
 const wanted=[key,...(commandOwners[key]||[])];
 for(const name of wanted){
  const buttons=document.querySelectorAll('button[data-manual="'+name+'"]');
  for(const button of buttons){
   if(!visible(button))continue;
   const root=panelOwners.get(button);
   if(root?.isConnected&&(root.id!=='workspace-commands'||key==='search'))return root;
  }
 }
 return null;
}
const drawTools=new Set(['rectangle','centerRect','channel','circle','line','spline','point','polygon']);
const pairTools=new Set(['snapLid','offsetHinge','dovetail','join','assembly','motionSetup','audit']);
const requireBody=new Set(('hole shell fillet chamfer pull trimSurface split enclose move resize cylinderHinge slideLid ballJoint bossJoint mirror circular rectangular sculpt honeycomb imageRelief surfacePattern svgWrap printLayout printSupport reinforcementRibSupport ribAuto export color3mf bambu3mf fourColors section drawing').split(' '));

export function selectionSummary(s){
 const counts=[];
 if(s.selected)counts.push('部品'+s.selected+'個');
 if(s.faces)counts.push('面'+s.faces+'枚');
 if(s.edges)counts.push('辺'+s.edges+'本');
 if(s.regions)counts.push('領域'+s.regions+'個');
 if(s.cylinder&&!s.faces)counts.push(s.cylinder==='hole'?'穴の内壁':'円柱の側面');
 return counts.length?'選択中　'+counts.join('・'):s.bodies?'立体'+s.bodies+'個　選択なし':s.sketches?'スケッチあり':'立体なし';
}

// Nothing in this function applies settings. It describes what is currently
// selected, even if the command was looked up before it was available.
export function selectionAdvice(key,s,ui={}){
 const {bodies=0,selected=0,faces=0,edges=0,regions=0,cylinder}=s;
 if(key==='threadMate'&&ui.clearance!=null)return ui.clearance>0?'逃がし量が設定されています。断面で山と山の間を確認します。':'ねじ面の逃がし量をプラスにすると、相手のねじ山が引っ込みます。';
 if(key==='freeScrew'&&ui.nut!==undefined){
  if(!ui.nut)return 'ナットも作るなら「ねじとナットを一緒に作成」をオンにします。';
  if(!ui.nutAuto)return '「詳細」で「ナット側を自動プル」をオンにしてください。同じ径のボルトでも、すき間が足りないとはまりません。';
  return ui.clearance>0?'ナット側の自動プルはオンです。断面で山の間のすき間を確認します。':'この画面では「逃がし量」にプラスの値を入力します。';
 }
 if(key==='thread'||key==='freeScrew'){
  if(ui.internal||cylinder==='hole'){
   if(ui.auto===false)return '穴の内壁を選択中です。メネジ側の「作成時に自動プル」をオンにしてください。同じ径のボルトでも、そのままでは入らないことがあります。';
   if(ui.auto===true)return ui.distance<0?'自動プルはオンです。ボルトと呼び径・ピッチ・ねじの向きを合わせ、試し刷りで余裕を確認します。':'「プル距離」はマイナスで山を引っ込めます。前に使った値と符号を確認してください。';
   return '穴の内側にはメネジを作ります。「ねじ」を開き、穴側で自動プルをオンにします。';
  }
  if(cylinder==='shaft'||ui.external)return '円柱の側面なのでオネジです。相手のメネジとピッチと向きをそろえます。';
  if(key==='thread'&&faces)return '穴の中の曲面をクリックします。平らなふちを選ぶとメネジを作れません。';
  return '円筒面の指定がないと「ねじ」は単体を作る画面で開きます。メネジを作るには先に穴の内壁を選びます。';
 }
 if(drawTools.has(key)&&s.drawing){
  if(s.started)return ['line','spline'].includes(key)?'次の点を決めます。輪郭にするなら始点までつなぎます。':'大きさを決めます。クリック、または寸法を入力してEnterで確定します。';
  return ['circle','centerRect','polygon'].includes(key)?'画面で中心になる点をクリックします。':key==='point'?'点を置く場所をクリックします。':'最初の点をクリックします。';
 }
 if(key==='start'||key==='sketch'){
  if(s.drawing)return 'いま作図中です。線を描き終えたら「スケッチを終了」で立体の加工に進めます。';
  if(regions)return '青い領域を選択中です。「押し出し」で厚みを付けられます。';
  if(!bodies&&!s.sketches)return '最初は「基準平面」をXYにし、「長方形」から始められます。';
  if(s.sketches&&!bodies)return '描いた形の内側を選んで厚さを付けると、最初の立体になります。';
 }
 if(key==='extrude' ||key==='thin'){
  if(s.drawing)return '先に「スケッチを終了」を押します。';
  if(ui.open&&ui.distance!=null)return ui.distance===0?'「距離」に0以外の厚さを入力してください。':'距離は'+ui.distance+' mmです。伸びる側と「操作」の種類を確認してください。';
  if(regions||faces)return '押し出す部分が選ばれています。矢印を動かすか、距離を入力します。';
  return key==='thin'?'壁を作る元の線を選んでください。':'閉じた輪郭の内側、または平らな面を選びます。';
 }
 if(pairTools.has(key)){
  if(bodies<2)return bodies?'現在の立体は1個です。「分離」で2つに分けるか、別の部品を用意します。':'先に2つの立体を用意します。';
  if(key==='assembly')return faces>=2?'面を2枚以上選択中です。動かす側と相手の順を確認します。':'動かす部品の面を先に、相手の面を次に選びます。';
  const assigned=ui.pairReady||selected===2;
  if(!assigned)return key==='join'?'対象とツールに別々の部品を選びます。':'組み合わせる2部品を指定します。すでに欄に入っている場合は順番を確認します。';
  if(key==='offsetHinge'||key==='snapLid')return '2つの部品が指定されています。本体とふたの順、接する面の位置を確認します。';
  return '2つの部品が指定されています。プレビューで相手と向きを確認します。';
 }
 if(requireBody.has(key)&&!bodies)return s.sketches?'スケッチだけでは加工できません。内側を選んで「押し出し」で立体にします。':'対象の立体が必要です。「はじめての板づくり」から試せます。';
 if(key==='fillet'||key==='chamfer'){
  if(edges)return '辺を'+edges+'本選択中です。'+(key==='fillet'?'「半径」を小さめに入力し、丸める場所を見ます。':'面取り幅を入力し、斜めになる場所を確認します。');
  if(faces)return '面を選ぶと、その周囲の辺が対象です。1本だけなら選択を「辺」に切り替えます。';
  return '辺も面も選んでいないので、対象の全ての辺にかかります。1か所だけなら先に辺を1本選んでください。';
 }
 if(key==='shell')return faces?'選んだ面が開口になります。残す壁の厚さを入力します。':'ふたを取り除くように、開けたい面をクリックします。';
 if(key==='hole'){
  if(ui.pickingHole&&!ui.hasCenter)return '変更する穴の入口をクリックするか、履歴の一覧から選びます。';
  if(ui.holeGroup)return '同じ組の全穴に寸法を反映します。番号を選ぶと、その穴だけ位置を調整できます。';
  if(ui.byFloor&&ui.hasCenter)return '残したい底厚を入れて「断面」で穴の底を確認します。';
  return ui.hasCenter?'中心マークをドラッグして位置を調整できます。直径と貫通の有無を確認します。':'平面をクリックして新しい穴を置きます。前の穴を直すときは「既存の穴を変更」を選びます。';
 }
 if(key==='pull')return faces?'選択面をどちらに動かすか、距離の符号と矢印で確認します。':'動かしたい面をクリックします。';
 if(key==='choose'&&edges+faces+selected>0)return '選んだ範囲を色で確認し、「一覧」から加工を選びます。「操作を検索」で絞り込めます。';
 if(ui.stage)return 'いまは「'+ui.stage+'」です。'+(ui.next||'次の操作を確認します。');
 if(requireBody.has(key)&&selected===0&&bodies>1&&!ui.open)return '立体が'+bodies+'個あります。対象にしたい部品を選んでから開くと確実です。';
 return '';
}

export function currentHint(key){
 const s=selectedState(),root=panelFor(key);
 const field=scope=>root?.querySelector(scope);
 const surface=field('#thread-face')?.textContent||'';
 const distance=field('#thread-pull-distance,#viewport-depth,#depth');
 const step=field('.command-steps [aria-current=step]')?.textContent.replace(/^\s*\d+\s*/,'');
 const first=field('[data-key=target],#snap-lid-target,#cad-target')?.value;
 const other=field('[data-key=other],#snap-lid-lidTarget,#cad-other')?.value;
 const ui={open:!!root,internal:surface.includes('穴の内壁'),external:surface.includes('円柱側面'),
  nut:field('#free-screw-nut-enabled')?.checked,nutAuto:field('#free-screw-nut-auto')?.checked,
  clearance:field('#thread-mate-clearance,#free-screw-nut-clearance')?.valueAsNumber,
  auto:field('#thread-auto-pull')?.checked,distance:distance?.value?Number(distance.value):null,
  pairReady:!!(first&&other&&first!==other),hasCenter:document.getElementById('hole-workflow')?.dataset.step>0,
  pickingHole:field('#hole-pick-existing')?.getAttribute('aria-pressed')==='true',
  holeGroup:field('#hole-edit-group')?.checked&&!field('#hole-edit-group-row')?.hidden,
  byFloor:field('#hole-by-floor')?.checked&&!field('#hole-floor-box')?.hidden,
  stage:step,next:step==='形状確認'?'向きと仕上がりをプレビューで確認します。':step==='寸法設定'?'必要な寸法を入力します。':''};
 const next=selectionAdvice(key,s,ui);
 return next?{summary:selectionSummary(s),next}:null;
}
