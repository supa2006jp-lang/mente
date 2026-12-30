export const mountNames={hat:'帽子',earL:'左耳',earR:'右耳',tail:'しっぽ',prop:'手の小物',face:'表情',shirt:'服',pack:'リュック'};
export const mountGroup=k=>k==='earL'||k==='earR'?'ears':k==='flankR'||k==='flankL'?'shirt':k;
export function fitOf(k,id){
 const local=k.fits?.[id];
 return {pin:local?.pin??k.pin,depth:local?.depth??k.depth,gap:local?.gap??k.gap};
}
export function checkFit(v){
 if(!v||![v.pin,v.depth,v.gap].every(Number.isFinite)||v.pin<2||v.pin>6||v.depth<1.5||v.depth>7||v.gap<.05||v.gap>.6)
  throw Error('軸径は2〜6、長さは1.5〜7、片側すき間は0.05〜0.6 mmです。');
}
export function checkOverrides(k){
 if(k.fits==null)return;
 if(typeof k.fits!=='object'||Array.isArray(k.fits))throw Error('部位ごとの数値を確認してください。');
 for(const [id,values] of Object.entries(k.fits)){
  const keyed=Object.hasOwn(mountNames,id);
  if(!(keyed?k.parts.includes(mountGroup(id)):k.inlays.some(n=>id==='ink'+n))||!values||Array.isArray(values)||typeof values!=='object'||
   Object.keys(values).some(v=>!(v==='gap'||keyed&&(v==='pin'||v==='depth'))||!Number.isFinite(values[v])))
   throw Error('選択した部位の軸径、長さ、片側すき間を確認してください。');
  try{checkFit(fitOf(k,id));}catch(e){throw Error((mountNames[id]||'はめ込み')+'　'+e.message);}
 }
}
// The middle gap follows the chosen value whenever two steps fit on both sides.
// Shift the range, never repeat a socket at the minimum or maximum gap.
export function fitSteps(k){
 checkFit(k);
 const first=Math.min(.4,Math.max(.05,k.gap-.1));
 return Array.from({length:5},(_,i)=>+(first+i*.05).toFixed(5));
}
