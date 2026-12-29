// Conservative envelopes of the solids, expanded by cable radius + clearance.
// Vertices retain the incoming direction, since every turn needs two
// tangents of at least the specified bend radius.
const eps=1e-6;
const dist=(a,b)=>Math.hypot(...a.map((x,k)=>x-b[k]));
const mix=(a,b,f)=>a.map((x,k)=>x+(b[k]-x)*f);
const toward=(a,b,n)=>mix(a,b,n/dist(a,b));
const finite=p=>Array.isArray(p)&&p.length===3&&p.every(x=>Number.isFinite(x)&&Math.abs(x)<1e6);
function hits(a,b,{min,max},extra=0){
 let lo=0,hi=1;
 for(let i=0;i<3;i++){
  const v=b[i]-a[i],p=min[i]-extra,q=max[i]+extra;
  if(Math.abs(v)<1e-10){if(a[i]<p||a[i]>q)return false;continue;}
  const u=(p-a[i])/v,w=(q-a[i])/v;
  lo=Math.max(lo,Math.min(u,w));hi=Math.min(hi,Math.max(u,w));
  if(lo>hi)return false;
 }
 return true;
}
function corner(a,b,c,r){
 const p=toward(b,a,r),q=toward(b,c,r),center=p.map((x,k)=>x+q[k]-b[k]);
 const at=t=>p.map((x,k)=>center[k]+(x-center[k])*Math.cos(t*Math.PI/2)+(q[k]-center[k])*Math.sin(t*Math.PI/2));
 return {p,q,at};
}
function roundedRoute(points,r){
 const segments=[];let p=points[0],length=0;
 const line=q=>{const d=dist(p,q);if(d>eps){segments.push([p,q]);length+=d;}p=q;};
 for(let i=1;i+1<points.length;i++){
  const bend=corner(points[i-1],points[i],points[i+1],r);
  line(bend.p);segments.push([bend.p,bend.at(.5),bend.q]);length+=Math.PI*r/2;p=bend.q;
 }
 line(points.at(-1));
 return {points,segments,length,bends:points.length-2};
}
function push(heap,node){
 let n=heap.length;
 while(n>0){
  const parent=(n-1)>>1;
  if(heap[parent].f<=node.f)break;
  heap[n]=heap[parent];n=parent;
 }
 heap[n]=node;
}
function pop(heap){
 const min=heap[0],tail=heap.pop();
 if(!heap.length)return min;
 let n=0;
 while(n*2+1<heap.length){
  let k=n*2+1;if(heap[k+1]?.f<heap[k].f)k++;
  if(heap[k].f>=tail.f)break;
  heap[n]=heap[k];n=k;
 }
 heap[n]=tail;
 return min;
}
export function planCable(spec,solids){
 const {start,end,diameter:d,radius:r,clearance,wall,avoid}=spec;
 if(!finite(start)||!finite(end)||dist(start,end)<.01)throw Error('異なる始点と終点を指定してください。');
 if(![d,r,clearance,wall].every(x=>Number.isFinite(x)&&x>=0&&x<10000)||d<.1||wall>=d/2||r<=d/2+.001)
  throw Error('曲げ半径は外径の半分より大きく、肉厚は半径未満で指定してください。');
 if(!Array.isArray(avoid)||solids.length!==avoid.length||avoid.length>500)throw Error('避ける部品を確認してください（最大500点）。');
 const m=d/2+clearance;
 const boxes=solids.map(b=>({min:b.min.map(x=>x-m),max:b.max.map(x=>x+m)}));
 for(const [name,p] of [['始点',start],['終点',end]]){
  if(boxes.some(b=>hits(p,p,b)))throw Error(name+'が部品の外形に近すぎます。端点か、避ける部品とすき間を調整してください。');
 }
 const blocked=(a,b,extra=0)=>boxes.some(box=>hits(a,b,box,extra));
 if(!blocked(start,end))return roundedRoute([start,end],r);
 // Include both exterior detours and channels between multiple obstacles.
 const grid=start.map((v,k)=>{
  const vals=new Set([v,end[k],v-2*r-.01,v+2*r+.01,end[k]-2*r-.01,end[k]+2*r+.01]);
  const near=boxes.flatMap(b=>[b.min[k]-r-.02,b.max[k]+r+.02]);
  const ranked=[...new Set(near)].sort((a,b)=>Math.abs(a-v)+Math.abs(a-end[k])-Math.abs(b-v)-Math.abs(b-end[k]));
  for(const x of [Math.min(...near),Math.max(...near),...ranked.slice(0,14)])vals.add(x);
  return [...vals];
 });
 const heap=[],costs=new Map();
 const add=(p,k,prev,cost)=>{
  const key=p.join('/')+':'+k+':'+(prev?Math.sign(p[k]-prev.p[k]):0);
  if((costs.get(key)??Infinity)<=cost+eps)return;
  costs.set(key,cost);push(heap,{p,k,prev,cost,key,f:cost+dist(p,end)});
 };
 add(start,-1,null,0);let budget=Math.max(4000,Math.round(2400000/(boxes.length+1)));
 while(heap.length&&budget-->0){
  const state=pop(heap),{p,k,prev,cost}=state;
  if(costs.get(state.key)<cost-eps)continue;
  if(dist(p,end)<eps){
   const path=[];for(let it=state;it;it=it.prev)path.unshift(it.p);
   return roundedRoute(path,r);
  }
  for(let axis=0;axis<3;axis++){
   if(k===axis)continue;
   for(const v of grid[axis]){
    const q=p.slice();q[axis]=v;
    const length=Math.abs(p[axis]-v),terminal=dist(q,end)<eps;
    if(length<.001||length+eps<(prev?r:0)+(terminal?0:r))continue;
    if(blocked(p,q))continue;
    // The whole quarter-circle lies inside its two tangent lengths.
    if(prev){
     const {p:a,q:b}=corner(prev.p,p,q,r);
     const lo=p.map((x,i)=>Math.min(x,a[i],b[i])),hi=p.map((x,i)=>Math.max(x,a[i],b[i]));
     if(boxes.some(box=>lo.every((x,i)=>x<=box.max[i]&&hi[i]>=box.min[i])))continue;
    }
    add(q,axis,state,cost+length+(prev?r*.05:0));
   }
  }
 }
 throw Error('指定半径で通る経路が見つかりません。端点の位置か避ける部品を変更してください。外形を直方体として検査しています。');
}
