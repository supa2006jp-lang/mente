import {partBounds} from './trial-core.js';

import {basisFor} from './frames.js';

// Pick a likely driver, then leave the choice editable. Internal cuts and
// shell walls outrank the stock outline for an internal measurement.
export function suggestSizeDriver(features,fields,id,axis,mode){
 let best=-Infinity,selected;
 for(const choice of fields){
  const f=features[choice.index],s=f.spec||f,ref=choice.key;
  const relevant=id===choice.id||s.target===id||s.targetBodies?.includes(id)||
   (f.outputs||f.cadResult?.outputs)?.some(o=>o.id===id);
  if(!relevant)continue;
  let score=0;
  if(['thickness','wall','bodyWall','lidWall'].includes(ref)){
   if(mode==='outside'&&s.direction!=='外側')continue;
   score=mode==='skin'?85:53;
  }else if(['width','height','depth','diameter','radius'].includes(ref)){
   const {u,v,n}=basisFor(f.region||f);
   const t=(f.angle||0)*Math.PI/180;
   const x=u.getComponent(axis),y=v.getComponent(axis);
   const weight=ref==='depth'?Math.abs(n.getComponent(axis)):
    ref==='diameter'?Math.hypot(x,y):ref==='radius'?1:ref==='width'?
     Math.abs(x*Math.cos(t)+y*Math.sin(t)):Math.abs(y*Math.cos(t)-x*Math.sin(t));
   if(weight<1e-6)continue;
   const cut=s.operation==='cut'||s.hole;
   score=weight*10+(cut?(mode==='outside'?-5:50):id===choice.id?32:10);
  }else continue;
  if(score>=best){best=score;selected=choice;}
 }
 return selected||fields[0];
}

// Intersect a measurement line with both sides of every triangle. Adjacent
// triangles sharing an edge contribute just one crossing at that coordinate.
export function measureSpan(part,axis,mode='outside',uv=[50,50]){
 if(![0,1,2].includes(axis)||!['inside','outside','skin'].includes(mode)||uv.length!==2||!uv.every(v=>Number.isFinite(v)&&v>0&&v<100))throw Error('測定軸と断面の位置を確認してください。');
 const {min,max}=partBounds(part),u=(axis+1)%3,v=(axis+2)%3;
 const center=min.map((x,i)=>(x+max[i])/2);
 center[u]=min[u]+(max[u]-min[u])*uv[0]/100;
 center[v]=min[v]+(max[v]-min[v])*uv[1]/100;
 let lo=min[axis],hi=max[axis],section=[];
 if(mode!=='outside'){
  const xyz=part.vertices,t=part.triangles,hits=[];
  for(let i=0;i<t.length;i+=3){
   const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3;
   const x=xyz[b+u]-xyz[a+u],y=xyz[b+v]-xyz[a+v],z=xyz[c+u]-xyz[a+u],w=xyz[c+v]-xyz[a+v];
   const det=x*w-y*z;
   if(Math.abs(det)<1e-10)continue;
   const du=center[u]-xyz[a+u],dv=center[v]-xyz[a+v],s=(du*w-dv*z)/det,r=(dv*x-du*y)/det;
   if(s>=-1e-9&&r>=-1e-9&&s+r<=1.000000001)hits.push(xyz[a+axis]*(1-s-r)+xyz[b+axis]*s+xyz[c+axis]*r);
  }
  hits.sort((a,b)=>a-b);
  section=hits.filter((a,i)=>!i||a-hits[i-1]>1e-6);
  if(section.length%2||section.length<(mode==='inside'?4:2))throw Error('測定線が両側の壁を通っていません。測定方向か断面位置を変えてください。');
  if(mode==='skin'){[lo,hi]=section;}
  else{
   let longest=-1;
   for(let i=1;i<section.length-1;i+=2)if(section[i+1]-section[i]>longest){lo=section[i];hi=section[i+1];longest=hi-lo;}
  }
 }
 const at=q=>center.map((x,i)=>i===axis?q:x);
 return {value:hi-lo,a:at(lo),b:at(hi),crossings:section.length};
}

// Use a measured slope, then a secant iteration. A failed or flat probe
// cannot leave a guessed value in the design. Stop when topology changes.
export async function solveTarget(initial,goal,observed,evaluate,{min=.1,max=10000,tolerance=.002}={}){
 if(![initial,goal,observed].every(Number.isFinite)||goal<=0||initial<min||initial>max)throw Error('元の寸法と目標値を確認してください。');
 if(Math.abs(goal-observed)<=tolerance)throw Error('すでに目標の範囲内です。');
 let x=initial,y=observed,delta=Math.max(.05,Math.min(2,x*.025));
 for(let i=0;i<10;i++){
  let trial= i?x+delta: x+delta>max?x-delta:x+delta;
  trial=Number(Math.max(min,Math.min(max,trial)).toFixed(7));
  if(Math.abs(trial-x)<1e-7)break;
  let result;
  try{result=await evaluate(trial,i+1);}
  catch(error){
   if(i||x-delta<min||error.code==='cancelled')throw error;
   trial=x-delta;result=await evaluate(trial,i+1);
  }
  const value=result.value;
  if(!Number.isFinite(value))throw Error('再計算した寸法を測れませんでした。');
  if(Math.abs(value-goal)<=tolerance)return {...result,trial,attempts:i+1};
  const slope=(value-y)/(trial-x);
  if(!Number.isFinite(slope)||Math.abs(slope)<1e-6)throw Error('選んだ寸法では測定値が変わりません。別の工程を選んでください。');
  x=trial;y=value;delta=(goal-y)/slope;
 }
 throw Error('指定範囲では目標値に到達できません。変更する寸法を選び直してください。');
}
