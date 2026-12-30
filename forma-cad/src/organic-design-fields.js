import {photoBuildFields} from './organic-photo-build-panel.js';
import {poseFields} from './organic-pet-pose-panel.js';
import {accessoryFields} from './organic-accessory-panel.js';
import {standFields} from './organic-tail-stand.js';
import {garmentsPanel} from './organic-costume.js';
import {keepChoices} from './organic-variants.js';
import {kitFields} from './organic-kit-panel.js';
import {totalPanel,hangPanel} from './organic-height-panel.js';
import {portraitFields} from './organic-portrait-panel.js';
import {canDress,canRemodel,rootSites,wardrobe} from './organic-wardrobe.js';
import {organicProfile} from './organic-profile.js';
import {hasEars} from './organic-animals.js';
import {catalogue} from './organic-design-cards.js';
import {styleName} from './organic-mix.js';
import {canFinish,canSample,proofs} from './organic-products.js';
import {poseChoices} from './organic-print-poses.js';

const esc=x=>String(x).replace(/[&"<>]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[c]));
export const tabNames={parts:'パーツ',ideas:'おまかせ',posture:'姿勢・毛並み',shape:'顔・体型',reconstruct:'写真から立体',portrait:'写真・視線',props:'小物',dress:'衣装・自作',kit:'組み立て',line:'輪郭を描く',support:'補強・姿勢',goods:'グッズ',proof:'試し刷り'};
export function tabs(s){
 const animal=canDress(s),body=animal||s.figureGuide==='stance';
 if(s.proofPiece)return ['proof'];
 return Object.keys(tabNames).filter(key=>{
  switch(key){
   case 'line':return true;
   case 'reconstruct':return s.mode==='shape'&&canRemodel(s)&&!s.targets?.length;
   case 'kit':return !!s.kit||animal&&canRemodel({...s,articulations:null})&&!s.printPack;
   case 'props':case 'dress':return animal&&canRemodel({...s,articulations:null});
   case 'goods':return canFinish(s)||s.fittings||s.pedestal?.label;
   case 'proof':return canFinish(s);
   case 'posture':case 'shape':case 'support':return body&&canRemodel(s);
   default:return animal&&canRemodel(s);
  }
 });
}
export const button=(key,label,extra='')=>'<button type="button" data-design="'+key+'" '+extra+'>'+label+'</button>';
const main='class="od-apply"';
const check=(key,title,on)=>'<label class="od-tick"><input type="checkbox" data-'+key+(on?' checked':'')+'> '+title+'</label>';
function num(key,title,val,min,max,step=.1){
 return '<label>'+title+' (mm)<input type="number" min="'+min+'" max="'+max+'" step="'+step+'" data-val="'+key+'" value="'+esc(val)+'"></label>';
}
function slider(key,title,n,min=-100,max=100,suffix=''){
 n=Number.isFinite(n)?Math.max(min,Math.min(max,n)):min;
 return '<label class="od-slide"><span>'+title+'</span><input type="range" data-slide="'+key+'" min="'+min+'" max="'+max+'" step="1" value="'+n+'"><output data-suffix="'+suffix+'">'+(key==='look'?styleName(n):n+suffix)+'</output></label>';
}
function select(key,options,active){
 return '<select data-opt-design="'+key+'">'+Object.entries(options).map(([k,text])=>'<option value="'+k+'" '+(k===active?'selected':'')+'>'+text+'</option>').join('')+'</select>';
}
function parts(s){
 return '<p>絵を押すと、今の動物に取り付けます。耳の模様も一緒に変わります。</p>'+
  (hasEars(s)?catalogue(s,'ear','耳'):'')+catalogue(s,'tail','しっぽ')+
  '<div class="od-duo">'+catalogue(s,'horns','角')+catalogue(s,'wings','羽')+'</div>'+
  button('compare','造形案を保存・組み合わせる')+'<small>翼は作品を回して背中側から確認できます。</small>';
}
function graspFields(s,bodies=[]){
 const g=s.grasp;
 const options=bodies.map(o=>'<option value="'+esc(o.id)+'" '+(g?.id===o.id?'selected':'')+'>'+esc(o.name||o.id)+'</option>').join('');
 return '<h4>両手で抱きかかえる</h4>'+
  (g?'<p>抱えている部品　'+esc(g.name)+' ・ 高さ '+Number(g.height).toFixed(1)+' mm</p>'+button('release','腕を元に戻す'):'')+
  (options?'<label class="od-inline">元の部品<select data-grasp>'+options+'</select></label>'+
   '<div class="od-duo">'+num('gripGap','片側のすき間',g?.gap??.45,.1,6,.05)+
   '<label>回り込み (°)<input type="number" min="0" max="75" step="1" data-val="reach" value="'+esc(g?.reach??25)+'"></label></div>'+
   button('grasp',g?'部品に合わせ直す':'部品に腕を沿わせる',main)+
   '<small>手の小物を外し、部品を動かさず動物を合わせます。上から抜き差しできるよう外周に沿わせます。部品を編集したときは合わせ直してください。</small>':
   '<small>まずペンなどの見本になる立体を作っておくと、形と位置に合わせて両腕を伸ばせます。</small>');
}
function props(s,bodies){
 const a=s.outfit||{};
 return '<p>持ち物を選ぶと、手が持ち手に合わせて動きます。</p>'+
  catalogue(s,'prop','手に持つもの')+(a.prop?
  '<label class="od-inline">持つ手'+select('hand',wardrobe.hand,a.hand||'right')+'</label>'+
  (a.prop==='own'?'<p>自作パーツの寸法は「衣装・自作」で変えられます。</p>':slider('propScale','大きさ',a.propScale||100,80,130,'%')+slider('gripAngle','傾き',a.gripAngle||0,-25,25,'°')):'')+
  '<div class="od-duo">'+catalogue(s,'hat','帽子')+catalogue(s,'bow','リボン')+'</div>'+
  (!s.monochrome&&(a.prop||a.hat||a.bow)?'<label class="od-inline">小物の差し色'+select('accent',wardrobe.accent,a.accent||'base')+'</label>':'')+
  '<small>「なし」を選ぶと外れます。帽子と角が重なったら片方を外してください。</small>'+graspFields(s,bodies);
}
function shape(s){
 const a=s.outfit||{},n=Number.isFinite(s.stylization?.amount)?s.stylization.amount:0;
 return (s.kit?.parts?.includes('face')?'<p>交換式の顔の表情は「組み立て」で選びます。</p>':button('detail:face','顔の上で表情を調整')+'<small>左右一緒に動かしたり、片側だけ調整したりできます。交換用の表情もここで保存できます。</small>')+
  '<h4>デフォルメ</h4><p>頭・胴・手足をまとめて変えます。右に動かすほど頭が大きくなります。</p>'+
  slider('look','体型',n)+'<div class="od-choices">'+[-100,0,50,100].map(v=>button('look:'+v,styleName(v),'aria-pressed="'+(v===n)+'"')).join('')+'</div>'+
  (canDress(s)?'<h4>顔の輪郭</h4><p>右に動かすと、ふくらみや出っ張りが増えます。</p>'+
   [['cheek','ほお'],['chin','あご'],['brow','おでこ'],['snout','鼻先']].map(([k,t])=>slider(k,t,a[k]||0)).join('')+
   '<div class="od-choices">'+button('neutral','輪郭を標準に')+button('compare','案のいいとこ取り')+'</div>':'');
}
function outline(p,ready){
 const side=p.view==='side';
 return '<p>変えたい外周の近くに、指かマウスで新しい線を1本描きます。外側でふくらみ、内側でへこみます。</p>'+
  '<div class="od-choices">'+['front','side'].map((v,i)=>button('line:'+v,i?'右面':'正面','aria-pressed="'+(v===p.view)+'"')).join('')+'</div>'+
  (ready?'<canvas data-outline width="512" height="512" aria-label="新しい輪郭を描く"></canvas>':'<p>輪郭を準備しています…</p>')+
  '<div class="od-choices">'+button('clear','線を消す','data-line="clear" disabled')+button('outline','線に沿って変形',main+' data-line="apply" disabled')+'</div>'+
  '<small data-line-note role="status"></small>'+
  '<div class="od-numbers"><label>影響範囲 (mm)<input type="number" data-radius min="0.2" max="1000" step="0.5" value="'+p.radius+'"></label>'+
  '<label>強さ (%)<input type="number" data-power min="1" max="100" value="'+p.power+'"></label></div>'+
  (side?'':check('trace-pair','左右を一緒に変形',p.mirror))+
  '<small>一度に少しずつ変形します。「元に戻す」で取り消せます。</small>';
}
function support(s,ready,p){
 let text='';
 if(canDress(s)){
  const a=s.outfit||{},sites=rootSites(s,organicProfile(s)),weak=sites.filter(q=>q.thin);
  text='<h4>細い根元の補強</h4><p>先端の形を残し、目標より細い付け根を最大1.8倍まで太くします。</p>'+
   check('reinforce','細い根元を自動補強',a.strengthen)+slider('minimum','目標の太さ',a.minimum||12,1,24,' mm')+
   '<div class="od-roots">'+(weak.length?weak.map(q=>'<span>'+q.name+' '+q.w.toFixed(1)+' → '+q.diameter.toFixed(1)+' mm</span>').join(''):'目標より細い根元はありません。')+'</div>'+
   '<small>数値は形状からの目安です。材料や積層方向によって強度は変わります。</small>';
 }
 if(poseChoices(s).length>1)text+='<h4>印刷しやすい姿勢</h4><p>接地を保てる案から、支えが必要そうな面積が小さいものを探します。</p>'+
  '<div class="od-choices"><label class="od-inline">傾斜'+select('angle',{'30':'30°','45':'45°','60':'60°'},String(p.angle))+'</label>'+
  button('poses','姿勢を比較する',main+(ready?'':' disabled'))+'</div><div data-poses aria-live="polite"></div>';
 return text;
}
function goods(s,info,mesh){
 const {loop:l,magnet:m}=s.fittings||{},w=s.pedestal?.label,p=info?.fittings;
 const group=(key,title,hint,enabled,params)=>'<div class="od-product"><h4>'+title+'</h4><p>'+hint+'</p>'+
  params+'<div class="od-choices">'+(enabled?button('remove:'+key,'外す'):'')+
  (canFinish(s)?button('set:'+key,enabled?'変更を反映':'取り付ける',main):'')+'</div></div>';
 return totalPanel(s,mesh,info)+group('loop','キーホルダーの穴','最高点に取り付けた後、吊るしたときの向きを調整できます。',l,
   '<div class="od-numbers">'+num('ring','内径',l?.diameter??4,2,12)+num('wall','肉厚',l?.wall??2,1.5,6)+'</div>'+
   (p?.loop?'<small>リング込みの高さ 約 '+p.height.toFixed(1)+' mm（台座を除く）</small>':'')+hangPanel(s,p))+
  group('magnet','背面のマグネット穴','背面の厚みを調べ、磁石を収める丸いくぼみを作ります。',m,
   '<div class="od-numbers">'+num('bore','直径',m?.diameter??6.2,2,30)+num('depth','深さ',m?.depth??2.2,.6,12)+'</div>'+
   (p?.magnet?button('back','背面を見る')+'<small>丸印が加工位置です。確定すると穴が開きます。</small>':''))+
  group('label','台座に名前を彫る','台座がなければ円形の台座を追加し、文字に合わせて広げます。',w,
   '<label>名前（12文字まで）<input type="text" data-name maxlength="24" placeholder="例　みけ" value="'+esc(w?.name||'')+'"></label>'+
   '<div class="od-numbers">'+num('height','文字高',w?.height??5,3,14)+num('cut','彫る深さ',w?.depth??.6,.25,1.5,.05)+'</div>')+
  '<small>穴のすき間は使う金具やプリンターに合わせてください。</small>';
}
function proof(s,p,ready){
 const k=s.proofPiece||p.proof;
 if(s.proofPiece)return '<h4>'+esc(proofs[k])+'の試し刷りを編集中</h4><p>編集画面では元の作品を使い、確定時に色付きの範囲を切り出します。</p><canvas width="260" height="260" data-proof></canvas>'+button('whole','切り出しを解除して全体に戻す');
 const keys=canSample(s)?Object.keys(proofs).filter(t=>hasEars(s)||!['left','right'].includes(t)):['custom'];
 return '<p>厚みや色の出方を確かめたい部分を選びます。元の作品は変わりません。</p>'+
  '<div class="od-choices">'+keys.map(t=>button('piece:'+t,proofs[t],'aria-pressed="'+(k===t)+'"')).join('')+'</div>'+
  (k==='feet'&&!s.pedestal?'<p>足との接合を試すには台座が必要です。</p>'+button('base','円形の台座を付ける'):
   (ready?k==='custom'?
    '<div class="od-choices">'+select('cropView',{front:'正面',side:'右面'},p.cropView)+select('cropMode',{box:'長方形',free:'自由に囲む'},p.cropMode)+'</div>'+
    '<p>下の図で残したいところをドラッグします。離すと線が閉じます。</p><canvas width="512" height="512" data-crop aria-label="切り出す形を描く"></canvas>'+
    '<label class="od-slide"><span>手前からの奥行き</span><input type="range" data-crop-depth min="1" max="100" value="'+p.depth+'"><output data-depth-label>'+p.depth+'%</output></label><small data-crop-note></small>':
    '<canvas data-proof width="260" height="260" aria-label="切り出す範囲"></canvas>':'')+
   (k==='feet'?check('foot-base','台座を丸ごと残す',p.whole):'')+
   '<small>'+(k==='feet'?(p.whole?'台座全体を含めます。':'足の接合部の周りだけを残し、刻印を省きます。')+'着脱式なら横に並びます。':k==='custom'?'最も大きなひと続きを残し、奥側を下にして保存します。':k==='face'?'顔の前面を切り出し、切り口を下に置きます。':'根元付近を含めて切り出します。')+'</small>'+
   '<div class="od-choices">'+button('stl','単色STLを保存',main+(ready?'':' disabled'))+
   button('download',proofs[k]+'を保存（.forma）',ready?'':' disabled')+'</div>')+
  '<p>単色STLは色の境目をなくして保存します。色を残す場合は .forma.json を「開く」で読み込み、「色付き3MF」から出力してください。</p>';
}
export function designFields(key,{s,info,ready,mesh,bodies},p){
 switch(key){
  case 'parts':return parts(s);
  case 'posture':return poseFields(s,{button});
  case 'shape':return shape(s);
  case 'props':return props(s,bodies);
  case 'dress':return garmentsPanel(s,{select,slider,wardrobe,button})+accessoryFields(s,{esc});
  case 'kit':return kitFields(s,ready,{esc,button,num,main});
  case 'line':return outline(p,ready);
  case 'support':return (canDress(s)&&ready?standFields(s,mesh,info,button):'')+support(s,ready,p);
  case 'goods':return goods(s,info,mesh);
  case 'ideas':return '<label class="od-inline">6案の作り方'+select('keep',keepChoices,p.keep||'all')+'</label>'+button('suggest','この作品から6案を作る',main+(ready?'':' disabled'))+'<div data-variants aria-live="polite"></div>';
  case 'reconstruct':return photoBuildFields(s);
  case 'portrait':return portraitFields(s);
  case 'proof':return proof(s,p,ready);
 }
}
