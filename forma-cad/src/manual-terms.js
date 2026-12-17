import {manualFigure} from './manual-figures.js';

// Explain a term at its first occurrence. Keep definitions separate from
// the text nodes scanned for links so a definition can't link to itself.
const definitions={
 'スケッチ':['平らな面に描いた線や円の集まりです。閉じた部分を押し出すと立体になります。','start'],
 'プロファイル':['押し出す元になる形です。ここでは線に囲まれた内側を指します。穴を残すなら、外側と内側の輪の間を選びます。','profile'],
 '輪郭':['形の外周や穴を縁取る線です。端と端がつながると、内側を選べるようになります。','gap'],
 '領域':['線で囲まれた一つの範囲です。画面で内側を選んで加工に使います。','profile'],
 'ボディ':['一つの立体として扱う部品です。箱とふたを別々に動かしたい場合は、二つのボディにします。','split'],
 'ソリッド':['中と外が区別できる立体です。箱の中が空洞でも、壁や底に厚みがあれば立体です。','shell'],
 '基準平面':['作図や高さの出発点になる平面です。XYは床の向き、XZとYZは立った壁の向きです。','offset'],
 'オフセット':['基準の面や線から、一定の距離だけ位置をずらすことです。向きはプラスとマイナスで変えられます。','offset'],
 'テーパー':['側面に付ける傾きです。0°ならまっすぐで、全周の押し出しではプラスで先が広がり、マイナスで狭くなります。','taper'],
 '外径':['外側の端から中心を通って反対の外側まで測った幅です。','diameters'],
 '内径':['穴の内側の端から中心を通って反対の内側まで測った幅です。','diameters'],
 '直径':['円の中心を通って端から端まで測った長さです。半径の2倍です。','circle'],
 '半径':['円の中心から円周までの長さです。直径40 mmなら半径20 mmです。','circle'],
 '頂点':['辺と辺が出合う角の点です。','choose'],
 'エッジ':['面と面の境にできる線です。画面の「選択」では「辺」と呼びます。','choose'],
 '円筒面':['缶の横や丸い穴の内壁のように、円に沿って曲がった面です。円形の平らな端とは区別します。','cylinder'],
 '円柱':['同じ大きさの円をまっすぐ伸ばした立体です。','cylinder'],
 '回転軸':['回すときの中心になるまっすぐな線です。ドアならヒンジの芯が軸です。','revolve'],
 '断面':['立体を途中で切ったつもりで見た形です。「断面表示」だけなら設計は分かれません。','section'],
 '開口':['中が見えるように開ける部分です。上が開いた箱では、上面が開口になります。','shell'],
 '壁厚':['壁の外側から内側までの厚さです。幅40 mmの箱で左右の壁が各2 mmなら内幅は36 mmです。','shell'],
 '肉厚':['部品に残る材料の厚さです。穴の縁から外側までが薄すぎると欠けやすくなります。','shell'],
 '中空':['外側に壁を残し、中に空間がある状態です。','pipe'],
 'すき間':['二つの面の間に残す距離です。片側0.2 mmなら両側合わせて0.4 mmの差になります。','testPiece'],
 '干渉':['別々の部品が同じ場所に食い込んでいる状態です。動く部品では回る途中も確認します。','audit'],
 '面取り':['角を斜めに削って、平らな面を作る加工です。','fillet'],
 'フィレット':['角に丸みを付ける加工です。丸みの大きさを半径で指定します。','fillet'],
 '貫通':['穴が部品の反対側まで抜けていることです。','hole'],
 '押し出し':['平らな形をまっすぐ伸ばす加工です。材料を足すことも、削ることもできます。','start'],
 '結合':['接している、または重なっている立体をまとめる加工です。','join'],
 '切り取り':['工具として使う形と重なった部分を、加工する部品から削ります。','join'],
 '交差':['二つの立体が重なっている範囲だけを残す加工です。','join'],
 'ミラー':['鏡に映したように、直線や平面を基準に反対側へ形を写します。','mirror'],
 'ロフト':['高さや位置の違う複数の断面を順番につなぐ加工です。','loft'],
 '拘束':['水平や同じ長さなど、図形を動かしても保つ約束です。','constraint'],
 '吸着':['マウスを近づけると、点の位置が方眼や線の端などにぴったり合う機能です。','gap'],
 'ピッチ':['同じ形が繰り返される間隔です。1条ねじなら1回転で進む距離です。','thread'],
 '呼び径':['ねじの大きさを示す基準の直径です。M6なら6 mmを表します。','thread'],
 'オネジ':['ボルトのように、棒の外側に山があるねじです。','thread'],
 'メネジ':['ナットのように、穴の内側に山があるねじです。印刷用に「ねじ」で作るときは自動プルで余裕を付けます。','threadFit'],
 '自動プル':['ねじの山の両側面と先端をまとめて調整します。山を引っ込めると、すき間が増えます。「プル距離」はマイナス、「逃がし量」はプラスで指定します。','threadFit'],
 '公差':['寸法について許されるずれの範囲です。実際に組むためのすき間とは意味が違います。','tolerance'],
 'ヒンジ':['本体とふたを軸でつなぎ、その軸を中心に開閉する部分です。蝶番とも呼びます。','offsetHinge'],
 '蟻継ぎ':['先が広い突起と、それに合う溝を端からスライドして組む接合方法です。','dovetail'],
 'ラチェット':['歯と爪で回転を区切る仕組みです。12等分なら1段が30°です。','ratchet'],
 'リブ':['形を支える薄い壁です。印刷用サポートでは揺れたり垂れたりする部分を支えます。','reinforcementRibSupport'],
 'サポート':['印刷中に宙に浮く部分などを支えるための形です。後で外せるかも確かめます。','printSupport'],
 '第1層':['印刷するときにプレートへ最初に載る材料の層です。','reinforcementRibSupport'],
 '積層ピッチ':['3Dプリンターが1層ずつ積む高さです。0.2 mmずつなら、同じ高さの5層で1 mmです。','layers'],
 'ノズル径':['材料を押し出す先端の穴の直径です。1本の線の幅や層の高さとは別に確認します。','layers'],
 '押出幅':['ノズルから押し出した材料が1本の線になるときの幅です。','layers'],
 'スライサー':['立体を薄い層に分け、プリンターが動く順や道筋を決めるソフトです。Bambu Studioなどがあります。','layers'],
 'フィラメント':['3Dプリンターに供給する、糸状に巻かれた材料です。','filament'],
 'プレート':['印刷する部品を並べる台です。端の余白と部品同士の間隔を空けます。','printLayout'],
 'STL':['主に立体の形を三角形の集まりで保存する形式です。色分けや編集の履歴は残りません。','formats'],
 '3MF':['形と色分けなどを一緒に保存できる形式です。読み込める内容は出力の種類とソフトで変わります。','formats'],
 'STEP':['別のCADと立体の形をやり取りするファイル形式です。元の作業手順までは再現されません。','formats'],
 'SVG':['線や曲線で形を記録した画像形式です。拡大しても輪郭がぼやけにくいのが特徴です。','vector'],
 '縮尺':['実物の長さと図面の長さの比です。1対2なら実物100 mmを紙の上で50 mmに描きます。','scale'],
 '改訂番号':['どの時点の設計や図面かを区別するための番号です。変更するたびに01、02のように進めます。','revision'],
};
export const terms=Object.keys(definitions).sort((a,b)=>b.length-a.length);
const pattern=new RegExp(terms.join('|'),'g');
const opened=new WeakMap();

export function closeTerm(root,focus=true){
 const page=root.querySelector('.manual-scroll')||root;
 const active=opened.get(page);
 if(!active||!active.node.isConnected)return false;
 active.node.remove();active.trigger.setAttribute('aria-expanded','false');
 opened.delete(page);if(focus)active.trigger.focus({preventScroll:true});
 return true;
}
function termButton(page,word){
 const trigger=document.createElement('button');trigger.type='button';trigger.className='manual-term';
 trigger.setAttribute('aria-expanded','false');trigger.title='「'+word+'」の意味を見る';trigger.textContent=word;
 trigger.onclick=()=>{
  const wasOpen=opened.get(page)?.trigger===trigger&&trigger.getAttribute('aria-expanded')==='true';
  closeTerm(page,false);if(wasOpen)return;
  const [description,figure]=definitions[word];
  const node=document.createElement('aside'),heading=document.createElement('strong'),text=document.createElement('p');
  node.className='manual-meaning';node.setAttribute('aria-label',word+'の意味');
  heading.textContent=word;text.textContent=description;
  const close=document.createElement('button');close.type='button';close.textContent='×';
  close.setAttribute('aria-label','用語の解説を閉じる');close.onclick=()=>closeTerm(page);
  node.append(close,heading,text);
  if(figure)node.append(manualFigure(figure));
  trigger.closest('p').after(node);
  opened.set(page,{trigger,node});trigger.setAttribute('aria-expanded','true');
  close.focus({preventScroll:true});node.scrollIntoView({block:'nearest',behavior:'instant'});
 };
 return trigger;
}

export function markTerms(page){
 const shown=new Set();
 for(const p of page.querySelectorAll('.manual-intro>p,.manual-first>p,.manual-notice>p,li p,.manual-example>p,.manual-tip>p')){
  const text=p.textContent;
  const nodes=[];let start=0;
  for(const match of text.matchAll(pattern)){
   const word=match[0];if(shown.has(word))continue;
   const i=match.index;
   // Avoid breaking short command names such as 「押し出し」 into a
   // second button that might be mistaken for the real command.
   if(text[i-1]==='「'&&text[i+word.length]==='」')continue;
   nodes.push(text.slice(start,i),termButton(page,word));
   shown.add(word);start=i+word.length;
  }
  if(nodes.length)p.replaceChildren(...nodes,text.slice(start));
 }
}
