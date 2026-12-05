// Local, commanded-path connectivity estimate. It does not model adhesion or material flow.
export function createRibPathState(bridge){return {bridge,paths:[],unknown:false,limited:false};}
export function recordRibPath(state,a,b,width,height){const m=state.bridge;if(!m)return;const local=p=>{const x=p[0]-m.origin[0],y=p[1]-m.origin[1];return [x*m.direction[0]+y*m.direction[1],-x*m.direction[1]+y*m.direction[0],p[2]-m.origin[2]];},u=local(a),v=local(b),w=width||0,h=height||0;
 if(Math.max(u[2],v[2])<0||Math.min(u[2],v[2])-h>m.height)return;
 const clipped=clip2(u,v,[m.start-w/2,-m.halfWidth-w/2],[m.end+w/2,m.halfWidth+w/2]);if(!clipped)return;
 if(!width||!height||width>10||height>10||Math.abs(u[2]-v[2])>.001){state.unknown=true;return;}
 if(state.paths.length>=3000){state.limited=true;return;}state.paths.push({a:clipped[0],b:clipped[1],z:v[2],width,height});
}
function clip2(a,b,lo,hi){let low=0,high=1;for(let i=0;i<2;i++){const d=b[i]-a[i];if(Math.abs(d)<1e-12){if(a[i]<lo[i]||a[i]>hi[i])return null;}else{let x=(lo[i]-a[i])/d,y=(hi[i]-a[i])/d;if(x>y)[x,y]=[y,x];low=Math.max(low,x);high=Math.min(high,y);if(low>high)return null;}}return [a.slice(0,2).map((v,i)=>v+(b[i]-v)*low),a.slice(0,2).map((v,i)=>v+(b[i]-v)*high)];}
function pointDistance(p,a,b){const v=b.map((x,i)=>x-a[i]),t=Math.max(0,Math.min(1,((p[0]-a[0])*v[0]+(p[1]-a[1])*v[1])/(v[0]*v[0]+v[1]*v[1]||1)));return Math.hypot(p[0]-a[0]-t*v[0],p[1]-a[1]-t*v[1]);}
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function distance(a,b,c,d){if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0)return 0;return Math.min(pointDistance(a,c,d),pointDistance(b,c,d),pointDistance(c,a,b),pointDistance(d,a,b));}
export function ribPathConnectivity(state,{confirmed,complete=true,metadataAvailable=true}={}){
 const m=state.bridge;if(!confirmed)return {status:'unaligned',reason:'位置未確認',layers:[]};if(!m||state.unknown||state.limited||!complete||!metadataAvailable)return {status:'unknown',reason:state.limited?'接続範囲の経路が3,000区間を超えました':!complete?'未対応命令があるため連続性を判定できません':'押出幅・層厚または接続範囲が不明です',layers:[]};
 const groups=new Map();for(const p of state.paths){const key=p.z.toFixed(4);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(p);}const layers=[];
 for(const paths of groups.values()){const parent=paths.map((_,i)=>i),find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;},ordered=paths.map((p,i)=>({p,i,lo:Math.min(p.a[0],p.b[0])-p.width/2,hi:Math.max(p.a[0],p.b[0])+p.width/2})).sort((a,b)=>a.lo-b.lo);
  for(let i=0;i<ordered.length;i++)for(let j=i+1;j<ordered.length&&ordered[j].lo<ordered[i].hi+.005;j++){const a=ordered[i],b=ordered[j];if(Math.min(a.p.a[1],a.p.b[1])-a.p.width/2>Math.max(b.p.a[1],b.p.b[1])+b.p.width/2||Math.min(b.p.a[1],b.p.b[1])-b.p.width/2>Math.max(a.p.a[1],a.p.b[1])+a.p.width/2)continue;if(distance(a.p.a,a.p.b,b.p.a,b.p.b)<(a.p.width+b.p.width)/2-.005)parent[find(a.i)]=find(b.i);}
  const components=new Map();for(const {i,lo,hi}of ordered){const key=find(i),range=components.get(key)||[Infinity,-Infinity];range[0]=Math.min(range[0],lo);range[1]=Math.max(range[1],hi);components.set(key,range);}const connected=[...components.values()].some(([a,b])=>a<m.start+.005&&b>m.end-.005),reached=Math.max(m.start,...[...components.values()].filter(([a])=>a<m.start+.005).map(([,b])=>b)),next=Math.min(m.end,...[...components.values()].filter(([a])=>a>reached).map(([a])=>a));layers.push({z:paths[0].z+m.origin[2],connected,gap:connected?null:worldGap(m,Math.min(reached,m.end),Math.max(Math.min(reached+.1,m.end),next),paths[0].z,paths[0].height)});
 }
 const connectedLayers=layers.filter(l=>l.connected).length;return {status:connectedLayers?'connected':'disconnected',connectedLayers,layers,reason:connectedLayers?'幅を含めた経路の重なりによる連続推定':'指定の接続範囲内で本体から壁までの連続経路が見つかりません',bounds:layers.find(l=>l.gap)?.gap||worldGap(m,m.start,m.end,m.height,m.height)};
}
function worldGap(m,from,to,z,h){const pts=[];for(const x of [from,to])for(const y of [-m.halfWidth,m.halfWidth])for(const height of [z-h,z])pts.push([m.origin[0]+x*m.direction[0]-y*m.direction[1],m.origin[1]+x*m.direction[1]+y*m.direction[0],m.origin[2]+height]);return [[0,1,2].map(i=>Math.min(...pts.map(p=>p[i]))),[0,1,2].map(i=>Math.max(...pts.map(p=>p[i])))];}
