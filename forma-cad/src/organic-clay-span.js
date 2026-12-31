import {Vector3,Triangle} from 'three';
import {sculptTree} from './sculpt-surface.js';
import {depthWeight} from './organic-clay-influence.js';

export function checkSpan(s){
 const q=s.clay;
 if(s.path.length!==2||q.keep||s.mirror||s.strength!==1||![-1,0,1].includes(q.anchor)||
    !Number.isFinite(q.target)||q.target<.05||q.target>10000||spanLength(s.path)<.05)
  throw Error('2点の位置と長さを確認してください。');
}
export const spanLength=([a,b])=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);

// Bind each endpoint to its triangle on this tessellation. Recreate this
// binding on replay. The requested length is not a distance between the
// two nearest vertices (which can be quite different on a coarse mesh).
function locate(mesh,point,radius){
 const tree=sculptTree(mesh),v=mesh.vertices;
 const hit=tree.closestPointToPoint(new Vector3(...point),{},0,Math.max(.35,radius*1.8,mesh.pitch*2||0));
 if(!hit)throw Error('端点の近くに表面がありません。2点を選び直してください。');
 const t=tree.geometry.index.array,ids=[0,1,2].map(i=>t[hit.faceIndex*3+i]);
 const weights=new Triangle(...ids.map(i=>new Vector3().fromArray(v,3*i))).getBarycoord(hit.point,new Vector3());
 if(!weights)throw Error('端点を少しずらしてください。');
 return {point:hit.point,ids,at(values){
  const p=new Vector3(),q=new Vector3();
  ids.forEach((id,k)=>p.addScaledVector(q.fromArray(values,3*id),weights.getComponent(k)));
  return p;
 }};
}
export function spanChange(mesh,s,guards,guardWeight,floor,{neighbors}){
 const {radius:r,clay:{anchor,target}}=s,v=mesh.vertices,vertices=[...v];
 const [a,b]=s.path.map(p=>locate(mesh,p,r));
 const axis=b.point.clone().sub(a.point),length=axis.length(),ratio=target/length;
 if(length<.05)throw Error('もう少し離れた2点を選んでください。');
 if(ratio<.25-1e-6||ratio>3+1e-6)throw Error('一度に指定できる寸法は元の25〜300%です。');
 axis.normalize();
 const center=length*(anchor+1)/2,endWidth=Math.max(r,Math.abs(target-length)*(anchor?2:1));
 const pins=new Set([...a.ids,...b.ids]),seeds=new Set(a.ids),q=new Vector3();
 let moved=0;
 // Move along the true 3D segment, taper across it and extend the end
 // displacements smoothly. Traverse connected vertices only.
 for(const id of seeds){
  const i=id*3;
  q.fromArray(v,i).sub(a.point);
  const t=q.dot(axis),along=Math.max(0,Math.min(length,t));
  q.addScaledVector(axis,-along);
  const dz=depthWeight(s,q.x,q.y,q.z);
  const u=pins.has(id)?0:Math.hypot(Math.sqrt(Math.max(0,q.lengthSq()-(t-along)**2))/r,(t-along)/endWidth);
  if(u>=1||!dz)continue;
  for(const j of neighbors[id])seeds.add(j);
  if(floor!=null&&v[i+2]<=floor+1e-5)continue;
  const w=(1-u*u*(3-2*u))*dz*(1-guardWeight(guards,v[i],v[i+1],v[i+2]));
  const d=((pins.has(id)?t:along)-center)*(ratio-1)*w;
  if(Math.abs(d)<1e-10)continue;
  vertices[i]+=axis.x*d;vertices[i+1]+=axis.y*d;vertices[i+2]+=axis.z*d;
  if(floor!=null)vertices[i+2]=Math.max(floor,vertices[i+2]);
  if(guardWeight(guards,vertices[i],vertices[i+1],vertices[i+2])===1){
   for(let k=i;k<i+3;k++)vertices[k]=v[k];
  }else moved++;
 }
 if(!b.ids.some(id=>seeds.has(id)))throw Error('2点の間で表面が途切れています。半径や奥行きを広げてください。');
 return {vertices,triangles:mesh.triangles,moved,measured:values=>a.at(values).distanceTo(b.at(values))};
}
