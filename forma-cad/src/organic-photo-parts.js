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
  if(!['front','back','side'].includes(p?.view)||!['leg','ear','tail','nose','gap'].includes(p.kind)||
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
   const raised=(Math.hypot(d/r,(layer-Math.max(0,face-reach+r*(p.kind==='nose'?.78:.31)))/reach)-1)*Math.min(r,reach);
   edge=Math.min(edge,raised);
  }
  for(const p of gaps)trim=Math.max(trim,p.g-Math.abs((p.side?y:x)-p.x));
  return Math.max(edge,trim);
 };
}

const values=(v)=>[v.thickness??100,v.advance??0];
export function tunePhotoPart(p,thickness,advance){
 if(!Number.isFinite(thickness)||thickness<45||thickness>175||!Number.isFinite(advance)||Math.abs(advance)>12)
  throw Error('部位の厚みは45〜175%、前後の移動は全高の±12%にしてください。');
 if(thickness!==100)p.thickness=thickness;else delete p.thickness;
 if(advance!==0)p.advance=advance;else delete p.advance;
 return p;
}
// Warp in world Y before evaluating the surface. Front/rear marks act
// along the viewing axis, side marks anchor the original Y of the path.
// The falloff keeps the rest of the section and the joints continuous.
export function depthWarp(o){
 const tuned=o.parts?.filter(p=>p.kind!=='gap'&&(p.thickness!=null||p.advance!=null));
 if(!tuned?.length)return;
 const paths=tuned.map(p=>{
  const [gain,shift]=values(p);
  tunePhotoPart({},gain,shift);
  const side=p.view==='side',r=clip(p.r*o.height,.022*o.height,.18*o.height);
  return {side,sign:p.view==='back'?1:-1,kind:p.kind,r,gain:gain/100,shift:shift*o.height/100,
   line:p.line.map(([x,z])=>[x*(side?o.depth:o.width),z*o.height+(o.z||0)])};
 });
 let last,dabs;
 function scan(h){
  dabs=[];last=h;
  for(const {side,sign,r,gain,shift,line,kind} of paths){
   const ext=side?r*2.35:r*1.65,items=[];
   for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i];
    if(h>=Math.min(a[1],b[1])-ext&&h<=Math.max(a[1],b[1])+ext)items.push([a,b]);
   }
   if(items.length)dabs.push({side,sign,r,gain,shift,items,kind,ext});
  }
 }
 return (x,y,h,ox,oy,a,b)=>{
  if(last!==h)scan(h);
  if(!dabs.length)return y;
  let weight=0,offset=0;
  for(const p of dabs){
   const {shift,gain,side,ext,r,items}=p;
   const u=side?y+shift:x;
   let d=Infinity,focus;
   for(const [first,end] of items){
    const dx=end[0]-first[0],dz=end[1]-first[1];
    const t=clip(((u-first[0])*dx+(h-first[1])*dz)/(dx*dx+dz*dz||1),0,1);
    const px=first[0]+dx*t,pz=first[1]+dz*t;
    const dd=(px-u)**2+(pz-h)**2;
    if(dd<d){d=dd;focus=px;}
   }
   const local=!side&&(p.kind==='nose'||p.kind==='tail');
   const front=b*Math.sqrt(Math.max(0,1-((x-ox)/a)**2));
   const center=side?focus:local?oy+p.sign*Math.max(0,front-r*.23):oy;
   const influence=side?Math.max(ext,Math.abs(shift)*1.25+2*r):ext;
   if(d>=influence*influence)continue;
   const t=clip((1-Math.sqrt(d)/influence)*2.05,0,1);
   const dist=(y-oy)*p.sign;
   const localWeight=local?clip(dist/Math.max(.001,front*.83),0,1):1;
   const w=t*t*(3-2*t)*localWeight;
   weight+=w;
   offset+=w*(center+(y+shift-center)/gain-y);
  }
  return y+offset/Math.max(1,weight);
 };
}
