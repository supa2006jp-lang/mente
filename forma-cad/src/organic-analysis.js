import {BufferGeometry,Float32BufferAttribute,Vector3,Ray,DoubleSide} from 'three';
import {MeshBVH} from 'three-mesh-bvh';

const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
export function hull2d(points){
 const list=[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 function half(pts){
  const out=[];
  for(const p of pts){
   while(out.length>=2&&cross(out.at(-2),out.at(-1),p)<=1e-9)out.pop();
   out.push(p);
  }
  return out;
 }
 return list.length<2?list:[...half(list).slice(0,-1),...half(list.reverse()).slice(0,-1)];
}
const vec=(v,i)=>new Vector3(v[i*3],v[i*3+1],v[i*3+2]);
export function massProperties({vertices:v,triangles:t}){
 // Signed tetrahedra about a local origin, also valid away from the CAD origin.
 const o=vec(v,0),c=new Vector3();let volume=0,z=Infinity;
 for(let i=0;i<v.length;i+=3)z=Math.min(z,v[i+2]);
 for(let i=0;i<t.length;i+=3){
  const a=vec(v,t[i]).sub(o),b=vec(v,t[i+1]).sub(o),d=vec(v,t[i+2]).sub(o);
  const w=a.dot(b.clone().cross(d))/6;
  volume+=w;c.addScaledVector(a.add(b).add(d),w/4);
 }
 if(Math.abs(volume)<1e-9)throw Error('体積を求められません。');
 c.divideScalar(volume).add(o);
 const feet=[];
 for(let i=0;i<v.length;i+=3)if(v[i+2]-z<.025)feet.push([v[i],v[i+1],z]);
 const hull=hull2d(feet);let margin=Infinity,edge=null;
 if(hull.length>=3)for(let i=0;i<hull.length;i++){
  const p=hull[i],q=hull[(i+1)%hull.length];
  const d=cross(p,q,[c.x,c.y])/Math.hypot(q[0]-p[0],q[1]-p[1]);
  if(d<margin){margin=d;edge=[p,q];}
 }
 return {center:c.toArray(),volume:Math.abs(volume),z,hull,margin:Number.isFinite(margin)?margin:null,edge};
}
export function printReview(mesh,mode,tool){
 const m=massProperties(mesh),faces=[],v=mesh.vertices,t=mesh.triangles;
 const round=v=>Math.round(v*100)/100;
 if(mode==='balance')return {...m,faces,summary:'重心 ('+m.center.map(round).join(', ')+') mm　'+
   (m.margin==null?'接地面が小さく判定できません':m.margin<0?'接地範囲の外 '+round(-m.margin)+' mm':'端まで '+round(m.margin)+' mm')};
 const test=mode==='wall';
 const geo=new BufferGeometry();let tree,min=Infinity,miss=0;
 if(test){
  geo.setAttribute('position',new Float32BufferAttribute(v,3));geo.setIndex(Array.from(t));
  tree=new MeshBVH(geo);
 }
 try{
  const threshold=-Math.sin(tool.angle*Math.PI/180);
  for(let i=0;i<t.length;i+=3){
   const a=vec(v,t[i]),b=vec(v,t[i+1]),c=vec(v,t[i+2]);
   const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
   if(!test){
    if(n.z<threshold&&Math.max(a.z,b.z,c.z)>m.z+.025)faces.push(i);
    continue;
   }
   const p=a.add(b).add(c).multiplyScalar(1/3);
   const ray=new Ray(p,n.negate());
   const hit=tree.raycastFirst(ray,DoubleSide,.0001);
   if(!hit){miss++;continue;}
   min=Math.min(min,hit.distance);
   if(hit.distance<tool.wall)faces.push(i);
  }
  return {...m,faces,min,summary:test?
   (Number.isFinite(min)?'推定最小 '+round(min)+' mm　':'')+'薄い面 '+faces.length+(miss?' ／ 未判定 '+miss:''):
   '下向きの傾斜面 '+faces.length+' ／ '+t.length/3};
 }finally{geo.dispose();}
}
export function jointFrame(key){
 const idx=['X','Y','Z'].indexOf(key?.axis),center=key?.center;
 if(idx<0||!Array.isArray(center)||center.length!==3||center.some(v=>!Number.isFinite(v)||Math.abs(v)>10000))throw Error('B4の軸と中心座標を確認してください。');
 const axis=i=>new Vector3().setComponent(i,1),n=axis(idx),u=axis((idx+(key.flip?2:1))%3);
 return {idx,n,u,v:n.clone().cross(u),center:new Vector3(...center)};
}
export function readingsForJoint(mesh,key){
 const {center,n,u,v}=jointFrame(key);
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute(mesh.vertices,3));g.setIndex(Array.from(mesh.triangles));
 try{
  const bvh=new MeshBVH(g);
  // Test an envelope around both sockets before the (more expensive) CAD split.
  for(const a of [-4.45,0,4.45])for(const b of [-3.25,0,3.25]){
   const origin=center.clone().addScaledVector(u,a).addScaledVector(v,b);
   for(const d of [n,n.clone().negate()]){
    const hit=bvh.raycastFirst(new Ray(origin,d),DoubleSide);
    if(!hit||hit.distance<10||hit.face.normal.dot(d)<0)return false;
   }
  }
  return true;
 }finally{g.dispose();}
}
