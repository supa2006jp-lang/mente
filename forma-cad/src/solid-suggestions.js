// Store command families only. Never remember project names, generated
// feature IDs or references to bodies when changing documents.
const storageKey='forma.solid-actions.v1';
const aliases={hole:'cut-tool',pull:'direct-pull',fillet:'direct-fillet',chamfer:'direct-chamfer',
 join:'join-tool',shell:'shell-tool',boss:'boss-joint-tool'};
const family=item=>item.holeId||item.thread||item.editId||['delete','hide','rename'].includes(item.id)
 ?null:aliases[item.id]||item.id;
const list=value=>Array.isArray(value)?[...new Set(value.filter(v=>typeof v==='string'))].slice(0,8):[];
export function commandPreferences(storage){
 let data={};
 try{storage??=globalThis.localStorage;data=JSON.parse(storage?.getItem(storageKey)||'{}')||{};}catch{}
 let pins=list(data.pins),recent=list(data.recent);
 // Keep a short rolling history of command families, never body or feature IDs.
 const usage=Array.isArray(data.usage)?data.usage.filter(v=>typeof v==='string').slice(0,60):[];
 function save(){try{storage?.setItem(storageKey,JSON.stringify({pins,recent,usage}));}catch{}}
 function resolve(ids,actions){
  const current=new Map(actions.filter(x=>!x.reason).map(a=>[family(a),a]));
  return ids.map(id=>current.get(id)).filter(Boolean);
 }
 return {
  pinnable:item=>!!family(item),
  pinned:item=>pins.includes(family(item)),
  favorites:actions=>resolve(pins,actions),
  recent:actions=>resolve(recent,actions),
  frequent(actions){
   const counts=new Map();
   for(const id of usage)counts.set(id,(counts.get(id)||0)+1);
   return resolve([...counts.keys()].filter(id=>counts.get(id)>1).sort((a,b)=>counts.get(b)-counts.get(a)),actions);
  },
  clearRecent(){recent=[];usage.length=0;save();},
  toggle(item){
   const id=family(item);
   if(!id)return;
   if(pins.includes(id))pins=pins.filter(v=>v!==id);
   else if(pins.length<8)pins=[...pins,id];
   else return false;
   save();return true;
  },
  used(item){
   const id=family(item);
   if(!id)return;
   usage.unshift(id);if(usage.length>60)usage.pop();
   recent=[id,...recent.filter(v=>v!==id)].slice(0,6);save();
  }
 };
}

// Rank the actual selection buttons, not the category they belong to.
// For example, a mirror through the selected face is different from
// opening the mirror tool for a whole body.
const faceTools=[
 'extrude','hole','sketch-on-face-grid','direct-pull','shell','offset-plane-tool','align','boss',
 'mirror-selected-face','mirror-join-selected-face','sketch-perpendicular-face','color-selected-faces',
 'photo-selected-face','toggle-face-photo','remove-face-photo','opposite-face-ground','selection-print-bed'
];
const surfaceTools=[
 'thread-selected-surface','pull','direct-pull','color-selected-faces',
 'pattern-selected-cylinder','wrap-selected-cylinder','image-relief-selected-cylinder'
];
const bodyTools=[
 'body-quick-move','body-quick-copy','direct-mirror','model-resize-tool','split-tool',
 'join-tool','body-quick-cut','body-quick-dimensions','direct-circular','direct-rectangular',
 'linked-copies-open','body-selection-color','isolate-selection','selection-library-save-selected','print-layout-tool'
];
const priorities={
 plane:faceTools,surface:surfaceTools,body:bodyTools,
 edge:['fillet','chamfer','dovetail-tool','direct-coil','dimension-measure-open','body-quick-dimensions','fit-selection'],
 point:['point-hole','body-quick-move','dimension-measure-open','fit-selection'],
 multi:['join','join-tool','body-quick-cut','assembly-tool','assembly-audit-tool',...bodyTools]
};

function selectionKind(ctx){
 // The app reports "multi" for two selected faces on different solids.
 if(ctx.faceCount>1&&(ctx.kind==='multi'||ctx.kind==='surface'))return 'plane';
 return ctx.kind;
}

// A whole-body tool can share a label (or a pin) with its face shortcut.
// Resolve the actual command ID before ranking, searching or restoring pins.
const faceCommands=new Set([...faceTools,...surfaceTools,'move-contact-selected-face','enclosure-pair-ground']);
// Interior-edge selection can use a picked wall or floor as its seed.
const sharedCommands=new Set(['fit-selection','dimension-measure-open','restore-isolation',
 'select-interior-edges','adjust-interior-edges']);
export function selectionScope(ctx){
 const kind=selectionKind(ctx);
 if(kind==='plane'||kind==='surface')return 'face';
 if(kind==='body'||kind==='multi'&&!ctx.edges?.length)return 'body';
 return null;
}

export function commandInScope(id,scope){
 if(!scope||sharedCommands.has(id))return true;
 return scope==='face'?faceCommands.has(id):!faceCommands.has(id);
}

// Keep a small, predictable set on a fresh installation. Pins are permanent,
// while frequent commands follow the same rolling history as the brief menu.
const everyday=new Set([
 'extrude','hole','sketch-on-face-grid','direct-pull','pull','shell','offset-plane-tool',
 'mirror-selected-face','color-selected-faces','align','thread-selected-surface',
 'body-quick-move','body-quick-copy','direct-mirror','model-resize-tool','split-tool',
 'join','join-tool','body-quick-cut','body-quick-dimensions','body-selection-color',
 'direct-fillet','direct-chamfer','cut-tool','fillet','chamfer','point-hole',
 'dimension-measure-open','fit-selection'
]);
export function mainCommands(actions,prefs,ctx={}){
 const kind=selectionKind(ctx);
 const base=kind==='edge'||kind==='point'?new Set(priorities[kind]):everyday;
 const main=new Set(actions.filter(a=>base.has(a.id)||a.entryEdge));
 for(const pinned of prefs.favorites(actions))main.add(pinned);
 const frequent=prefs.frequent(actions).filter(a=>!main.has(a));
 for(const item of frequent.slice(0,6))main.add(item);
 return main;
}

const headings={plane:'面の操作',surface:'面の操作',body:'ボディの操作',multi:'複数ボディの操作'};

export function selectionPriority(actions,ctx,prefs){
 const kind=selectionKind(ctx),label=headings[kind];
 if(!label||kind==='multi'&&ctx.edges?.length)return null;
 const available=new Map(actions.filter(a=>!a.reason).map(a=>[a.id,a]));
 const direct=new Set(priorities[kind].map(id=>available.get(id)).filter(Boolean));
 if(!direct.size)return null;
 // A star or a recent command can move up within its own section only.
 const pinned=prefs?.favorites(actions)||[],recent=prefs?.recent(actions)||[];
 const primary=[...new Set([...pinned.filter(a=>direct.has(a)),...direct])];
 const rest=[...new Set([...pinned,...recent,...actions])].filter(a=>!direct.has(a));
 return {label,faces:kind==='plane'||kind==='surface',primary,rest};
}
export function recommend(actions,ctx,prefs,limit=5){
 const chosen=[],used=new Set();
 function add(item){
  if(!item||item.reason||used.has(family(item))||chosen.length>=limit)return;
  chosen.push(item);used.add(family(item));
 }
 const byId=new Map(actions.map(a=>[a.id,a]));
 const order=priorities[selectionKind(ctx)]||priorities.body;
 const context=selectionPriority(actions,ctx,prefs);
 if(context){
  for(const item of context.primary)add(item);
  if(chosen.length===limit)return chosen;
 }
 for(const pinned of prefs?.favorites(actions).slice(0,2)||[])add(pinned);
 for(const id of order)if(chosen.length<4)add(byId.get(id));
 for(const recent of prefs?.recent(actions)||[])add(recent);
 for(const id of [...order,'body-quick-move','fit-selection','body-quick-dimensions'])add(byId.get(id));
 return chosen;
}

const pairs={
 'join-tool':'結合する相手の部品',
 'body-quick-cut':'切り取りに使う部品',
 'offsetHinge-tool':'ヒンジでつなぐ、接している部品',
 'dovetail-tool':'蟻継ぎにする、接している部品'
};
export function nextBody(item,ctx){
 return ctx.ids.length===1&&!item.pair&&ctx.count>1?pairs[item.id]||'':'';
}
const help={
 'extrude':'距離を指定して、選んだ面を押し出します。',
 'sketch-on-face-grid':'選んだ平面に図形を描きます。',
 'cut-tool':'次に平面上で穴の中心をクリックします。',
 'direct-fillet':'丸める辺を選び、半径を指定します。',
 'direct-chamfer':'角を落とす辺を選び、面取り幅を決めます。',
 'direct-pull':'選んだ面を動かす距離を指定します。',
 'shell-tool':'開口にする面と壁の厚みを決めます。',
 'thread-selected-surface':'ねじのピッチや自動プルを設定します。',
 'split-tool':'分離する平面と位置を指定します。',
 'align':'次に、移動先の別の部品の平面を選びます。',
 'assembly-tool':'位置を合わせる部品と基準面を順に指定します。',
 'body-quick-move':'矢印やリングをドラッグして位置を決めます。',
 'body-quick-copy':'元の部品を残し、複製を動かします。',
 'snap-lid-tool':'接している本体と蓋を確認し、はめ合いを決めます。',
 'join-tool':'結合する部品の組み合わせを確認します。',
 'offset-plane-tool':'選んだ面からの距離を決めます。',
 'dimension-measure-open':'次に、測りたい2か所を順番に選びます。',
 'body-quick-dimensions':'選択した部品全体の幅・奥行き・高さを確認します。'
};
export function commandHint(item,ctx){
 if(item.entryEdge)return '選んだ辺の中央に台形の入口を作り、接合面に沿って差し込みます。';
 const second=nextBody(item,ctx);
 if(second)return '次に、'+second+'をクリックします。';
 if(item.holeId)return 'この穴の種類・位置・寸法を変更します。';
 if(item.thread)return 'このねじの長さやピッチを調整します。';
 if(item.editId)return 'この工程から後ろの形状も再計算します。';
 if(item.id==='align'&&ctx.ids.length>1)return '最初の面を2番目の面に合わせます。';
 return help[family(item)]||item.button?.title||item.label;
}
