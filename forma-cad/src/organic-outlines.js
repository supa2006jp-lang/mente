import {photoFeatures,depthWarp} from './organic-photo-parts.js';
// The two views share Z. At every height their outermost intercepts are the
// diameters of a horizontal ellipse. Points are in drawing coordinates, Y up;
// the measurements applied to the two closed paths are in world mm.
export function outlineExample(){
 const contour=rows=>[...rows.map(([r,z])=>[100-r,z]),...rows.slice().reverse().map(([r,z])=>[100+r,z])];
 return {width:36,depth:26,height:56,z:0,
  front:contour([[45,16],[56,28],[59,52],[45,88],[30,113],[32,133],[58,170],[53,191],[35,211],[16,218]]),
  side:contour([[47,16],[53,40],[49,75],[33,108],[29,135],[38,162],[40,185],[31,209],[12,218]])};
}

function drawing(points,name,width,base,height,multi=false){
 if(!Array.isArray(points)||points.length<3||points.length>512||
  points.some(p=>!Array.isArray(p)||p.length!==2||p.some(n=>!Number.isFinite(n)||Math.abs(n)>1e5)))
  throw Error(name+'の外形をひと筆で囲んでください。');
 const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
 const left=Math.min(...xs),right=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
 if(right-left<.01||z1-z0<.01)throw Error(name+'の輪郭に幅と高さが必要です。');
 const clean=points.map(([x,z])=>[(x-(left+right)/2)/(right-left)*width,base+height*(z-z0)/(z1-z0)]);
 const area=Math.abs(clean.reduce((a,[x,z],i)=>a+x*clean.at(i-1)[1]-z*clean.at(i-1)[0],0))*.5;
 if(area<width*height*.025)throw Error(name+'の輪郭が細すぎるか交差しています。外周を順に描いてください。');
 return at=>{
  let lo=Infinity,hi=-Infinity,hits=0;
  const edges=multi?[]:null;
  const t=Math.min(base+height*.99999999,Math.max(at,base+height*.00000001));
  for(let i=0;i<clean.length;i++){
   const [x,z]=clean[i],[xx,zz]=clean.at(i-1);
   if((z>t)===(zz>t))continue;
   const v=x+(xx-x)*(t-z)/(zz-z);
   lo=Math.min(lo,v);hi=Math.max(hi,v);hits++;edges?.push(v);
  }
  if(hits<2)throw Error(name+'の線を閉じて描き直してください。');
  const outer=[(hi+lo)*.5,Math.max(.0001,(hi-lo)*.5)];
  if(!multi||hits<=2||hits%2||hits>12)return outer;
  edges.sort((a,b)=>a-b);
  const pieces=[];
  for(let i=0;i<edges.length;i+=2){
   if(i&&edges[i]-edges[i-1]<width*.055&&pieces.length)pieces.at(-1)[1]=edges[i+1];
   else pieces.push([edges[i],edges[i+1]]);
  }
  const parts=pieces.filter(([u,v])=>v-u>width*.04).map(([u,v])=>[(u+v)*.5,(v-u)*.5]);
  return parts.length>1?[...outer,parts]:outer;
 };
}
export function outlineField(o){
 if(o==null)return;
 const {width,depth,height,z=0}=o;
 if(![width,depth,height].every(n=>Number.isFinite(n)&&n>=1&&n<=2000)||!Number.isFinite(z)||Math.abs(z)>10000)
  throw Error('輪郭の幅・奥行き・高さは1〜2000 mm、底の位置は±10000 mmで指定してください。');
 const multi=o.separate===true,annotate=photoFeatures(o);
 const shift=depthWarp(o);
 const allowance=o.parts?.length?Math.max(...o.parts.filter(p=>p.kind!=='gap').map(p=>{
  const r=Math.min(height*.18,Math.max(height*.022,p.r*height));
  return Math.abs(p.advance||0)*height/100+Math.max(0,(p.thickness??100)/100-1)*(depth*.5+1.4*r)+r*1.2;
 }),0):0;
 const pad=shift||o.parts?.some(p=>p.kind==='nose')?allowance:0;
 const face=drawing(o.front,'正面',width,z,height,multi),side=drawing(o.side,'右面',depth,z,height,multi);
 const rear=o.back?drawing(o.back,'背面',width,z,height,multi):null;
 function front(h){
  const row=face(h);if(!rear)return row;
  const [x,r,parts]=row,[b,t]=rear(h),middle=(x+b)/2,radius=(r+t)/2;
  return [middle,radius,parts?.map(([c,d])=>[middle+(c-x)*radius/r,d*radius/r])];
 }
 let last,ox,oy,a,b,xs,ys;
 return {bounds:[[-width/2-pad,-depth/2-pad,z],[width/2+pad,depth/2+pad,z+height]],
  section(u){
   const h=z+height*u,[x,rx]=front(h),[y,ry]=side(h);
   return {key:'body',u,o:[x,y,h],r:[rx,ry,height/2]};
  },field(x,y,h){
  if(h!==last){[ox,a,xs]=front(h);[oy,b,ys]=side(h);last=h;}
  if(shift)y=shift(x,y,h,ox,oy,a,b);
  let edge=Infinity;
  if(!xs&&!ys)edge=(Math.sqrt(((x-ox)/a)**2+((y-oy)/b)**2)-1)*Math.min(a,b);
  else for(const [cx,rx] of xs||[[ox,a]])for(const [cy,ry] of ys||[[oy,b]])
   edge=Math.min(edge,(Math.hypot((x-cx)/rx,(y-cy)/ry)-1)*Math.min(rx,ry));
  if(annotate)edge=annotate(edge,x,y,h,ox,oy,a,b);
  return Math.max(edge,z-h,h-z-height);
 }};
}

export function readCuts(cuts=[]){
 if(!Array.isArray(cuts)||cuts.length>24)throw Error('くぼみは24個まで作れます。');
 return cuts.map(c=>{
  if(!Array.isArray(c?.center)||c.center.length!==3||!c.center.every(v=>Number.isFinite(v)&&Math.abs(v)<=10000)
    ||!Array.isArray(c.diameters)||c.diameters.length!==3||!c.diameters.every(v=>Number.isFinite(v)&&v>=.2&&v<=2000)
    ||!Number.isFinite(c.blend??0)||(c.blend??0)<0||(c.blend??0)>100)throw Error('くぼみの位置・3方向の直径・丸みを確認してください。');
  const power=c.strength??1;
  if(!Number.isFinite(power)||power<.01||power>1)throw Error('くぼみの強さを1〜100%にしてください。');
  const [cx,cy,cz]=c.center,[a,b,d]=c.diameters.map(v=>v/2*power),scale=Math.min(a,b,d);
  const blend=Math.min(c.blend??0,scale);
  return {bounds: [[cx-a-blend,cy-b-blend,cz-d-blend],[cx+a+blend,cy+b+blend,cz+d+blend]],blend,
   distance:(x,y,z)=>(Math.sqrt(((x-cx)/a)**2+((y-cy)/b)**2+((z-cz)/d)**2)-1)*scale};
 });
}
