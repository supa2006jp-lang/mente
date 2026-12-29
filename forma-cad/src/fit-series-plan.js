export const fitModes={inside:'内径の補正',outside:'外径の補正',gap:'片側のすき間',face:'面の移動量'};
export function fitSeries({count,step,centerValue,mode,initialGap=0}){
 if(![3,5].includes(count)||!Object.hasOwn(fitModes,mode)||![step,centerValue,initialGap].every(Number.isFinite)||
    step<.01||step>2||Math.abs(centerValue)>5||initialGap<0||initialGap>5)
  throw Error('候補の数、中心値、間隔（0.01〜2 mm）、元のすき間を確認してください。');
 const round=v=>Math.round(v*1e5)/1e5;
 return Array.from({length:count},(_,i)=>{
  const value=round(centerValue+step*(i-(count-1)/2));
  if(Math.abs(value)>5||mode==='gap'&&value<0)throw Error('すき間は0〜5 mm、補正は±5 mmに収めてください。');
  const distance=round(mode==='gap'?initialGap-value:mode==='inside'?-value/2:mode==='outside'?value/2:value);
  if(distance&&Math.abs(distance)<.001)throw Error('面の移動量は0.001 mm以上にしてください。');
  return {code:'ABCDE'[i],value,distance};
 });
}
export function fitOperation(id,face,choice,mode){
 return {id,type:'pull',target:face.bodyId,faces:[face],distance:choice.distance,
  trialFit:{mode,code:choice.code,value:choice.value}};
}
