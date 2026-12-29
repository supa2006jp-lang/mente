import {repairEngine} from './stl-auto-repair.js';
import {inspectStlMesh} from './stl-mesh-health.js';
import {partBounds} from './trial-core.js';

function capsule({x,y,a,b},r){
 const angle=Math.atan2(b-y,a-x);
 const pts=[];
 for(const [cx,cy,t] of [[a,b,-Math.PI/2],[x,y,Math.PI/2]]){
  for(let i=0;i<=8;i++){
   const u=angle+t+Math.PI*i/8;
   pts.push([cx+r*Math.cos(u),cy+r*Math.sin(u)]);
  }
 }
 return pts;
}
function asPart(s,id){
 const m=s.getMesh();
 return {id,vertices:Float32Array.from(m.vertProperties),triangles:Uint32Array.from(m.triVerts)};
}
function shells(s){
 const items=s.decompose();
 try{return items.length;}finally{items.forEach(x=>x.delete());}
}
export async function thickenStroke({parts,owner,lines,radius},progress){
 const source=parts[owner];
 if(!source||!Number.isInteger(owner)||!Number.isFinite(radius)||radius<.03||radius>2||
   !Array.isArray(lines)||!lines.length||lines.length>12000||lines.some(l=>l.owner!==owner||![l.x,l.y,l.a,l.b,l.low,l.high].every(x=>Number.isFinite(x)&&Math.abs(x)<=1e5)||l.low>=l.high))
  throw Error('補強箇所と広げる量を確認してください。大きい候補は対象の層を絞ってください。');
 const api=await repairEngine(),temps=[];
 const keep=x=>{temps.push(x);return x;};
 const solid=p=>{
  const m=new api.Mesh({numProp:3,vertProperties:Float32Array.from(p.vertices),triVerts:Uint32Array.from(p.triangles)});
  m.merge();
  const s=keep(new api.Manifold(m));
  if(s.status()!=='NoError'||s.isEmpty()||s.volume()<=0)throw Error('閉じた立体に変換できません。元の部品を修復してからスライスしてください。');
  return s;
 };
 try{
  const stock=solid(source),limits=partBounds(source),groups=new Map();
  for(const l of lines){
   const key=l.layer;
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(l);
  }
  if(groups.size>600)throw Error('補強する範囲を600層以内に絞ってください。');
  const tools=[];
  for(const [i,g] of [...groups.values()].entries()){
   const low=Math.max(limits.min[2],g[0].low),high=Math.min(limits.max[2],g[0].high);
   if(high-low<=.0001)continue;
   if(i%10===0)progress?.({stage:'輪郭の周りを補強中　'+(i+1)+' / '+groups.size+' 層'});
   const cross=keep(api.CrossSection.ofPolygons(g.map(l=>capsule(l,radius)),'NonZero')).simplify(.002);
   let slab;
   try{
    slab=cross.extrude(high-low+Math.min(.0002,limits.max[2]-high));
    tools.push(keep(slab.translate([0,0,low])));
   }finally{slab?.delete();cross.delete();}
  }
  if(!tools.length)throw Error('元の部品の高さ範囲内に対象の層がありません。');
  const growth=keep(keep(api.Manifold.union(tools)).simplify(.0008));
  const result=keep(keep(stock.add(growth)).setTolerance(.001)),added=keep(result.subtract(stock));
  const delta=result.volume()-stock.volume();
  if(result.status()!=='NoError'||!Number.isFinite(delta)||delta<1e-6||added.isEmpty())throw Error('この範囲に材料を追加できません。');
  if(shells(result)!==shells(stock))throw Error('別の部分に接続するか補強が浮きます。広げる量と層を調整してください。');
  const patch=asPart(added,'added'),bounds=partBounds(patch);
  for(const p of parts)if(p!==source){
   const other=partBounds(p);
   if(bounds.min.some((v,k)=>v>other.max[k]||bounds.max[k]<other.min[k]))continue;
   const clash=keep(added.intersect(solid(p)));
   if(clash.status()!=='NoError'||clash.volume()>1e-6)throw Error('補強が同じプレートの別の部品に重なります。広げる量を減らしてください。');
  }
  const part=asPart(result,source.id),health=inspectStlMesh({vertices:Array.from(part.vertices),triangles:Array.from(part.triangles)});
  if(!health.complete||!health.ok)throw Error('補強後のメッシュに問題があります。範囲を狭めてください。');
  if(health.cleanTriangles)part.triangles=Uint32Array.from(health.cleanTriangles);
  return {part,added:patch,delta,percent:100*delta/stock.volume()};
 }finally{for(const s of temps.reverse())s.delete();}
}
