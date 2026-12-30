// Circumscribed, not inscribed: each of the 40 support planes includes
// every vertex of the reference, allowing a straight vertical insertion.
const directions=Array.from({length:40},(_,i)=>[Math.cos(i*Math.PI/20),Math.sin(i*Math.PI/20)]);
const dot=(p,d)=>p[0]*d[0]+p[1]*d[1];
const finite=a=>Number.isFinite(a)&&Math.abs(a)<1e6;
export function captureGrasp(vertices,id,name,gap=.45,reach=25){
 if(!vertices?.length||vertices.length%3||typeof id!=='string'||!id)throw Error('抱える部品を選んでください。');
 const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x),support=directions.map(()=>-Infinity);
 for(let j=0;j<vertices.length;j+=3){
  for(let i=0;i<3;i++){
   const x=vertices[j+i];if(!finite(x))throw Error('部品の座標を確認してください。');
   lo[i]=Math.min(lo[i],x);hi[i]=Math.max(hi[i],x);
  }
  for(let k=0;k<directions.length;k++){
   const u=directions[k];support[k]=Math.max(support[k],u[0]*vertices[j]+u[1]*vertices[j+1]);
  }
 }
 const origin=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]];
 const limits=support.map((v,i)=>v-dot(origin,directions[i]));
 const plan={id,name:String(name||'部品').slice(0,90),origin,height:hi[2]-lo[2],limits,gap,reach};
 validateGrasp(plan);return plan;
}
function validateGrasp(a){
 if(!a||typeof a.id!=='string'||!a.id||!Array.isArray(a.origin)||a.origin.length!==3||!a.origin.every(finite)||
  !Array.isArray(a.limits)||a.limits.length!==40||!a.limits.every(v=>finite(v)&&v>.2&&v<500)||!finite(a.height)||a.height<4||a.height>2000)
  throw Error('幅と奥行きのある、高さ4 mm以上の部品を選んでください。');
 if(!finite(a.gap)||a.gap<.1||a.gap>6||!finite(a.reach)||a.reach<0||a.reach>75)
  throw Error('すき間は0.1〜6 mm、抱える角度は0〜75°です。');
}
// Clip a convex loop by the outward offset of each measured support plane.
// No sharp tip at the joins, including square and triangular sections.
export function envelope(a,gap){
 validateGrasp(a);
 const w=Math.max(...a.limits)*3+gap*3;
 let points=[[-w,-w],[w,-w],[w,w],[-w,w]];
 for(const [i,n] of directions.entries()){
  const trimmed=[],edge=a.limits[i]+gap;
  for(const [j,p] of points.entries()){
   const q=points.at(j-1),u=dot(p,n)-edge,v=dot(q,n)-edge;
   if((u>0)!==(v>0))trimmed.push(p.map((x,k)=>x+(q[k]-x)*u/(u-v)));
   if(u<=0)trimmed.push(p);
  }
  points=trimmed;
 }
 return points.filter((p,i)=>Math.hypot(p[0]-points.at(i-1)[0],p[1]-points.at(i-1)[1])>.001);
}
export function graspPlan(s,info){
 const a=s.grasp;
 if(!a)return;
 validateGrasp(a);
 if(s.outfit?.prop||s.joint||s.articulations?.length||s.printPack||s.targets?.length||s.figureGuide!=='cub')
  throw Error('手の小物を外し、分割前の動物で抱えてください。');
 const [body,head,nose]=info.ellipsoids,k=body[5]/35;
 if(Math.max(...a.limits)>k*33)throw Error('部品が腕の届く範囲を超えます。先に動物を大きくしてください。');
 const floor=info.floor??body[2]-body[5]*.5;
 // Leave the muzzle clear even when holding a tall container or phone.
 const extent=Math.min(body[1]-body[4]/2-3*k,...[head,nose].filter(b=>b[2]-b[5]*.5<floor+a.height).map(b=>b[1]-b[4]*.55-2*k));
 const y=Math.min(extent,-20*k)-a.limits[10]-a.gap;
 const center=[body[0],y,floor],delta=a.origin.map((v,i)=>v-center[i]);
 const limbs=info.tracks.filter(t=>t.key==='arm2'||t.key==='arm2m'||s.branches[+t.key.slice(3)]?.twinOf===2);
 if(limbs.length!==2)throw Error('左右の腕がある動物を選んでください。');
 for(const arm of limbs){
  const root=arm.path[0],tip=arm.path.at(-1),sign=Math.sign(root[0]-body[0])||1;
  const height=Math.max(tip[3]*.54,Math.min(root[2]-k,floor+a.height-tip[3]*.38));
  if(height>floor+a.height+tip[3]*.12)throw Error('手を添える高さが足りません。部品を高くしてください。');
  function around(angle,diameter){
   const dir=[sign*Math.cos(angle),Math.sin(angle)];
   const r=Math.min(...directions.map((n,i)=>dot(n,dir)>1e-8?
    (a.limits[i]+a.gap+diameter*.41)/dot(n,dir):Infinity));
   return [body[0]+dir[0]*r,y+dir[1]*r,height,diameter];
  }
  const elbow=around(.65,root[3]*.9);
  const path=[root,[body[0]+sign*Math.max(body[3]*.53,Math.abs(elbow[0]-body[0])*.89),root[1]*.54+elbow[1]*.46,root[2]*.5+height*.5,root[3]*.93]];
  for(let i=0;i<=7;i++)path.push(around(.65-(.65+a.reach*Math.PI/180)*i/7,tip[3]*(.92+.08*i/7)));
  arm.path=path;arm.profile=null;arm.k=Math.min(arm.k||k,1.6*k);
 }
 info.grasp={center,delta,height:a.height,ring:envelope(a,a.gap),outline:envelope(a,0)};
 const [x,cy,z]=center,m=Math.max(...a.limits)+a.gap+2;
 info.cuts.push({bounds:[[x-m,cy-m,z-1],[x+m,cy+m,z+a.height+1]],blend:0,distance:(u,v,w)=>{
  let d=Math.max(z-1-w,w-z-a.height-1);
  for(let j=0;j<40;j++)d=Math.max(d,(u-x)*directions[j][0]+(v-cy)*directions[j][1]-a.limits[j]-a.gap);
  return d;
 }});
}
