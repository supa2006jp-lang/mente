// Prismatic rectangular cantilever, concentrated load at free end.
// User-supplied modulus in MPa (N/mm^2), all linear dimensions in mm.
export function flexure({length:l,thickness:t,width:b,hook,clearance,modulus:E,strainLimit:limit}){
 if(![l,t,b,hook,clearance,E,limit].every(Number.isFinite)||[l,t,b].some(n=>n<.01||n>1e4)||
    hook<0||clearance<0||hook+clearance>1000||E<0||E>1e6||limit<0||limit>100)throw Error('腕の長さ、断面、たわみ量と入力単位を確認してください。');
 const delta=hook+clearance,ratio=delta/l,inertia=b*t**3/12;
 const strain=1.5*t*delta/(l*l)*100;
 const stress=E?E*strain/100:null;
 const load=E?3*E*inertia*delta/(l*l*l):null;
 const minLength=limit?Math.sqrt(150*t*delta/limit):null;
 const steps=Array.from({length:41},(_,i)=>{
  const s=i/40;
  return {x:l*s,y:delta*s*s*(3-s)*.5,ratio:1-s,strain:strain*(1-s)};
 });
 return {delta,strain,stress,load,minLength,steps,over:limit>0&&strain>limit,
  outside:ratio>.1||t/l>.2};
}
