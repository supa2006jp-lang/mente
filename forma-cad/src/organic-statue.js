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

// Only the export copy is fused. A disconnected accessory must be reported
// rather than dropped. Negative inner shells are cavities, not loose parts.
export async function fixedFigure(parts,pose,tell=()=>{}){
 if(!parts.some(p=>p.joint)||!parts.some(p=>p.key==='main'))throw Error('球体関節のある作品を選んでください。');
 const matrices=bentParts(parts,requestPose(pose.angles,parts),pose.lower||0);
 const {Manifold:M,Mesh}=await repairEngine();
 const temps=[],keep=o=>{temps.push(o);return o;};
 try{
  const solids=[],bridges=[],index=new Map(parts.map((p,i)=>[p.key,i]));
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
   solids.push(keep(body.transform(m.elements)));
   if(p.joint)bridges.push(keep(M.hull(sleeve(p,m,matrices[index.get(p.joint.parent)]))));
   else if(p.pin&&p.fit&&p.origin)bridges.push(keep(M.hull(pinPlug(p,m))));
   else if(p.inlay&&p.origin){
    const points=[],n=new Vector3(...p.normal).transformDirection(m),c=new Vector3(...p.origin).applyMatrix4(m);
    for(const z of [-p.inlay-.4,-p.inlay+.4])ring(points,c,n,z,Math.min(1,p.inlay/4));
    bridges.push(keep(M.hull(points)));
   }
  }
  tell('関節のすき間を埋め、内部の重なりを取り除いています…');
  const union=keep(M.union([...solids,...bridges]));
  if(union.status()!=='NoError'||!union.numTri())throw Error('部品を一体化できません。角度を少し変えてください。');
  const shells=union.decompose().map(keep);
  // Coplanar interfaces can leave sheets at floating-point zero volume.
  const positive=shells.filter(s=>s.volume()>1e-7);
  if(positive.length!==1)throw Error('離れた部分が残っています（'+positive.length+'個）。取り付け部品や台座を確認してください。');
  tell('接地位置とSTLの閉じた面を検査しています…');
  const main=positive[0],z=main.boundingBox().min[2],aligned=keep(main.translate(0,0,-z));
  for(const distance of [0,.002,.008,.025]){
   const target=distance?keep(aligned.simplify(distance)):aligned;
   if(target.status()!=='NoError')continue;
   const result=target.getMesh();
   const mesh=checked({vertices:Array.from(result.vertProperties),triangles:Array.from(result.triVerts)});
   if(mesh&&Math.abs(mesh.volume/main.volume()-1)<.005&&inspectSculptSurface(mesh).ok)return mesh;
  }
  throw Error('STLの面が正しくつながらないため保存を中止しました。少し関節を戻して試してください。');
 }finally{for(const t of temps.reverse())t.delete();}
}
