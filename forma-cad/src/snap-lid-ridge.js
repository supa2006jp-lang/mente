// Dimensions along the insertion axis are referenced to the bead peak.
// The upper ramp is encountered first when the lid is pushed on.
export const ridgeOptions=['ridgeWidth','grooveDepth','grooveWidth','grooveTop','closeAngle','openAngle','ridgeRadius','targetRetention'];
export const placementOptions=['ridgeLayout','ridgeDirection','ridgeReach'];
const run=(height,degrees)=>height/Math.tan(degrees*Math.PI/180);
// The requested engagement is measured at the real, rounded crest. For a
// given width the rounding loss itself changes with the nominal height.
export function resolveRidge(p){
 if(p.targetRetention===undefined)return p;
 const goal=p.clearance+p.targetRetention,r=p.ridgeRadius??0;
 if(!(goal>0&&Number.isFinite(goal)&&Number.isFinite(r)))return p;
 let ridge=goal;
 if(r>0){
  if(p.closeAngle!==undefined&&p.openAngle!==undefined){
   // Fixed flank angles give a constant radial loss.
   ridge+=profile({...p,ridge:goal}).tip.loss;
  }else{
   const half=p.ridgeWidth/2;
   // With a narrow fixed root, stop at the last height whose tangent
   // points can fit on the flanks. Never pick a second, unphysical root.
   let lo=goal,hi=r>half?Math.min(1000,half*half/Math.sqrt(r*r-half*half)):1000;
   for(let i=0;i<52;i++){
    const h=(lo+hi)/2,w=p.ridgeWidth===undefined?h+.15:half;
    if(h-r*(Math.hypot(1,h/w)-1)<goal)lo=h;else hi=h;
   }
   ridge=hi;
  }
 }
 return Number.isFinite(ridge)?{...p,ridge:Number(ridge.toFixed(10))}:p;
}
export function ridgeDimensions(p){return profile(resolveRidge(p));}
function profile(p){
 const {ridge:height,clearance}=p;
 const half=(p.ridgeWidth??2*(height+.15))/2;
 const top=p.closeAngle===undefined?half:run(height,p.closeAngle);
 const bottom=p.openAngle===undefined?half:run(height,p.openAngle);
 const width=top+bottom,grooveDepth=p.grooveDepth??height;
 const grooveTop=p.grooveWidth===undefined?top+clearance:p.grooveTop??p.grooveWidth/2;
 const grooveBottom=p.grooveWidth===undefined?bottom+clearance:p.grooveWidth-grooveTop;
 const grooveWidth=p.grooveWidth??width+2*clearance;
 // Centre of the arc tangent to the two flanks, measured from the
 // original peak. Unequal slopes also move the outermost point axially.
 const radius=p.ridgeRadius??0,ta=height/top,tb=height/bottom;
 const sa=Math.hypot(1,ta),sb=Math.hypot(1,tb);
 const shift=(sb-sa)/(ta+tb),offset=radius*shift;
 const loss=radius*((tb*sa+ta*sb)/(ta+tb)-1);
 const limit=Math.min(top/(shift+ta/sa),bottom/(tb/sb-shift));
 const actual=height-loss,retention=actual-clearance;
 const grooveAtPeak=grooveDepth*(1-Math.abs(offset)/(offset>0?grooveTop:grooveBottom));
 const tipGap=grooveAtPeak===actual?clearance:grooveAtPeak-retention;
 return {height:actual,width,grooveDepth,grooveWidth,retention,tipGap,top,bottom,grooveTop,grooveBottom,
  ...(radius?{tip:{radius,offset,loss,limit}}:{})};
}

export function checkRidgeFit(p){
 const d=ridgeDimensions(p);
 if(p.targetRetention!==undefined){
  if(!Number.isFinite(p.targetRetention)||p.targetRetention<.01||p.targetRetention>1000)
   throw Error('目標の掛かり量は0.01〜1000 mmで指定してください。');
  if(!Number.isFinite(d.retention)||Math.abs(d.retention-p.targetRetention)>1e-7)
   throw Error('目標の掛かり量を保てません。山の根元幅を広げるか、山先のRを小さくしてください。');
 }
 const {height,grooveDepth,retention,tipGap,top,bottom,grooveTop,grooveBottom}=d;
 if((p.grooveDepth===undefined)!==(p.grooveWidth===undefined)||p.grooveTop!==undefined&&p.grooveWidth===undefined)
  throw Error('固定する溝の深さと幅を両方指定してください。');
 if((p.closeAngle===undefined)!==(p.openAngle===undefined)||p.closeAngle!==undefined&&
   (p.ridgeWidth!==undefined||![p.closeAngle,p.openAngle].every(v=>Number.isFinite(v)&&v>=5&&v<=80)))
  throw Error('閉める側と開ける側をそれぞれ5〜80°で指定してください。山の根元幅は角度から計算します。');
 for(const key of ridgeOptions){
  if(p[key]!==undefined&&(!Number.isFinite(p[key])||p[key]<=0))throw Error('山の根元幅と溝の寸法を確認してください。');
 }
 if(d.tip){
  const max=Math.floor((d.tip.limit-1e-5)*100)/100;
  if(d.tip.radius<.01||d.tip.radius>=d.tip.limit-1e-5)
   throw Error('山先のRが斜面に収まりません。'+(max>=.01?'R0.01〜'+max.toFixed(2)+' mmで指定してください。':'山の根元幅を広げてください。'));
  if(retention<=1e-5)throw Error('丸めると山の掛かりがなくなります。山先のRか差し込みのすき間を小さくしてください。');
 }
 if(retention<=0)throw Error('本体の山の高さは差し込みのすき間より大きくしてください。');
 if(tipGap<=1e-5||grooveDepth-height+p.clearance<=1e-5)throw Error('山の先端が固定した溝の底に当たります。山の高さを下げるか、溝の固定を解除してください。');
 for(const [span,groove] of [[top,grooveTop],[bottom,grooveBottom]]){
  if(!(groove>0))throw Error('溝の上下の幅を確認してください。');
  if(span>groove&&p.clearance-height*(1-groove/span)<=1e-5)
   throw Error('山の斜面が固定した溝の縁に当たります。溝を広げるか、溝の固定を解除してください。');
  if(Math.max(span,groove)>=p.insertion/2-.1-1e-8)
   throw Error('山と溝が収まりません。角度を大きくするか、根元幅を狭めるか、差し込み高さを増やしてください。');
 }
 if(p.lidWall-grooveDepth<1.2-1e-6)throw Error('溝の外側に1.2 mm以上の肉厚が必要です。溝を浅くするか蓋の壁厚を増やしてください。');
 return d;
}

export function checkPlacement(p){
 const mode=p.ridgeLayout??'all';
 if(!['all','corners','opposite','face'].includes(mode))throw Error('固定山の配置を選んでください。');
 if(p.ridgeDirection!==undefined&&(!Number.isFinite(p.ridgeDirection)||Math.abs(p.ridgeDirection)>360))
  throw Error('固定する面の方向を−360〜360°で指定してください。');
 if(p.ridgeReach!==undefined&&(!Number.isFinite(p.ridgeReach)||p.ridgeReach<1||p.ridgeReach>1000))
  throw Error('角から伸ばす長さは1〜1000 mmで指定してください。');
 if(mode!=='all'&&p.frontRidge)throw Error('ヒンジ側の山を省く設定と部分配置は同時に使えません。');
 return mode;
}
