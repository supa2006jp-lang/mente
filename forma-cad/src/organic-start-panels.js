import {shapeIcon} from './organic-start-icons.js';
import {ways} from './organic-start-menu.js';
import {hasShape,seedLabels} from './organic-start-shapes.js';
import {photoBuildFields} from './organic-photo-build-panel.js';
import {safe} from './organic-fields.js';

const button=(k,t,attr='')=>'<button type="button" data-origin="'+k+'" '+attr+'>'+t+'</button>';
const mm=(key,label,value,min=2,max=500)=>'<label>'+label+'<span><input type="number" required inputmode="decimal" min="'+min+'" max="'+max+'" step="any" aria-label="'+label+'" data-origin-mm="'+key+'" value="'+Number(value.toFixed(2))+'">mm</span></label>';
const pressed=on=>'aria-pressed="'+!!on+'"';
const note=s=>'<p class="og-next-action">'+s+'</p>';
const options=(way,seed)=>'<div class="og-basic-options" role="group" aria-label="最初の形">'+
 Object.entries(seedLabels).filter(([k])=>k!=='empty'||way==='basics').map(([k,label])=>button(k,shapeIcon(k)+label,pressed(k===seed))).join('')+'</div>';
export function routeSteps(way){
 return [ways[way]?.[2]||'形を選ぶ','形を整える','確認して作成'];
}
export function preparePanel(way,seed,s,tool,bodies,drawing){
 const exists=hasShape(s);
 if(way==='solid'){
  const id=s.targets[0];
  return '<h2>加工する部品を選びます</h2><p>プレビューで向きと形を確かめてください。</p>'+
   '<label class="og-pick">ソリッド<select data-origin-source aria-label="加工するソリッド">'+
   bodies.map(b=>'<option value="'+safe(b.id)+'" '+(b.id===id?'selected':'')+'>'+safe(b.name||b.id)+'</option>').join('')+'</select></label>'+
   '<label class="og-setting"><input type="checkbox" data-origin-keep '+(s.keep?'checked':'')+'>元の部品も残す</label>'+
   '<p>'+(s.keep?'元の形を残し、加工した立体を同じ位置に作ります。':'作成すると元の部品を加工した形に置き換えます。')+'</p>'+
   note('「形を整える」へ進むと、部品の表面をつまんで動かせます。');
 }
 if(way==='photo')return '<h2>写真の輪郭から形を起こします</h2>'+
   note('正面を選ぶ → 立体をプレビュー → この立体を採用。右側面と背面は省略できます。')+
   '<div class="og-photo-input">'+photoBuildFields(s)+'</div>';
 if(way==='ink'){
  const line=s.points;
  const end=line?.length>1&&line.at(-1);
  return '<h2>'+(drawing?'ひと筆で形を描きます':'線の形を確かめます')+'</h2>'+
   (drawing?'<p>作業面を押したまま、ゆっくり線を描きます。指やマウスを離すと立体になります。</p>':
    exists?'<p>緑の点をドラッグして曲げ、オレンジの輪で太さを変えます。</p>':'<p>「線を描く」を押して、作業面に好きな線を描きます。</p>')+
   (!exists?'<div class="og-base-measures">'+mm('pen','線の太さ',tool.penWidth||12,.5,200)+'</div>':
    end?'<div class="og-base-measures">'+mm('first','始点の太さ',line[0][3],.5,200)+mm('last','終点の太さ',end[3],.5,200)+'</div>'+
     button('widths','太さを反映','class="og-wide"'):'')+
   button('sketch',drawing?'描画を中止':exists?'新しい線で描き直す':'線を描く','class="og-wide" '+pressed(drawing))+
   note(drawing?(exists?'描き終わると今の形が替わります。Esc で元に戻ります。':'最初は大きな S 字がおすすめです。上面・正面・右面で描く向きを変えられます。'):
    exists?'形ができたら「形を整える」へ。太くする場所を細かく調整できます。':'短すぎる線は立体になりません。少し長めに描きます。');
 }
 const b=s.blobs[0],base=['sphere','box','cylinder'].includes(seed)&&b;
 return '<h2>'+(way==='clay'?'粘土の土台を選びます':'何から始めますか？')+'</h2>'+
  options(way,seed)+
  (!exists?'<p>作業面の好きな場所を押すと、そこに球を置けます。</p>'+
   button('middle','中央に球を置く','class="og-wide"')+button('ink','線を描いて始める','class="og-wide"')+
   note('最初の形を置くと次に進めます。'):
  (base?'<div class="og-base-measures">'+mm('size',seed==='box'?'一辺の長さ':'直径',b[3])+(seed==='cylinder'?mm('height','高さ',b[5]):'')+'</div>'+
   button('resize','基本形の寸法を反映','class="og-wide"')+
   '<p>ブラシで変形すると大きさも変わります。最後に幅・奥行き・高さを確認できます。</p>':'<p>今の形をそのまま使えます。</p>')+
   note('「形を整える」へ進み、表面を押したまま引っ張ってみましょう。'));
}
const brushCopy={
 grab:['表面を伸ばす','表面を押したまま、伸ばしたい方向へゆっくりドラッグします。'],
 inflate:['膨らませる（盛る）','ふくらませたい所を軽くなぞります。重ねると少しずつ高くなります。'],
 deflate:['へこませる（削る）','くぼませたい所を短くなぞります。小さなブラシで細かく調整できます。'],
 smooth:['滑らかにする（ならす）','凹凸が気になる所を短くなぞって滑らかにします。']
};
const range=(k,label,value,min,max,unit)=>'<label class="og-slider"><span>'+label+'<output>'+value+' '+unit+'</output></span>'+
 '<input data-origin-range="'+k+'" aria-label="'+label+'" type="range" min="'+min+'" max="'+max+'" value="'+value+'" data-unit="'+unit+'"></label>';
export function sculptPanel(way,tool,changed,s){
 const brush=brushCopy[tool.brush];
 const ink=way==='ink'&&!brush&&s.points?.length;
 return '<h2>'+(brush?brush[0]:ink?'線を曲げて太さを調整':'立体に手を加えます')+'</h2>'+
  '<p>'+(brush?brush[1]:ink?'緑の点で曲がり方、オレンジの輪で太さを変えます。立体を回して奥行きも付けられます。':'立体の下にある4つのブラシから、使いたいものを選びます。')+'</p>'+
  (brush?range('radius','ブラシ半径',tool.radius,1,Math.max(30,Math.ceil(tool.radius)),'mm')+
   range('power','強さ',tool.power,5,100,'%')+
   '<label class="og-setting"><input type="checkbox" data-origin-mirror '+(tool.brushMirror?'checked':'')+'>左右同時に加工する</label>'+
   button('off',way==='ink'?'点の編集に戻る':'ブラシを終了','class="og-wide"'):'')+
  note('余白をドラッグすると立体が回ります。形を確認できたら「仕上げへ」を押します。')+
  '<div class="og-revert"><button type="button" data-beginner="reset" class="og-wide" '+(changed?'':'disabled')+'>調整前の形に戻す</button></div>';
}
