import {currentRow,rowsOf,isBranch,anchored,fixed} from './organic-edit.js';
import {selection,presets} from './organic-studio.js';
import {widthTools} from './organic-width-view.js';
import {axes} from './organic-shapes.js';

const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(cmd,label,active=false,extra='')=>'<button type="button" data-extra="'+cmd+'" aria-pressed="'+active+'" '+extra+'>'+label+'</button>';
const group=content=>'<div class="og-row">'+content+'</div>';
const note=s=>'<p class="og-tip">'+s+'</p>';
const textField=(name,label,v,extra='')=>'<label>'+label+'<input type="number" step="any" data-opt="'+name+'" value="'+safe(v)+'" '+extra+'></label>';
const toggle=(name,label,on)=>'<label class="og-check"><input type="checkbox" data-opt="'+name+'" '+(on?'checked':'')+'>'+label+'</label>';
const range=(name,label,v,min,max,step,unit)=>'<label class="og-slider"><span>'+label+'<output data-unit="'+unit+'" data-out="'+name+'">'+v+unit+'</output></span><input type="range" data-opt="'+name+'" value="'+safe(v)+'" min="'+min+'" max="'+max+'" step="'+step+'"></label>';
const select=(k,label,value,items)=>'<label>'+label+'<select data-opt="'+k+'">'+items.map(([key,n])=>'<option value="'+safe(key)+'" '+(String(value)===String(key)?'selected':'')+'>'+safe(n)+'</option>').join('')+'</select></label>';
const block=(title,html)=>'<section><b>'+title+'</b>'+html+'</section>';
export const nav=()=>'<div class="og-nav" role="group" aria-label="造形の設定">'+['基本','変形','太さ','線と枝','仕上げ','保存'].map((n,i)=>'<button type="button" data-panel="'+['base','move','width','line','print','save'][i]+'">'+n+'</button>').join('')+'</div>';
const xy=(name,values)=>group(values.map((v,i)=>textField(name+i,'XYZ'[i],Math.round(v*1000)/1000)).join(''));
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
 if(t.panel==='width')return widthTools(s,h);
 if(t.panel==='move'){
  const n=s.plane?.normal||axes[0],plane=axes.findIndex(a=>a.every((v,i)=>v===n[i]));
  let options=a?block('点を動かす',info+group(button('axis','XYZ 軸',t.axis)+button('multi',t.multi?'複数選択 '+active.length:'複数選択',t.multi)+
   button('lock',lock?'固定を解除':'点を固定',!!lock,anchored(s,h)?'disabled':''))+
   note(t.multi?'動かす点を順に選び、どれかをドラッグします。':t.axis?'軸の丸をドラッグします。点線の軸は上下で操作します。':'Shift＋クリックでも点をまとめて選べます。')+
   select('snap','点の移動と輪の吸着',t.snap,[[0,'自由'],...[.1,.5,1,5,10].map(x=>[x,x+' mm'])])+
   note('Alt を押すと一時解除、Shift で 0.1 mm 刻みです。')+
   (s.branches?.some(b=>b.anchor)?toggle('carry','つながった枝ごと動かす',t.carry):'')+
   range('soft','周囲も動かす範囲',t.soft,0,100,1,' mm')+note('0 で選択点のみ。固定した点で変形が止まります。')+
   (line&&list.length>=3?group(button('smooth','この線を自動整形')):'')+
   (isBranch(kind)?xy('coord',a.slice(0,3)):'')
  ):'';
  const sec=s.section||{};
  if(s.points.length||s.equations||s.branches?.length)options+=block('断面',range('ratio','厚みの比率',Math.round((sec.ratio??1)*100),15,100,1,' %')+
    '<div data-oval '+((sec.ratio??1)===1?'hidden':'')+'>'+range('roll','根元の傾き',sec.roll??0,-180,180,1,'°')+range('twist','先端までのねじり',sec.twist??0,-360,360,1,'°')+'</div>'+note('100% は円、薄くすると楕円になります。'));
  if(!s.equations)options+=block('左右対称',group(select('plane','対称面',plane,[[0,'YZ'],[1,'XZ'],[2,'XY'],[-1,'任意の面']])+textField('offset','位置（mm）',s.plane?.offset||0))+
   '<div data-normal '+(plane>=0?'hidden':'')+'>'+note('面に垂直な方向を入力します。位置はその方向の原点からの距離です。')+xy('normal',n)+'</div>'+
   group(button('mirror','この面で対称にする',!!s.symmetric)+(s.symmetric?button('unlink','連動を解除'):''))+note('選択側を基準に反対側を作り直します。'));
  return options;
 }
 if(t.panel==='line'){
  const opts=line?list.map((_,i)=>[i,i+1]):[];
  const from=Math.min(t.from,opts.length-1),to=Math.min(t.to,opts.length-1);
  return block('線を描く',info+group(button('new','新しく描く')+(line?button('append','端に描き足す'):''))+
   note('上面・正面・右面を選んで描けます。新しく描くと編集中の形を置き換えます。'+(line?'端を選ぶとその側へ伸ばします。':''))+
   (line?group(select('from','始点',from,opts)+select('to','終点',to,opts)+button('patch','区間を描き直す'))+note('両端を残して、指定した区間だけを描き直します。')+
   group(button('add','点を追加')+button('erase','点を削除')+(isBranch(kind)?button('prune','枝を削除'):'')):'')
   )+block('枝を作る',group(textField('diameter','根元の直径',t.diameter)+textField('length','長さ',t.length))+
   (bodies.length?select('body','生やす面',t.body,[['','編集中の形'],...bodies.map(b=>[b.id,b.name])]):'')+
   (!t.body&&a?group(button('drawBranch','選択点から描く'))+note('選んだ点からひと筆で枝を追加します。枝の途中からも描けます。'):'')+
   group(button('sprout',t.grow?'面の選択を中止':'面から生やす',!!t.grow)+(!t.body&&a?button('branch','選択点から分岐'):''))+
   note(t.grow?'立体の表面をクリックしてください。Esc で中止できます。':t.body?'選んだ既存部品と枝で形を作り直します。':'表面を選ぶと、その面から垂直に生えます。')+toggle('autoBlend','根元を自動でなじませる',s.autoBlend!==false));
 }
 if(t.panel==='print'){
  const test=select('inspect','確認する項目',t.inspect,[['none','通常表示'],['wall','薄い箇所'],['angle','オーバーハング'],['balance','重心と接地範囲']]);
  const diag=t.inspect==='wall'?range('wall','肉厚の目安',t.wall,.2,10,.1,' mm')+note('面の中心から内向きに測った厚みが設定未満なら赤く表示します。'):
   t.inspect==='angle'?range('angle','鉛直からの傾き',t.angle,5,85,1,'°')+note('基準を超える下向きの面をオレンジ色で表示します。底面は除きます。'):
   t.inspect==='balance'?note('黄が重心、赤い点が投影位置、青が接地範囲。近い辺を赤で表示します。中身が均一と仮定した概算です。'):'';
  const j=s.joint;
  return block('印刷前の確認',test+diag+'<div data-result></div>')+
    block('底面を平らにする',group(textField('floor','切る高さ Z（mm）',s.floorZ??0)+button('cut','底面を作る',s.floorZ!=null)+(s.floorZ!=null?button('unclip','解除'):''))+note('指定した高さより下を取り除きます。'))+
    block('B4 角ピン',j?
    select('jointAxis','分割方向',j.axis,['X','Y','Z'].map(k=>[k,k+' 軸']))+xy('joint',j.center)+
    group(button('jointHere','選択点に合わせる',false,!a?'disabled':'')+button('flip','穴を90°回す',j.flip))+
    '<div data-fits></div>'+note('紫が分割面とピンの範囲です。点を選ぶにはガイドをオンにします。作成すると両側の穴と別体ピンを含む3部品になります。')+
    group(button('removeJoint','分割しない')):group(button('joint','ピンでつなぐ位置を指定'))+note('耳やしっぽなどを平面で分割し、両側に穴を作ります。'));
 }
 if(t.panel==='save'){
  let items=[];try{items=presets(localStorage);}catch{}
  return block('マイ形状','<label>形の名前<input maxlength="40" placeholder="例　長いしっぽ" data-opt="name" type="text"></label>'+group(button('store','この形を保存'))+
   note('このブラウザに24件まで保存できます。既存の部品や角ピンの加工は含みません。'))+
   (items.length?block('保存した形',select('file','形を選ぶ',t.file,items.map((item,i)=>[i,item.name]))+group(button('load','読み込む')+button('forget',t.confirm?'削除を確定':'削除'))):'');
 }
 return '';
}
