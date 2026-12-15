import {sameSupportFace} from './print-support-adjustments.js';
import {finishingDefaults} from './print-support-finishing-settings.js';
import {printSupportNewDefaults} from './print-support-new-defaults.js';

const round=n=>Number(n.toFixed(6));
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const one=(key,cause,action,value)=>({key,cause,action,changes:{[key]:value}});
const field=(key,cause)=>({key,cause});
const nearestGap=(gap,h)=>round(h*clamp(Math.round((gap||h)/h),1,Math.floor(1.5/h+1e-6)));

// Numeric bounds come from the enabled controls. Ignore inputs in other
// tools (such as the coupon coordinates), which are not part of the spec.
export function rangeAdvice(p,{key,min,max,integer,label}){
 const current=p[key];
 const fallback=finishingDefaults[key]??printSupportNewDefaults[key]??({bedZ:0,ribAngle:45})[key]??min;
 const raw=Number.isFinite(current)?current:fallback;
 let value=clamp(integer?Math.round(raw):raw,min,max);
 if(value===current)return null;
 if(key==='topGap'&&p.layerHeight>=.06&&p.layerHeight<=.4)value=nearestGap(value,p.layerHeight);
 if(key==='firstLayerWidth'&&value<2*p.lineWidth)value=finishingDefaults.firstLayerWidth;
 if(key==='firstLayerWidth'&&value>=p.firstLayerPitch)value=finishingDefaults.firstLayerWidth;
 if(key==='firstLayerPitch'&&value<=p.firstLayerWidth)value=finishingDefaults.firstLayerPitch;
 if(key==='firstLayerNeckWidth'&&value>=p.firstLayerWidth)value=round(p.firstLayerWidth/2);
 if(key==='snapWidth'&&value>=p.wallThickness-.001)value=p.lineWidth;
 if(key==='wallPitch'&&value<=p.wallThickness)value=3;
 if(['perforationWidth','firstLayerNeckWidth','snapWidth','interfaceLineWidth','bottomInterfaceLineWidth','topContactRimWidth'].includes(key)&&value<p.lineWidth)value=p.lineWidth;
 const cause=label+'は'+min+'〜'+max+(integer?'の整数':'')+'で入力します。';
 const advice=one(key,cause,label+'を'+value+'にする',value);
 if(key==='layerHeight'){
  const gap=nearestGap(p.topGap,value);
  if(!Number.isFinite(p.topGap)||Math.abs(gap-p.topGap)>.000001){
   advice.changes.topGap=gap;
   advice.action='積層 '+value+' mm・すき間 '+gap+' mm にする';
  }
 }
 return advice;
}

export function parameterAdvice(p){
 const w=p.lineWidth,h=p.layerHeight;
 if(!Number.isFinite(w)||w<.2||w>1)return field('lineWidth','スライサーで使う線幅を0.2〜1 mmで入力してください。');
 const t=p.fitLineWidth?round(w*p.wallLines):p.wallThickness;
 if(p.contactLines){
  const changes={};
  if(p.topContactLines!==false){
   if(p.interfaceLineWidth<w)changes.interfaceLineWidth=w;
   if(p.topContactRim&&p.topContactRimWidth<w)changes.topContactRimWidth=w;
  }
  if(p.bottomContactLines!==false&&p.bottomInterfaceLineWidth<w)changes.bottomInterfaceLineWidth=w;
  const [key]=Object.keys(changes);
  if(key){
   const areas=['接触面'];
   if(p.snapEnd&&p.snapEnd!=='off'&&p.snapWidth<w&&t>w+.001){
    areas.push('くびれ');changes.snapWidth=w;
   }
   if(p.perforate&&p.perforationWidth<w){
    areas.push('ミシン目');changes.perforationWidth=w;
   }
   return {key,cause:areas.join('・')+'に印刷の線幅より細い部分があります。',action:'細い部分を '+w+' mm にそろえる',changes};
  }
 }
 if((p.fallbackPosts||p.fillGaps)&&p.fallbackDiameter<w)
  return one('fallbackDiameter','補完用の柱が印刷の線幅より細くなっています。','柱径を '+w+' mm にする',w);
 if(p.fitLineWidth&&(t<.4||t>2)){
  const n=clamp(p.wallLines,Math.ceil(.4/w),Math.floor(2/w));
  return one('wallLines','線幅と線数から計算したリブの厚みが0.4〜2 mmの範囲外です。','線数を '+n+' 本にする',n);
 }
 if(t>=p.wallPitch)return one('wallPitch','リブの厚みが間隔以上だと、隣のリブと重なります。','リブ間隔を 3 mm にする',3);
 if(Number.isFinite(h)&&h>=.06&&h<=.4&&Number.isFinite(p.topGap)){
  const gap=nearestGap(p.topGap,h);
  if(Math.abs(p.topGap-gap)>h*1e-5)
   return one('topGap','上側のすき間は積層ピッチ '+h+' mm の整数倍にします。','すき間を '+gap+' mm にする',gap);
 }
 if(p.mode==='face'&&!p.faces?.length)
  return one('mode','支える下面が選ばれていません。自動で探すか、画面で下面を選べます。','自動で探す','auto');
 if(p.firstLayerLink){
  const b=p.firstLayerWidth;
  if(b<2*w){
   const width=round(Math.max(2*w,p.firstLayerNeck?p.firstLayerNeckWidth+w:0));
   const advice=one('firstLayerWidth','連結帯には印刷線2本分の幅が必要です。本体側の接続部よりも広くします。','帯幅を '+width+' mm にする',width);
   if(width>=p.firstLayerPitch||width>16){
    advice.changes={firstLayerWidth:4,firstLayerNeckWidth:round(2*w)};
    advice.action='帯幅を 4 mm・本体側を '+round(2*w)+' mm にする';
   }
   return advice;
  }
  if(b>=p.firstLayerPitch){
   const pitch=Math.max(5,Math.ceil(b+1));
   return one('firstLayerPitch','帯の間隔が帯幅以下だと、隣の帯と重なります。','間隔を '+pitch+' mm にする',pitch);
  }
  if(p.firstLayerNeck&&(p.firstLayerNeckWidth<w||p.firstLayerNeckWidth>=b)){
   const width=round(clamp(1.2,w,b/2));
   return one('firstLayerNeckWidth','本体側に残す幅は線幅 '+w+' mm 以上、帯幅 '+b+' mm 未満にします。','本体側を '+width+' mm にする',width);
  }
 }
 if(p.perforate&&p.perforationWidth<w)
  return one('perforationWidth','ミシン目の穴が印刷の線幅より細くなっています。','穴幅を '+w+' mm にする',w);
 if(p.snapEnd&&p.snapEnd!=='off'&&(p.snapWidth<w-.000001||p.snapWidth>=t-.001)){
  if(t<=w+.001){
   const width=round(2*w);
   return {key:p.fitLineWidth?'wallLines':'wallThickness',cause:'リブが薄く、くびれに線幅1本分を残せません。',
    action:'リブを2本分・くびれを1本分にする',changes:{...(p.fitLineWidth?{wallLines:2}:{wallThickness:width}),snapWidth:w,
     ...(p.wallPitch<=width?{wallPitch:3}:{})}};
  }
  return one('snapWidth','くびれの厚みは線幅 '+w+' mm 以上、リブ厚 '+t+' mm 未満にします。','くびれを '+w+' mm にする',w);
 }
 return null;
}



// Prefer structured hints from the kernel over guessing from error text.
// Never erase face overrides, protected regions or manually positioned ribs.
export function placementAdvice(p,error){
 const hint=error?.supportAdjustmentHints?.[0],message=error?.message??'';
 if(hint?.selection&&p.faceOverrides?.some(row=>sameSupportFace(row.selection,hint.selection)))
  return field('support-coverage','この下面には個別の指定があります。「支えの範囲・下面ごとの設定」で確認してください。');
 switch(hint?.kind){
  case 'base-blocked':if(p.baseMode==='bed')
   return one('baseMode','真下の部品が、ベッドから伸ばすリブを遮っています。','モデルの上からも支える','bedOrModel');
   break;
  case 'skin-clearance':
  case 'skin-anchor':
  case 'contact-split':{
   const upper=(hint.role??hint.roles?.[0])!=='lower',label=upper?'上面':'底面',key=upper?'roofLayers':'bottomSkinLayers';
   const n=p[key];
   if(hint.kind==='contact-split'&&n===1)
    return one(key,'接触面の溝が薄皮を貫通して支えが分かれます。',label+'の薄皮を2層にする',2);
   if(hint.kind==='skin-clearance'&&n>1){
    const layers=Number.isFinite(hint.available)?Math.min(n-1,Math.floor((hint.available+1e-6)/p.layerHeight)):n-1;
    if(layers>0)return one(key,label+'の薄皮が厚く、支える面までの空間に収まりません。',label+'を '+layers+' 層で試す',layers);
   }
   if(hint.kind==='skin-anchor'&&upper&&p.wallPitch>3)
    return one('wallPitch','上面の薄皮を支えるリブが足りません。間隔を縮めると本数が増えます。','間隔を '+Math.max(3,Math.floor(p.wallPitch*.7))+' mm で試す',Math.max(3,Math.floor(p.wallPitch*.7)));
   return field(upper?'wallRoof':'wallBottomSkin',label+'の薄皮に必要な空間や支えを確認してください。');
  }
  case 'no-width':return field('sideGap','リブと側壁の間に指定したすき間を残せません。横すき間を小さくするか、支える面を変えてください。');
  case 'exterior-only':return one('skipSmallExterior','支えられる場所がすべて小さな張り出しとして省かれました。','小さな張り出しも支える',false);
  case 'window-split':return one('wallWindows','窓抜きでリブが分断されます。','窓抜きをオフにする',false);
  case 'tie-limit':
  case 'rib-limit':
  case 'roof-seams':
  case 'bottom-seams':{
   const [key,name,max]={
    'tie-limit':['tieInterval','横つなぎ',60],'rib-limit':['wallPitch','リブ',15],
    'roof-seams':['roofSectionLength','上面の分割線',60],'bottom-seams':['bottomSectionLength','底面の分割線',60]
   }[hint.kind];
   const value=Math.min(max,Math.ceil(p[key]*1.5)),cause=name+'の数が上限を超えています。間隔を広げるか、対象面を絞ってください。';
   return value>p[key]?one(key,cause,'間隔を '+value+' mm で試す',value):field('mode',cause);
  }
 }
 if(p.mode==='face'&&/選んだ面|選んだ下面|面を選|下を向い/.test(message))
  return field('pick','支えたい下面を選び直してください。面の中央をクリックすると選びやすくなります。');
 if(p.limitSlope&&/条件|角度/.test(message))
  return one('limitSlope','支える面が角度の指定から外れています。','角度の絞り込みを外す',false);
 if(/横すき間/.test(message))return field('sideGap','側壁との横すき間を見直してください。');
 if(/下面|下向きの面/.test(message)){
  if(!p.followSurfaces)return one('followSurfaces','水平な下面だけでは支えを置けません。','斜面・曲面も含める',true);
  return field('target','支えられる下面がある部品を選び、必要なら「配置する範囲」で下面を指定してください。');
 }
 return null;
}
