// All dimensions are per side. An omitted option leaves the old profile intact.
export const fitKeys=['entryChamfer','entrySide','playPadHeight','frontRidge'];
export function entrySettings(p,fit,hinged=false){
 const c=p.entryChamfer===undefined?0:p.entryChamfer;
 const h=p.playPadHeight===undefined?0:p.playPadHeight;
 const side=p.entrySide===undefined?'both':p.entrySide;
 if(!['both','body','lid'].includes(side))throw Error('面取りする側を選んでください。');
 if(!Number.isFinite(c)||c<0)throw Error('面取り量を正の数値で指定してください。');
 if(!Number.isFinite(h)||h<0||h>=p.clearance-1e-6)
  throw Error('突起の出幅は差し込みのすき間（'+p.clearance+' mm）より小さくしてください。');
 if(p.frontRidge!==undefined&&(typeof p.frontRidge!=='boolean'||p.frontRidge&&!hinged))
  throw Error('ヒンジ側の山を省く設定はヒンジ接合の被せ蓋で使えます。');
 const body=c&&side!=='lid'?c:0,lid=c&&side!=='body'?c:0;
 const neck=p.bodyWall-p.lidWall-p.clearance;
 const limit=(name,value,wall,span)=>{
  if(!value)return;
  const max=Math.max(0,Math.floor((Math.min(wall-1.2,span-.05)+1e-7)*100)/100);
  if(value>max+1e-7)throw Error(name+'の面取りが大きすぎます。'+(max?'C'+max+' mm 以下にしてください。':'肉厚や差し込み高さを増やしてください。'));
 };
 const rootRoom=p.insertion/2-fit.top,grooveRoom=p.insertion/2-fit.grooveBottom;
 limit('本体',body,neck,rootRoom);
 limit('蓋',lid,p.lidWall,grooveRoom);
 // Keep the flat bearing surface above the mouth bevel and below both
 // triangles. A ramp lets the lip ride onto each pad during insertion.
 const end=Math.min(1.8,Math.min(p.insertion/2-fit.bottom,grooveRoom)-.08),land=end-Math.max(.28,h);
 if(h&&land-lid<.25-1e-7)throw Error('突起を置く直線部分が不足します。蓋の面取りや山の幅を小さくするか、差し込み高さを増やしてください。');
 return {body,lid,pad:h?{height:h,gap:p.clearance-h,land,end}:null};
}
