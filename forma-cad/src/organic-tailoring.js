const XYZ=[0,1,2];
const add=(a,b,k=1)=>XYZ.map(i=>a[i]+b[i]*k);
const unit=v=>v.map(x=>x/(Math.hypot(...v)||1));
function cuff(info,p,n,r,h,t){
 const bounds=[-1,1].map(sign=>p.slice(0,3).map(x=>x+sign*(r+h)));
 info.motifs.push({bounds,blend:t*.5,distance:(x,y,z)=>{
  x-=p[0];y-=p[1];z-=p[2];
  const w=x*n[0]+y*n[1]+z*n[2];
  const a=Math.sqrt(Math.max(0,x*x+y*y+z*z-w*w))-r+t,b=Math.abs(w)-h*.5+t;
  return Math.min(0,Math.max(a,b))+Math.hypot(Math.max(0,a),Math.max(0,b))-t;
 }});
}
export function sleeve(info,path,loft,u){
 const i=Math.round((path.length-1)*.56);
 const p=path[i],t=unit(add(path[i+1]||p,path[i-1],-1));
 cuff(info,p,t,p[3]*.5+3.4*loft*u,4.6*u,1.1*u);
}
// Raised welt, turned lapels and gathered seams are actual positive volumes.
// Keep the ridges embedded in the body or pocket at both ends.
export function tailoring(s,info,tools,front){
 const a=s.outfit,[x,y,z,w,,h]=info.ellipsoids[0],u=h/35,r=(a.loft||100)*.01;
 const {rod,slab,oval}=tools;
 const pt=(dx,dy,dz)=>[x+w*dx,y-front+u*dy,z+u*dz];
 for(const sign of [-1,1]){
  const p=(dx,dy,dz)=>pt(sign*dx,dy,dz);
  const collar=p(.245,1.75,6.2);
  rod(p(.03,.75,4.1),collar,4.2*u,5.6*u);
  rod(collar,p(.155,-1.05,1.1),5.6*u,2.95*u);
  if(a.fabric==='folds'){
   for(const j of [0,1]){
    const t=-(6.8+j*3);
    rod(p(.401,5.3,t+2.1),p(.27,1.15,t),3.7*u,3.3*u,.6*u);
    rod(p(.27,1.15,t),p(.21,.8,t+.6),3.3*u,1.8*u,.5*u);
   }
  }
  if(a.shirt==='pouch'){
   rod(p(.24,-2.53*r,-1.3),p(.22,-2.55*r,-7.7),2.75*u,2.7*u);
   rod(p(.22,-2.55*r,-7.7),p(0,-2.65*r,-8.1),2.7*u,2.6*u);
  }else{
   const pos=p(.205,.35,-5.1);
   slab(pos,7.5*u,4.85*u,6.95*u,1.45*u);
   rod(p(.13,-1.96,-3.1),p(.28,-1.96,-3.1),2.4*u);
   oval(p(.205,-2.25,-4.7),2.7*u,2.4*u,2.7*u,0,.25*u);
  }
 }
}
export function tailoredPack(info,tools,p,w,h,d){
 const {rod,slab}=tools,u=h/21;
 for(const t of [-1,1]){
  const z=p[2],y=p[1],x=p[0]+t*w*.32;
  rod([x,y+d*.2,z-h*.11],[x,y+d*.23,z-h*.345],2.85*u);
  rod([x,y+d*.23,z-h*.345],[p[0],y+d*.285,z-h*.367],2.85*u);
  slab([p[0]+t*w*.22,y+d*.38,z+h*.04],5.4*u,3.5*u,3.3*u,1.05*u);
 }
}
export function walkingClothes(s,info,tools){
 const a=s.outfit,{rod,slab}=tools,[b,h]=info.ellipsoids;
 const [x,y,z,w,d,height]=b,u=w/31,g=(a.loft||100)*.01;
 const [,along,up]=info.blobFrames[0],at=(f,t)=>add(add(b,along,f*d),up,t*height);
 if(a.shirt){
  const W=w/2+2.6*u*g,D=d*.468,H=height/2+2.9*u*g;
  const bounds=[-1,1].map(k=>[x+k*W,y+k*(D+H),z+k*(D+H)]);
  info.motifs.push({bounds,blend:1.2*u,distance:(X,Y,Z)=>{
   const A=(Y-y)*along[1]+(Z-z)*along[2],B=(Y-y)*up[1]+(Z-z)*up[2];
   return (Math.hypot((X-x)/W,A/D,B/H)-1)*Math.min(W,H);
  }});
  cuff(info,at(.225,0),along,Math.max(W,H)*.94,5.7*u,1.6*u);
  for(const t of info.tracks.filter(t=>/^arm2m?$/.test(t.key))){
   const top=t.path[0],middle=t.path[Math.round(t.path.length*.48)];
   rod(top,middle,top[3]+3*u,middle[3]+3*u);
   if(a.fabric)sleeve(info,t.path,g,u);
  }
  for(const sign of [-1,1]){
   const outside=at(-.014,.019);outside[0]+=sign*W*.925;
   if(a.shirt==='pouch')slab(outside,6*u,14*u,10*u,1.95*u);
   if(a.fabric)for(let i=0;i<(a.fabric==='folds'?3:1);i++){
    const p=at(-.14+.12*i,.245),q=at(-.11+.12*i,.012);
    p[0]+=sign*W*.79;q[0]+=sign*W*.978;rod(p,q,3.25*u);
   }
  }
 }
 if(a.collar){
  const q=at(-.29,0),dir=unit(add(h,q,-1)),p=add(q,add(h,q,-1),.31);
  cuff(info,p,dir,w*(a.collar==='scarf'?.595:.516),(a.collar==='scarf'?10:6)*u,1.6*u);
  const c=add(p,up,-w*.46);rod(c,add(c,up,-6*u),5*u,7*u);
 }
 if(a.pack){
  const crown=at(.058,.52),r=w*.73;
  slab(crown,r,24*u,13*u*g,4*u);
  slab(add(crown,[0,0,1],6.2*u*g),r*.81,16*u,6.4*u,2.5*u);
  for(const sign of [-1,1]){
   const p=at(-.115,.31),q=at(.24,.24);
   p[0]+=w*.32*sign;q[0]+=w*.32*sign;
   rod(p,q,5*u);if(a.fabric)rod(add(p,up,7*u),add(q,up,6*u),3.4*u);
  }
 }
}
