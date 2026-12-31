import {catalogButtons,hingeCommandName,legacyHingeName} from './tool-catalog.js';

// A toolbar button and its entry in the command dropdown start the same
// operation. Keep the button's availability and preserve both search names.
const menuIds={
 'offset-plane-tool':'offset','sketch-offset-tool':'sketchOffset','form-tool':'form','organic-tool':'organic',
 'surface-pattern-tool':'surfacePattern','image-relief-tool':'imageRelief','svg-wrap-tool':'svgWrap',
 'honeycomb-tool':'honeycomb','new-spline':'spline','t-slot-frame-tool':'tSlotFrame',
 'ratchet-tool':'ratchet','dovetail-tool':'dovetail','storageTray-tool':'storageTray','motionSetup-tool':'motionSetup',
};
const displayNames={
 'new-text':'文字','direct-mirror':'立体のミラー','sketch-mirror-tool':'スケッチのミラー',
};
const hints={
 'organic-tool':'かんたん造形、粘土を足す、粘土をくり抜く、線で付け足す、輪郭を膨らませる、部分戻し、元に戻すブラシ、曲げるブラシ、厚みの目安、薄い部分を赤く表示、左右同時に加工する、STLから造形、3MFから造形、STLを粘土に、3MFを粘土に、手元のブラシ設定、ゼロから作る、粘土のように作る、線を描いて作る、写真から作る、作例から作る、既存のソリッドから作る、球から作る、空の状態、作り方を選ぶ、ブラシ半径、始点の太さ、終点の太さ、形を整える、採用して調整へ、粘土造形、自由造形、一から作る、写真を立体化、立方体から作る、円柱から作る、うさぎ、ウサギ、ねこ、猫、いぬ、犬、カカポ、ペンギン、造形案を比較、単色印刷、表情の凹凸、仕上がりの高さを固定、まとめて診断、下書き、自動保存、目的別ガイド、体型と頭身、くっつき防止、輪郭補正、彫刻ブラシ、表情合成、試し刷り、可動域、顔・表情、ウインク、ポーズ、色断面、分割配置、関節人形、可動化、自動模様、色付きスカルプト、こぐま、部位、パーツ登録、保護を塗る、囲んで変形、両足を接地、細部の印刷チェック、角ピン、手描き、2方向、表面を伸ばす、点ごとの断面、取っ手、枝の複製、部分を細かく、関節で曲げる、線を描く、左右対称、太さ、制御点、可変径の曲線、しっぽ、耳、手足、胴体、U字、グリップ、楕円体、数式、なめらか結合、はめ合い、サイズ展開、接触位置、干渉検査',
 'split-tool':'平面でボディを2つに分けます。',
 'workspace-parts-open':'部品を分けてファイルに保存し、あとで読み込みます。',
 'direct-enclose':'選んだ部品を囲むケースや、蓋付きの箱を作ります。',
 'snap-lid-tool':'本体にかぶせて、はめ込む蓋を作ります。',
 'slide-lid-tool':'溝に沿って引き出す蓋を作ります。',
 'cylinder-hinge-tool':'円柱や円筒の上端に、開閉できる丸い蓋を作ります。',
 'offsetHinge-tool':'接する2つのボディをヒンジでつなぎます。',
 'direct-fillet':'辺や角に丸みをつけます。','direct-chamfer':'辺や角を斜めに削ります。',
 'shell-tool':'壁を残し、立体の中を空洞にします。',
};
export function commandCategory(name){
 if(/スカルプト|ブラシ/.test(name))return 'スカルプト';
 if(/印刷|出力|STL|STEP|3MF|プレート|サポート|リブ向け|薄さ確認|最大寸法/.test(name))return '印刷';
 if(/組立|接合|固定|ヒンジ|位置合わせ|蟻継ぎ|ラチェット|動作確認|干渉|部品の接続/.test(name))return '組立';
 if(/スケッチ|作図|線分|長方形|^円$|寸法|文字|多角形|下絵|スプライン|^点$|コの字/.test(name))return '作図';
 if(/表示|視点|グリッド|エッジ|再描画|選択にフィット|比較|検査|三面図|処理時間/.test(name))return '表示・確認';
 if(/保存|読込|復旧|履歴|メモ|部品表|ライブラリー|加工手順|AI完成条件/.test(name))return '管理';
 return '立体編集';
}
export function commandRows(doc,invoke){
 const buttons=catalogButtons(doc),shortcuts=new Map(),rows=[];
 const hasMotion=buttons.some(b=>b.id==='motionSetup-tool');
 for(const b of buttons){
  if(b.id==='viewport-navigation-toggle'||(b.id==='motion-review-open'&&hasMotion))continue;
  const name=displayNames[b.id]||b.textContent.trim().replace(/^[^\p{L}\p{N}]+/u,'');
  if(!name)continue;
  const category=b.closest('.toolbar[aria-label="スケッチコマンド"]')?'作図':commandCategory(name);
  const enabled=!b.disabled&&b.getAttribute('aria-disabled')!=='true';
  const row={key:b.id,name,category,enabled,reason:b.title,invoke:()=>b.click()};
  rows.push(row);
  const id=b.dataset.directCommand||b.dataset.selectionCommand||menuIds[b.id];
  if(id)shortcuts.set(id,row);
 }
 for(const option of doc.querySelectorAll('#cad-command option')){
  const shortcut=shortcuts.get(option.value);
  if(shortcut){shortcut.alias=option.textContent;continue;}
  rows.push({key:'native-'+option.value,name:option.textContent,category:commandCategory(option.textContent),
   enabled:!option.disabled,invoke:()=>invoke(option.value)});
 }
 return rows;
}

// The first term names a command. The other terms are ways a user might
// describe it. Don't map every type of lid to a particular lid command.
const aliases=[
 ['有機造形','かんたん造形','配置を直す','粘土の再配置','食い込み量','半球','楕円体','カプセル','角丸立方体','粘土に色','手ぶれ補正','手振れ補正','細かくする','局所細分化','薄い所を補強','元の色を使う','精細な印刷用メッシュ','3MFの色を維持','粘土を足す','粘土をくり抜く','線で付け足す','輪郭を膨らませる','部分戻し','元に戻すブラシ','曲げるブラシ','厚みの目安','薄い部分を赤く表示','左右同時に加工する','STLから造形','3MFから造形','STLを粘土に','3MFを粘土に','手元のブラシ設定','初心者','ゼロから作る','粘土のように作る','線を描いて作る','写真から作る','作例から作る','既存のソリッドから作る','球から作る','空の状態','作り方を選ぶ','ブラシ半径','始点の太さ','終点の太さ','形を整える','採用して調整へ','粘土造形','自由造形','一から作る','写真を立体化','立方体から作る','円柱から作る','輪郭・4画面','奥行きを制限','変形範囲','変形量を色で確認','輪郭の再編集','輪郭の制御点','2点間の長さ','二点間の寸法','折り目・しわ','しわ','可動域・曲げ方向','逆曲げ','膝の向き','肘の向き','面に吸着','段差に足を載せる','持ち物の重さ','転倒リスク','色替えを減らす','色替えを調べる','印刷時の向き','多色印刷のコスト','四画面','輪郭をつかむ','輪郭を描き直す','変形つまみ','部分の寸法','4画面の十字','部位を固定','ポーズの左右反転','連続再生','関節の負荷','保持トルク','部分可動','色付きフィギュア','粘土','体積を保つ','体積維持','滑らかに','くっきり','足裏固定','腰を下げる','接触前に停止','自動停止','ポーズ保存','固定用STL','固定フィギュア','実測重量','充填率','関節をまとめて試し刷り','関節の一括試し刷り','作品アレンジ','姿勢・毛並み','四足歩行','背景除去','背景・目印・部位を編集','写真の位置合わせ','部位別の立体化','脚の間','毛並みブラシ','表情の細部調整','写真と立体の重ね合わせ','写真を重ねて厚みを調整','奥行きの厚み','動かした側だけ','毛並みの再編集','立体から線を選ぶ','自作の顔','交換フェイス','交換用の顔として保存','手足をつかむ','足先をドラッグ','重心図','転倒検査','関節ごとの寸法','印刷後の補正','受け口径','根元径','部品番号の刻印','印刷配置図','眉毛','口角','まぶた','ほっぺ','全身14関節','衣装の干渉','衣装だけを自動で削る','着せ替え後の転倒チェック','足裏の自動調整','本体固定','印刷進捗と再出力','失敗だけ','Progress.json','お座り','伏せ','伸び','ポーズの自動補正','写真から立体','全身写真','背面写真','襟・袖口・縫い目','表情交換','交換式の顔','服の着脱','印刷済みの本体','変更部品だけ再印刷','Fit.json','おまかせ造形','6案','顔を固定','毛色','ブチ模様','衣装・自作','首輪','マフラー','ベスト','リュック','自作パーツ','しっぽで支える','部位ごとの調整','D形の軸と穴','組み立てを確認','分解図','色別プレート','印刷データ一式','組み立て図','2画面','写真に合わせる','視線','瞳の光','抱きかかえる','着せ替え部品','単色ではめ込み','色ごとにSTL','吊り下げ','重心に合わせる','囲んだ部分','全高を固定','パーツ交換','垂れ耳','猫耳','丸耳','巻き尾','デフォルメ','顔の輪郭','輪郭を描く','案のいいとこ取り','小物を持たせる','花を持たせる','根元の自動補強','印刷しやすい姿勢','キーホルダーの穴','マグネット穴','台座に名前を彫る','部分試し刷り','有機造形のチュートリアル','チュートリアル','ブラシの練習','操作練習','自由課題','操作ガイド','失敗を直す','一から作る','手を振るねこ','片耳を傾けたうさぎ','翼を広げたペンギン','球からくまの顔へ','一本の線からしっぽへ','自分の手に合うグリップ','目が顔から浮いた','耳が薄すぎる','片足が浮いている','部位の直接編集','一筆ずつ確認','着脱式台座','自動台座','うさぎの顔とポーズ','こぐまのブラシ加工','カカポの印刷準備','うさぎ','こぐま','カカポ','目的別ガイド','体型調整','頭身','肩幅','くっつき防止','輪郭補正','写真に合わせる','彫刻ブラシ','つまむ','折り目','平らに削る','鋭く彫る','表情合成','表情を混ぜる','目の欠け','色の厚み','可動域を自動測定','関節の試し刷り','球体関節の試験片','関節寸法を固定','関節人形','表情','ウインク','色断面','自動模様','可動化','分割配置','ポーズ','色付きスカルプト','手描き','フリーハンド','線を描く','中心線','制御点','太さ','曲がりの丸み','左右対称','可変径','しっぽ','尻尾','耳','手足','胴体','U字','グリップ','楕円体','なめらか結合','はめ合い','サイズ展開','接触位置','干渉検査','2方向','二方向','表面を伸ばす','点ごとの断面','涙滴','枝の複製','関節で曲げる','取っ手','盛り線','部分を細かく','楕円で削る','部分サイズ','再構築','面を作り直す','ブラシ対称','毛並み','うろこ','羽','写真から造形','下絵をなぞる','色別ボディ','有機レイヤー','ポーズ','表面の追従','関節の保護','パーツ登録','肉球','部位の移動','囲んで変形','保護を塗る','両足を接地','細部の印刷チェック','色別に分割','organic','freehand'],
 ['処理時間','パフォーマンス','速度','重い','遅い','キャッシュ','計算結果','高速化'],
 ['穴あけ','皿ねじ','皿ネジ','皿ビス','皿穴','皿もみ','皿ざぐり','皿座ぐり','さらねじ','countersink','キャップボルト','キャップボルト穴','キャップスクリュー','六角穴付きボルト','六角穴付ボルト','座ぐり','ザグリ','counterbore','cap screw','端から指定','端からの距離','複数穴','四隅','残り肉厚','長穴','長孔','スロット穴','インサートナット','熱圧入','相手部品','ボルト仮表示','ボルト長','穴径補正','サポートレス穴','涙滴形','橋渡し','slot','heat set insert','teardrop','残す底厚','底厚指定','既存穴','穴の再編集','穴の変更','穴位置移動','穴の一括変更','穴の面取り','出口の面取り','六角ナット埋め込み','工具干渉','六角レンチ','ボルト長の提案','穴の断面','縦穴補正','横穴補正'],
 [hingeCommandName,legacyHingeName,'蝶番','ちょうつがい'],
 ['囲み形成','蓋付きの箱','箱','はこ','ボックス','BOX','容器','ケース','囲う','箱を作る','ヒンジ付き箱','分割平面','分割位置'],
 ['分離','分割','切断','切り分け','切り分ける','半分','分ける','ぶんかつ','ぶんり','ボディを分ける','分割平面'],
 ['蓋','ふた','リッド'],['被せ蓋','かぶせふた','かぶせぶた','はめ込み蓋','スナップフィット'],
 ['ねじ','ネジ','螺子','ねじ山','自動プル','タップ'],['三面図','3面図','図面','製図','さんめんず'],
 ['フィレット','角を丸く','角を丸める','角丸','R加工'],['面取り','めんとり','角を落とす','C面'],
 ['ミラー','反転','左右対称','鏡像'],['オフセット平面','作業平面','平面を作る'],
 ['押し出し','押出','おしだし','厚みをつける'],['シェル','中空','空洞','中を抜く'],
 ['結合','合体','まとめる','くっつける'],['移動','動かす','ずらす'],['回転','回す','向きを変える'],
 ['スカルプト','膨らませる','彫る','なぞる'],['リブサポート','補強','転倒防止','剥がれ防止'],
];
const related=[
 ['穴','穴開け','穴あけ','切り取り','カット','押し出し'],['丸め','丸める','フィレット','面取り'],
 ['くり抜','くり抜く','シェル','切り取り'],['移動','動かす','位置','回転'],
 ['保存','ファイル','バックアップ'],['印刷','3Dプリント','ノズル','STL','STEP','3MF'],
];
function normalized(text){
 return text.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
}
function termsFor(name){
 const key=normalized(name);
 const synonyms=aliases.filter(([title])=>key.includes(normalized(title))).flat();
 const associated=related.filter(words=>words.some(word=>key.includes(normalized(word)))).flat();
 return {key,synonyms,associated};
}
export function commandSearchText(name){
 const {synonyms,associated}=termsFor(name);
 return [name,...synonyms,...associated].join(' ');
}
export function searchCommands(rows,query,category='すべて'){
 const words=normalized(query).trim().split(/\s+/).filter(Boolean);
 const hits=[];
 for(const row of rows){
  if(category!=='すべて'&&row.category!==category)continue;
  if(!words.length){hits.push({row,score:0});continue;}
  const {key:name,synonyms,associated}=termsFor(row.name.trim());
  const exact=synonyms.map(normalized);
  const text=[name,...exact,normalized(row.alias||''),...associated.map(normalized)].join(' ');
  if(!words.every(word=>text.includes(word)))continue;
  // A complete synonym like 分割 (分離) takes precedence over 分割保存・読込.
  const score=words.reduce((sum,w)=>sum+(name===w?0:exact.includes(w)?1:name.startsWith(w)?2:name.includes(w)?3:4),0);
  hits.push({row,score});
 }
 return hits.sort((a,b)=>a.score-b.score).map(hit=>hit.row);
}

const recentKey='forma.commands.recent.v1';
export function recentCommandIds(previous,next){
 return [...new Set([next,...(Array.isArray(previous)?previous:[])].filter(key=>typeof key==='string'&&/^[\w-]{1,100}$/.test(key)))].slice(0,5);
}

export function installCommandSearch(dialog,rows){
 const query=dialog.querySelector('[data-query]'),category=dialog.querySelector('[data-category]');
 const results=dialog.querySelector('[data-results]'),count=dialog.querySelector('[data-count]');
 const clear=dialog.querySelector('[data-clear-recent]');
 let recent=[],active=null,choices=[],commands=[];
 try{recent=recentCommandIds(JSON.parse(localStorage.getItem(recentKey)));}catch{}
 function remember(key){
  recent=key?recentCommandIds(recent,key):[];
  try{if(recent.length)localStorage.setItem(recentKey,JSON.stringify(recent));else localStorage.removeItem(recentKey);}catch{}
 }
 // Record only the permanent command ID, never a model name, query or input value.
 document.addEventListener('click',event=>{
  if(!event.isTrusted)return;
  const button=event.target.closest('button');
  if(!button||button.disabled||button.getAttribute('aria-disabled')==='true')return;
  let id=button.dataset.favoriteCommand||button.id;
  if(!id||id==='advanced-tools'||id==='viewport-navigation-toggle')return;
  if(id==='motion-review-open')id='motionSetup-tool';
  if(button.dataset.favoriteCommand||button.closest('.command-toolbar,.toolbar[aria-label="スケッチコマンド"],#workspace-support,.navigation'))remember(id);
 },true);

 function select(item,scroll=false){
  active?.setAttribute('aria-selected','false');active=item;
  if(!item){query.removeAttribute('aria-activedescendant');return;}
  item.setAttribute('aria-selected','true');query.setAttribute('aria-activedescendant',item.id);
  if(scroll)item.scrollIntoView({block:'nearest'});
 }
 function heading(name){
  const label=document.createElement('div');label.className='command-heading';label.textContent=name;
  label.setAttribute('role','presentation');results.append(label);
 }
 function append(row){
  const button=document.createElement('button');
  button.type='button';button.dataset.command=row.key;button.id='command-result-'+row.key;
  button.setAttribute('role','option');button.setAttribute('aria-selected','false');
  button.tabIndex=-1;button.disabled=!row.enabled;
  const name=document.createElement('span');name.textContent=row.name;
  const tag=document.createElement('small');tag.textContent=row.category;button.append(name,tag);
  if(!row.enabled){
   const reason=document.createElement('span');reason.className='command-reason';
   reason.textContent=row.reason||'現在の選択では使えません';button.append(reason);
  }else{
   choices.push(button);
   if(query.value.trim()&&hints[row.key]){
    const hint=document.createElement('span');hint.className='command-reason';hint.textContent=hints[row.key];button.append(hint);
   }
  }
  button.onclick=()=>{
   if(!dialog.open||!row.enabled)return;
   remember(row.key);dialog.close();row.invoke();
  };
  results.append(button);
 }
 function search(){
  const matches=searchCommands(commands,query.value,category.value);
  const recentRows=query.value.trim()?[]:recent.map(key=>matches.find(row=>row.key===key)).filter(Boolean);
  select(null);choices=[];results.replaceChildren();
  clear.hidden=!recentRows.length;
  if(recentRows.length){
   heading('最近使ったコマンド');recentRows.forEach(append);
   if(recentRows.length<matches.length)heading(category.value==='すべて'?'すべてのコマンド':category.value);
  }
  for(const row of matches)if(!recentRows.includes(row))append(row);
  count.textContent=matches.length+'件';
  if(!matches.length){
   const empty=document.createElement('p');empty.className='command-empty';
   empty.textContent='該当するコマンドがありません。短い言葉でもう一度検索してください。';
   if(category.value!=='すべて')empty.textContent='この種類にはありません。「すべて」に切り替えて検索できます。';
   results.append(empty);
  }
  results.scrollTop=0;
  // Empty searches never execute the first command on Enter.
  if(query.value.trim()&&matches[0]?.enabled)select(choices[0],dialog.open);
 }
 clear.onclick=()=>{remember();search();query.focus();};
 query.addEventListener('input',search);
 category.addEventListener('change',()=>{search();query.focus();});
 query.addEventListener('keydown',event=>{
  if(event.isComposing||event.keyCode===229||event.ctrlKey||event.altKey||event.metaKey)return;
  if(event.key==='Enter'){
   event.preventDefault();if(!event.repeat)active?.click();return;
  }
  if(!['ArrowDown','ArrowUp'].includes(event.key)||!choices.length)return;
  event.preventDefault();
  const delta=event.key==='ArrowDown'?1:-1;
  const i=active?choices.indexOf(active):delta===1?-1:0;
  select(choices[(i+delta+choices.length)%choices.length],true);
 });
 return ()=>{
  if(document.querySelector('dialog[open]'))return;
  query.value='';category.value='すべて';commands=rows();search();
  dialog.showModal();query.focus();
 };
}
