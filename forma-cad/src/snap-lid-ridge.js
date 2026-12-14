// Height is radial. Width is the full root-to-root span along the insertion axis.
// Without overrides the two triangular sections are the original paired profile.
export const ridgeOptions=['ridgeWidth','grooveDepth','grooveWidth'];

export function ridgeDimensions(p){
 const {ridge:height,clearance}=p;
 const width=p.ridgeWidth??2*(height+.15);
 const grooveDepth=p.grooveDepth??height,grooveWidth=p.grooveWidth??width+2*clearance;
 const retention=height-clearance;
 const tipGap=grooveDepth===height?clearance:grooveDepth-retention;
 return {height,width,grooveDepth,grooveWidth,retention,tipGap};
}

export function checkRidgeFit(p){
 const d=ridgeDimensions(p);
 const {height,width,grooveDepth,grooveWidth,retention,tipGap}=d;
 if((p.grooveDepth===undefined)!==(p.grooveWidth===undefined))throw Error('固定する溝の深さと幅を両方指定してください。');
 for(const key of ridgeOptions){
  if(p[key]!==undefined&&(!Number.isFinite(p[key])||p[key]<=0))throw Error('山の根元幅と溝の寸法は正の数値で指定してください。');
 }
 if(retention<=0)throw Error('本体の山の高さは差し込みのすき間より大きくしてください。');
 if(tipGap<=1e-5)throw Error('山の先端が固定した溝の底に当たります。山の高さを下げるか、溝の固定を解除してください。');
 // On each half of the profile the gap is piecewise linear. A wide root
 // can hit the lip of the groove even when the tip still has clearance.
 if(width>grooveWidth&&p.clearance-height*(1-grooveWidth/width)<=1e-5)
  throw Error('山の斜面が固定した溝の縁に当たります。山の根元幅を狭めるか、溝の固定を解除してください。');
 if(Math.max(width,grooveWidth)>=p.insertion-.2-1e-8)
  throw Error('山と溝を収めるため、山の根元幅を狭めるか差し込み高さを増やしてください。');
 if(p.lidWall-grooveDepth<1.2-1e-6)
  throw Error('溝の外側に1.2 mm以上の肉厚が必要です。溝を浅くするか蓋の壁厚を増やしてください。');
 return d;
}
