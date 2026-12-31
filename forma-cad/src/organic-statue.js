import {figureGroups} from './organic-figure-groups.js';
import {Vector3} from 'three';
import {repairEngine} from './stl-auto-repair.js';
import {inspectStlMesh} from './stl-mesh-health.js';
import {inspectSculptSurface} from './sculpt-safety.js';
import {dimensions} from './organic-articulation-plan.js';
import {bentParts,requestPose} from './organic-kit-kinematics.js';

function ring(points,center,axis,along,r,n=32){
 const u=new Vector3(Math.abs(axis.x)<.8?1:0,Math.abs(axis.x)<.8?0:1,0).cross(axis).normalize();
 const v=new Vector3().crossVectors(axis,u);
 const p=center.clone().addScaledVector(axis,along);
 for(let i=0;i<n;i++){
  const t=2*Math.PI*i/n;
  points.push(p.clone().addScaledVector(u,r*Math.cos(t)).addScaledVector(v,r*Math.sin(t)).toArray());
 }
}

// Bridge the actual cut faces, not a bounding box between limb centroids.
// One end follows the parent shaft, the other follows the rotated socket.
export function sleeve(p,m,parent){
 const j=dimensions(p.joint.spec),points=[];
 const c=new Vector3(...j.center).applyMatrix4(m);
 const n=new Vector3(...j.n),shaft=n.clone().transformDirection(parent),cup=n.transformDirection(m);
 ring(points,c,shaft,-j.base-.36,j.outer*.83);
 ring(points,c,shaft,-j.base*.62,j.outer*.92);
 ring(points,c,cup,-j.edge-.05,j.outer-.17);
 ring(points,c,cup,-j.edge+.35,j.outer+.05);
 ring(points,c,cup,Math.max(j.cap+.33,j.diameter*.26),j.outer+.05);
 ring(points,c,cup,j.outer-.23,j.outer*.88);
 return points;
}
function pinPlug(p,m){
 const c=new Vector3(...p.origin).applyMatrix4(m),n=new Vector3(...p.normal).transformDirection(m),points=[];
 const {pin,depth,gap}=p.fit;
 const r=pin/2+gap+.18;
 ring(points,c,n,-.35,r);ring(points,c,n,depth+gap+.1,r);
 return points;
}
function checked(mesh){
 const r=inspectStlMesh(mesh,{includeComponents:true});
 if(!r.complete||!r.ok||r.removedDegenerate||r.components?.length!==1)return null;
 return {...mesh,volume:r.volume};
}

// Keep triangle provenance across booleans. Newly formed sleeves take
// the socket colour, not the incidental colour of the first triangle.
function provenance(result,palette){
 const faces=new Array(result.triVerts.length/3);
 for(const [i,id]of result.runOriginalID.entries()){
  const begin=result.runIndex[i]/3,end=result.runIndex[i+1]/3;
  if(begin===end)continue;
  const color=palette.get(id);
  if(!color)throw Error('一体化した面の色を復元できません。');
  faces.fill(color,begin,end);
 }
 if(!faces.length||faces.includes(undefined))throw Error('色を割り当てられない面があります。');
 return faces;
}
function printable(body,keep,palette){
 for(const distance of [0,.002,.008,.025]){
  const target=distance?keep(body.simplify(distance)):body;
  if(target.status()!=='NoError')continue;
  const result=target.getMesh();
  const mesh=checked({vertices:Array.from(result.vertProperties),triangles:Array.from(result.triVerts)});
  if(mesh&&Math.abs(mesh.volume/body.volume()-1)<.005&&inspectSculptSurface(mesh).ok){
   if(palette)mesh.colors=provenance(result,palette);
   return mesh;
  }
 }
 throw Error('面が正しくつながらないため保存を中止しました。少し関節を戻して試してください。');
}

// Only the export copy is fused. A disconnected accessory must be reported
// rather than dropped. Negative inner shells are cavities, not loose parts.
export async function castFigure(parts,pose,{separate=[],colors=null,ground=false}={},tell=()=>{}){
 const {live,groups,at,byKey}=figureGroups(parts,separate);
 if(colors&&(!Array.isArray(colors)||colors.length!==parts.length||colors.some(c=>!/^#[a-f0-9]{6}$/i.test(c))||new Set(colors).size>4))
  throw Error('各部品に1〜4色を割り当ててください。');
 const matrices=bentParts(parts,requestPose(pose.angles,parts),pose.lower||0);
 const {Manifold:M,Mesh}=await repairEngine(),palette=colors?new Map():null;
 const temps=[],keep=o=>{temps.push(o);return o;};
 const tagged=(obj,i)=>{
  keep(obj);if(!palette)return obj;
  const origin=keep(obj.asOriginal());palette.set(origin.originalID(),colors[i]);return origin;
 };
 try{
  const solids=groups.map(()=>[]),bridges=groups.map(()=>[]),result=[];
  for(const [i,p] of parts.entries()){
   const m=matrices[i];tell('部品を配置　'+(i+1)+' / '+parts.length);
   const vertices=Float32Array.from(p.vertices);
   // Give a flat D-key / inlay interface a small overlap. Only extend
   // vertices on the buried mounting face. Do not shift the face artwork.
   if((p.pin||p.inlay)&&p.normal&&p.origin){
    const normal=new Vector3(...p.normal),o=new Vector3(...p.origin),u=new Vector3();
    for(let j=0;j<vertices.length;j+=3){
     const z=u.fromArray(vertices,j).sub(o).dot(normal)+(p.inlay||0);
     if(Math.abs(z)<.002)for(let k=0;k<3;k++)vertices[j+k]-=p.normal[k]*.04;
    }
   }
   const mesh=new Mesh({numProp:3,vertProperties:vertices,triVerts:Uint32Array.from(p.triangles)});
   mesh.merge();
   let body;
   try{body=keep(new M(mesh));}
   catch{throw Error(p.name+'の面を閉じられません。加工や細かさを調整してください。');}
   if(body.status()!=='NoError'||!(body.volume()>0))throw Error(p.name+'の形を確認してください。');
   solids[at[i]].push(tagged(body.transform(m.elements),i));
   const bridge=points=>bridges[at[i]].push(tagged(M.hull(points),i));
   if(p.joint){
    if(!live.has(p.key))bridge(sleeve(p,m,matrices[byKey.get(p.joint.parent)]));
   }else if(p.pin&&p.fit&&p.origin)bridge(pinPlug(p,m));
   else if(p.inlay&&p.origin){
    const points=[],n=new Vector3(...p.normal).transformDirection(m),c=new Vector3(...p.origin).applyMatrix4(m);
    for(const z of [-p.inlay-.4,-p.inlay+.4])ring(points,c,n,z,Math.min(1,p.inlay/4));
    bridge(points);
   }
  }
  const units=[];
  for(const [i,g]of groups.entries()){
   tell('固定する関節のすき間を埋めています　'+(i+1)+' / '+groups.length);
   const bodies=[...solids[i],...bridges[i]];
   const union=bodies.length===1?bodies[0]:keep(M.union(bodies));
   if(union.status()!=='NoError'||!union.numTri())throw Error(g.name+'を一体化できません。角度を少し変えてください。');
   // Coplanar interfaces can leave sheets at floating-point zero volume.
   const positive=union.decompose().map(keep).filter(s=>s.volume()>1e-7);
   if(positive.length!==1)throw Error(g.name+' に離れた部分が残っています（'+positive.length+'個）。取り付け部品や台座を確認してください。');
   const main=positive[0];
   units.push(main);
   const body=ground?keep(main.translate(0,0,-main.boundingBox().min[2])):main;
   tell('閉じた面を検査しています　'+g.name);
   result.push({...g,...printable(body,keep,palette)});
  }
  // A fused elbow must never obstruct a shoulder which is still live.
  // Test in assembly coordinates before packing each separate solid.
  for(let j=1;j<units.length;j++)for(let i=0;i<j;i++){
   const a=units[i].boundingBox(),b=units[j].boundingBox();
   if(a.min.some((n,k)=>n>=b.max[k]||b.min[k]>=a.max[k]))continue;
   const hit=keep(units[i].intersect(units[j]));
   if(hit.status()!=='NoError'||hit.volume()>.001)
    throw Error(groups[i].name+' と '+groups[j].name+' が重なります。残す関節か角度を変更してください。');
  }
  return result;
 }finally{for(const t of temps.reverse())t.delete();}
}
export async function fixedFigure(parts,pose,tell){
 const [m]=await castFigure(parts,pose,{ground:true},tell);
 return {vertices:m.vertices,triangles:m.triangles,volume:m.volume};
}
