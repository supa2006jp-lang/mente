import {finishingDefaults} from './print-support-finishing-settings.js';

export function installFinishing({$,anchor,change}){
 const panel=document.createElement('details');
 panel.dataset.id='rib-finishing';
 panel.style.cssText='padding:8px 0;border-top:1px solid #c2dce0;margin-top:8px';
 const check=(id,label)=>'<label><input type="checkbox" data-id="'+id+'"> '+label+'</label>';
 const field=(id,label,min,max)=>'<label>'+label+'<input type="number" data-id="'+id+'" min="'+min+'" max="'+max+'" step="'+(id.endsWith('Layers')?'1':'any')+'"></label>';
 const pair=(id,html)=>'<div data-fields="'+id+'" style="grid-template-columns:1fr 1fr;gap:8px">'+html+'</div>';
 panel.innerHTML='<summary>リブの角度・取り外し・接地補強</summary>'+
  check('angleEnabled','リブの向きを角度で指定')+
  '<div data-fields="angleEnabled">'+field('ribAngle','X方向からの角度 (°)',-180,180)+
  '<div class="editor-actions">'+[0,30,45,60,90].map(a=>'<button type="button" data-angle="'+a+'">'+a+'°</button>').join('')+'</div></div>'+
  check('firstLayerLink','第1層から本体とつなぐ')+
  pair('firstLayerLink',field('firstLayerWidth','帯幅 (mm)',.4,16)+field('firstLayerHeight','第1層の厚さ (mm)',.06,.4)+
   field('firstLayerPitch','帯の間隔 (mm)',5,100)+field('firstLayerReach','届く距離 (mm)',1,100)+
   '<small style="grid-column:1/-1">厚さはスライサーの初層高さに合わせてください。ベッドに接する本体とリブだけをつなぎます。</small>')+
  check('firstLayerNeck','本体側だけ細くして切り取りやすくする')+
  pair('firstLayerNeck',field('firstLayerNeckWidth','本体側に残す幅 (mm)',.2,16)+
   '<small>細くすると外しやすくなりますが、接地の補強は弱まります。線幅以上、帯幅未満にしてください。</small>')+
  check('perforate','縦のミシン目で折り分ける')+
  pair('perforate',field('perforationPitch','列の間隔 (mm)',6,100)+field('perforationWidth','穴の幅 (mm)',.2,2)+
   field('perforationLength','穴の長さ (mm)',1,15)+field('perforationLayers','つなぎの層数',1,12)+
   '<small style="grid-column:1/-1">穴の間に残す層が多いほど折れにくくなります。</small>')+
  check('linkedPerforations','薄皮と横つなぎも分割位置をそろえる')+
  '<small data-id="fold-help">同じ下面のリブをまとめて折れるようにします。印刷中に離れないよう、穴の間につなぎを残します。</small>'+
  check('nipperAccess','ニッパーの差し込み口')+
  pair('nipperAccess',field('nipperDepth','奥行き (mm)',1,15)+field('nipperHeight','高さ (mm)',1,12))+
  '<label>折り取り用のくびれ<select data-id="snapEnd"><option value="off">なし</option><option value="top">上端</option><option value="bottom">下端</option><option value="both">上下両端</option></select></label>'+
  pair('snapEnd',field('snapWidth','残り厚み (mm)',.2,4)+field('snapLayers','くびれの層数',1,5))+
  check('protectHinge','ヒンジ軸とロック爪を自動保護')+
  '<div data-fields="protectHinge">'+field('hingeMargin','保護する余白 (mm)',0,5)+'<small>「ヒンジ接合」の履歴を使います。3MFに自動サポートの除外範囲も追加します。</small></div>'+
  check('brimEars','転倒防止の耳をベッド側に付ける')+
  pair('brimEars',field('earDiameter','耳の直径 (mm)',4,30)+field('earLayers','耳の層数',1,4))+
  '<small data-id="finishing-status" role="status" style="display:block;line-height:1.6"></small>';
 anchor.append(panel);
 const parent={firstLayerNeck:'firstLayerLink',linkedPerforations:'perforate'};
 const enabled=k=>k==='snapEnd'?$(k).value!=='off':$(k).checked&&(!parent[k]||$(parent[k]).checked);
 const groups={firstLayerLink:['firstLayerWidth','firstLayerHeight','firstLayerPitch','firstLayerReach'],
  firstLayerNeck:['firstLayerNeckWidth'],
  perforate:['perforationPitch','perforationWidth','perforationLength','perforationLayers'],angleEnabled:['ribAngle'],nipperAccess:['nipperDepth','nipperHeight'],snapEnd:['snapWidth','snapLayers'],
  protectHinge:['hingeMargin'],brimEars:['earDiameter','earLayers']};
 function fields(){
  for(const [key,owner]of Object.entries(parent)){
   $(key).closest('label').hidden=!enabled(owner);
   $(key).disabled=!enabled(owner);
  }
  $('fold-help').hidden=!enabled('linkedPerforations');
  for(const key of Object.keys(groups)){
   const row=panel.querySelector('[data-fields="'+key+'"]');
   row.style.display=enabled(key)?groups[key].length>=2?'grid':'block':'none';
   for(const k of groups[key]){$(k).disabled=!enabled(key);$(k).required=enabled(key);}
  }
 }
 function load(values){
  for(const [k,v]of Object.entries(finishingDefaults))$(k)[typeof v==='boolean'?'checked':'value']=values[k]??v;
  $('angleEnabled').checked=values.ribAngle!=null;
  $('ribAngle').value=values.ribAngle??45;
  fields();
 }
 panel.oninput=e=>{
  const k=e.target.dataset.id;
  if(k==='firstLayerNeck'&&enabled(k)){
   const w=$('firstLayerWidth').valueAsNumber,line=$('lineWidth').valueAsNumber;
   if($('firstLayerNeckWidth').valueAsNumber>=w)$('firstLayerNeckWidth').value=Math.max(line,+(w/2).toFixed(3));
  }
  if(k==='perforate'&&enabled(k))$('perforationWidth').value=Math.max($('lineWidth').valueAsNumber,$('perforationWidth').valueAsNumber);
  if(k==='snapEnd'&&enabled(k)&&$('snapWidth').valueAsNumber<$('lineWidth').valueAsNumber)
   $('snapWidth').value=$('lineWidth').value;
  fields();change(k);
 };
 for(const b of panel.querySelectorAll('button'))b.onclick=()=>{$('ribAngle').value=b.dataset.angle;change('ribAngle');};
 function spec(){
  const out={};
  if($('style').value!=='walls')return out;
  for(const [key,keys]of Object.entries(groups))if(enabled(key)){
   if(key!=='angleEnabled')out[key]=key==='snapEnd'?$(key).value:true;
   for(const k of keys)out[k]=$(k).valueAsNumber;
  }
  if(enabled('linkedPerforations'))out.linkedPerforations=true;
  if(out.ribAngle!=null)out.wallDirection='x';
  return out;
 }
 function sync(walls,analysis,busy){
  panel.hidden=!walls;fields();
  if(!walls||busy)for(const control of panel.querySelectorAll('input,select,button'))control.disabled=true;
  if(walls&&enabled('angleEnabled')){
   $('wallDirection').disabled=true;$('rib-rotate').disabled=true;
  }
  const rows=[],a=analysis?.finishing,base=analysis?.firstLayer;
  if(base)rows.push(base.links.length?'第1層の連結 '+base.links.length+' 本'+(base.limited?'（上限）':''):'第1層の連結なし。'+base.reason);
  if(base?.neckWidth&&base.links.length)rows.push('本体側の幅 '+base.neckWidth+' mm');
  if(a?.perforation){
   const {cuts,skipped}=a.perforation;
   if(cuts)rows.push('連動分割 '+cuts.length+' 箇所'+(skipped?'（つなぎを残せない '+skipped+' 箇所を省略）':''));
   const {rows:lines,holes,limited}=a.perforation;
   rows.push(holes?'ミシン目 '+lines.length+' 列・'+holes+' 穴'+(limited?'（上限）':''):'ミシン目なし。列の間隔か穴の長さを小さくしてください');
  }
  if(a){
   if(a.angle!=null)rows.push('X方向から '+a.angle+'°');
   if(enabled('nipperAccess'))rows.push('差し込み口 '+a.notches.length+' / '+analysis.count+' 枚');
   if(enabled('snapEnd'))rows.push('くびれ '+a.necks.length+' 箇所');
   if(enabled('brimEars'))rows.push('耳 '+a.ears.length+' 枚');
   if(enabled('protectHinge'))rows.push(a.guards.length?'保護　軸 '+a.guards.filter(k=>k==='hinge').length+'・爪 '+a.guards.filter(k=>k==='latch').length:'対象にヒンジ接合の履歴がなく、保護は未適用です');
   if(enabled('nipperAccess')&&a.notches.length<analysis.count||enabled('brimEars')&&!a.ears.length)rows.push('空間・接地が足りない箇所は省略');
  }
  $('finishing-status').textContent=rows.join(' ／ ');
 }
 return {sync,spec,load};
}
