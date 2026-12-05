import {ribHeightLocked} from './rib-height-locks.js';
const round=n=>Number(n.toFixed(6));

// Keep both ends and every pinned contact exact. Fill each interval with the
// fewest evenly spaced contacts that stay within the requested maximum pitch.
export function spacedRibColumn(column,p,pitch){
 if(!Number.isFinite(pitch)||pitch<3.5||pitch>2000)throw Error('間隔は3.5～2000 mmで指定してください。');
 const sorted=[...column].sort((a,b)=>a.localHeight-b.localHeight);
 if(sorted.length<2)throw Error('間隔を変更するには2本以上の列を選んでください。');
 const anchors=sorted.filter((c,i)=>i===0||i===sorted.length-1||ribHeightLocked(p,c));
 const layer=p.sizing==='print'?p.layerHeight:0,heights=[anchors[0].localHeight];
 for(let i=1;i<anchors.length;i++){
  const lo=anchors[i-1].localHeight,hi=anchors[i].localHeight,span=hi-lo;
  let found=null;
  for(let n=Math.max(1,Math.ceil(span/pitch-1e-9));n<=Math.floor(span/3.5+1e-9)&&heights.length+n<=264;n++){
   const points=Array.from({length:n+1},(_,j)=>j===0?lo:j===n?hi:round(layer?Math.round((lo+span*j/n)/layer)*layer:lo+span*j/n));
   if(points.slice(1).every((z,j)=>z-points[j]>=3.5-1e-6&&z-points[j]<=pitch+1e-6)){found=points.slice(1);break;}
  }
  if(!found)throw Error('端部・固定位置を保ってこの間隔にできません。間隔を広げてください。');
  heights.push(...found);
 }
 return heights.map(z=>{
  const source=sorted.find(c=>Math.abs(c.localHeight-z)<1e-6)||sorted.reduce((a,b)=>Math.abs(a.localHeight-z)<=Math.abs(b.localHeight-z)?a:b);
  return {...source,localHeight:z,previousHeight:source.localHeight,heightLocked:ribHeightLocked(p,source)&&Math.abs(source.localHeight-z)<1e-6};
 });
}
