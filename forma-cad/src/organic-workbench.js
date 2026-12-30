import {extraTabs} from './organic-character-tools.js';
import {stancePanel} from './organic-stance.js';
import {detailsPanel} from './organic-print-detail.js';
import {piecesPanel} from './organic-piece-panel.js';
import {currentJoint,joints} from './organic-joints.js';
import {currentRow,rowsOf,rounded,isBranch,anchored,fixed} from './organic-edit.js';
import {selection,presets} from './organic-studio.js';
import {widthTools} from './organic-width-view.js';
import {pointPanel,posePanel,branchPanel,surfacePanel,outlinePanel} from './organic-panels.js';
import {layerPanel,colorPanel} from './organic-layer-ui.js';
import {axes} from './organic-shapes.js';

import {safe,button,group,note,textField,toggle,range,select,block,xy} from './organic-fields.js';
export const nav=()=>'<div class="og-nav" role="group" aria-label="造形の設定">'+['基本','変形','太さ','線と枝','2方向','表面','顔・表情','部位','パーツ','レイヤー','色分け','自動模様','ポーズ','色断面','分割配置','可動化','仕上げ','保存'].map((n,i)=>'<button type="button" data-panel="'+['base','move','width','line','outlines','surface','face','parts','library','layers','colors','flow','poses','slices','assembly','figure','print','save'][i]+'">'+n+'</button>').join('')+'</div>';
export function planeText(s){
 const n=s.plane?.normal||axes[0],offset=s.plane?.offset||0;
 const index=axes.findIndex(a=>a.every((v,i)=>v===n[i]));
 return (index<0?'任意面':'XYZ'[index])+' = '+safe(offset);
}
export function panelHTML(s,h,t,bodies){
 const a=currentRow(s,h),kind=h?.kind,list=rowsOf(s,kind),line=a&&kind!=='blobs';
 const info=a?'<div class="og-target">'+(line?isBranch(kind)?'枝 '+(+kind.slice(6)+1)+' の点':'制御点':'楕円体')+' '+(h.i+1)+' / '+list.length+
  (fixed(s,h)?'　固定中':'')+'<span data-pos></span></div>':'';
 const active=selection(t,h),lock=active.length&&active.every(c=>fixed(s,c));
 if(Object.hasOwn(extraTabs,t.panel))return extraTabs[t.panel](s,t);
 if(t.panel==='parts'||t.panel==='library')return piecesPanel(s,t);
 if(t.panel==='outlines')return outlinePanel(s,t);
 if(t.panel==='layers')return layerPanel(s,t);
 if(t.panel==='colors')return colorPanel(s,t);
 if(t.panel==='surface')return surfacePanel(s,t,bodies);
 if(t.panel==='width')return widthTools(s,h);
 if(t.panel==='move'){
  const n=s.plane?.normal||axes[0],plane=axes.findIndex(a=>a.every((v,i)=>v===n[i]));
  let options=a?block('点を動かす',info+group(button('axis','XYZ 軸',t.axis)+button('multi',t.multi?'複数選択 '+active.length:'複数選択',t.multi)+
   button('lock',lock?'固定を解除':'点を固定',!!lock,anchored(s,h)?'disabled':''))+
   note(t.multi?'動かす点を順に選び、どれかをドラッグします。':t.axis?'軸の丸をドラッグします。点線の軸は上下で操作します。':'Shift＋クリックでも点をまとめて選べます。')+
   select('snap','点の移動と輪の吸着',t.snap,[[0,'自由'],...[.1,.5,1,5,10].map(x=>[x,x+' mm'])])+
   note('Alt を押すと一時解除、Shift で 0.1 mm 刻みです。')+
   (s.branches?.some(b=>b.anchor||b.endAnchor)?toggle('carry','つながった枝ごと動かす',t.carry):'')+
   range('soft','周囲も動かす範囲',t.soft,0,100,1,' mm')+note('0 で選択点のみ。固定した点で変形が止まります。')+
   (line&&list.length>=3?group(button('smooth','この線を自動整形')):'')+
   xy('coord',a.slice(0,3))+group(a.slice(3).map((d,i)=>textField('coord'+(i+3),line?'直径（mm）':['幅 X','奥行き Y','高さ Z'][i],rounded(d),'min="0.2" max="2000"')).join(''))
  ):'';
  if(line)options+=pointPanel(s,h)+posePanel(s,h,t);
  const sec=s.section||{};
  if(s.points.length||s.equations||s.branches?.length)options+=block('全体の断面',range('ratio','厚みの比率',Math.round((sec.ratio??1)*100),15,100,1,' %')+
    '<div data-oval '+((sec.ratio??1)===1?'hidden':'')+'>'+range('roll','根元の傾き',sec.roll??0,-180,180,1,'°')+range('twist','先端までのねじり',sec.twist??0,-360,360,1,'°')+'</div>'+note('100% は円、薄くすると楕円になります。'));
  if(!s.equations)options+=block('左右対称',group(select('plane','対称面',plane,[[0,'YZ'],[1,'XZ'],[2,'XY'],[-1,'任意の面']])+textField('offset','位置（mm）',s.plane?.offset||0))+
   '<div data-normal '+(plane>=0?'hidden':'')+'>'+note('面に垂直な方向を入力します。位置はその方向の原点からの距離です。')+xy('normal',n)+'</div>'+
   group(button('mirror','この面で対称にする',!!s.symmetric)+(s.symmetric?button('unlink','連動を解除'):''))+note('選択側を基準に反対側を作り直します。'));
  return options;
 }
 if(t.panel==='line'){
  const opts=line?list.map((_,i)=>[i,i+1]):[];
  const from=Math.min(t.from,opts.length-1),to=Math.min(t.to,opts.length-1);
  const picker=s.branches?.length?select('track','編集する線',kind??'',[
   ...(!line?[[kind||'','編集する線を選択']]:[]),
   ...(s.points.length?[['points','中心線']]:[]),
   ...s.branches.map((b,i)=>['branch'+i,'枝 '+(i+1)+(b.anchor&&b.endAnchor?'（両端接続）':'')])
  ]):'';
  return block('線を描く',picker+info+group(button('new','新しく描く')+(line?button('append','端に描き足す'):''))+
   note('上面・正面・右面を選んで描けます。新しく描くと編集中の形を置き換えます。'+(line?'端を選ぶとその側へ伸ばします。':''))+
   (line?group(select('from','始点',from,opts)+select('to','終点',to,opts)+button('patch','区間を描き直す'))+note('両端を残して、指定した区間だけを描き直します。')+
   group(button('add','点を追加')+button('erase','点を削除')+(isBranch(kind)?button('prune','枝を削除'):'')):'')
   )+(isBranch(kind)?branchPanel(s,h,t):'')+block('枝を作る',group(textField('diameter','根元の直径',t.diameter)+textField('length','長さ',t.length))+
   (bodies.length?select('body','生やす面',t.body,[['','編集中の形'],...bodies.map(b=>[b.id,b.name])]):'')+
   (!t.body&&a?group(button('drawBranch','選択点から描く'))+note('選んだ点からひと筆で枝を追加します。枝の途中からも描けます。'):'')+
   group(button('sprout',t.grow?'面の選択を中止':'面から生やす',!!t.grow)+(!t.body&&a?button('branch','選択点から分岐'):''))+
   note(t.grow?'立体の表面をクリックしてください。Esc で中止できます。':t.body?'選んだ既存部品と枝で形を作り直します。':'表面を選ぶと、その面から垂直に生えます。')+toggle('autoBlend','根元を自動でなじませる',s.autoBlend!==false))+
   block('取っ手を作る',(t.body&&bodies.length>1?select('otherBody','もう一方の部品',t.otherBody||'',[['','同じ部品の別の面'],...bodies.filter(b=>b.id!==t.body).map(b=>[b.id,b.name])]):'')+group('<button type="button" data-brush="bridge" aria-pressed="'+(t.brush==='bridge')+'">'+
    (t.brush==='bridge'?'接続を中止':'表面の2か所をつなぐ')+'</button>')+
    note(t.firstHit?'続けてもう1か所の表面を選んでください。':'上で指定した直径と長さで、2か所に差し込むアーチを作ります。'));
 }
 if(t.panel==='print'){
  const test=select('inspect','確認する項目',t.inspect,[['none','通常表示'],['wall','薄い箇所'],['angle','オーバーハング'],['balance','重心と接地範囲'],['details','細部の印刷チェック']]);
  const diag=t.inspect==='details'?detailsPanel(s,t):t.inspect==='wall'?range('wall','肉厚の目安',t.wall,.2,10,.1,' mm')+note('面の中心から内向きに測った厚みが設定未満なら赤く表示します。'):
   t.inspect==='angle'?range('angle','鉛直からの傾き',t.angle,5,85,1,'°')+note('基準を超える下向きの面をオレンジ色で表示します。底面は除きます。'):
   t.inspect==='balance'?note('黄が重心、赤い点が投影位置、青が接地範囲。近い辺を赤で表示します。中身が均一と仮定した概算です。'):'';
  const j=currentJoint(s,t),list=joints(s),hasRegions=s.regions?.some(p=>!p.hidden);
  return block('印刷前の確認',test+diag+'<div data-result></div>')+
    stancePanel(s,t)+
    block('底面を平らにする',group(textField('floor','切る高さ Z（mm）',s.floorZ??0)+button('cut','底面を作る',s.floorZ!=null)+(s.floorZ!=null?button('unclip','解除'):''))+note('指定した高さより下を取り除きます。'))+
    block('B4 角ピン',j?
    (list.length>1?select('jointIndex','調整する分割位置',t.jointIndex,list.map((o,i)=>[i,'B4 '+(i+1)+' ・ '+o.axis+' 軸'])):'')+
    select('jointAxis','分割方向',j.axis,['X','Y','Z'].map(k=>[k,k+' 軸']))+xy('joint',j.center)+
    group(button('jointHere','選択点に合わせる',false,!a?'disabled':'')+button('flip','穴を90°回す',j.flip))+
    '<div data-fits></div>'+note('紫が選択中の分割位置です。2か所目からは中心を含む部品だけを分割します。'+(hasRegions?'境界をまたぐ色も分けます。ピンには本体色を使います。':'')+' 分割後 '+(list.length+1)+' 組 ＋ 角ピン '+list.length+' 本')+
    group((list.length<5?button('addJoint','分割位置を追加'):'')+button('removeJoint',list.length>1?'この位置を削除':'分割しない')):group(button('joint','ピンでつなぐ位置を指定'))+note('耳やしっぽなどを平面で分割し、両側に穴を作ります。'));
 }
 if(t.panel==='save'){
  let items=[];try{items=presets(localStorage);}catch{}
  return block('マイ形状','<label>形の名前<input maxlength="40" placeholder="例　長いしっぽ" data-opt="name" type="text"></label>'+group(button('store','この形を保存'))+
   note('このブラウザに24件まで保存できます。既存の部品や角ピンの加工は含みません。'))+
   (items.length?block('保存した形',select('file','形を選ぶ',t.file,items.map((item,i)=>[i,item.name]))+group(button('load','読み込む')+button('forget',t.confirm?'削除を確定':'削除'))):'');
 }
 return '';
}
