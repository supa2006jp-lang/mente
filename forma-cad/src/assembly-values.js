// Portable definitions. Do not serialize preview meshes or the slider pose.
const text=v=>typeof v==='string'&&v.trim().length>0&&v.length<=512&&!/[\x00-\x1f]/.test(v);
const finite=(v,lo=-1e6,hi=1e6)=>Number.isFinite(v)&&v>=lo&&v<=hi;
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(n=>finite(n));
const invalid=message=>{throw Error(message);};
export function readChain(rows){
 if(!Array.isArray(rows)||rows.length<2||rows.length>60)invalid('積み上げる寸法を2〜60行で指定してください。');
 return rows.map((r,i)=>{
  const {name,value,below,above,sign,count,source,axis}=r||{};
  if(!text(name)||!finite(value,0)||!finite(below,0,value)||!finite(above,0)||![1,-1].includes(sign)||
     !Number.isInteger(count)||!finite(count,1,1000)||(source!=null&&(!text(source)||!['X','Y','Z'].includes(axis))))
   invalid((i+1)+' 行目の名前、寸法、許容差、個数を確認してください。');
  return {name,value,below,above,sign,count,...(source?{source,axis}:{})};
 });
}
export function toleranceStack(rows){
 const items=readChain(rows);
 if(!items.some(r=>r.sign===1)||!items.some(r=>r.sign===-1))invalid('受け側（＋）と中に入る部品（−）の両方を指定してください。');
 let nominal=0,low=0,high=0;
 const contributions=items.map(({value,sign,count,below,above,name})=>{
  nominal+=sign*value*count;
  low+=(sign>0?below:above)*count;
  high+=(sign>0?above:below)*count;
  return {name,range:(below+above)*count};
 });
 const round=n=>Number(n.toFixed(9));
 return {nominal:round(nominal),min:round(nominal-low),max:round(nominal+high),contributions};
}
export function readDrive(data){
 const {driver,follower,axisA,axisB,centerA,centerB,mode,teethA,teethB,lead,reverse}=data||{};
 if(!text(driver)||!text(follower)||driver===follower||![axisA,axisB].every(v=>['X','Y','Z'].includes(v))||
  !vec(centerA)||!vec(centerB)||!['gear','screw'].includes(mode)||
  ![teethA,teethB].every(n=>Number.isInteger(n)&&finite(n,1,10000))||!finite(lead,.0001,10000)||typeof reverse!=='boolean')
  invalid('別々の2部品と回転軸、歯数、1回転の送りを確認してください。');
 return {driver,follower,axisA,axisB,centerA:centerA.slice(),centerB:centerB.slice(),mode,teethA,teethB,lead,reverse};
}
export function driveValue(data,value,fromFollower=false){
 const d=readDrive(data);
 const factor=(d.reverse?-1:1)*(d.mode==='gear'?d.teethA/d.teethB:d.lead/360);
 const angle=fromFollower?value/factor:value;
 if(!finite(angle,-360000,360000))invalid('入力側の回転は±1000回転までです。');
 return {angle,output:angle*factor,factor};
}
export function assemblyDefinitions(data){
 const result={};
 if(data.chain!=null)result.chain=readChain(data.chain);
 if(data.drive!=null)result.drive=readDrive(data.drive);
 return result;
}
