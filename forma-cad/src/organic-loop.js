const sane=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<100000);
export const turn=([a,b],[c,d],[e,f])=>(c-a)*(f-b)-(d-b)*(e-a);
function crosses(a,b,c,d){
 const x=turn(a,b,c),y=turn(a,b,d),z=turn(c,d,a),w=turn(c,d,b);
 const on=(a,b,c)=>a.every((q,i)=>Math.min(q,b[i])<=c[i]&&c[i]<=Math.max(q,b[i]));
 return x*y<0&&z*w<0||!x&&on(a,b,c)||!y&&on(a,b,d)||!z&&on(c,d,a)||!w&&on(c,d,b);
}
export function polygon(r){
 if(r.kind==='oval')return Array.from({length:36},(_,i)=>{
  const t=i*Math.PI/18;return [Math.cos(t)*r.width/2,Math.sin(t)*r.height/2];
 });
 const p=r.loop;
 if(r.kind!=='lasso'||!Array.isArray(p)||p.length<3||p.length>96||!p.every(q=>sane(q,2)))throw Error('色を付ける部分を囲んでください。');
 let area=0;
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.001)throw Error('境界の点が近すぎます。');
  area+=a[0]*b[1]-a[1]*b[0];
  for(let j=i+2;j<p.length;j++){
   if(!i&&j===p.length-1)continue;
   if(crosses(a,b,p[j],p[(j+1)%p.length]))throw Error('囲む線が交差しています。重ならないように描き直してください。');
  }
 }
 if(Math.abs(area)<.02)throw Error('もう少し大きく囲んでください。');
 return area>0?p:[...p].reverse();
}
export function insideLoop(loop,x,y){
 let inside=false;
 for(let i=0,j=loop.length-1;i<loop.length;j=i++){
  const a=loop[j],b=loop[i];
  if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside;
}
