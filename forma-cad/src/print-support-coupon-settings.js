const round=n=>Number(n.toFixed(4));
export const comparisonNames={snapWidth:'くびれの残り厚み',topGap:'本体との上側すき間',interfaceSpacing:'上面の接触線のすき間'};

export function comparisonDefaults(p,kind){
 if(kind==='topGap'){
  const h=p.layerHeight,first=Math.max(1,Math.min(Math.floor(1.5/h+1e-6)-2,Math.round(p.topGap/h)-1));
  return [0,1,2].map(i=>round(h*(first+i)));
 }
 if(kind==='interfaceSpacing'){
  const mid=Math.max(.2,Math.min(1.4,p.interfaceSpacing));
  return [mid-.1,mid,mid+.1].map(round);
 }
 const step=Math.min(.1,Math.floor((p.wallThickness-p.lineWidth-.01)*500)/1000);
 if(step<.005)return [];
 const mid=Math.max(p.lineWidth+step,Math.min(p.wallThickness-.01-step,p.snapWidth??p.lineWidth+step));
 return [mid-step,mid,mid+step].map(round);
}
export function variantSettings(p,kind,value){
 if(!Object.hasOwn(comparisonNames,kind)||!Number.isFinite(value))throw Error('比較条件とA・B・Cの値を確認してください');
 if(kind==='snapWidth')return {snapEnd:p.snapEnd&&p.snapEnd!=='off'?p.snapEnd:'top',snapWidth:value};
 if(kind==='interfaceSpacing')return {wallRoof:true,contactLines:true,topContactLines:true,interfaceSpacing:value};
 return {topGap:value};
}

// 5 mm margin on each side, with a 6 mm corridor between requested crops.
// Keep the same print orientation across all three samples.
export function comparisonLayout(width,depth){
 const gap=6,max=170;
 for(const columns of [3,1,2]){
  const rows=Math.ceil(3/columns),w=columns*(width+gap)-gap,d=rows*(depth+gap)-gap;
  if(w>max||d>max)continue;
  const positions=[0,1,2].map(i=>{
   const row=Math.floor(i/columns),size=Math.min(columns,3-row*columns);
   return [(i%columns-(size-1)/2)*(width+gap),(row-(rows-1)/2)*(depth+gap)];
  });
  return {width:w,depth:d,columns,positions};
 }
 throw Error('A1 miniの1枚に3個収まりません。幅か奥行きを52 mm以下、または両方を82 mm以下にしてください');
}
