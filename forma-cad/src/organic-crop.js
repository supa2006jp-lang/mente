import {polygon} from './organic-loop.js';
import {lineFrame} from './organic-contour-line.js';
import {simplifyLoop} from './organic-regions.js';

export function cropArea(mesh,view,points,kind='box',depth=100){
 const f=lineFrame(mesh,view);
 let path;
 if(kind==='box'){
  const [x,y]=points[0], [a,b]=points.at(-1);
  path=[[x,y],[a,y],[a,b],[x,b]];
 }else path=simplifyLoop(points,2.5);
 const loop=polygon({kind:'lasso',loop:path.map(p=>f.model(...p))});
 return {loop,view,depth};
}
export function customCut(clip,lower,upper){
 if(!clip||!['front','side'].includes(clip.view)||!Number.isFinite(clip.depth)||clip.depth<1||clip.depth>100)
  throw Error('試し刷りの範囲と奥行きを指定してください。');
 const loop=polygon({kind:'lasso',loop:clip.loop});
 const i=clip.view==='side'?1:0,j=1-i;
 const lo=lower.slice(),hi=upper.slice();
 for(const [idx,axis] of [[0,i],[1,2]]){
  lo[axis]=Math.min(...loop.map(q=>q[idx]));hi[axis]=Math.max(...loop.map(q=>q[idx]));
  if(hi[axis]<=lower[axis]||lo[axis]>=upper[axis]||hi[axis]-lo[axis]<.2)
   throw Error('立体の上をもう少し大きく囲んでください。');
 }
 const d=(upper[j]-lower[j])*clip.depth/100;
 if(i===0){hi[j]=lower[j]+d;lo[j]-=1;if(clip.depth===100)hi[j]++;}
 else{lo[j]=upper[j]-d;hi[j]++;if(clip.depth===100)lo[j]--;}
 return {kind:'custom',view:clip.view,lo,hi,loop};
}
