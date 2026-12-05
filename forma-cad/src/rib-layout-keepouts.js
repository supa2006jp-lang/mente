const EPS=1e-6;
const point=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite);
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function crosses(a,b,c,d){const x=cross(a,b,c),y=cross(a,b,d),z=cross(c,d,a),w=cross(c,d,b);return x*y<-EPS&&z*w<-EPS;}
const onSegment=(a,b,p)=>Math.abs(cross(a,b,p))<EPS&&p.every((v,i)=>v>=Math.min(a[i],b[i])-EPS&&v<=Math.max(a[i],b[i])+EPS);
const intersects=(a,b,c,d)=>crosses(a,b,c,d)||onSegment(a,b,c)||onSegment(a,b,d)||onSegment(c,d,a)||onSegment(c,d,b);
export function layoutKeepouts(value=[],bed=[180,180,180]){
 if(!Array.isArray(value)||value.length>100)throw Error('配置禁止エリアは100個までです。');
 return value.map((a,i)=>{if(!a||a.plate!=null&&(!Number.isInteger(a.plate)||a.plate<0||a.plate>59))throw Error('配置禁止エリアのプレートを確認してください。');const shape=a.shape||'rect';let min,max,extra={};
 if(shape==='circle'){if(!point(a.center)||!Number.isFinite(a.radius)||a.radius<=0)throw Error('円の中心と半径を確認してください。');min=a.center.map(v=>v-a.radius);max=a.center.map(v=>v+a.radius);extra={center:[...a.center],radius:a.radius};}
 else if(shape==='polygon'){const p=a.points;if(!Array.isArray(p)||p.length<3||p.length>32||!p.every(point))throw Error('多角形は3～32頂点です。');let area=0;for(let j=0;j<p.length;j++){const next=p[(j+1)%p.length];if(Math.hypot(...p[j].map((v,k)=>v-next[k]))<.01)throw Error('多角形の重複した頂点を削除してください。');area+=p[j][0]*next[1]-p[j][1]*next[0];for(let k=j+2;k<p.length;k++){if(j===0&&k===p.length-1)continue;if(intersects(p[j],next,p[k],p[(k+1)%p.length]))throw Error('多角形の辺が交差しています。');}}if(Math.abs(area)<.01)throw Error('多角形の面積が小さすぎます。');min=[0,1].map(j=>Math.min(...p.map(v=>v[j])));max=[0,1].map(j=>Math.max(...p.map(v=>v[j])));extra={points:p.map(v=>[...v])};}
 else if(shape==='rect'&&point(a.min)&&point(a.max)){min=[...a.min];max=[...a.max];}else throw Error('配置禁止エリアの形状を確認してください。');
 if(min.some((v,j)=>v>=max[j]||v< -bed[j]/2-EPS||max[j]>bed[j]/2+EPS))throw Error('配置禁止エリアをプレート内に収めてください。');return {id:String(a.id||'area-'+i).slice(0,80),name:String(a.name||'配置禁止').slice(0,80),...(shape==='rect'?{}:{shape}),min,max,plate:a.plate??null,...extra};});
}
export const plateKeepouts=(p,index=0)=>(p.keepouts||[]).filter(a=>a.plate===null||a.plate===undefined||a.plate===index);
const boxOverlap=(min,max,a)=>min[0]<a.max[0]-EPS&&max[0]>a.min[0]+EPS&&min[1]<a.max[1]-EPS&&max[1]>a.min[1]+EPS;
function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
export function areaOverlap(min,max,a){if(!boxOverlap(min,max,a))return false;if(a.shape==='circle'){const q=a.center.map((v,i)=>Math.max(min[i],Math.min(max[i],v)));return Math.hypot(...q.map((v,i)=>v-a.center[i]))<a.radius-EPS;}if(a.shape!=='polygon')return true;const rect=[[min[0],min[1]],[max[0],min[1]],[max[0],max[1]],[min[0],max[1]]];return rect.some(v=>inside(v,a.points))||a.points.some(v=>v.every((n,i)=>n>min[i]+EPS&&n<max[i]-EPS))||rect.some((v,i)=>a.points.some((p,j)=>crosses(v,rect[(i+1)%4],p,a.points[(j+1)%a.points.length])))||inside(min.map((v,i)=>(v+max[i])/2),a.points);}
// Conservative horizontal strips keep curved/polygon edges clear without reserving the whole bounding box.
export function keepoutReservations(a){if(!a.shape||a.shape==='rect')return [a];const ys=[a.min[1],a.max[1],...Array.from({length:15},(_,i)=>a.min[1]+(a.max[1]-a.min[1])*(i+1)/16),...(a.points||[]).map(p=>p[1])].sort((x,y)=>x-y),out=[];
 for(let i=1;i<ys.length;i++){const lo=ys[i-1],hi=ys[i];if(hi-lo<EPS)continue;let xs=[];if(a.shape==='circle'){const dy=Math.max(lo-a.center[1],a.center[1]-hi,0),dx=Math.sqrt(Math.max(0,a.radius*a.radius-dy*dy));xs=[a.center[0]-dx,a.center[0]+dx];}else{for(let j=0;j<a.points.length;j++){const p=a.points[j],q=a.points[(j+1)%a.points.length];if(p[1]>=lo-EPS&&p[1]<=hi+EPS)xs.push(p[0]);for(const y of [lo,hi])if(Math.abs(q[1]-p[1])>EPS&&y>=Math.min(p[1],q[1])-EPS&&y<=Math.max(p[1],q[1])+EPS)xs.push(p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]));}}if(xs.length)out.push({min:[Math.min(...xs),lo],max:[Math.max(...xs),hi]});}return out;
}
