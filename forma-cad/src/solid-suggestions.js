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

const priorities={
 plane:['extrude','hole','sketch-on-face-grid','shell','direct-pull','offset-plane-tool'],
 surface:['thread-selected-surface','pull','direct-pull','body-quick-dimensions','section-toggle','fit-selection'],
 edge:['fillet','chamfer','dovetail-tool','direct-coil','dimension-measure-open','body-quick-dimensions','fit-selection'],
 point:['point-hole','body-quick-move','dimension-measure-open','fit-selection'],
 multi:['join','join-tool','align','body-quick-cut','assembly-tool','assembly-audit-tool','body-quick-move','print-layout-tool'],
 body:['body-quick-move','cut-tool','shell-tool','split-tool','body-quick-dimensions','print-layout-tool']
};
export function recommend(actions,ctx,prefs,limit=5){
 const chosen=[],used=new Set();
 function add(item){
  if(!item||item.reason||used.has(family(item))||chosen.length>=limit)return;
  chosen.push(item);used.add(family(item));
 }
 const byId=new Map(actions.map(a=>[a.id,a]));
 const order=priorities[ctx.kind]||priorities.body;
 // Reserve two positions for the most relevant tools for this selection.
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
