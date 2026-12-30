import {insetBox,ovalLoop} from './organic-mounts.js';

const offset=(points,x,y)=>points.map(([a,b])=>[a+x,b+y]);
function arc(x,y,w,rise,t,slope=0){
 const path=Array.from({length:11},(_,i)=>{
  const u=i/5-1;
  return [x+u*w/2,y+rise*(1-u*u)+slope*u];
 });
 return [...offset(path,0,-t/2),...offset(path.reverse(),0,t/2)];
}
// Recessed lines stay inside the same oval blank as the three legacy
// expressions. The bridge of the nose and the D socket stay intact.
export function faceCuts(sides){
 const rows=[];
 const limit=(v,a,b)=>Math.min(b,Math.max(a,v));
 for(const [i,q] of sides.entries()){
  const sign=i?1:-1,x=sign*7.35;
  if(q.lid<.28){
   rows.push([arc(x,1.66,6.1,limit(-q.curve*6,-1.65,1.65)||1.04,1.44+q.lid*1.45,sign*q.slant*1.4),2.2]);
  }else{
   const h=1.42+q.lid*2.56;
   const path=ovalLoop(5.3,h,24).map(([u,z])=>[x+u,1.82+z+q.curve*(u*u/3.5-1)+sign*q.slant*u*.59]);
   rows.push([path,2.2]);
  }
  if(q.lift!=null){
   const y=limit(6.2+(q.lift-1.37)*1.95,5.2,7.58);
   rows.push([arc(x*.9,y,5.44,.39,1.3,sign*q.tilt*1.91),1.48]);
  }
  if(q.puff>.025){
   const wide=2.4+q.puff*1.1;
   rows.push([offset(ovalLoop(wide,1.38+q.puff*.6,16),sign*9.25,-2.5-q.puff*.32),2.07]);
  }
 }
 const [a,b]=sides.map(p=>p.corner);
 rows.push([arc(0,-7.35+(a+b)*.64,10.88,-(a+b)*1.28,1.6,(b-a)*.64),3.3]);
 return rows;
}
// All details are made on the actual solid in the same frame as the socket.
// The recessed expression never touches the rear slot. It remains legible
// when printed as a single colour, even without any paint or loose eyes.
function carveMask(blank,f,{shape,tool,volume}){
 const {style,ratio:k}=f.decor;
 if(k<.55)throw Error('顔が小さいため、頭を大きくしてから表情を付けてください。');
 const angry=style==='angry',sleep=style==='sleep';
 const rows=f.decor.custom?faceCuts(f.decor.custom.sides):[];
 if(!f.decor.custom){
 for(const t of [-1,1]){
  if(angry){
   rows.push([offset(ovalLoop(4,4.5,18),8*t,1.95),2.05]);
   rows.push([arc(8.25*t,5.45,7.1,.06,1.67,1.32*t),1.9]);
  }else rows.push([arc(8*t,sleep?3.75:1.75,6.85,sleep?-1.75:2.29,1.92),2.25]);
 }
 if(sleep)rows.push([offset(ovalLoop(3.48,2.68,20),0,-7.48),4.2]);
 else rows.push([arc(0,angry?-8.55:-5.86,angry?9.6:11.8,angry?2.2:-2.48,1.65),3.52]);
 }
 let part=blank;
 for(const [loop,depth] of rows){
  const old=volume(part);
  const path=loop.map(row=>row.map(x=>x*k));
  const cut=tool(path,depth*k,f.travel+.6);
  part=shape('cut',part,cut);
  if((old-volume(part))<.6*k**3)throw Error('顔の凹凸が足りません。顔の大きさを標準に近づけてください。');
 }
 return part;
}
function outfitBlank(f,loop,{shape,tool}){
 const {ratio:k,kind,style,loft:g,fabric,thickness:h}=f.decor;
 const detailed=fabric&&fabric!=='plain';
 const top=h+(g-1)*3.2*k;
 let part=tool(loop,0,top);
 function raise(poly,depth,from=0){
  const extra=tool(poly.map(row=>row.map(n=>n*k)),top+(from-.25)*k,top+(depth+from)*k);
  part=shape('fuse',part,extra);
 }
 if(kind==='pack'){
  raise(insetBox(18.5,13.7,2.5),3.6*g);
  raise(offset(insetBox(13.8,6.25,1.1),0,-2.14),3*g,3.6*g);
  raise(offset(insetBox(18.6,5.9,1.7),0,3.73),2.54*g,3.6*g);
  for(const t of [-1,1]){
   raise(offset(insetBox(2.3,4.75,.52),t*4.4,.53),1.5,6.03*g);
   if(detailed)raise(offset(insetBox(3.59,2.33,.38),t*4.4,-.08),.97,6.03*g+1.5);
  }
  if(detailed)raise(offset(insetBox(11.5,1.1,.4),0,-4.18),.75,6.6*g);
 }else{
  if(style==='vest'){
   raise(insetBox(2.1,11,.49),.57);
   for(const y of [-4,-.3,3.4])raise(offset(ovalLoop(2.45,2.45,16),0,y),1.16,.57);
   for(const t of [-1,1])raise(offset(insetBox(5.2,3.85,.57),t*5.3,-2.38),1.16);
  }else{
   raise(offset(insetBox(15,7.7,1.58),0,-1.56),2.6*g);
   raise(offset(insetBox(15.5,1.85,.47),0,1.64),1.03,2.6*g);
   if(detailed)raise(offset(insetBox(11.6,1.06,.33),0,-4.12),.65,2.6*g);
  }
  for(const t of [-1,1]){
   const lapel=[[.68,6.9],[7.52,6.18],[5.85,2.9],[2.1,4.74]].map(([x,y])=>[t*x,y]);
   raise(lapel,1.65);
   if(detailed&&style==='vest')raise(offset(insetBox(5.61,1.3,.34),t*5.3,-.78),.85,1.16);
  }
  if(fabric==='folds')raise(arc(0,-6.49,14.4,.57,1.12),.95);
 }
 return part;
}
function hatBlank(blank,f,{shape,tool}){
 const {style,ratio:k}=f.decor;
 let part=blank;
 const top=(w,d,y,z1,z2)=>{part=shape('fuse',part,tool(offset(ovalLoop(w*k,d*k,32),0,y*k),z1*k,z2*k));};
 if(style==='silk'){
  top(20.6,21.4,0,1.56,4.55);
  top(13.6,14.2,0,4.4,13.25);top(14.6,15.2,0,5.1,6.99);top(14.25,14.85,0,12.88,13.9);
 }else{
  top(18.66,20.1,-.77,1.76,5.84);
  top(17.2,17,-.23,5.6,7.1);
  top(13.62,12.98,0,6.82,8.43);
  top(5.15,5.2,0,8.35,9.75);
  top(16.52,10.67,-9.6,3.99,5.38);
 }
 return part;
}
function handBlank(f,loop,{shape,tool}){
 const {style,thickness:h,ratio:k,angle}=f.decor;
 const a=angle*Math.PI/180,c=Math.cos(a),t=Math.sin(a);
 let part=tool(loop,0,h);
 function attach(p,z1,z2){
  const rotated=p.map(([x,y])=>[(x*c+y*t)*k,(y*c-x*t)*k]);
  part=shape('fuse',part,tool(rotated,h+z1*k,h+z2*k));
 }
 if(style==='heart'){
  const heart=Array.from({length:40},(_,i)=>{
   const r=i*Math.PI/20;
   return [9.5*Math.sin(r)**3,5.2+.59*(13*Math.cos(r)-5*Math.cos(2*r)-2*Math.cos(3*r)-Math.cos(4*r))];
  });
  attach(heart,-.28,4.75);
 }else{
  attach(offset(insetBox(4.98,25.84,1.02),0,6.6),-.39,4.15);
  if(style==='board'){
   attach(offset(insetBox(25.5,15.8,2),0,18.4),.5,6);
   const edge=tool(offset(insetBox(21.2,11.5,1.12),0,18.4).map(([x,y])=>[(x*c+y*t)*k,(y*c-x*t)*k]),h+5*k,h+6.4*k);
   part=shape('cut',part,edge);
  }else{
   attach(offset(ovalLoop(11.84,11.84,28),0,18),-.11,6.1);
   for(let j=0;j<5;j++){
    const b=j*2*Math.PI/5;
    attach(offset(ovalLoop(8.95,8.95,24),Math.sin(b)*7.14,18+Math.cos(b)*7.14),.5,4.84);
   }
  }
 }
 return part;
}
export function mountedPart(f,loop,blank,ops){
 switch(f.decor?.kind){
  case 'face':return carveMask(blank,f,ops);
  case 'pack':case 'shirt':return outfitBlank(f,loop,ops);
  case 'hat':return hatBlank(blank,f,ops);
  case 'prop':return handBlank(f,loop,ops);
  default:return blank;
 }
}
