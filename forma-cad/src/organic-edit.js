// All edits are baked into ordinary world-space point and ellipsoid rows.
// The kernel, saved features and MCP clients can use these rows unchanged.
export const rounded=x=>Math.round(x*1000)/1000;
export const limit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function firstHandle(s){
 return s.points.length?{kind:'points',i:Math.floor((s.points.length-1)/2)}:s.blobs.length?{kind:'blobs',i:0}:null;
}
export function currentRow(s,h){return h&&s[h.kind]?.[h.i];}
const reflect=([x,...r])=>[-x,...r];
const centered=pts=>pts.every(p=>!p[0]);
const same=(a,b)=>a.every((v,j)=>v===b[j]);
function matching(blobs,i){
 const row=blobs[i];
 return row[0]===0?i:blobs.findIndex(b=>same(b,reflect(row)));
}
export function partner(s,{kind,i}){
 if(!s.symmetric)return -1;
 if(kind==='blobs')return matching(s.blobs,i);
 return centered(s.points)?i:s.points.length-1-i;
}
export function symmetry(s,selected,enabled){
 if(!enabled){s.symmetric=false;return;}
 const pts=s.points.map(p=>p.slice()),blobs=s.blobs.map(b=>b.slice());
 if(!centered(pts)){
  const last=pts.length-1,fromRight=selected?.kind==='points'&&selected.i>last/2;
  const sign=Math.sign(pts[fromRight?last:0][0])||(fromRight?1:-1);
  for(let i=0;i<=last/2;i++){
   const j=fromRight?last-i:i;
   const p=pts[j];
   p[0]=i*2===last?0:sign*Math.max(.05,Math.abs(p[0]));
   pts[last-j]=reflect(p);
  }
 }
 for(let i=0;i<s.blobs.length;i++)if(matching(blobs,i)<0)blobs.push(reflect(blobs[i]));
 if(blobs.length>20)throw Error('左右の楕円体が合計20個を超えます。数を減らしてください。');
 s.points=pts;s.blobs=blobs;s.symmetric=true;
}
export function changeRow(s,h,next){
 const list=s[h.kind],mate=partner(s,h);
 const row=next.map((v,k)=>Number.isFinite(v)?rounded(k<3?limit(v,-10000,10000):limit(v,.2,2000)):v);
 if(mate===h.i)row[0]=0;
 else if(mate>=0&&Math.abs(row[0])<.025)row[0]=list[h.i][0]<0?-.025:.025;
 list[h.i]=row;
 if(mate>=0&&mate!==h.i)list[mate]=reflect(row);
}
export function resized(row,diameter){
 const next=row.slice();
 if(row.length===4)next[3]=limit(diameter,.2,2000);
 else{
  const r=row.slice(3),k=limit(diameter/row[3],.2/Math.min(...r),2000/Math.max(...r));
  for(let i=3;i<6;i++)next[i]*=k;
 }
 return next;
}
export function insertAt(s,index,point){
 const pts=s.points,other=pts.length-index,p=point.map(rounded);
 const paired=s.symmetric&&!centered(pts);
 const atCenter=paired&&index===other&&Math.abs(p[0])<.02;
 const both=paired&&!atCenter;
 if(pts.length+(both?2:1)>32)throw Error('制御点は左右を合わせて32点までです。');
 if(s.symmetric&&!both)p[0]=0;
 let i=index;
 if(both&&index===other){
  const reverse=Math.sign(p[0])!==Math.sign(pts[index-1][0]);
  pts.splice(index,0,...(reverse?[reflect(p),p]:[p,reflect(p)]));if(reverse)i++;
 }else{
  pts.splice(index,0,p);
  if(both){
   pts.splice(other+(other>index?1:0),0,reflect(p));
   if(other<index)i++;
  }
 }
 return {kind:'points',i};
}
export function extend(s,start=false){
 const pts=s.points;
 if(!pts.length){
  s.points=[[-10,0,8,12],[10,0,8,12]];return {kind:'points',i:1};
 }
 const a=pts[start?0:pts.length-1],b=pts[start?1:pts.length-2];
 const v=a.slice(0,3).map((x,i)=>x-b[i]),len=Math.hypot(...v)||1;
 return insertAt(s,start?0:pts.length,[...v.map((x,i)=>a[i]+x*limit(len,4,20)/len),a[3]]);
}
export function addBlob(s,selection){
 const p=currentRow(s,selection)||s.points.at(-1)||s.blobs.at(-1)||[0,0,8,14];
 const d=Math.max(p[3],2),x=rounded(p[0]+(selection?.kind==='blobs'?d*.4:0));
 const b=[x,p[1],p[2],d,d,d];
 const pair=s.symmetric&&x!==0;
 if(s.blobs.length+(pair?2:1)>20)throw Error('楕円体は合計20個までです。');
 const i=s.blobs.length;
 s.blobs.push(b);if(pair)s.blobs.push(reflect(b));
 return {kind:'blobs',i};
}
export function erase(s,h){
 if(!currentRow(s,h))return h;
 const a=s[h.kind],indices=[...new Set([h.i,partner(s,h)])].filter(i=>i>=0).sort((a,b)=>b-a);
 const left=a.length-indices.length;
 if((h.kind==='points'&&left<2)||(h.kind==='blobs'&&!left&&!s.points.length&&!s.equations))
  throw Error(h.kind==='points'?'中心線には2点以上必要です。':'最後の楕円体は残してください。');
 for(const i of indices)a.splice(i,1);
 return a.length?{kind:h.kind,i:Math.min(a.length-1,h.i)}:firstHandle(s);
}
// Projection on the actual sampled curve. Retain the interpolated z and diameter.
export function hitSpan(path,screen,count,x,y){
 let best=null;
 for(let i=1;i<screen.length;i++){
  const [a,b]=screen[i-1],dx=screen[i][0]-a,dy=screen[i][1]-b;
  const t=limit(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1),0,1);
  const distance=Math.hypot(x-a-t*dx,y-b-t*dy);
  if(!best||distance<best.distance){
   const k=(i-1+t)*(count-1)/(screen.length-1);
   best={distance,index:limit(Math.floor(k)+1,1,count-1),row:path[i-1].map((v,j)=>v+(path[i][j]-v)*t)};
  }
 }
 return best;
}
// Allocate the limited number of nodes to the largest deviations first.
export function strokePoints(rows,diameter,tolerance,mirror){
 let input=[];
 for(const r of rows){
  const v=r.slice(0,3).map(rounded);
  if(!input.length||Math.hypot(...v.map((x,j)=>x-input.at(-1)[j]))>Math.max(.02,tolerance*.32))input.push(v);
 }
 if(input.length<2)throw Error('少し長い線を描いてください。');
 if(mirror){
  // One side of the stroke is the source. If drawn across the plane,
  // keep the half that reaches furthest and start it on the centre axis.
  const far=input.reduce((p,v)=>Math.abs(v[0])>Math.abs(p[0])?v:p);
  const sign=Math.sign(far[0]);
  if(!sign||Math.abs(far[0])<.06)throw Error('中央の線から左右どちらかへ描いてください。');
  input=input.filter(v=>v[0]*sign>.025);
  if(!input.length)throw Error('中央から外側へ描いてください。');
  if(Math.abs(input[0][0])>Math.abs(input.at(-1)[0]))input.reverse();
  if(Math.abs(input[0][0])<tolerance&&input.length>1)input[0][0]=0;
  else input.unshift([0,...input[0].slice(1)]);
 }
 const keep=[0,input.length-1];
 while(keep.length<(mirror?16:32)){
  let score=tolerance,where=-1,id=-1;
  for(let k=1;k<keep.length;k++){
   const a=input[keep[k-1]],b=input[keep[k]],d=b.map((x,j)=>x-a[j]);
   const len=d.reduce((n,v)=>n+v*v,0)||1;
   for(let j=keep[k-1]+1;j<keep[k];j++){
    const v=input[j].map((x,i)=>x-a[i]),t=limit(v.reduce((n,x,i)=>n+x*d[i],0)/len,0,1);
    const dist=Math.hypot(...v.map((x,i)=>x-d[i]*t));
    if(dist>score){score=dist;where=k;id=j;}
   }
  }
  if(where<0)break;
  keep.splice(where,0,id);
 }
 const result=keep.map(i=>[...input[i],diameter]);
 if(Math.hypot(...result[0].slice(0,3).map((x,i)=>x-result.at(-1)[i]))<.01&&result.length<3)
  throw Error('線の始点と終点を離してください。');
 return mirror?[...result.slice(1).reverse().map(reflect),...result]:result;
}
