const clip=(t,a,b)=>Math.max(a,Math.min(t,b));
const near=(x,z,p,q)=>{
 const u=x-p[0],v=z-p[1],dx=q[0]-p[0],dz=q[1]-p[1];
 const t=clip((u*dx+v*dz)/(dx*dx+dz*dz||1),0,1);
 return (u-dx*t)**2+(v-dz*t)**2;
};
// Annotations are normalized to the silhouette, never stored as a bitmap.
// Slice the path and the outline at the same Z to retain editable sizes.
export function photoFeatures(o){
 if(o.parts==null)return;
 if(!Array.isArray(o.parts)||o.parts.length>24)throw Error('写真の部位指定は合計24本以内にしてください。');
 const {width,depth,height,z=0}=o;
 const rows=o.parts.map(p=>{
  if(!['front','back','side'].includes(p?.view)||!['leg','ear','tail','gap'].includes(p.kind)||
     !Array.isArray(p.line)||p.line.length<2||p.line.length>48||
     p.line.some(q=>!Array.isArray(q)||q.length!==2||q.some(v=>!Number.isFinite(v)||Math.abs(v)>1.5))||
     !Number.isFinite(p.r)||p.r<.002||p.r>.36)throw Error('部位を輪郭に沿って、付け根から先端まで描き直してください。');
  const side=p.view==='side',span=side?depth:width;
  const line=p.line.map(([u,t])=>[span*u,z+height*t]);
  const r=clip(p.r*height,height*.022,height*.18);
  const zs=line.map(a=>a[1]);
  return {...p,side,line,r,lo:Math.min(...zs),hi:Math.max(...zs)};
 });
 const axes=['front','back','side'];
 let last,tools,gaps;
 function section(h){
  tools=[];gaps=[];
  for(const p of rows){
   const {line,r,lo,hi}=p;
   if(h<lo-1.5*r||h>hi+1.5*r)continue;
   const edges=[];
   for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i];
    if(h>=Math.min(a[1],b[1])-1.5*r&&h<=Math.max(a[1],b[1])+1.5*r)edges.push([a,b]);
   }
   tools.push({...p,edges});
  }
  // Keep negative space between paired legs or ears even when their
  // colours merge into a single silhouette. Narrow the gap at the root.
  for(const view of axes)for(const kind of ['leg','ear']){
   const a=rows.filter(p=>p.view===view&&p.kind===kind);if(a.length<2)continue;
   const lines=[];
   for(const p of a){
    const {line,lo,hi,r}=p,into=kind==='leg'?hi-h:h-lo;
    if(into<=0||hi-lo<height*.025)continue;
    const v=clip(h,lo+.00001,hi-.00001);
    for(let i=1;i<line.length;i++){
     const [x1,y1]=line[i-1],[x2,y2]=line[i];
     if((y1>v)===(y2>v))continue;
     lines.push({x:x1+(x2-x1)*(v-y1)/(y2-y1),r,t:Math.min(1,into/(r*1.2))});break;
    }
   }
   lines.sort((a,b)=>a.x-b.x);
   for(let j=1;j<lines.length;j++){
    const a=lines[j-1],b=lines[j],d=b.x-a.x;
    if(d<height*.055)continue;
    const g=clip((d-a.r-b.r)/2,height*.027,d*.28)*Math.min(a.t,b.t);
    gaps.push({x:(a.x+b.x)*.5,side:view==='side',g});
   }
  }
  last=h;
 }
 return (edge,x,y,h,ox,oy,a,b)=>{
  if(h!==last)section(h);
  let trim=-Infinity;
  for(const p of tools){
   const {r,side}=p,u=side?y:x,n=side?x:y;
   let d=Infinity;
   for(const [i,j] of p.edges)d=Math.min(d,near(u,h,i,j));
   d=Math.sqrt(d);
   if(p.kind==='gap'){trim=Math.max(trim,r-d);continue;}
   if(d>r*1.48)continue;
   const sign=p.view==='front'?-1:1;
   const mid=side?ox:oy,half=side?a:b;
   const t=(u-(side?oy:ox))/(side?b:a);
   const face=half*Math.sqrt(Math.max(0,1-t*t));
   const layer=(n-mid)*sign;
   // Rounded volume plus a shallow crease at the part boundary. Keep
   // the far side intact when marking a limb on one photograph.
   const band=Math.max(0,1-Math.abs(d/r-1.04)*3);
   const reach=Math.max(r*.72,face*.52);
   if(layer>0)edge+=r*.29*band*clip(layer/reach,0,1);
   const raised=(Math.hypot(d/r,(layer-Math.max(0,face-reach+r*.31))/reach)-1)*Math.min(r,reach);
   edge=Math.min(edge,raised);
  }
  for(const p of gaps)trim=Math.max(trim,p.g-Math.abs((p.side?y:x)-p.x));
  return Math.max(edge,trim);
 };
}
