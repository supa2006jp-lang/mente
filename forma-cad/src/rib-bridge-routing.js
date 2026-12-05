// Orthogonal visibility grid, expanded by the bridge half-width and end overlap.
// The native builder checks every resulting segment again against real solids.
export function bridgeDetour(start,end,obstacles,bed,{width=2,margin=3,maxNodes=12000}={}){
 const pad=width/2+.4,lo=bed.slice(0,2).map(n=>-n/2+margin+pad),hi=bed.slice(0,2).map(n=>n/2-margin-pad),rects=obstacles.map(b=>({min:b.min.map(v=>v-pad),max:b.max.map(v=>v+pad)}));
 const inside=p=>p.some((v,i)=>v<lo[i]||v>hi[i])||rects.some(r=>p.every((v,i)=>v>r.min[i]+1e-7&&v<r.max[i]-1e-7));if(inside(start)||inside(end))return null;
 let coords=[0,1].map(k=>[...new Set([lo[k],hi[k],start[k],end[k],...rects.flatMap(r=>[r.min[k],r.max[k]])].filter(v=>v>=lo[k]&&v<=hi[k]))].sort((a,b)=>a-b));
 if(coords[0].length*coords[1].length>maxNodes)coords=[0,1].map(k=>[...new Set([start[k],end[k],...Array.from({length:61},(_,i)=>lo[k]+(hi[k]-lo[k])*i/60)])].sort((a,b)=>a-b));
 const [xs,ys]=coords,nx=xs.length,point=id=>[xs[id%nx],ys[Math.floor(id/nx)]],id=p=>ys.indexOf(p[1])*nx+xs.indexOf(p[0]),first=id(start),last=id(end),dist=new Map([[first,0]]),from=new Map(),closed=new Set(),open=[{id:first,cost:0}],blocked=new Map();
 const isBlocked=i=>{if(!blocked.has(i))blocked.set(i,inside(point(i)));return blocked.get(i);};
 function clear(a,b){return !rects.some(r=>a[0]===b[0]?a[0]>r.min[0]+1e-7&&a[0]<r.max[0]-1e-7&&Math.min(a[1],b[1])<r.max[1]-1e-7&&Math.max(a[1],b[1])>r.min[1]+1e-7:a[1]>r.min[1]+1e-7&&a[1]<r.max[1]-1e-7&&Math.min(a[0],b[0])<r.max[0]-1e-7&&Math.max(a[0],b[0])>r.min[0]+1e-7);}
 while(open.length){open.sort((a,b)=>b.cost-a.cost);const at=open.pop().id;if(closed.has(at))continue;if(at===last){const route=[end];let prev=last;while(prev!==first){prev=from.get(prev);route.unshift(point(prev));}const simple=route.filter((p,i)=>!i||i===route.length-1||!(route[i-1][0]===p[0]&&p[0]===route[i+1][0]||route[i-1][1]===p[1]&&p[1]===route[i+1][1]));return simple.length<=26?simple:null;}
  closed.add(at);const x=at%nx,y=Math.floor(at/nx),a=point(at);for(const [ix,iy]of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){if(ix<0||ix>=nx||iy<0||iy>=ys.length)continue;const next=iy*nx+ix;if(closed.has(next)||isBlocked(next))continue;const b=point(next);if(!clear(a,b))continue;const d=dist.get(at)+Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);if(d<(dist.get(next)??Infinity)){dist.set(next,d);from.set(next,at);open.push({id:next,cost:d+Math.abs(b[0]-end[0])+Math.abs(b[1]-end[1])});}}
 }return null;
}
