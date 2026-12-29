export const B4=Object.freeze({width:6.20,head:7.20,length:16.86,thickness:4.48,slot:2.14});
const tail={width:6.74,height:4.98,r:.50,depth:8.77,entry:[7.28,5.35,.50,.52],catch:[7.49,.50,5.73,8.77]};
const mask={width:6.57,height:4.96,r:.51,depth:8.98,entry:[7.18,5.34,.60,.50],catch:[7.52,.53,5.86,8.26]};
const fleece={width:6.88,height:5.06,r:.55,depth:8.93,entry:[7.17,5.36,.60,.50],catch:[7.52,.57,5.95,8.30]};

export function b4Settings({keyFit='tail',keyAxis='long',keyAdjustment=0}={}){
 if(!['tail','mask'].includes(keyFit))throw Error('B4のはめ合いを選択してください');
 if(!['long','short'].includes(keyAxis))throw Error('B4の幅方向を選択してください');
 if(!Number.isFinite(keyAdjustment)||keyAdjustment<-.05||keyAdjustment>.10)throw Error('B4の穴幅補正は片側 −0.05〜+0.10 mmです');
 const sockets=(keyFit==='tail'?[tail,tail]:[mask,fleece]).map(s=>{
  // Narrowing the throat must not move its corner into the sloping barb.
  const [width,r,from,to]=s.catch;
  const start=s===mask?from+Math.min(0,keyAdjustment)*1.94:from;
  return {...s,width:+(s.width+2*keyAdjustment).toFixed(5),entry:[...s.entry],catch:[width,r,start,to]};
 });
 const radius=(w,h,r)=>Math.hypot(w/2-r,h/2-r)+r;
 const envelope=Math.max(...sockets.flatMap(s=>[radius(...s.entry),radius(s.catch[0],s.height,s.catch[1])]));
 return {...B4,fit:keyFit,axis:keyAxis,adjustment:keyAdjustment,sockets,envelope};
}
