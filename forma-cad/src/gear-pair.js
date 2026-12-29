const polar=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
const alpha=Math.PI/9; // 20 degree pressure angle, without profile shift.
const inv=t=>t-Math.atan(t);
const inRange=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
export function planGears(spec){
 const {id,teethA,teethB,boreA,boreB,module:m,backlash,thickness,axis,center}=spec;
 if(!id||typeof id!=='string'||![teethA,teethB].every(n=>Number.isInteger(n)&&inRange(n,12,120)))throw Error('歯数を各 12〜120 の整数にしてください。');
 if(!inRange(m,.25,25)||!inRange(thickness,.2,500)||!inRange(backlash,0,m*.7))throw Error('モジュール、厚さ、バックラッシを確認してください。バックラッシはモジュールの 70% 以下です。');
 if(!['X','Y','Z'].includes(axis)||!Array.isArray(center)||center.length!==3||!center.every(v=>inRange(v,-10000,10000)))throw Error('歯車の軸と位置を確認してください。');
 const spacing=m*(teethA+teethB)/2;
 const centerB=center.slice();centerB[axis==='X'?1:0]+=spacing;
 const drive={driver:id,follower:id+'-gear-b',teethA,teethB,centerA:center,centerB,axisA:axis,axisB:axis,reverse:true,mode:'gear',lead:1};
 function gear(z,bore,phase,at){
  const pitch=m*z/2,root=pitch-1.25*m,tip=pitch+m,base=pitch*Math.cos(alpha);
  if(!inRange(bore,0,2*root-.2)||bore>0&&bore<.1)throw Error(z+' 歯の軸穴径が大きすぎるか、小さすぎます。0 で穴なし、歯底円の直径は '+Number((2*root).toFixed(3))+' mm です。');
  // Split the requested circumferential play equally between both gears.
  const half=Math.PI/(2*z)-backlash/(4*pitch),halfBase=half+inv(Math.tan(alpha));
  const t0=Math.sqrt(Math.max(0,(root/base)**2-1)),t1=Math.sqrt((tip/base)**2-1);
  const halfTop=halfBase-inv(t1);
  if(halfTop<=.00005)throw Error('歯先が残りません。バックラッシを小さくしてください。');
  return {z,center:at,pitch,root,base,tip,phase,t0,t1,halfBase,halfTop,bore,land:2*tip*halfTop,wall:root-bore/2};
 }
 return {a:gear(teethA,boreA,0,center),b:gear(teethB,boreB,Math.PI+Math.PI/teethB,centerB),spacing,drive};
}

// Two cubic Hermite segments per flank, using the tangent of the involute.
// A radial line continues from the base circle down to the root circle.
export function gearCurve(g,draw){
 const {root,base,tip,z,t1,halfBase,halfTop,phase}=g;
 const pitch=2*Math.PI/z,t0=g.t0||.001,halfRoot=halfBase-inv(t0);
 const d=draw(polar(root,phase-halfRoot));
 const flank=(a,side,low,high)=>{
  const pos=t=>polar(base*Math.sqrt(1+t*t),a+side*(halfBase-inv(t)));
  const handle=(t,dt)=>{
   const p=pos(t),v=polar(base*t*dt/3,a+side*(halfBase-t));
   return [p[0]+v[0],p[1]+v[1]];
  };
  const mid=(low+high)/2;
  for(const [s,e] of [[low,mid],[mid,high]])d.cubicBezierCurveTo(pos(e),handle(s,e-s),handle(e,s-e));
 };
 for(let i=0;i<z;i++){
  const a=phase+i*pitch;
  if(!g.t0)d.lineTo(polar(base*Math.sqrt(1+t0*t0),a-halfRoot));
  flank(a,-1,t0,t1);
  d.threePointsArcTo(polar(tip,a+halfTop),polar(tip,a));
  flank(a,1,t1,t0);
  if(!g.t0)d.lineTo(polar(root,a+halfRoot));
  d.threePointsArcTo(polar(root,a+pitch-halfRoot),polar(root,a+pitch/2));
 }
 return d.close();
}
