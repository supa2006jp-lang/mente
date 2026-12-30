import {Vector3} from 'three';
import {mirrorRow,mirrorVector,onAxis} from './organic-shapes.js';
import {checkLayer,followed} from './organic-follow.js';

// Local coordinates are in units of the chosen width. Z points out of
// the skin; every root extends into the parent so small roundoff or the
// chord error in a low-resolution preview cannot leave a floating stamp.
export const motifs={eye:'目',nose:'鼻',ear:'耳',beak:'くちばし',paw:'肉球'};
const v3=a=>new Vector3(...a);
export function tangent(normal,right){
 const n=v3(normal).normalize(),u=right?v3(right):Math.abs(n.z)<.97?new Vector3(0,0,1).cross(n):new Vector3(1,0,0);
 u.addScaledVector(n,-u.dot(n)).normalize();
 if(!u.lengthSq()||!n.lengthSq())throw Error('部位を付ける面の向きを確認してください。');
 return {n,u,v:n.clone().cross(u)};
}
const ok=p=>Array.isArray(p)&&p.length===3&&p.every(x=>Number.isFinite(x)&&Math.abs(x)<20000);
function fieldFor(m,s,reflected){
 if((!['cheek','brow','lip'].includes(m.motif)&&!Object.hasOwn(motifs,m.motif))||!ok(m.center)||!ok(m.normal)||!ok(m.right)||
  !Number.isFinite(m.size)||m.size<.5||m.size>600)throw Error('部位の幅は 0.5〜600 mm で、位置と向きも確認してください。');
 const frame=tangent(m.normal,m.right),basis=[frame.u,frame.v,frame.n].map(a=>(reflected?mirrorVector(s,a):a).toArray());
 if(m.flipX)basis[0]=basis[0].map(v=>-v);
 const c=reflected?mirrorRow(s,m.center):m.center,w=m.size;
 const pads=[],ear=m.motif==='ear';
 function pad(x,y,z,a,b,d){pads.push([x,y,z,a,b,d,Math.min(a,b,d)]);}
 switch(m.motif){
  case 'eye':{
   const open=m.opening??1;
   if(!Number.isFinite(open)||open<0||open>1.3)throw Error('まぶたの開きを確認してください。');
   pad(0,0,-.035,.5,.45*Math.max(.24,open),.34*Math.max(.45,open));break;
  }
  case 'brow':pad(0,0,-.045,.53,.15,.25);break;
  case 'lip':pad(0,0,-.04,.54,.102,.18);break;
  case 'cheek':pad(0,0,-.12,.5,.38,.33);break;
  case 'nose':{
   const reach=m.reach??1;
   if(!Number.isFinite(reach)||reach<.25||reach>2.5)throw Error('鼻の長さを確認してください。');
   pad(0,.047,-.03,.5,.29,.34*reach);pad(0,-.085,-.02,.3,.27,.29*reach);break;
  }
  case 'ear':pad(0,0,.58,.50,.225,.97);pad(0,0,-.005,.42,.28,.42);break;
  case 'beak':{
   const r=m.reach??1;
   if(!Number.isFinite(r)||r<.25||r>2.5)throw Error('くちばしの長さを確認してください。');
   pad(0,.015,.13*r,.5,.32,.57*r);pad(0,-.085,.51*r,.29,.25,.32*r);pad(0,-.20,.675*r,.18,.22,.19*r);break;
  }
  case 'paw':
   pad(0,-.16,-.015,.35,.265,.145);
   for(const x of [-.365,-.125,.125,.365])pad(x,Math.abs(x)>.22?.12:.285,-.035,.118,.153,.145);
   break;
 }
 const eye=['eye','brow','lip'].includes(m.motif),bow=eye?(m.bow??0):0,tilt=eye?(m.tilt??0):0;
 if(!Number.isFinite(bow)||!Number.isFinite(tilt)||Math.abs(bow)>.35||Math.abs(tilt)>.6)
  throw Error('まぶたの丸みと目尻の角度を確認してください。');
 if(m.motif==='lip'&&m.bows!=null&&(!Array.isArray(m.bows)||m.bows.length!==2||m.bows.some(v=>!Number.isFinite(v)||Math.abs(v)>.35)))throw Error('左右の口角を確認してください。');
 const slope=m.motif==='lip'&&m.bows?(m.bows[1]-m.bows[0])*.5:tilt*(m.flipX?-1:1)*Math.sign((m.center[0]-mirrorRow(s,m.center)[0])*(m.right[0]||1)||1);
 const bounds=[-1,1].map(sign=>c.map((p,i)=>p+sign*w*(.1+(Math.abs(bow)+Math.abs(slope))*.5+Math.max(...pads.map(([x,y,z,a,b,h])=>
  sign*(x*basis[0][i]+y*basis[1][i]+z*basis[2][i])+Math.hypot(a*basis[0][i],b*basis[1][i],h*basis[2][i]))))));
 const [u,v,n]=basis;
 function distance(X,Y,Z){
  const a=(X-c[0])/w,b=(Y-c[1])/w,d=(Z-c[2])/w;
  const x=a*u[0]+b*u[1]+d*u[2],y=a*v[0]+b*v[1]+d*v[2]-bow*(4*x*x-.5)-slope*x,z=a*n[0]+b*n[1]+d*n[2];
  let r=Infinity;
  for(const [i,j,k,h,t,f,min] of pads){
   const q=(Math.sqrt(((x-i)/h)**2+((y-j)/t)**2+((z-k)/f)**2)-1)*min;
   const gap=Math.max(0,.06-Math.abs(r-q));r=Math.min(q,r)-gap*gap/.24;
  }
  if(ear){
   const inner=(Math.sqrt((x/.338)**2+((y+.24)/.153)**2+((z-.815)/.563)**2)-1)*.153;
   const gap=Math.max(0,.038-Math.abs(r+inner));r=Math.max(r,-inner)+gap*gap/.152;
  }
  return r*w;
 }
 return {bounds,distance,blend:w*(m.motif==='paw'?.027:.067)};
}
export function motifFields(s,profile){
 if(!s.motifs)return [];
 if(!Array.isArray(s.motifs)||s.motifs.length>24)throw Error('貼り付ける形は24個までです。');
 const out=[];
 for(const p of s.motifs){
  checkLayer(p);
  const m=followed(profile,p);
  if(m.hidden||m.detached)continue;
  out.push(fieldFor(m,s,false));
  if(m.mirror&&!onAxis(s,m.center))out.push(fieldFor(m,s,true));
 }
 return out;
}
