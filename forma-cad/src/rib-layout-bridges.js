import {routeRecordIndices} from './rib-bridge-constraints.js';
import {bridgeSpanningTree} from './rib-bridge-network.js';
import * as R from 'replicad';
import {fuseSolids} from './solid-fuse.js';
import {plateKeepouts,areaOverlap,keepoutReservations} from './rib-layout-keepouts.js';
import {bridgeDetour} from './rib-bridge-routing.js';
const bounds=s=>{const b=s.boundingBox;try{return b.bounds;}finally{b.delete();}};
const overlap=(a,b)=>a[0].every((v,i)=>v<b[1][i]-.00001&&a[1][i]>b[0][i]+.00001);
const volume=s=>Math.abs(R.measureVolume(s));
function touches(a,b){if(!overlap(bounds(a),bounds(b)))return false;const cut=a.intersect(b);try{return volume(cut)>1e-6;}finally{cut.delete();}}
function footPoints(aid,height){
 const m=aid.mesh({tolerance:.2,angularTolerance:.4}),unique=new Map();for(let i=0;i<m.vertices.length;i+=3){const [x,y,z]=m.vertices.slice(i,i+3);if(z>=-.01&&z<=height+.01)unique.set(x.toFixed(2)+','+y.toFixed(2),[x,y]);}
 const points=[...unique.values()];if(points.length<=24)return points;
 // Keep actual edge vertices distributed around the footprint, never invented bbox corners.
 const out=[];for(let i=0;i<24;i++){const angle=i*Math.PI/12,c=Math.cos(angle),s=Math.sin(angle);const v=points.reduce((a,b)=>b[0]*c+b[1]*s>a[0]*c+a[1]*s?b:a);if(!out.includes(v))out.push(v);}return out;
}
function bar(a,b,width,height){const length=Math.hypot(b[0]-a[0],b[1]-a[1]);if(length<.001)return null;return R.makeBox([-.35,-width/2,0],[length+.35,width/2,height]).rotate(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,[0,0,0],[0,0,1]).translate([a[0],a[1],0]);}
export function connectLayoutWalls(records,moved,p,onProgress){
 if(records.length<2)return null;if(records.length>8)throw Error('連結する短い共有壁は8枚以内にしてください。');
 const height=p.rib.footThickness,width=Math.max(2,p.rib.lineWidth*3),points=records.map(r=>footPoints(r.aid,height)),parents=records.map((_,i)=>i),root=i=>parents[i]===i?i:parents[i]=root(parents[i]),forbidden=plateKeepouts(p,p.plateIndex||0),owned=[],keep=s=>(owned.push(s),s),baseline=[];
 const blockers=new Map(),sources=[...moved].map(([id,shape])=>({id,shape,box:bounds(shape)})).filter(v=>v.box[0][2]<height&&v.box[1][2]>0),obstacles=[...sources.map(v=>({min:v.box[0].slice(0,2),max:v.box[1].slice(0,2)})),...forbidden.flatMap(keepoutReservations)];
 const pairings=[];for(let i=0;i<records.length;i++)for(let j=i+1;j<records.length;j++){const pairs=points[i].flatMap(a=>points[j].map(b=>({a,b,length:Math.hypot(b[0]-a[0],b[1]-a[1])}))).sort((a,b)=>a.length-b.length);pairings.push({i,j,pairs:pairs.slice(0,10),distance:pairs[0]?.length??Infinity});}pairings.sort((a,b)=>a.distance-b.distance);
 const length=path=>path.slice(1).reduce((n,v,k)=>n+Math.hypot(v[0]-path[k][0],v[1]-path[k][1]),0),key=path=>JSON.stringify(path.map(v=>v.map(n=>Math.round(n*1e4)/1e4))),tested=new Map();
 function check(path,i,j){
  const id=i+':'+j+':'+key(path);if(tested.has(id))return tested.get(id);tested.set(id,null);const segments=[];let shape;
  try{
   for(let k=1;k<path.length;k++){const s=bar(path[k-1],path[k],width,height);if(s)segments.push(s);}if(!segments.length)return null;shape=fuseSolids(segments);const box=bounds(shape);
   if([0,1].some(k=>box[0][k]<-p.bed[k]/2+p.margin+p.brimWidth||box[1][k]>p.bed[k]/2-p.margin-p.brimWidth))return null;
   let blocked=false;for(const segment of segments){const b=bounds(segment);for(const v of forbidden)if(areaOverlap(b[0],b[1],v)){blocked=true;blockers.set('area:'+v.id,{code:'bridge',message:'橋が配置禁止エリアに重なります。',targets:[],regions:[[v.min.concat(0),v.max.concat(height)]]});}}
   for(const v of sources)if(touches(shape,v.shape)){blocked=true;blockers.set(v.id,{code:'bridge',message:'橋が部品に接触します。',targets:[v.id],regions:[v.box]});}
   if(blocked||!touches(shape,records[i].aid)||!touches(shape,records[j].aid))return null;
   const edge={shape:keep(shape),path,width,height,from:i,to:j,length:length(path),volumeCost:volume(shape),id};shape=null;tested.set(id,edge);return edge;
  }finally{shape?.delete();segments.forEach(s=>s.delete());}
 }
 function paths(pair,detour){return pair.pairs.slice(0,detour?4:10).flatMap(({a,b})=>{if(!detour)return [[a,b],[a,[a[0],b[1]],b],[a,[b[0],a[1]],b]];const route=bridgeDetour(a,b,obstacles,p.bed,{width,margin:p.margin+p.brimWidth});return route?[route]:[];});}
 try{
  const required=[];for(const route of (p.bridgeRoutes||[]).filter(r=>r.plate===(p.plateIndex||0))){const [i,j]=routeRecordIndices(route,records);if(i<0||j<0)throw Error('指定した橋の接続先がありません。');const edge=check(route.path,i,j);if(!edge)throw Object.assign(Error('指定した橋の経由点では接続・干渉・印刷範囲の検査に合格しません。'),{diagnostics:{issues:[...blockers.values(),{code:'bridge',targets:[...route.fromTargets,...route.toTargets],message:'経由点を動かして通り道を確保してください。'}]}});edge.manual=true;required.push(edge);baseline.push(edge);parents[root(j)]=root(i);}
  // Keep the previous connection order as a measured fallback.
  for(const pair of pairings){const {i,j}=pair;if(root(i)===root(j))continue;onProgress?.({stage:'基準となる橋の接続と干渉を確認しています'});let edge=null;for(const detour of [false,true]){for(const path of paths(pair,detour)){edge=check(path,i,j);if(edge)break;}if(edge)break;}if(edge){baseline.push(edge);parents[root(j)]=root(i);}}
  const graph=[...baseline];
  for(const [index,pair]of pairings.entries()){
   onProgress?.({stage:'橋全体の材料量を比較しています '+(index+1)+' / '+pairings.length});
   if(required.some(e=>[e.from,e.to].includes(pair.i)&&[e.from,e.to].includes(pair.j)))continue;
   const existing=graph.filter(e=>e.from===pair.i&&e.to===pair.j).sort((a,b)=>a.volumeCost-b.volumeCost)[0],seen=new Set();
   const options=[...paths(pair,false),...paths(pair,true)].filter(path=>{const k=key(path);if(seen.has(k)||existing&&length(path)>=existing.length-.001)return false;seen.add(k);return true;}).sort((a,b)=>length(a)-length(b));
   let found=0;for(const path of options.slice(0,20)){const edge=check(path,pair.i,pair.j);if(edge){graph.push(edge);if(++found===2)break;}}
  }
  const options=[parents.every((_,i)=>root(i)===root(0))?baseline:null,bridgeSpanningTree(records.length,graph,'volumeCost',required),bridgeSpanningTree(records.length,graph,'length',required)].filter(Boolean),seen=new Set(),baseVolume=records.reduce((n,r)=>n+volume(r.aid),0);let best=null,baselineVolume=null,compared=0;
  for(const edges of options){const signature=edges.map(e=>e.id).sort().join('|');if(seen.has(signature))continue;seen.add(signature);let aid;try{aid=fuseSolids([...records.map(r=>r.aid),...edges.map(e=>e.shape)],{onProgress});const solids=aid.solids;try{if(solids.length!==1)continue;}finally{solids.forEach(s=>s.delete());}const addition=Math.max(0,volume(aid)-baseVolume);compared++;if(edges===baseline)baselineVolume=addition;if(!best||addition<best.volume-1e-6){best={aid:keep(aid),edges,volume:addition};aid=null;}}catch(e){if(e instanceof WebAssembly.RuntimeError)throw e;}finally{aid?.delete();}}
  if(!best)throw Object.assign(Error('部品や配置禁止エリアに触れずに全ての共有壁を連結できません。'),{diagnostics:{issues:[...blockers.values()].slice(0,20)}});
  const contributions=[];let accumulated=fuseSolids(records.map(r=>r.aid));try{for(const e of best.edges){const before=volume(accumulated),next=fuseSolids([accumulated,e.shape]);accumulated.delete();accumulated=next;contributions.push(Math.max(0,volume(next)-before));}}finally{accumulated.delete();}
  return {aid:best.aid.clone(),bridgeShapes:best.edges.map(e=>e.shape.clone()),volume:best.volume,bridges:best.edges.map(({shape,id,volumeCost,...e},index)=>({...e,volume:contributions[index],fromTargets:records[e.from].targets||[],toTargets:records[e.to].targets||[],key:records[e.from].key+"~"+records[e.to].key})),optimization:{compared,baselineVolume,volume:best.volume,savedVolume:baselineVolume===null?0:Math.max(0,baselineVolume-best.volume)}};
 }finally{owned.reverse().forEach(s=>s.delete());}
}
