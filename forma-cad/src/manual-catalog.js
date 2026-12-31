import {lessons,lessonGroup} from './manual-lessons.js';
import {basicsPages} from './manual-basics.js';
import {sketchPages} from './manual-sketch.js';
import {solidPages} from './manual-solid.js';
import {editPages} from './manual-edit.js';
import {artPages} from './manual-art.js';
import {assemblyPages} from './manual-assembly.js';
import {casesPages} from './manual-cases.js';
import {filesPages} from './manual-files.js';
import {historyPages} from './manual-history.js';
import {printPages} from './manual-print.js';
import {ribsPages} from './manual-ribs.js';
import {outputPages} from './manual-output.js';
import {viewPages} from './manual-view.js';
import {drawingPages} from './manual-drawing.js';
import {engineeringPages} from './manual-engineering.js';
import {projectPages} from './manual-project.js';
import {commandSearchText} from './command-search.js';

// Use stable command IDs. Labels can change with selection, mode or the file name.
export const manualGroups=[
 ['はじめの一歩',basicsPages],
 [lessonGroup,lessons],
 ['スケッチを描く',sketchPages],
 ['立体を作る・削る',solidPages],
 ['移動・複製・曲面',editPages],
 ['文字・模様・下絵',artPages],
 ['接合・ねじ・動き',assemblyPages],
 ['容器・ふた・ヒンジ',casesPages],
 ['開く・保存・復元',filesPages],
 ['履歴・やり直したいとき',historyPages],
 ['印刷の準備・確認',printPages],
 ['リブサポート',ribsPages],
 ['出力・修復・多色印刷',outputPages],
 ['表示・測定・検査',viewPages],
 ['三面図・印刷用PDF',drawingPages],
 ['部品の管理・色・寸法',projectPages],
 ['設計・印刷ツールとタブ',engineeringPages],
];
export const manuals=Object.assign(Object.create(null),...manualGroups.map(([,pages])=>pages));
export {manualBindings,manualKey} from './manual-links.js';

// A new user may know the result they want but not its CAD name.
// Exact everyday phrases take priority over a partial title such as 保存した視点.
const intentions={
 organic:'ゼロから作る 粘土のように作る 線を描いて作る 写真から作る 作例から作る 既存のソリッドから作る 球から作る 空の状態 作り方を選ぶ ブラシ半径 始点の太さ 終点の太さ 形を整える 採用して調整へ 粘土造形 自由造形 一から作る 写真を立体化 立方体から作る 円柱から作る',
 designTabs:'新規タブ 新しいタブで開く 複数ファイル タブを切り替える',
 smartConstraint:'自動拘束 同心 等長 水平 垂直 拘束不足',
 sizeGoal:'内寸を合わせる 外寸 肉厚を逆算',
 mateFollow:'すき間を保つ 軸と穴の連動 すきま クリアランス',
 gearPair:'歯車 インボリュート ギア ギヤ モジュール バックラッシ',
 gasketGroove:'Ｏリング パッキン シール 溝',
 flexCheck:'たわみ ひずみ 折れ ロック爪',
 wirePinch:'挟み込み ケーブル 逃げ加工',
 sliceCost:'材料費 価格 コスト 値段 廃棄量 フィラメント 排出',
 externalPart:'外部部品 参照部品 部品コピー 別タブからコピー 連動部品を更新',
 stackCheck:'公差の積み上げ 公差計算 最小すき間',
 drivePair:'歯車比 歯車どうし 送りねじ 回転と直線',
 wireRoute:'配線 チューブ 最小曲げ半径 ケーブル',
 layerRisk:'折れやすさ 積層方向 破断',
 insertPocket:'ナット封入 磁石封入 印刷を一時停止',
 pathCheck:'印刷経路 形状消失 スライス後 消えた爪 部分補強 細い文字',

 mirror:'この面でミラー 面と面の間隔 ミラーの間隔 すき間を空けてミラー 隙間を空けてミラー 離してミラー',
 speed:'重い 遅い 速度 処理時間 計算時間 高速化 キャッシュ 保存領域 計算結果の再利用 画面反映 中央値 基準 比較 速度低下 ズーム 回転 ドラッグ 描画',
 selectionScope:'投げ縄 投げ縄で選択 四角で選択 この部品だけ選ぶ 部品固定 細い面に目印 薄い面 形でまとめて選ぶ 凸辺 凹辺 出っ張った角 へこんだ角 穴の入口 貫通穴の出口 座ぐりの段 止まり穴の底 隣の面 選択を広げる 選択を縮める 同じ形の面 等間隔 等間隔で選択 円周上の選択 1つおき ひとつおき 選択グループの修復',
 selectionAssist:'選択補助 ルーペ 5倍ルーペ 長押し 奥を選択 透過選択 裏面を選択 外周だけ 内周だけ 同じ長さの辺 区間の終点を選ぶ 同じ半径の円弧 選択を戻す 選択感度',
 selectionTools:'連続選択 なぞって選択 なぞり選択 選択グループ 選択中の一覧 対称位置も選択 接線でつながる辺 平行な面 垂直な面 反対向きの面 同じ寸法の辺 範囲選択 見える部分だけ 裏側も含む 手ぶれ防止',
 thread:'管用平行ねじ 管用平行ネジ 管用ねじ Gねじ Gネジ BSPP JISB0202 ISO228-1 メネジ めねじ 雌ねじ オネジ 雄ねじ 自動プル ボルトが入らない ボルトがはまらない ねじが入らない ねじがきつい',
 start:'はじめて 初めて 初心者 入門 最初 何から始める 板を作る 板を作りたい 直方体 四角い板',
 view:'見失った モデルが消えた 全体を見たい 拡大 ズーム 見る向きを変える 視点を変えたい',
 choose:'選び方 選べない クリックできない 面を選びたい 選択メニュー 一覧 分類 全操作 簡易メニュー 簡易表示 標準表示 その他の操作 よく使う 自動吸着 位置合わせ 2穴の中間 次の操作 サブメニュー 操作を検索 おすすめ 固定 お気に入り 最近 連続加工 元の加工 寸法変更 一括変更 穴の位置変更 端からの距離 スポイト 加工をコピー ねじをコピー この穴を削除 フィレットを解除 面取りを解除 同じ直径 同径 平行な辺 同じ高さ 変更前 変更後 形状を確認 元穴基準 左右対称 上下対称 四隅 直線 格子 円周 パターン まとめて配置 1つ戻す 穴の中心断面 残り底厚 辺を一周 影響範囲 加工条件を保存 はめ合い調整 少し緩く 少しきつく 軸径 穴径 既存の穴に転写 穴を整列 配置を変更 端からの寸法 中心間距離 芯々 等間隔 印刷底面に 接地 加工後も選択 選択切り替え 接合相手',
 dovetail:'ありつぎ アリ継ぎ 蟻継 差し込み口 台形 辺の中央 分解表示 凸側 凹側 加工範囲 貫通 止まり蟻継ぎ 途中で止める 溝の長さ 反対端に残す厚さ 奥のすき間',
 rectangle:'しかく 四角 四角形 ちょうほうけい 四角を描く 四角を描きたい',
 circle:'えん 丸 まる 円を描く 円を描きたい 円柱 円柱を作る 円柱を作りたい 円盤',
 line:'せん 直線 線を引く 線を引きたい 線を描く',
 extrude:'テーパー プロファイル 立体にする 立体にしたい 厚みをつけたい 厚さをつけたい 押し出したい 長方形 間の隙間を埋める すきま つなぐ',
 hole:'あな あなあけ 穴をあける 穴を開ける 穴をあけたい 穴を開けたい 穴のあけ方 穴の開け方 自動吸着 穴位置 グリッド 面の中央 辺の中点 垂線 中心線 延長線 交点 2穴の中間 二つの穴の中間 丸い穴 貫通穴 皿ねじ 皿ネジ 皿ビス さらねじ 皿穴 皿もみ 皿ざぐり 皿座ぐり 座ぐり ザグリ 段付き穴 キャップボルト キャップボルト穴 キャップスクリュー 六角穴付きボルト 六角穴付ボルト countersink counterbore cap screw 端から指定 端からの距離 複数穴 四隅 残り肉厚 長穴 長孔 スロット穴 インサートナット 熱圧入 相手部品 ボルト仮表示 ボルト長 穴径補正 サポートレス穴 涙滴形 橋渡し slot heat set insert teardrop 残す底厚 底厚指定 既存穴 既存の穴を変更 ねじ穴を変更 ネジ穴の変更 穴の再編集 穴の変更 穴位置移動 穴の一括変更 穴の面取り 出口の面取り 六角ナット埋め込み 工具干渉 六角レンチ ボルト長の提案 穴の断面 縦穴補正 横穴補正',
 fillet:'角を丸く かどを丸く かどをまるく 角を丸くする 角を丸くしたい かどをまるくしたい 角を丸めたい',
 chamfer:'角を落としたい 角を斜めにする 角を削る',
 enclose:'箱 はこ 箱を作りたい 箱を作る ケースを作りたい 入れ物 容器 ふた付きの箱',
 shell:'中を空ける 中を空っぽにする 中をくり抜く くり抜きたい 中を抜きたい 中空にしたい',
 split:'半分にする 半分にしたい 分けたい 切りたい 切り分けたい 2つに分ける 2つに分けたい',
 join:'くっつけたい 合体させたい ひとつにする 1つにする 部品をつなぐ',
 move:'動かしたい 場所を変える 向きを変えたい 回したい コピーしたい 部品を回す',
 resize:'大きくしたい 小さくしたい 大きさを変える 大きさを変えたい 縮小',
 measure:'長さを測る 長さを測りたい 距離を測る 寸法を測る ものさし',
 color:'色 色を変える 色を変えたい 色をつけたい 色を塗りたい 色を付けたい 色を塗る',
 save:'保存 保存したい ファイルに保存 名前をつけて保存 セーブ',
 open:'読み込み ファイルを開きたい 読み込みたい',
 undo:'やり直したい もとに戻す 元に戻したい 取り消し 取り消したい 間違えた',
 drawing:'図面 図面を作りたい 3面図',
 export:'3Dプリント 印刷したい 3Dプリントしたい STLで保存 STLにしたい',
 repair:'印刷できない 修復したい STLが出せない 出力できない',
};
const normalize=value=>value.normalize('NFKC').toLowerCase()
 .replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s・／/]/g,'');
let index;
export function searchManuals(query){
 const words=query.trim().split(/\s+/).map(normalize).filter(Boolean)
  .map(word=>word.replace(/[?。]+$/,'').replace(/(?:の使い方|の作り方|のやり方|の手順|の方法|です|には)$/,'')||word);
 if(!words.length)return Object.keys(manuals);
 // Prepare the searchable text only on the first search. A precise title wins
 // over a cross-reference in a troubleshooting note.
 index??=Object.entries(manuals).map(([key,p])=>{
  const phrases=intentions[key]?.split(' ').map(normalize)||[];
  const fields=[p.title,commandSearchText(p.title)+' '+phrases.join(' '),p.summary+' '+p.first+' '+(p.notice||''),p.steps.join(' '),p.example+' '+p.fix,...(p.choices||[]).map(row=>row.join(' ')),...(p.techniques||[])].map(normalize);
  return {key,fields,phrases};
 });
 const results=[];
 for(const {key,fields,phrases} of index){
  let rank=0;
  for(const word of words){
   if(fields[0]===word){rank-=3;continue;}
   if(phrases.includes(word)){rank-=2;continue;}
   const position=fields.findIndex(text=>text.includes(word));
   if(position===-1){rank=Infinity;break;}
   rank+=position===0&&fields[0].startsWith(word)?-1:position;
  }
  if(Number.isFinite(rank))results.push({key,rank});
 }
 return results.sort((a,b)=>a.rank-b.rank).map(r=>r.key);
}
