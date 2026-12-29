// Each surface can be at either end of its independent, symmetric error band.
// Diametral and one-side quantities are deliberately never mixed.
export function fitEnvelope({low,high=low,errorA,errorB,min,max}){
 if(![low,high,errorA,errorB,min,max].every(Number.isFinite)||low>high||errorA<0||errorB<0||max<min)
  throw Error('誤差は0以上で、最小値と最大値を順に入力してください。');
 const error=errorA+errorB,smallest=low-error,largest=high+error;
 const increase=min-smallest,decrease=largest-max,tight=increase>1e-7,loose=decrease>1e-7;
 return {smallest,largest,tight,loose,hit:smallest< -1e-7,error,
  shift:increase+decrease>1e-7?null:tight?increase:loose?-decrease:0,
  excess:Math.max(0,increase+decrease)};
}
