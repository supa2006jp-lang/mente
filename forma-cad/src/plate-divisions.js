import {printBed} from './print-layout.js';

const orderings=[[0,1,2],[1,0,2],[0,2,1],[2,0,1],[1,2,0],[2,1,0]];
const positive=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
export function divisionGrid(bounds,{bed,margin=3,joint='none',depth=4,clearance=.2,diameter=3,width=9,orient=true}){
 const [low,high]=bounds,span=low.map((a,i)=>high[i]-a);
 if(span.length!==3||span.some(n=>!positive(n,1e-5,200000)))throw Error('分割する立体を確認してください。');
 if(!positive(margin,0,20)||!['none','pin','dovetail'].includes(joint)||!positive(clearance,.02,2)||
   !positive(diameter,1,30)||!positive(depth,.5,50)||!positive(width,1,100))throw Error('プレートの余白、接合寸法、すき間を確認してください。');
 const available=printBed(bed).map((v,i)=>v-(i===2?0:2*margin));
 const allowance=joint==='none'?0:depth;
 const options=[];
 for(const order of orderings){
  if(!orient&&order[2]!==2)continue;
  const cap=span.map((_,i)=>available[order.indexOf(i)]);
  if(cap.some((v,i)=>v<=0||v<=allowance+.001&&span[i]>v))continue;
  const cuts=[],counts=[];
  for(const [k,len] of span.entries()){
   // All nonterminal pieces have a projection on the positive side. The
   // final piece has no projection and may occupy the entire bed width.
   const count=len<=cap[k]+1e-6?1:Math.max(2,Math.ceil((len-allowance-1e-6)/(cap[k]-allowance)));
   if(!Number.isFinite(count)||count>100){counts.push(101);break;}
   const step=Math.min(len/count,cap[k]-allowance);
   counts.push(count);
   cuts.push(Array.from({length:count-1},(_,i)=>low[k]+step*(i+1)));
  }
  const count=counts.reduce((p,v)=>p*v,1);
  if(count>100)continue;
  const height=span[order[2]]/counts[order[2]];
  const joints=counts.reduce((sum,n)=>sum+count/n*(n-1),0);
  options.push({counts,cuts,count,joints,height,orientation:'xyz'[order[2]]+'+'});
 }
 // Prefer a flat build and the original Z direction on ties.
 options.sort((a,b)=>a.count-b.count||a.joints-b.joints||a.height-b.height);
 if(!options.length)throw Error('100分割以内に収まりません。プレート寸法か接合の深さを見直してください。');
 return options[0];
}
export function cellsOf(grid,limits){
 const cells=[];
 const edges=grid.cuts.map((c,i)=>[limits[0][i]-1,...c,limits[1][i]+1]);
 for(let z=0;z<grid.counts[2];z++)for(let y=0;y<grid.counts[1];y++)for(let x=0;x<grid.counts[0];x++){
  const index=[x,y,z],lo=index.map((j,k)=>edges[k][j]),hi=index.map((j,k)=>edges[k][j+1]);
  cells.push({index,lo,hi});
 }
 return cells;
}
