import {b4Settings} from './boss-b4-profile.js';

// Keep the familiar split, position, shell and reinforcement controls. Only
// the fit, preview legend and sample exports differ from the integral rod.
export function installB4Controls($,exportTest){
 const picker=$('pinStyle').closest('label'),intro=$('form').querySelector('.dialog-heading + p');
 picker.firstChild.textContent='ピンの種類';
 $('pinStyle').add(new Option('別体角ピン B4（両端スナップ）','b4'));
 intro.before(picker);
 const box=document.createElement('div');
 box.id='boss-joint-b4';box.hidden=true;
 box.innerHTML=`
 <svg viewBox="0 0 360 78" width="100%" role="img" aria-label="受けAと受けBの角穴に緑色の別体ピンを差す断面" style="display:block;background:#11202b;border-radius:6px">
 <path fill="#74bbdf" d="M9 6H111V22H102V25H60V19H32V59H60V53H102V56H111V72H9Z"/>
 <path fill="#e4aa55" d="M351 6H249V22H258V25H300V19H328V59H300V53H258V56H249V72H351Z"/>
 <g fill="#7be1ad"><path id="boss-b4-profile" d="M180 23H208L214 20H218L224 24V33H191A6 6 0 0 0 191 45H224V54L218 58H214L208 55H180Z"/>
 <use href="#boss-b4-profile" transform="translate(360,0) scale(-1,1)"/></g>
 <path d="M128 39H84L90 33M84 39L90 45M232 39H276L270 33M276 39L270 45" fill="none" stroke="#fff" stroke-width="2"/>
 <g font-family="sans-serif" font-weight="bold" font-size="13" text-anchor="middle" fill="#071e29"><text x="21" y="44">A</text><text x="339" y="44">B</text></g>
 </svg>
 <label>はめ合い<select id="boss-joint-keyFit"><option value="tail">両側固定（しっぽ）</option><option value="mask">片側着脱（お面）</option></select></label>
 <div class="boss-dimensions">
 <label>ピンの幅方向<select id="boss-joint-keyAxis"><option value="long">合わせ面の長辺</option><option value="short">合わせ面の短辺</option></select></label>
 <label>穴幅の補正（片側）<select id="boss-joint-keyAdjustment"><option value="-0.05">−0.05 mm</option><option value="0" selected>元の寸法</option><option value="0.05">+0.05 mm</option><option value="0.1">+0.10 mm</option></select></label>
 </div>
 <p id="boss-joint-b4-guide" style="margin:2px 0 8px;color:#c4e6f4"></p>
 <div class="boss-actions"><button type="button" id="boss-joint-b4-sample">試し刷り 3点 STL</button><button type="button" id="boss-joint-b4-spare">ピン単品 STL</button></div>
 <p id="boss-joint-b4-status" role="status" style="color:#8ee5b8"></p>`;
 picker.after(box);
 $('b4-sample').onclick=()=>exportTest('keySample');
 $('b4-spare').onclick=()=>exportTest('keyOnly');
 const fit=$('fitPreset').closest('label'),tests=$('test-export').closest('fieldset');
 const fitGuide=tests.nextElementSibling;
 const names=['keyFit','keyAxis','keyAdjustment'];
 const textChanges=[
  [$('pinTarget').closest('label').firstChild,'受けBのパーツ'],
  [$('swap'),'受けAと受けBを入れ替え'],
  [$('split-fields').lastElementChild,'分割平面のマイナス側が受けA、プラス側が受けBです。'],
  [$('pose').querySelector('[value=print]'),'受け2点とピンを印刷用に並べる'],
  [$('pose').closest('label').nextElementSibling,'両方の穴を上に向け、角ピンは寝かせて並べます。すべて底面が Z=0 です。']
 ].map(([el,active])=>[el,active,el.textContent]);
 const read=()=>({keyFit:$('keyFit').value,keyAxis:$('keyAxis').value,keyAdjustment:Number($('keyAdjustment').value)});
 function reset(spec){
  $('keyFit').value=spec?.keyFit??'tail';$('keyAxis').value=spec?.keyAxis??'long';
  const adjust=$('keyAdjustment'),value=String(spec?.keyAdjustment??0);
  adjust.querySelector('option[data-custom]')?.remove();
  if(!Array.from(adjust.options).some(o=>o.value===value)){
   const other=new Option(value+' mm',value);other.dataset.custom='';adjust.add(other);
  }
  adjust.value=value;
  $('b4-status').textContent='';
 }
 function sync(){
  const active=$('pinStyle').value==='b4';
  box.hidden=!active;intro.hidden=active;
  $('form').toggleAttribute('data-b4',active);
  const edit=$('apply').textContent==='変更を適用';
  $('form').querySelector('h2').textContent=active?(edit?'B4 角ピンを再編集':'別体角ピン B4 で接合'):(edit?'ボス接合を再編集':'ボスと棒で接合');
  for(const k of names)$(k).disabled=!active;
  for(const element of [fit,fit.nextElementSibling,tests,fitGuide])element.hidden=active;
  for(const k of ['diameter','length','clearance','bossHeight'])$(k).disabled=$(k).closest('label').hidden=active;
  for(const [el,on,off]of textChanges)el.textContent=active?on:off;
  if(!active)return;
  $('diagram').style.display='none';
  if($('mode').value==='pair')$('target-label').textContent='受けAのパーツ';
  const {sockets,fit:fitType}=b4Settings(read());
  $('b4-guide').textContent=(fitType==='tail'?'同じ形の角穴を両側に作ります。':'水色のAにピンを残し、橙のBを外しやすくします。')+
   '穴幅 A '+sockets[0].width.toFixed(2)+' / B '+sockets[1].width.toFixed(2)+' mm。全長16.86 mmの共通ピンをAに半分差し、Bを押し込みます。';
 }
 return {read,reset,sync};
}
