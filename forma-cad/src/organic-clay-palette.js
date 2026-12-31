import {canPierce,formNames} from './organic-clay-forms.js';
import {shapeIcon} from './organic-start-icons.js';

export const forming=k=>['clayAdd','clayRemove','clayTube','clayPuff'].includes(k);
export const isStroke=k=>['grab','bend','inflate','deflate','smooth','restore'].includes(k);
export const quickNames={
 clayAdd:'足す',clayRemove:'削る',grab:'伸ばす',bend:'曲げる',
 inflate:'盛る',deflate:'くぼめる',smooth:'ならす',restore:'部分戻し'
};
export const quickHints={
 clayAdd:'形を選び、表面を押して置きます。位置は押したまま調整できます。手足やしっぽを描くときは「線で付け足す」を選びます。',
 clayRemove:'立体の表面を押してくり抜きます。円柱・立方体は裏まで貫通させられます。',
 clayTube:'立体から外へ線を引きます。始点が根元になり、離した場所が先端になります。',
 clayPuff:'ひと筆で囲みます。離すと線が閉じて、手前と奥にふくらみます。',
 grab:'表面を押したまま、伸ばす方向にドラッグします。',
 bend:'先端をつまみ、横にドラッグします。ブラシの内側が弧を描いて曲がります。',
 inflate:'表面を軽くなぞります。重ねると少しずつ高くなります。',
 deflate:'くぼませたい所を短くなぞります。小さく削るときは半径を小さくします。',
 smooth:'気になる凹凸をなぞり、なめらかにします。',
 restore:'変えすぎた場所だけなぞります。重ねるとブラシで変形する前の形に近づきます。'
};
const paths={
 clayAdd:'M5 12h14M12 5v14',
 clayRemove:'M5 12h14',
 grab:'M4 20C7 20 9 17 10 11C11 8 13 8 14 11C15 17 17 20 20 20 M12 10V2 M8 6L12 2L16 6',
 bend:'M4 20Q4 6 20 6 M9 20Q9 11 18 11 M16 2L20 6L16 10',
 inflate:'M2 17C5 17 6 8 12 8S19 17 22 17 M12 12V20 M8 16H16 M5 5L8 2 M19 5L16 2',
 deflate:'M2 9C6 9 6 18 12 18S18 9 22 9 M8 6H16 M12 2V13 M9 10L12 13L15 10',
 smooth:'M2 7L6 4L10 8L14 4L18 7L22 4 M2 17Q7 13 12 16T22 16',
 restore:'M4 9A8 8 0 1 1 5 17M4 3v6h6 M9 12h6M12 9v6'
};
export const icon=k=>'<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24"><path d="'+paths[k]+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const quickButtons=()=>'<div class="og-quick" role="group" aria-label="形を直接編集">'+Object.entries(quickNames).map(([k,v])=>
 '<button type="button" title="'+quickHints[k]+'" data-brush="'+k+'" aria-pressed="false">'+icon(k)+v+'</button>').join('')+'</div>';
const pressed=(k,label,on)=>'<button type="button" data-mold-choice="'+k+'" aria-pressed="'+on+'">'+label+'</button>';
const field=(key,name,num,min,max,unit='mm')=>'<label class="og-mold-field">'+name+'<span><input type="number" required aria-label="'+name+'" min="'+min+'" max="'+max+'" value="'+num+'" step="any" inputmode="decimal" data-mold="'+key+'">'+unit+'</span></label>';
const check=(key,label,on)=>'<label class="og-mold-check"><input type="checkbox" data-mold="'+key+'" '+(on?'checked':'')+'>'+label+'</label>';

export const shapeList=['sphere','box','cylinder','ellipsoid','hemisphere','capsule','cone','roundBox'];
export const steadyControl=t=>'<label class="og-mold-shift og-steady"><span>手ぶれ補正 <output>'+t.steady+'%</output></span><input type="range" min="0" max="100" step="1" value="'+t.steady+'" data-mold="steady"><span><small>なし</small><small>なめらか</small></span></label>';
export const colorControl=t=>'<div class="og-ink-choice">'+check('useInk','粘土の色を指定',t.useInk)+
 '<input type="color" data-mold="formInk" value="'+t.formInk+'" aria-label="粘土の色"></div>';
export function checks(t){
 return (['grab','bend'].includes(t.brush)?check('adaptive','伸びた面を自動で細かくする',t.adaptive):'')+
 '<div class="og-wall-control">'+check('warnThin','薄い部分を赤く表示',t.warnThin)+
  (t.warnThin?field('warnMm','厚みの目安',t.warnMm,.1,30):'')+'</div>';
}
export const activeMold=t=>t.brush==='clayPuff'?'pillow':t.brush==='clayTube'?'line':t.brush==='clayRemove'?t.negative:t.positive;
export function moldPanel(t,empty=false){
 const shape=activeMold(t),cut=t.brush==='clayRemove',line=shape==='line',puff=shape==='pillow';
 const hole=cut&&canPierce(shape),through=hole&&t.pierce;
 const title=puff?'輪郭を膨らませる':line?'線で付け足す':cut?'粘土をくり抜く':'粘土を足す';
 const details=empty?'ひと筆で輪郭を囲んでください。線が閉じると、手前と奥にふくらんだ立体になります。':
  puff?'今の立体に重ねてひと筆で囲みます。離すと線が閉じて、丸みのある形が付きます。':quickHints[t.brush];
 return '<section class="og-mold"><h2>'+title+'</h2><p>'+details+'</p>'+
  (empty?'':'<div class="og-mold-options">'+shapeList.map(k=>pressed(k,shapeIcon(k)+formNames[k],shape===k)).join('')+
    (cut?'':pressed('line','線で付け足す',line)+pressed('pillow','輪郭を膨らませる',puff))+'</div>')+
  '<div class="og-mold-values">'+
  (puff?field('puffDepth','ふくらみの厚さ',t.puffDepth,1,500):line?field('rootWidth','根元の太さ',t.rootWidth,.5,500)+field('tipWidth','先端の太さ',t.tipWidth,.5,500):
   field('formSize',['box','roundBox'].includes(shape)?'一辺の長さ':shape==='ellipsoid'?'横幅':'直径',t.formSize,.5,500)+
    (shape==='ellipsoid'?field('formSpan','縦幅',t.formSpan,.5,500):'')+
    (['ellipsoid','cone','capsule','cylinder'].includes(shape)&&!through?field('formHeight',shape==='cylinder'?'円柱の長さ':shape==='ellipsoid'?'奥行き':'全長',t.formHeight,.5,500):'')+
    (shape==='roundBox'?field('roundnessPct','角の丸み',t.roundnessPct,0,100,'%'):''))+
  (empty?'':field('softJoin',cut?'ふちの丸み':'なじませ幅',t.softJoin,0,100))+'</div>'+
  (hole?check('pierce','裏まで貫通させる',through):'')+
  (!puff&&!line?'<label class="og-mold-axis">向き<select data-mold="moldAxis"><option value="normal" '+(t.moldAxis==='normal'?'selected':'')+'>押した面に垂直</option><option value="view" '+(t.moldAxis==='view'?'selected':'')+'>画面に垂直</option></select></label>'+
    (through?'':'<label class="og-mold-shift"><span>中心の位置 <output>'+t.moldShift+'%</output></span><input type="range" min="-80" max="80" step="5" value="'+t.moldShift+'" data-mold="moldShift"><span><small>内側</small><small>外側</small></span></label>'):'')+
  (line||puff?steadyControl(t):'')+
  (empty||cut?'':colorControl(t))+
  (empty?'':check('alignClay','中心線・高さ・部位に吸着',t.alignClay)+check('brushMirror','左右同時に加工する',t.brushMirror)+checks(t))+'</section>';
}
