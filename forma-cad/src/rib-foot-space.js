const EPS=1e-7;
export const footDirections=[[1,0],[-1,0],[0,1],[0,-1],[Math.SQRT1_2,Math.SQRT1_2],[-Math.SQRT1_2,Math.SQRT1_2],[Math.SQRT1_2,-Math.SQRT1_2],[-Math.SQRT1_2,-Math.SQRT1_2]];
export const footDirectionNames=['右（+X）','左（−X）','奥（+Y）','手前（−Y）','右奥','左奥','右手前','左手前'];
export function footPolygon(point,d,length,width,root){const t=[-d[1],d[0]];return [[-root,-width/2],[length,-width/2],[length,width/2],[-root,width/2]].map(([x,y])=>point.map((v,i)=>v+d[i]*x+t[i]*y));}
const rectangle=(a,b)=>[[a[0],a[1]],[b[0],a[1]],[b[0],b[1]],[a[0],b[1]]];
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const on=(a,b,p)=>Math.abs(cross(a,b,p))<EPS&&p.every((v,i)=>v>=Math.min(a[i],b[i])-EPS&&v<=Math.max(a[i],b[i])+EPS);
function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(on(a,b,p))return true;if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
function crosses(a,b,c,d){return cross(a,b,c)*cross(a,b,d)<-EPS&&cross(c,d,a)*cross(c,d,b)<-EPS||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b);}
function overlaps(a,b){return a.some(p=>inside(p,b))||b.some(p=>inside(p,a))||a.some((p,i)=>b.some((q,j)=>crosses(p,a[(i+1)%a.length],q,b[(j+1)%b.length])));}
function distance(p,a,b){const u=b.map((v,i)=>v-a[i]),v=p.map((n,i)=>n-a[i]),t=Math.max(0,Math.min(1,(v[0]*u[0]+v[1]*u[1])/(u[0]*u[0]+u[1]*u[1])));return Math.hypot(...p.map((n,i)=>n-a[i]-t*u[i]));}
function meets(poly,a){if(a.shape==='circle')return inside(a.center,poly)||poly.some((p,i)=>distance(a.center,p,poly[(i+1)%poly.length])<=a.radius+EPS);return overlaps(poly,a.shape==='polygon'?a.points:rectangle(a.min,a.max));}
export function footSpace(point,d,{length,width,root,bed,margin,obstacles=[],obstacleReason,keepouts=[],keepoutClearance=0}){
 const reason=n=>{const poly=footPolygon(point,d,n,width,root);
  if(poly.some(p=>p.some((v,i)=>v< -bed[i]/2+margin-EPS||v>bed[i]/2-margin+EPS)))return {reason:'bed',obstruction:{kind:'bed',bounds:[[-bed[0]/2+margin,-bed[1]/2+margin,0],[bed[0]/2-margin,bed[1]/2-margin,.3]]}};
  const hits=obstacles.filter(o=>meets(poly,o));if(hits.length){const blocked=obstacleReason?obstacleReason(point,d,n,hits):hits[0].kind||'part';if(blocked)return blocked;}
  const brim=footPolygon(point,d,n+keepoutClearance,width+keepoutClearance*2,root+keepoutClearance);
  const area=keepouts.find(o=>meets(brim,o));if(area){const points=area.points||[],a=area.min||[0,1].map(i=>area.shape==='circle'?area.center[i]-area.radius:Math.min(...points.map(p=>p[i]))),b=area.max||[0,1].map(i=>area.shape==='circle'?area.center[i]+area.radius:Math.max(...points.map(p=>p[i])));return {reason:'keepout',obstruction:{kind:'keepout',bounds:[[...a,0],[...b,.3]]}};}return null;
 };
 const result=(length,cause)=>({length,...(typeof cause==='string'?{reason:cause}:cause||{reason:null})});
 const blocked=reason(length);if(!blocked)return {length,reason:null};const atRoot=reason(0);if(atRoot)return result(0,atRoot);
 let lo=0,hi=length;for(let i=0;i<16;i++){const mid=(lo+hi)/2;if(reason(mid))hi=mid;else lo=mid;}
 const actual=Math.floor(lo*10)/10;return result(actual,reason(Math.min(length,actual+.11))||blocked);
}
