import * as THREE from 'three';
import {basisFor} from './frames.js';
import {cadFaceGroup} from './face-selection.js';
import {commandAvailability} from './command-selection.js';
import {commandInScope,selectionScope} from './solid-suggestions.js';
import {solidActionTargets} from './solid-action-targets.js';
import {pickedDovetailEdge,dovetailPartners} from './dovetail-edge.js';
import {hasBodyFillet} from './body-selection-actions.js';
import {editableHole,pickExistingHole} from './hole-edit.js';
import {drillName} from './hole-plan.js';
import {editableThread} from './thread-edit.js';
import {entryDiameter,mm} from './hole-layout.js';
import {displayedHole,displayedPoint} from './solid-source.js';
import {machiningSuppressed} from './machining-suppression.js';
import {holeDepth} from './solid-selection-info.js';

// A clearance hole and the bore/thread in its partner have one editor.
// Keep both physical openings for picking but list the owning operation once.
export function solidHoles(history,bodyIds,unavailable=()=>''){
 const bodies=new Set(bodyIds),bores=new Map(),choices=[];
 for(const f of history){
  if(f.holeBatch?.role==='bore'&&!f.suppressed&&!machiningSuppressed(f)&&f.hole)bores.set(f.holeBatch.owner,f);
 }
 for(const f of history){
  if(!editableHole(f)||machiningSuppressed(f))continue;
  const other=bores.get(f.id),mate=other?.holeBatch.group===f.holeBatch?.group?other:null;
  const mouths=[f,mate].filter(p=>p&&bodies.has(p.target)).map(p=>displayedHole(history,p));
  if(!mouths.length)continue;
  const reason=unavailable(f.target)||unavailable(f.holeMate?.body||mate?.target||f.target);
  const threaded=f.capBolt||f.countersink||f.holeMate?.kind==='thread';
  const label=drillName(f)+(f.holeMate?.kind==='thread'?' ＋ めねじ':'');
  choices.push({id:f.id,feature:f,mouths,reason,threaded,label});
 }
 return choices;
}

export function pickSolidOpening(holes,ray,pixels,maxDistance=Infinity){
 if(!holes.length)return null;
 const owner=new Map();
 for(const h of holes)for(const f of h.mouths)owner.set(f,h);
 const found=pickExistingHole([...owner.keys()],ray,pixels,()=>true,{accept:()=>true,maxDistance});
 return found?{bodyId:found.target,id:owner.get(found).id}:null;
}

// Match the actual point on the solid, including a side wall, a counterbore
// shoulder or the rounded end of a slot. Never simply choose the nearest hole.
export function holeAtPoint(choices,id,point,margin=.15){
 if(!point)return null;
 let best=null,score=Infinity;
 const p=new THREE.Vector3().fromArray(point);
 for(const h of choices)for(const f of h.mouths){
  if(f.target!==id)continue;
  const {n,u,v}=basisFor(f),d=p.clone().sub(new THREE.Vector3(f.x,f.y,f.z));
  const along=d.dot(n),depth=along*Math.sign(f.depth);
  if(depth<-.03||depth>Math.abs(f.depth)+.03)continue;
  const angle=(f.holeSlot?.angle||0)*Math.PI/180,half=(f.holeSlot?.travel||0)/2;
  const axis=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle));
  d.addScaledVector(n,-along);
  const r=d.addScaledVector(axis,-Math.max(-half,Math.min(half,d.dot(axis)))).length();
  const exit=f.holeChamfer?.exit||0;
  const radius=depth>Math.abs(f.depth)-exit-.03
   ?f.diameter/2+exit:entryDiameter(f)/2+(f.holeChamfer?.entry||0);
  if(r>radius+margin)continue;
  const distance=Math.abs(r-radius);
  if(distance<score){score=distance;best=h;}
 }
 return best;
}

const editTypes=new Set([
 'shell','fillet','chamfer','circular','revolve','pipe','enclose','linkedCopy','form','surfaceRelief','tSlotFrame',
 'storageTray','dovetail','offsetHinge','motionSetup','ratchet','assemblyMate','reinforcementRibLayout',
 'reinforcementRibSupport','printSupport','printLayout','printLayoutPlan','snapLid','slideLid','cylinderHinge',
 'coilJoint','freeScrew','nutPocket','threadMate','ballJoint','qrCode','simpleBoss','bossJoint','honeycomb','svgWrap'
]);

export function solidHistory(history,ids){
 const selected=new Set(ids),items=[];
 for(const [index,f] of history.entries()){
  if(f.suppressed||machiningSuppressed(f)||f.hole||f.holeBatch)continue;
  const op=f.spec?.type;
  if(f.kind==='extrusion'){
   if(!selected.has(f.id)&&!selected.has(f.target))continue;
  }else if(f.kind==='cadop'&&editTypes.has(op)){
   if(!selected.has(f.spec.target)&&!f.outputs?.some(o=>selected.has(o.id)))continue;
  }else continue;
  const label=f.name||({freeScrew:'ねじ',fillet:'フィレット',chamfer:'面取り',offsetHinge:'ヒンジ接合',shell:'シェル'})[op]||
   (f.operation==='cut'?'切り取り':'押し出し');
  const title=(index+1)+'．'+label+'を変更';
  items.push({id:'edit-'+f.id,label:title,group:'history',editId:f.id,op,keywords:'履歴 寸法 再編集 '+(op||'')});
 }
 return items.reverse();
}

export function holeCommand(h,i,bodyName,showBody){
 const f=h.feature,p=h.mouths[0],position=[p.x,p.y,p.z].map(mm).join(', ');
 const name=f.name&&f.name!==drillName(f)?f.name+' ・ ':'';
 return {id:'hole-'+h.id,group:'holes',holeId:h.id,label:(i+1)+'．'+name+h.label,
  detail:(showBody?bodyName(p.target)+'　':'')+holeDepth(f)+'　中心 ('+position+') mm',
  keywords:'既存の穴を変更 ねじ穴を変更 ねじ穴の変更 穴の変更 穴あけ ねじ 径 寸法 種類 サイズ 編集 '+position,reason:h.reason};
}

// Each action points to its real command button, so the toolbar and this
// menu share the same validation, previews, cancel behaviour and undo step.
const tools=[
 ['shape','body-quick-move','移動／回転','whole','移動 回転 位置 角度'],
 ['shape','body-quick-copy','移動（複製）','whole','コピー'],
 ['shape','direct-mirror','ミラー','whole','反転 対称'],
 ['shape','split-tool','分離','single','分割 カット 切断'],
 ['shape','join-tool','結合','pair','合体'],
 ['shape','body-quick-cut','結合（切り取り）','pair','くりぬく 差 切り抜き'],
 ['shape','direct-fillet','フィレット','whole','角 丸め'],
 ['shape','direct-chamfer','面取り','whole','角 落とす'],
 ['shape','shell-tool','シェル','single','中空 壁厚'],
 ['shape','model-resize-tool','サイズ変更','whole','拡大 縮小 倍率'],
 ['shape','direct-circular','円形状パターン','single','配列 複製'],
 ['shape','direct-rectangular','矩形状パターン','single','配列 複製'],
 ['shape','linked-copies-open','連動コピー','single'],
 ['shape','form-tool','フォーム','single'],
 ['shape','organic-tool','有機造形','whole','手描き 線を描く 左右対称 太さ 制御点 しっぽ 耳 手足 胴体 U字 グリップ 可変径 曲線 楕円体 なめらか結合 はめ合い サイズ展開 接触位置 干渉検査 表面保護 毛並み うろこ 色別ボディ ポーズ'],
 ['shape','forma-sculpt-toggle','スカルプト','single'],
 ['shape','honeycomb-tool','ハニカム格子','single'],
 ['shape','t-slot-frame-tool','T溝フレーム','single'],
 ['select','direct-pull','プレス／プル','pull','押す 引く 径 直径 内径 大きさ'],
 ['select','offset-plane-tool','オフセット平面','plane','基準面'],
 ['select','direct-coil','コイル','circle'],
 ['holes','cut-tool','新しい穴をあける','one','穴あけ 皿ねじ キャップボルト 座ぐり 長穴'],
 ['assemble','assembly-tool','位置合わせ・固定','pairSelect','組立'],
 ['assemble','offsetHinge-tool','ヒンジ接合','pairSelect','蝶番'],
 ['assemble','dovetail-tool','蟻継ぎ','pairSelect'],
 ['assemble','boss-joint-tool','ボス接合','one'],
 ['assemble','ball-joint-tool','ボール接合','one','球体関節'],
 ['assemble','direct-coil-joint','コイル接合','single'],
 ['assemble','motionSetup-tool','動作確認','pairSelect'],
 ['assemble','direct-enclose','囲み形成','single','ケース 箱 蓋'],
 ['assemble','snap-lid-tool','被せ蓋','snapPair','ふた'],
 ['assemble','slide-lid-tool','スライド蓋','one','ふた'],
 ['assemble','cylinder-hinge-tool','円柱ヒンジ蓋','one','ふた'],
 ['print','reinforcement-rib-tool','補強リブサポート'],
 ['print','print-support-tool','連結リブサポート'],
 ['print','body-quick-rib-minimum','リブ使用量を最少に','whole','補強リブサポート'],
 ['print','rib-auto-layout-tool','リブ向け自動配置','whole'],
 ['print','print-layout-tool','印刷配置','whole','プレート'],
 ['print','print-preflight-tool','印刷前チェック'],
 ['print','drawing-tool','三面図','whole','図面'],
 ['print','export','出力','whole','STL STEP 3MF 書き出し'],
 ['print','export-color-3mf','色付き3MF','whole','印刷 出力 多色'],
 ['view','fit-selection','選択にフィット'],
 ['view','isolate-selection','選択だけ表示','whole','単独 隔離'],
 ['view','restore-isolation','単独表示を解除','restore'],
 ['view','body-selection-color','ボディの色','whole','着色 塗装'],
 ['view','batch-visibility-open','一括表示・整理','whole','ロック 非表示'],
 ['view','body-four-colors','4色にまとめる','whole','着色 印刷'],
 ['inspect','body-quick-dimensions','最大寸法','whole','サイズ 測定'],
 ['inspect','dimension-measure-open','寸法を測る','','計測 距離 角度'],
 ['inspect','section-toggle','断面表示','single','分離 断面でスケッチ'],
 ['inspect','print-quality-toggle','薄さ確認','whole','肉厚'],
 ['inspect','assembly-audit-tool','干渉・隙間','pairSelect'],
 ['inspect','model-components-tool','部品の接続'],
 ['inspect','geometry-health-tool','形状の検査'],
 ['inspect','body-complexity-tool','ボディの重さ'],
 ['inspect','model-compare-tool','前後比較'],
 ['history','body-quick-fillet','フィレット編集','fillets','丸み 半径 変更'],
];

export const actionGroups=[
 ['select','選択部分'],['holes','穴・ねじ'],['shape','立体編集'],
 ['assemble','接合・蓋'],['print','印刷・出力'],['inspect','寸法・確認'],
 ['view','表示・管理'],['history','履歴の変更'],['all','すべて'],
];

const controlGroup=id=>{
 if(/thread|nut-pocket|^cut-tool$|^hole$|^point-hole$/.test(id))return 'holes';
 if(/-ground$/.test(id))return 'print';
 if(id==='selection-library-save-selected')return 'view';
 if(id==='boss'||id==='align')return 'assemble';
 if(id==='join')return 'shape';
 return 'select';
};

export function solidCommands(ctx){
 const {ids,history,holes,bodyName,count,plane,pull,circle,buttons,lookup,meshes,available,edges}=ctx;
 const scope=selectionScope(ctx);
 // Face actions never need the solid-pair and stock-shape tests.
 const {excluded,snapPair}=scope==='face'?{}:solidActionTargets({ids,history,meshes,available});
 const items=holes.filter(h=>!h.reason).map((h,i)=>holeCommand(h,i,bodyName,ids.length>1));
 const used=new Set(),one=ids.length===1;
 for(const f of history){
  if(!ids.includes(f.spec?.target))continue;
  const thread=editableThread(f);
  if(!thread)continue;
  const {spec,surface}=thread;
  const name=surface.internal?'めねじ':surface.internal===false?'おねじ':'ねじ';
  const pitch=spec.designation||('ピッチ '+mm(spec.pitch)+' mm');
  const displayPoint=displayedPoint(history,f,spec.target,surface.point);
  const detail=(one?'':bodyName(spec.target)+'　')+'選択位置 ('+displayPoint.map(mm).join(', ')+') mm';
  items.push({id:'thread-'+f.id,thread,displayPoint,group:'holes',label:(items.length+1)+'．'+name+'を変更　'+pitch,
   detail,keywords:'ねじ山 ねじ穴を変更 ねじ穴の変更 長さ ピッチ 方向 自動プル 履歴 編集'});
 }
 // Reuse active face, edge and cylindrical controls, including specialised
 // buttons installed by other tools after the selection panel was created.
 const aliases={hole:'cut-tool',pull:'direct-pull',fillet:'direct-fillet',chamfer:'direct-chamfer',
  join:'join-tool',shell:'shell-tool',boss:'boss-joint-tool'};
 for(const button of buttons){
  const id=button.dataset.selectionAction||button.id;
  if(!id||!commandInScope(id,scope)||button.disabled||button.getAttribute?.('aria-disabled')==='true'||button.closest('[hidden]')||button.style?.display==='none')continue;
  if((id==='join'||id==='align')&&count<2)continue;
  const label=button.textContent.trim();
  if(!label)continue;
  used.add(aliases[id]||id);
  items.push({id,label,button,group:controlGroup(id),keywords:button.title+' '+(directory.find(t=>t.id===id)?.keywords||'')+(id==='hole'?' 皿ねじ キャップボルト 座ぐり 長穴 新規':'')});
 }
 const edits=solidHistory(history,ids);
 for(const [group,id,label,mode,keywords=''] of tools){
  if(!commandInScope(id,scope)||used.has(id)||excluded?.has(id))continue;
  if((mode==='one'||mode==='single')&&!one)continue;
  if((mode==='pair'||mode==='pairSelect')&&count<2)continue;
  if(mode==='snapPair'&&(ids.length>2||!commandAvailability('snapLid',{bodies:count}).enabled))continue;
  if(mode==='pull'&&!pull||mode==='circle'&&!circle||mode==='plane'&&!plane)continue;
  if(mode==='fillets'&&!hasBodyFillet(history,ids))continue;
  const button=lookup(id);
  if(!button||button.disabled||button.getAttribute('aria-disabled')==='true'||mode==='restore'&&button.hidden)continue;
  if(id==='dovetail-tool'&&edges?.length){
   const entryEdge=pickedDovetailEdge(edges);
   if(!entryEdge||!one||!meshes||!available)continue;
   const [other]=dovetailPartners(entryEdge,meshes,available);
   if(!other)continue;
   items.push({id,group,label,button,mode,entryEdge,pair:[entryEdge.bodyId,other],keywords:'ありつぎ アリ継ぎ 辺の中央 台形 差し込み'});
   continue;
  }
  const whole=['whole','single','fillets','pair','snapPair'].includes(mode);
  items.push({id,group,label,button,whole,mode,keywords,...(mode==='snapPair'&&snapPair?{pair:snapPair}:{})});
 }
 if(scope==='face')return items.concat(edits);
 if(one)items.push({id:'rename',label:'名前を変更',group:'view'},{id:'hide',label:'非表示にする',group:'view'});
 items.push({id:'delete',label:'ボディを削除…',group:'view',keywords:'消去'});
 return items.concat(edits);
}

const normalize=text=>text.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
export function matchSolidCommands(items,query){
 const words=normalize(query.trim()).split(/\s+/);
 return items.filter(item=>{
  const text=normalize([item.label,item.detail,item.keywords].filter(Boolean).join(' '));
  return words.every(w=>text.includes(w));
 });
}

const stockCommands=new Set(['slide-lid-tool','ball-joint-tool','cylinder-hinge-tool','honeycomb-tool','direct-coil-joint']);
const directory=tools.concat([
 ['select','extrude','押し出し','plane','押出し'],['select','sketch-on-face-grid','スケッチ','plane','この面にスケッチ'],
 ['holes','thread-selected-surface','ねじ','cylinder','ねじ山 めねじ おねじ ねじ化'],
 ['select','mirror-selected-face','面をミラー','plane','この面でミラー 面と面の間隔 すき間 隙間 離してミラー'],['select','color-selected-faces','面の色','face','面を着色'],
 ['select','align','面を合わせる','plane','面合わせ']
]).map(([,id,label,mode,keywords])=>({id,label,mode,keywords}));
function searchedTool(query){
 const text=normalize(query.trim());
 if(!text)return;
 const hits=matchSolidCommands(directory,query);
 return hits.find(i=>normalize(i.label)===text)||hits[0];
}

// Offer only a change of selection on the original ray. Never execute a
// command from a stale search result or bypass pairing / stock checks.
export function searchSwitch(ctx,query,actions,choices,lookup){
 const scope=selectionScope(ctx);
 if(!scope||ctx.ids.length!==1||!choices)return;
 if(matchSolidCommands(actions,query).some(a=>!a.editId&&!a.thread&&!a.holeId))return;
 const tool=searchedTool(query);
 if(!tool||commandInScope(tool.id,scope)||actions.some(a=>a.id===tool.id||normalize(a.label)===normalize(tool.label)))return;
 const {id,mode,label}=tool;
 const kind=scope==='face'?'body':'face',candidate=choices.get(kind);
 if(!candidate||candidate.bodyId!==ctx.ids[0])return;
 if(kind==='body'){
  if(['pair','pairSelect','snapPair'].includes(mode)&&ctx.count<2)return;
  if(mode==='circle'||mode==='fillets'&&!hasBodyFillet(ctx.history,ctx.ids))return;
  const control=lookup(id);
  if(!control||control.disabled||control.getAttribute('aria-disabled')==='true'||mode==='restore'&&control.hidden)return;
  if((mode==='snapPair'||mode==='pairSelect'||stockCommands.has(id))&&solidActionTargets(ctx).excluded?.has(id))return;
 }else{
  const hit=candidate.hit;
  const cylinder=candidate.key?.includes(':cylinder:')||hit?.object?.geometry&&
   cadFaceGroup(hit.object.geometry,hit.faceIndex)?.cylinder;
  const curved=cylinder||candidate.label?.startsWith('曲面');
  if(id==='align'&&ctx.count<2||mode==='plane'&&curved||mode==='cylinder'&&!cylinder||mode==='pull'&&curved&&!cylinder)return;
 }
 return {kind,candidate,label};
}

// Explain a missing search result without putting disabled commands in the
// list or allowing a favourite to bypass selection and visibility rules.
export function missingActionHint(ctx,query,actions){
 const text=normalize(query.trim());
 if(!text)return '';
 const match=searchedTool(query);
 if(/位置変更|穴の位置|同径|同じ直径/.test(text))return '「穴あけ」で作った穴の入口を選んでください。同径の一括変更には同じ部品に編集できる同径の穴が2個以上必要です。';
 if(/すぽいと|加工をこぴー|加工だけ削除/.test(text))return '元の加工を選びます。穴の入口、ねじ面、フィレットまたは面取りの面をクリックしてください。';
 if(/平行な辺/.test(text))return '同じ部品に平行な辺が2本以上あるとき、直線の辺を1本選んでください。';
 if(/同じ高さ|同一平面/.test(text))return '同じ高さ・向きの平面がほかにあるとき、平面を1枚選んでください。';
 if(!match||actions.some(i=>i.id===match.id||normalize(i.label)===normalize(match.label)))return '';
 const {id,label,mode}=match;
 if(mode==='snapPair'&&ctx.count<2)return commandAvailability('snapLid',{bodies:ctx.count}).reason+' 相手が非表示・ロック中なら解除してください。';
 if((mode==='pair'||mode==='pairSelect')&&ctx.count<2)return label+'には、表示中で選択できる部品が2個以上必要です。';
 const scope=selectionScope(ctx);
 if(!commandInScope(id,scope))return label+'を使うには「'+(scope==='face'?'ボディ':'面')+'」に切り替えてください。';
 if(mode==='snapPair'){
  if(ctx.ids.length>2)return '本体と蓋だけを選んでください。';
  return '被せ蓋は、外形の合う本体と蓋を上下に接触させて選びます。';
 }
 if(mode==='pair'||mode==='pairSelect'){
  if(id==='dovetail-tool'&&ctx.edges?.length)return '2部品が面どうしで接する境目の直線辺を1本選んでください。辺の中央が入口になります。';
  if(id==='offsetHinge-tool'||id==='dovetail-tool')return label+'には、接している2つの部品を選んでください。';
 }
 if((mode==='one'||mode==='single')&&ctx.ids.length!==1)return label+'の対象を1部品に絞ってください。';
 const hints={
  'extrude':'押し出す平面か閉じたスケッチ領域を選んでください。',
  'sketch-on-face-grid':'スケッチを描く平面を1枚選んでください。',
  'thread-selected-surface':'ねじを切る円柱の側面か穴の内側を選んでください。',
  'direct-pull':'プレス／プルする平面か円筒面を選んでください。',
  'offset-plane-tool':'基準にする平面を選んでください。',
  'direct-coil':'コイルの基準にする円周を1本選んでください。',
  'slide-lid-tool':'スライド蓋を作る直方体を1個選んでください。',
  'ball-joint-tool':'ボール接合には中実の円柱を選んでください。',
  'cylinder-hinge-tool':'円柱ヒンジ蓋の対象には円柱を選んでください。',
  'honeycomb-tool':'ハニカム格子を付ける直方体か円柱を選んでください。',
  'align':'別々の部品の平面を1枚ずつ選んでください。',
  'body-quick-fillet':'フィレット加工の履歴がある部品を選んでください。',
  'restore-isolation':'「選択だけ表示」のときに単独表示を解除できます。'
 };
 return hints[id]||label+'は今の選択では使えません。対象の形状と選択数を確認してください。';
}
