const blocked=r=>r.status==='interference';
export function refineMotion(rows,evaluate,{tolerance=.25,maxChecks=60,travelBound=delta=>Math.abs(delta)}={}){
 if(!Number.isFinite(tolerance)||tolerance<.01||tolerance>10||!Number.isInteger(maxChecks)||maxChecks<1||maxChecks>200)throw Error('詳細検査の精度・上限を確認してください');
 const ordered=[...rows].sort((a,b)=>a.value-b.value),queue=[],unresolved=[];let checks=0;
 const consider=(a,b)=>{if(!a.complete||!b.complete){unresolved.push([a.value,b.value]);return;}if(blocked(a)&&blocked(b))return;const span=b.value-a.value;if(!blocked(a)&&!blocked(b)&&Math.max(a.motionDistanceLower||0,b.motionDistanceLower||0)>travelBound(span)+.001)return;if(span<=tolerance){if(!blocked(a)&&!blocked(b))unresolved.push([a.value,b.value]);return;}queue.push([a,b]);};
 for(let i=1;i<ordered.length;i++)consider(ordered[i-1],ordered[i]);
 while(queue.length&&checks<maxChecks){queue.sort((x,y)=>Number(blocked(y[0])!==blocked(y[1]))-Number(blocked(x[0])!==blocked(x[1]))||(y[1].value-y[0].value)-(x[1].value-x[0].value));const [a,b]=queue.shift(),row={...evaluate((a.value+b.value)/2),refined:true};ordered.push(row);checks++;consider(a,row);consider(row,b);}
 unresolved.push(...queue.map(([a,b])=>[a.value,b.value]));ordered.sort((a,b)=>a.value-b.value);const transitions=[];for(let i=1;i<ordered.length;i++){const a=ordered[i-1],b=ordered[i];if(a.complete&&b.complete&&blocked(a)!==blocked(b))transitions.push({from:a.value,to:b.value,entering:blocked(b),accuracy:b.value-a.value});}
 return {rows:ordered,transitions,unresolved,checks,tolerance};
}
