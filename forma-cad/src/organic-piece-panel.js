import {safe,button,group,note,textField,toggle,select,block,xy} from './organic-fields.js';
import {motifs} from './organic-motif.js';
import {library} from './organic-parts-library.js';
import {partRows} from './organic-parts.js';
import {inks} from './organic-regions.js';

const pick=(k,label,t)=>'<button type="button" class="og-pick-region" data-brush="'+k+'" aria-pressed="'+(t.brush===k)+'">'+label+'</button>';
const field=(k,n,v)=>textField(k,n,v,'min="0.1"');
const end=t=>t.brush?group(button('stopBrush','操作を終了（Esc）')):'';
function libraryPanel(s,t){
 let mine=[];try{mine=library(localStorage);}catch{}
 if(!mine[t.customPiece])t.customPiece=0;
 if(!mine.length&&t.piece==='mine')t.piece='eye';
 const custom=t.piece==='mine';
 const choices=Object.entries(motifs).map(([k,title])=>button('piece-'+k,title,t.piece===k)).join('');
 return block('貼り付ける形',group(choices)+
  (mine.length?group(button('piece-mine','自作パーツ（'+mine.length+'）',custom)):'')+
  (custom?select('customPiece','登録したパーツ',t.customPiece,mine.map((e,i)=>[i,e.name]))+
   group(field('pieceScale','倍率（%）',t.pieceScale)+textField('pieceRoll','回転（°）',t.pieceRoll))+
   note('登録時の色番号を使います。色見本はこのモデルのものです。'):
   group(field('pieceSize','幅の目安（mm）',t.pieceSize)+textField('pieceRoll','回転（°）',t.pieceRoll))+
   select('pieceInk','色分け',t.pieceInk,[[0,'本体と一体'],...(s.inks||inks).slice(1).map((c,i)=>[i+1,'色 '+(i+2)+'　'+c])]))+
   toggle('brushMirror','左右同時に貼り付ける',t.brushMirror)+
   toggle('follow','表面に追従',t.follow)+
   pick('stamp',t.brush==='stamp'?'配置を中止（Esc）':'表面に貼り付ける',t)+
   note('ボタンを押し、立体の表面をクリックします。選んだ面から外向きに生えます。向きはその面を正面に見たときの角度です。'))+
   (custom?block('自作パーツの整理',group(button('forgetPiece',t.forgetPiece?'登録を削除する':'選んだ登録を削除'))+note('編集中のモデルに貼り付けた部位は残ります。')):'')+
   block('自分の形を登録する',note('「部位」で形や加工、色を選び「パーツ登録」を押します。組み合わせも保存できます。')+group(button('pickPage','部位を選ぶ')));
}
export function piecesPanel(s,t){
 if(t.panel==='library')return libraryPanel(s,t);
 let rows;
 try{rows=partRows(s);}catch(e){return note(safe(e.message));}
 const items=rows.filter(a=>t.partKeys.includes(a.key)),first=items.find(a=>a.key===t.picked)||items[0];
 const lost=rows.filter(p=>p.q.detached||p.q.orphan);
 const list=rows.map(a=>'<label class="og-item"><input type="checkbox" data-opt="pieceItem-'+a.key+'" '+(items.includes(a)?'checked':'')+'>'+
  '<span>'+safe(a.label)+'</span>'+(a.p.bundle?'<small>'+safe(a.p.bundleName)+'</small>':'')+'</label>').join('');
 const header=block(first?safe(first.name)+'　'+items.length+' 項目':'立体で部位を選ぶ',
  note(t.brush==='repin'?'新しい貼り付け先をクリックします。':'立体をクリックするか、下の一覧で選びます。ドラッグで移動、Shift で追加選択。余白は視点回転です。')+
  (lost.length?group(button('findLoose','追従を確認　'+lost.length+' 件')):'')+
  (rows.length?'<div class="og-pieces">'+list+'</div>'+group(button('pieceClear','選択解除')+button('libraryPage','パーツを追加')):
   note('まだ表面の加工や枝がありません。目や鼻を貼り付けてみましょう。')+group(button('libraryPage','パーツを追加'))));
 if(!first)return header;
 const color=items.find(a=>a.k==='regions'),layer=items.find(a=>['surface','cuts'].includes(a.k)),branch=items.find(a=>a.k==='branches');
 const name='<label>グループ名・登録名<input type="text" maxlength="40" data-opt="pieceTitle" value="'+safe(t.partTitle)+'"></label>';
 return header+
  block('選んだ部位を調整',group((layer?button('toLayer','加工を調整'):'')+(color?button('toInk','色を調整'):'')+(branch?button('toBranch','枝の点を調整'):''))+
   note('移動量（mm）'+(t.flipPick?' ・ 選んだ鏡像側が基準です':''))+xy('pieceDelta',t.pieceDelta)+
   group(field('pieceFactor','倍率（%）',t.pieceFactor)+textField('pieceTurn','回転（°）',t.pieceTurn))+
   group(button('movePieces','選択した部位に反映'))+
   (branch?'':group(button('nearestPiece','近くの面に戻す')+pick('repin',t.brush==='repin'?'再接続を中止':'面を選んで再接続',t))+end(t)))+
  (items.some(a=>a.p.mirror||a.k==='branches'&&a.p.mirror==null&&s.symmetric)?block('左右を別々に編集',group(button('unpair','両側を残して連動を解除'))+note('形と同じグループの色も分けます。クリックした側を選択したままにします。')):'')+
  block('グループとパーツ登録',name+group((items.length>=2?button('bundle','一緒に動かす'):'')+
   (items.some(a=>a.p.bundle)?button('unbundle','グループ解除'):'')+button('storePiece','パーツ登録'))+
   note('形と色を一緒に選ぶと、移動や拡大をまとめて行えます。登録先はこのブラウザです。')+
   (!branch?group(button('pieceHide',items.every(a=>a.p.hidden)?'表示する':'一時的に隠す')+button('pieceDelete','選んだ項目を削除')):''));
}
