import {planeOf} from './organic-shapes.js';

// Left and right always refer to the front view. Keep the modifier separate
// from the neutral rig so pose changes do not discard a single-side adjustment.
export const partIndex=x=>x<0?0:1;
export const sideIndex=side=>side==='left'?0:1;
export function splitAllowed(s,id){
 if(!['eyes','ears','arms','legs'].includes(id)||s.locks?.length||s.targets?.length||
    s.articulations?.length||s.joint||s.equations)return false;
 const {n,offset}=planeOf(s);
 return Math.abs(n[0])>.99999&&Math.abs(offset)<1e-6;
}
export function sideRatio(s,id,i){
 return s.limbRatios?.[id]?.[i]??s.proportions?.[id]??100;
}
export function sideOfLimb(s,n){
 const i=s.branches[n].twinOf??n;
 if(s.figureGuide==='stance')return ['arms','legs'][i];
 if(s.figureGuide==='cub')return ['legs','legs','arms'][i];
}
// Resolve lengths on the posed paths, after mirroring and before attaching
// surface layers. Scaling is about the shoulder/hip, never the model origin.
export function applySideLengths(s,tracks,ellipsoids){
 if(!s.limbRatios)return 0;
 let lower=0;
 if(s.articulations?.length)throw Error('関節を付ける前に、腕・脚の長さを「左右をそろえる」で戻してください。');
 for(const [key,pair] of Object.entries(s.limbRatios)){
  if(!['arms','legs'].includes(key)||!Array.isArray(pair)||pair.length!==2||!pair.every(x=>Number.isFinite(x)&&x>=60&&x<=150))
   throw Error('左右の長さは60〜150%で指定してください。');
 }
 const doll=s.figureGuide==='stance';
 for(const tr of tracks){
  const n=Number(tr.key.slice(3).replace(/m$/,'')),id=sideOfLimb(s,n);
  if(!s.limbRatios[id])continue;
  const p=tr.path,base=p[0],tip=p.at(-1);
  const i=partIndex(base[0]||p[1]?.[0]||tip[0]);
  const ratio=sideRatio(s,id,i)/(s.proportions?.[id]??100);
  if(ratio===1)continue;
  const pivot=doll?s.branches[n].points[1].slice(0,3):base.slice(0,3);
  if(tr.key.endsWith('m'))pivot[0]*=-1;
  const joint=doll?Math.round((p.length-1)/(s.branches[n].points.length-1)):0;
  const shift=tip.slice(0,3).map((x,j)=>(x-pivot[j])*(ratio-1));
  for(let k=joint+1;k<p.length;k++){
   const row=p[k];
   for(let j=0;j<3;j++)row[j]=pivot[j]+(row[j]-pivot[j])*ratio;
  }
  if(id==='legs')lower=Math.min(lower,shift[2]);
  if(doll&&id==='legs'){
   const foot=ellipsoids[i===1?5:6];if(foot)for(let j=0;j<3;j++)foot[j]+=shift[j];
  }
 }
 return lower;
}
