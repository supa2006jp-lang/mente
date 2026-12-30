import {select,button,safe} from './organic-fields.js';

// A route changes only navigation. Starting a route must never replace the
// open model or overwrite an in-progress change, even when editing history.
export const pages={
 base:'基本',move:'変形',width:'太さ',line:'線と枝',outlines:'2方向',surface:'表面',
 face:'顔・表情',parts:'部位',library:'パーツ',layers:'レイヤー',colors:'色分け',flow:'自動模様',
 poses:'ポーズ',slices:'色断面',assembly:'分割配置',figure:'可動化',print:'仕上げ',save:'保存'
};
const titles={all:'すべての設定',animal:'動物を作る',person:'人形を作る',photo:'写真から作る',existing:'既存モデルを加工する'};
export const routes={
 animal:['base','face','library','surface','flow','colors','poses','slices','print'],
 person:['base','poses','figure','assembly','print'],
 photo:['outlines','surface','face','colors','slices','print'],
 existing:['surface','layers','parts','colors','slices','assembly','print']
};
const guides={
 base:'今の形で続けるか、作例を選びます。作例を押すと編集中の形が替わります。',
 outlines:'正面と右面の写真を選び、それぞれの輪郭をなぞって立体にします。',
 face:'正面に向けて、表情と目の位置を調整します。',
 library:'耳やくちばしを選び、付ける位置を立体の上で押します。',
 surface:'下のブラシを選び、形を変えたいところをなぞります。',
 flow:'範囲を囲み、毛先に向けて流れを描きます。',
 colors:'目や模様を囲み、使う色を選びます。',
 layers:'加工の強さを変えたり、一時的に隠したりできます。',
 parts:'動かしたい部位を押して、大きさや位置を変えます。',
 poses:'姿勢に名前を付けます。手足を動かして違う姿も試せます。',
 figure:'動かしたい関節を選んで配置し、球と受けのはまり具合を確認します。',
 slices:'ノズル径と積層ピッチを選び、色が欠けないか全層を検査します。',
 assembly:'分けて印刷する場合は部品を並べ、プレートを確認します。',
 print:'肉厚や接地を確認し、右下のボタンで作成・更新します。'
};
const key='forma.organic.guide.v1';
export function initialRoute(){
 try{const v=localStorage.getItem(key);if(Object.hasOwn(routes,v))return v;}catch{}
 return 'all';
}
export function nav(){
 return '<div class="og-route"></div><div class="og-nav" role="group" aria-label="造形の設定">'+
  Object.entries(pages).map(([k,n])=>'<button type="button" data-panel="'+k+'">'+n+'</button>').join('')+'</div>';
}
export function changeRoute(t,k,value,go){
 if(k==='route'){
  if(!Object.hasOwn(titles,value))return true;
  t.route=value;t.routeAt=0;
  try{localStorage.setItem(key,value);}catch{}
  go(routes[t.route]?.[0]||t.panel);return true;
 }
 if(k!=='routePage'&&k!=='routePrev'&&k!=='routeNext')return false;
 const a=routes[t.route];if(!a)return true;
 const i=k==='routePage'?Number(value):t.routeAt+(k==='routeNext'?1:-1);
 if(a[i])go(a[i]);return true;
}
export function updateRoute(host,t,hasSources){
 const a=routes[t.route],i=a?.indexOf(t.panel)??-1,bar=host.querySelector('.og-route');
 host.querySelector('.og-nav').hidden=!!a;
 const picks=t.route==='animal'?['cub','body','ear','limb']:t.route==='person'?['doll','body','limb']:null;
 for(const n of host.querySelectorAll('.og-presets [data-preset]'))n.hidden=!!picks&&!picks.includes(n.dataset.preset);
 const showSource=t.route==='existing'&&t.panel==='surface';
 host.classList.toggle('og-has-route',!!a);
 host.classList.toggle('og-start-body',showSource);
 if(i>=0)t.routeAt=i;
 const top=select('route','目的別ガイド',t.route,Object.entries(titles));
 const tip=showSource?(hasSources?'「使う部品」を選び、「この部品の表面を編集」を押してからブラシで加工します。':'まず立体を作成してから開くと、ここで部品を選べます。'):
  i<0?'選択した操作が終わったら、手順を選んで続けます。':guides[t.panel];
 const controls=a?'<div class="og-way">'+button('routePrev','前へ',false,t.routeAt>0?'':'disabled')+
   select('routePage','手順',i,[
     ...(i<0?[[-1,pages[t.panel]||'設定']]:[]),
     ...a.map((k,j)=>[j,(j+1)+' / '+a.length+'　'+pages[k]])
   ])+button('routeNext','次へ',false,t.routeAt<a.length-1?'':'disabled')+'</div><p>'+safe(tip)+'</p>':'';
 const html=top+controls;
 if(bar.dataset.last!==html){bar.innerHTML=html;bar.dataset.last=html;}
}
