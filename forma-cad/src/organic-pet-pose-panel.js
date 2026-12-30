import {hasEars} from './organic-animals.js';
import {canWalk} from './organic-quadruped.js';
import {fourPoses} from './organic-posture.js';
import {furModes} from './organic-pelt.js';
import {organicProfile} from './organic-profile.js';

const drawings={
 stand:[22,19,'M25 26Q39 20 56 24Q69 26 65 37L64 47H57L55 36H35L30 47H23Z','M60 27Q81 25 74 10'],
 lie:[20,30,'M27 36Q47 25 62 35Q73 44 61 47H7Q7 42 15 41H26Z','M62 40Q84 39 76 29'],
 sit:[35,16,'M33 23Q50 17 59 34Q64 45 57 47H28L30 27Z','M56 43Q74 44 71 30'],
 stretch:[17,31,'M23 35Q44 26 54 21Q68 14 67 29L70 47H63L56 32L35 41L10 47H4Q4 41 17 39Z','M61 22Q80 14 72 6']
};
function picture(id){
 const [x,y,body,tail]=drawings[id];
 return '<svg width="84" height="53" viewBox="0 0 84 53" fill="currentColor" aria-hidden="true">'+
  '<path d="'+tail+'" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>'+
  '<path d="'+body+'" opacity=".74"/><g transform="translate('+x+' '+y+')">'+
  '<path d="M-11 -4L-11 -14L-4 -9Q0 -10 4 -9L11 -14L11 -3C16 15 -16 15 -11 -4Z"/>'+
  '<circle cx="-7" cy="-1" r="1.5" fill="white"/><circle cx="2" cy="-1" r="1.5" fill="white"/>'+
  '<path d="M-5 2H-1L-3 4Z" fill="white"/></g><path d="M2 49H82" stroke="currentColor" opacity=".25"/></svg>';
}
const check=(name,text,yes)=>'<label class="od-tick"><input type="checkbox" data-pose-check="'+name+'"'+(yes?' checked':'')+'>'+text+'</label>';
const pressed=yes=>'aria-pressed="'+!!yes+'"';
export function poseFields(s,{button}){
 const animal=s.figureGuide==='cub';
 let html='';
 if(hasEars(s)){
  html='<h4>四足の姿勢</h4>';
  if(canWalk(s)){
   html+='<p>姿勢を選んだ後も脚の点を動かせます。姿勢を替えると、脚はそのポーズの位置に戻ります。</p>'+
    '<div class="od-walk-grid">'+Object.keys(drawings).map(id=>button('walk:'+id,picture(id)+fourPoses[id][0],pressed(id===s.quad?.name))).join('')+'</div>'+
    (s.quad?button('walk:upright','元の二足姿勢に戻す'):'');
  }else html+='<p>四足にするには、作例の脚としっぽの構成で、しっぽの支え・手の固定・関節を外してください。</p>';
 }
 const c=s.autoPose||{};
 html+='<h4>ポーズの自動補正</h4><div class="od-choices">'+check('feet','足裏を床にそろえる',c.feet)+
  (s.quad?'':check('arms','胴に埋まった腕を出す',c.arms))+'</div>';
 if(c.arms||c.feet){
  const list=organicProfile(s).poseFixes||[];
  if(s.kit?.moving)html+='<small>自動の球体関節を付けた手足は、取付位置を優先します。</small>';
  html+='<p data-posture-summary>'+(list.length?list.map(n=>n.name+'を'+(n.axis==='X'?'外へ':n.mm<0?'下へ':'上へ')+Math.abs(n.mm).toFixed(1)+' mm').join(' ／ '):'今の姿勢で補正が必要な箇所はありません。')+'</p>';
 }
 html+='<small>付け根は固定します。物を持つ手と歩行ポーズの足はそのままです。</small>';
 if(!animal)return html;
 const f=s.fur;
 return html+'<h4>立体の毛並み</h4><p>顔から頬へ、胴から尾先へ流れる毛束を作ります。</p>'+
  button('detail:fur','毛並みブラシでとかす'+(f?.strokes?.length?'（'+f.strokes.length+'本）':''))+
  '<div class="od-choices">'+Object.entries({off:'なし',...furModes}).map(([k,v])=>button('fur:'+k,v,pressed((f?.style||'off')===k))).join('')+'</div>'+
  (f?'<div class="od-choices">'+check('face','顔',f.face)+check('body','胴体',f.body)+check('tail','しっぽ',f.tail)+'</div>'+
    '<label class="od-slide"><span>長さ</span><input type="range" min="50" max="150" step="5" data-fur-amount value="'+f.amount+'"><output>'+f.amount+'%</output></label>'+
    '<small>服の下に隠れる胴の毛は省きます。小さな毛束を残すには、細かさを「精細」にします。</small>':'');
}
export function setFur(s,style){
 if(style==='off')delete s.fur;
 else s.fur={amount:100,face:true,body:true,tail:true,...s.fur,style};
}
export function changePosture(s,k,v){
 if(k==='feet'||k==='arms'){
  const opts={feet:false,arms:false,...s.autoPose,[k]:v};
  if(opts.feet||opts.arms)s.autoPose=opts;else delete s.autoPose;
 }else{
  s.fur[k]=v;
  if(!s.fur.face&&!s.fur.body&&!s.fur.tail)delete s.fur;
 }
}
