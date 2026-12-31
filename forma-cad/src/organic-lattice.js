import {solidDistance,seedMesh} from './organic-start-shapes.js';
import {guardWeight} from './organic-brush.js';
import {spanField} from './organic-shapes.js';
// Negative inside. Compact smooth minimum: outside the chosen blend band the
// other operand makes no contribution. Sample existing solids with a parity
// scan per row and distances to real triangles rather than bounding boxes.
export function smoothUnion(a,b,k){
 const overlap=k-Math.abs(a-b);
 return Math.min(a,b)-(overlap>0?overlap*overlap/(4*k):0);
}
export const measures=([x,y,z,a,b=a,c=a])=>[[x-a/2,y-b/2,z-c/2],[x+a/2,y+b/2,z+c/2]];
export function unionBounds(boxes){
 return [0,1].map(j=>[0,1,2].map(i=>(j?Math.max:Math.min)(...boxes.map(b=>b[j][i]))));
}
const spanBounds=(p,pr)=>measures(pr?.local?[p[0],p[1],p[2],p[3]*1.19]:p);
const headBounds=p=>[...p.slice(0,3),p[3]*1.35,p[4]*1.34,p[5]*1.32];
// A reflected cube can span more than one side length on a world axis.
function blobBox(info,p,i){
 if(i===1&&info.faceContour)return measures(headBounds(p));
 const axes=info.blobFrames?.[i];
 if(!axes)return measures(p);
 const kind=info.blobShapes?.[i];
 if(!kind||kind==='sphere')return measures([...p.slice(0,3),Math.max(...p.slice(3))]);
 const spans=[0,1,2].map(j=>axes.reduce((sum,axis,k)=>sum+Math.abs(axis[j])*p[k+3],0));
 return measures([...p.slice(0,3),...spans]);
}
export function fieldBounds(info,sources=[]){
 const {path,tracks=[],ellipsoids,blend}=info;
 const boxes=path.map(p=>spanBounds(p,info.profile));
 for(const m of info.motifs||[])boxes.push(m.bounds);
 for(const f of info.forms||[])if(!f.remove)boxes.push(f.bounds);
 if(info.outlines)boxes.push(info.outlines.bounds);
 for(const track of tracks)for(const p of track.path)boxes.push(spanBounds(p,track.profile));
 for(const [i,p] of ellipsoids.entries())boxes.push(blobBox(info,p,i));
 const raw=unionBounds(boxes.concat(sources.map(s=>s.bounds)));
 const span=Math.max(...raw[1].map((n,j)=>n-raw[0][j]));
 if(info.floor!=null&&info.floor>=raw[1][2])throw Error('底面が形の上端以上です。Zを下げてください。');
 const extra=Math.max(...(info.forms||[]).map(f=>f.blend),ellipsoids.length+sources.length+Number(!!path.length)+Number(!!info.outlines)>1?blend:0,...tracks.map(t=>t.k),sources.length?info.sourceBlend||0:0);
 if(extra>span*.6)throw Error('なじませ幅が部品に対して大きすぎます。');
 return {span,extra,bounds:raw.map((row,j)=>row.map(x=>x+(j?extra:-extra)))};
}
export function sample(info,bounds,sources,h,phase=0){
 const {path,ellipsoids,tracks=[],blend:k,floor}=info,band=2*h+Math.max(k,...(info.forms||[]).map(f=>f.blend),info.sourceBlend||0,...tracks.map(t=>t.k));
 const origin=bounds[0].map((v,j)=>v-h*(2.415+phase*[.137,.273,.331][j]%1));
 if(floor!=null&&floor>bounds[0][2]-h)origin[2]=floor-(info.flatFeet?2.82:2.5)*h;
 // Align sample pairs on opposite sides of an axis-aligned mirror plane.
 // A shifted retry is still possible if the first grid contains a saddle.
 if(info.mirrorPlane&&!phase){
  const {n,offset}=info.mirrorPlane,j=n.findIndex(x=>Math.abs(x)>.99999999);
  if(j>=0&&(j!==2||floor==null))origin[j]=offset/n[j]-h*Math.round((offset/n[j]-origin[j])/h);
 }
 const size=bounds[1].map((v,i)=>Math.ceil((v-origin[i])/h)+4);
 const [nx,ny,nz]=size,n=nx*ny*nz,slab=nx*ny;
 if(!Number.isSafeInteger(n)||n>1_400_000)throw Error('形状に対して計算範囲が広すぎます。部品の距離を縮めてください。');
 const values=new Float32Array(n).fill(band);
 let field=values;
 function paint([lo,hi],func,mix,difference,blend=k){
  const a=lo.map((v,i)=>Math.max(0,Math.floor((v-band-origin[i])/h)));
  const b=hi.map((v,i)=>Math.min(size[i]-1,Math.ceil((v+band-origin[i])/h)));
  for(let z=a[2];z<=b[2];z++)for(let y=a[1];y<=b[1];y++){
   const Y=origin[1]+y*h,Z=origin[2]+z*h;
   let off=z*slab+y*nx+a[0];
   for(let x=a[0];x<=b[0];x++,off++){
    const d=func(origin[0]+x*h,Y,Z);
    field[off]=difference?-smoothUnion(-field[off],d,difference.blend):mix?smoothUnion(field[off],d,blend):Math.min(field[off],d);
   }
  }
 }
 function sweep(rows,profile){
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i];
   paint(unionBounds([spanBounds(a,profile),spanBounds(b,profile)]),spanField(a,b,profile,i),false);
  }
 }
 sweep(path,info.profile);
 if(info.outlines)paint(info.outlines.bounds,info.outlines.field,true);
 for(const [index,blob] of ellipsoids.entries()){
  const axes=info.blobFrames?.[index];
  const dot=(v,x,y,z)=>v[0]*x+v[1]*y+v[2]*z;
  const [cx,cy,cz,dx,dy,dz]=blob,a=dx/2,b=dy/2,c=dz/2;
  const face=index===1&&info.faceContour;
  const distance=solidDistance(info.blobShapes?.[index],a,b,c);
  paint(blobBox(info,blob,index),(x,y,z)=>{
   x-=cx;y-=cy;z-=cz;
   if(axes)[x,y,z]=axes.map(v=>dot(v,x,y,z));
   if(distance)return distance(x,y,z);
   if(face){
    const [cheek,brow,chin]=face,t=z/c;
    const base=Math.max(0,Math.min(1,(-t-.18)/.7));
    const forehead=Math.max(0,Math.min(1,(t-.06)/.73));
    const sides=Math.max(0,1-((t+.27)/.59)**2);
    x/=1+.24*cheek*sides*sides+.12*chin*base+.09*brow*forehead;
    y/=1+.22*brow*forehead+.12*chin*base;
    z/=1+.24*chin*base+.14*brow*forehead;
   }
   const w=z/c,taper=info.taperEars&&(index===3||index===4)?Math.max(.24,1-.65*w):1;
   const u=x/(a*taper),v=y/(b*taper);
   return (Math.sqrt(u*u+v*v+w*w)-1)*Math.min(a,b,c);
  },true);
 }
 const protection=info.guards?.length>0;
 let reference;
 for(const source of sources){
  const save=protection&&sources.length===1;
  if(save)reference=new Float32Array(n).fill(band);
  for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)
   source.scan(origin[0],origin[1]+y*h,origin[2]+z*h,h,nx,save?reference:values,z*slab+y*nx,save?0:info.sourceBlend??k,band);
  if(save)for(let i=0;i<n;i++)if(reference[i]<band)values[i]=smoothUnion(values[i],reference[i],info.sourceBlend??k);
 }
 // Blend each complete branch only once so adding samples cannot inflate it.
 if(tracks.length)field=new Float32Array(n);
 for(const branch of tracks){
  field.fill(band);sweep(branch.path,branch.profile);
  for(let i=0;i<n;i++)if(field[i]<band)values[i]=smoothUnion(values[i],field[i],branch.k);
 }
 field=values;
 if(protection&&!reference&&(info.cuts?.length||info.motifs?.length||info.forms?.length))reference=values.slice();
 for(const m of info.motifs||[])paint(m.bounds,m.distance,true,null,m.blend);
 for(const cut of info.cuts||[])paint(cut.bounds,cut.distance,false,cut);
 const before=info.rounded?values.slice():null;
 for(const form of info.forms||[])paint(form.through?bounds:form.bounds,form.distance,true,form.remove?form:null,form.blend);
 if(floor!=null)for(let z=0,i=0;z<nz;z++){
  const d=floor-(origin[2]+z*h);
  for(const end=i+slab;i<end;i++)values[i]=Math.max(values[i],d);
 }
 if(reference)for(let z=0,i=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++,i++){
  if(values[i]===reference[i])continue;
  const w=guardWeight(info.guards,origin[0]+x*h,origin[1]+y*h,origin[2]+z*h);
  if(w)values[i]=values[i]*(1-w)+reference[i]*w;
 }
 return {values,size,origin,h,floor,flatFeet:info.flatFeet,before};
}

// Two isolated diagonally opposite corners have two disjoint surface fans.
// A single vertex would join their tips and create a non-manifold pinch.
// Use one vertex for each fan, and select it by the local crossing edge.
const diagonal=new Int8Array(256).fill(-1);
for(let i=0;i<4;i++){
 const mask=(1<<i)|(1<<(7-i));diagonal[mask]=diagonal[mask^255]=i;
}
// Regularise only cells touched by rounded tools. Average the four sides
// of each dual quad, never its arbitrary triangulation diagonal. Alternating
// positive and negative passes suppress grid ripples without shrinking a nose
// or closing a dimple. Limit movement to a fraction of the sampling interval.
function smoothStamps(v,t,active,h){
 const sum=new Float64Array(v.length),counts=new Uint16Array(active.length);
 const add=(i,j)=>{
  if(!active[i])return;
  counts[i]++;
  for(let k=0;k<3;k++)sum[3*i+k]+=v[3*j+k];
 };
 const edge=(a,b)=>{add(a,b);add(b,a);};
 const base=v.slice();
 for(const step of [.5,-.51,.5,-.51]){
  sum.fill(0);counts.fill(0);
  for(let i=0;i<t.length;i+=6){
   const a=t[i],b=t[i+1],c=t[i+4],d=t[i+5];
   edge(a,b);edge(b,c);edge(c,d);edge(d,a);
  }
  for(let i=0;i<counts.length;i++)if(counts[i]){
   const j=3*i;
   for(let k=j;k<j+3;k++)v[k]+=step*(sum[k]/counts[i]-v[k]);
   const dist=Math.hypot(v[j]-base[j],v[j+1]-base[j+1],v[j+2]-base[j+2]);
   if(dist>h*.24)for(let k=j;k<j+3;k++)v[k]=base[k]+(v[k]-base[k])*h*.24/dist;
  }
 }
}
export function contour({values:v,size:[nx,ny,nz],origin,h,floor,flatFeet,separateFans,before}){
 const active=before?[]:null;
 const strides=[1,nx,nx*ny],corners=Array.from({length:8},(_,i)=>(i&1)+((i>>1)&1)*nx+(i>>2)*nx*ny);
 const ids=new Int32Array(v.length).fill(-1),vertices=[],triangles=[];
 const fans=separateFans?new Map():null;
 function vertex(cell,start,axis){
  const v0=ids[cell],corner=fans?.get(cell);
  return corner==null||corner===start||corner===(start|(1<<axis))?v0:v0+1;
 }
 const sq=(i,j)=>{i*=3;j*=3;return (vertices[i]-vertices[j])**2+(vertices[i+1]-vertices[j+1])**2+(vertices[i+2]-vertices[j+2])**2;};
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
  const idx=z*nx*ny+y*nx+x;
  let mask=0;
  for(let i=0;i<8;i++)if(v[idx+corners[i]]<0)mask|=1<<i;
  if(!mask||mask===255)continue;
  const first=separateFans?diagonal[mask]:-1;
  const q=[0,0,0],other=first>=0?[0,0,0]:null;let count=0;
  for(let a=0;a<8;a++)for(let j=0;j<3;j++){
   if(a&(1<<j))continue;
   const b=a|(1<<j);
   if(((mask>>a)&1)===((mask>>b)&1))continue;
   const d=v[idx+corners[a]];
   const p=other&&a!==first&&b!==first?other:q;
   p[0]+=a&1;p[1]+=(a>>1)&1;p[2]+=a>>2;
   p[j]+=d/(d-v[idx+corners[b]]);count++;
  }
  ids[idx]=vertices.length/3;
  if(other)fans.set(idx,first);
  for(let n=0;n<(other?2:1);n++){
   const pt=n?other:q;
   for(let j=0;j<3;j++)vertices.push(origin[j]+h*([x,y,z][j]+Math.max(.012,Math.min(.988,pt[j]/(other?3:count)))));
   if(active)active.push((floor==null||vertices.at(-1)>floor+h)&&corners.some(k=>before[idx+k]!==v[idx+k]));
   // Keep the first ring of cells planar on grounded feet.
   if(floor!=null&&(vertices.at(-1)<floor+1e-5||flatFeet&&origin[2]+z*h<floor))vertices[vertices.length-1]=floor;
  }
  for(let j=0;j<3;j++){
   if((v[idx]<0)===(v[idx+strides[j]]<0))continue;
   const f=strides[(j+1)%3],g=strides[(j+2)%3];
   const u=1<<((j+1)%3),w=1<<((j+2)%3);
   const id=other?vertex(idx,0,j):ids[idx];
   let a=ids[idx-f],b=ids[idx-f-g],c=ids[idx-g];
   if(fans?.size){a=vertex(idx-f,u,j);b=vertex(idx-f-g,u|w,j);c=vertex(idx-g,w,j);}
   if(!(a>=0&&b>=0&&c>=0))throw Error('形状が計算範囲からはみ出しました。なじませ幅を小さくしてください。');
   if(v[idx]>=0)[a,c]=[c,a];
   if(sq(id,b)<sq(a,c))triangles.push(id,a,b,id,b,c);
   else triangles.push(id,a,c,a,b,c);
  }
 }
 if(active)smoothStamps(vertices,triangles,active,h);
 return {vertices,triangles};
}


// During a gesture use the same field as the final shape with a small, bounded grid.
// Existing BREP operands are evaluated by the worker when the gesture ends.
export function draftMesh(info){
 const seed=seedMesh(info);if(seed)return seed;
 if(!info.path.length&&!info.ellipsoids.length&&!info.outlines)return null;
 const {bounds,span,extra}=fieldBounds(info);
 const reduce=t=>{
  const n=t.path.length;
  if(n<=42)return t;
  const take=rows=>Array.from({length:42},(_,i)=>rows[Math.round((n-1)*i/41)]);
  return {...t,path:take(t.path),profile:t.profile&&{...t.profile,frames:take(t.profile.frames),local:t.profile.local&&take(t.profile.local)}};
 };
 const draft={...reduce(info),tracks:info.tracks?.map(reduce)};
 const data=contour(sample(draft,bounds,[],(span+extra*2)/34));
 return data.triangles.length?data:null;
}

// A dual grid cannot give a checkerboard face one vertex per cell without
// sharing the same edge four times. Only on a retry, disambiguate the nearest
// sample at a sub-cell crossing. A one-sign pass never flips a sample back.
// The caller still checks winding, intersections and the number of shells.
export function resolveSaddles(grid,inside){
 grid.separateFans=true;
 const {values:v,size:[nx,ny,nz],h}=grid,strides=[1,nx,nx*ny];
 const positive=inside?1:-1;
 for(let pass=0;pass<3;pass++){
  let edits=0;
  for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
   const i=(z*ny+y)*nx+x;
   if(Math.abs(v[i])>h*1.2)continue;
   for(let j=0;j<3;j++){
    const a=i+strides[j],b=i+strides[(j+1)%3],c=a+b-i;
    if((v[i]<0)===(v[a]<0)||(v[i]<0)===(v[b]<0)||(v[i]<0)!==(v[c]<0))continue;
    const front=v[i]*positive>=0,l=front?i:a,r=front?c:b;
    const m=Math.abs(v[l])<=Math.abs(v[r])?l:r;
    if(Math.abs(v[m])>h*.52)continue;
    v[m]=-positive*h*.065;edits++;
   }
  }
  if(!edits)break;
 }
 return grid;
}
