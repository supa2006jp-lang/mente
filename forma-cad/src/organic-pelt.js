import {combPlan} from './organic-comb.js';
// Printable, tapered locks of hair. A lock starts inside the skin and
// leans along a tangent. There are no detached strand meshes or textures.
const xyz=[0,1,2];
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);};
const add=(a,b,k=1)=>xyz.map(i=>a[i]+k*b[i]);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const product=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const furModes={short:'短め',soft:'ふんわり',long:'長め'};
export function growFur(s,info){
 const v=s.fur;if(!v)return;
 if(s.figureGuide!=='cub'||!Object.hasOwn(furModes,v.style)||!['face','body','tail'].every(p=>typeof v[p]==='boolean')||
   !Number.isFinite(v.amount)||v.amount<50||v.amount>150||!info.ellipsoids[5])throw Error('毛並みの種類と長さ（50〜150%）を確認してください。');
 const [b,h,,,,tail]=info.ellipsoids;
 const size=({short:.66,soft:1,long:1.43})[v.style]*v.amount/100;
 let serial=0;
 const comb=combPlan(s,info);
 function lock(anchor,N,F,width,length,brushed=false){
  if(!brushed&&comb?.covered(anchor,N))return;
  const side=unit(cross(N,F)),tangent=unit(cross(side,N));
  if(Math.hypot(...side)<.5)return;
  const lengthScale=.45+size*.55;
  const r=width*.51,L=length*lengthScale*(.97+.08*Math.sin(++serial*4.3));
  const start=add(anchor,N,-width*.27);
  const end=add(add(anchor,N,width*(.22+.29*size)),tangent,L);
  const D=add(end,start,-1),dd=product(D,D),dr=r*.75;
  const bounds=[Math.min,Math.max].map((op,i)=>xyz.map(j=>op(start[j],end[j])+(i?1:-1)*r*1.3));
  info.motifs.push({bounds,blend:r*.36,distance:(X,Y,Z)=>{
   const x=X-start[0],y=Y-start[1],z=Z-start[2];
   const t=Math.max(0,Math.min(1,(D[0]*x+D[1]*y+D[2]*z)/dd));
   const u=side[0]*x+side[1]*y+side[2]*z;
   return Math.sqrt(Math.max(0,(x-D[0]*t)**2+(y-D[1]*t)**2+(z-D[2]*t)**2-.34*u*u))-(r-dr*t);
  }});
 }
 function surface(blob,frame,angle,height,flow,w,l){
  const c=Math.sqrt(1-height*height);
  const local=[Math.sin(angle)*c,-Math.cos(angle)*c,height];
  const world=p=>frame?xyz.map(j=>frame[0][j]*p[0]+frame[1][j]*p[1]+frame[2][j]*p[2]):p;
  const N=unit(world(local.map((n,j)=>n/blob[j+3])));
  const p=add(blob,world(local.map((n,j)=>n*blob[j+3]*.5)));
  lock(p,N,world(flow),w,l);
 }
 if(v.face){
  const k=h[3]/45;
  // Leave the eyes, snout, expression seat and hat attachment clear.
  for(const side of [-1,1])for(const [a,z] of [[1.04,.08],[1.22,-.24],[1.55,-.03],[1.74,-.34],[2.12,.08],[2.56,.25],[2.87,-.07]]){
   surface(h,null,a*side,z,[side*.3,.52,-1],7*k,6.9*k);
  }
  if(!s.outfit?.hat&&!s.kit?.parts?.some(id=>id==='face'||id==='hat'))for(const i of [-1,0,1])
   surface(h,null,i*.36,.64-Math.abs(i)*.09,[.6,.25,.87],6.8*k,6*k);
 }
 if(v.body&&!s.outfit?.shirt&&!s.kit?.parts?.includes('shirt')){
  const k=b[3]/34;
  // On a quadruped the flow goes from the neck to the rump along +Y.
  for(let row=0;row<3;row++)for(const side of [-1,1])for(let j=0;j<5;j++){
   const a=(.31+j*.614+(row%2)*.16)*side;
   if((s.outfit?.pack||s.kit?.parts?.includes('pack'))&&(s.quad?row===2:Math.abs(a)>1.94))continue;
   if(!s.quad&&s.kit?.parts?.includes('tail')&&Math.abs(a)>2.5)continue;
   if(s.quad&&row===0&&j===0)continue;
   surface(b,info.blobFrames?.[0],a,-.36+.43*row,s.quad?[side*.15,1,-.32]:[side*.19,.25,-1],7.6*k,6.4*k);
  }
 }
 if(v.tail){
  const t=info.tracks.find(p=>p.key==='tail-style'||p.key==='arm3'&&s.branches[3]?.anchor?.i===5);
  if(t&&t.path.length>2){
   let remaining=tail[3]*.7;
   for(let j=1;j<t.path.length;j++){
    const a=t.path[j-1],b=t.path[j],d=add(b,a,-1),len=Math.hypot(...d);
    if(len<1e-6)continue;
    const T=unit(d),U=unit(cross(T,Math.abs(T[2])>.85?[0,1,0]:[0,0,1])),V=cross(T,U);
    for(let n=0;remaining<len&&n<12;n++){
     const p=add(a,T,remaining),w=a[3]+(b[3]-a[3])*remaining/len;
     for(const angle of [0,Math.PI*.67,-Math.PI*.67]){
      const N=add(U.map(x=>x*Math.cos(angle)),V,Math.sin(angle));
      if(p[2]+N[2]*w*.5<(info.floor??-Infinity)+w*.45)continue;
      lock(add(p,N,w*.46),N,T,w*.73,w*.64);
     }
     remaining+=Math.max(.4,w*.61);
     if(n===11&&remaining<len)throw Error('しっぽの点を増やすか、太くしてください。');
     if(serial>128)throw Error('しっぽが細長すぎます。毛を付ける範囲から外してください。');
    }
    remaining-=len;
   }
  }else for(const a of [2.1,2.63,3.15,3.7,4.2])
   surface(tail,null,a,.32,[0,.4,-1],tail[3]*.53,tail[3]*.46);
 }
 comb?.add(lock);
 info.tufts=serial;
}
