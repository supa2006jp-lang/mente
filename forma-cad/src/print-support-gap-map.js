import * as THREE from 'three';
import {MeshBVH} from 'three-mesh-bvh';

// Measure the finished mesh, including the contact lines and slots. Sample
// only outward-facing surfaces with a model above/below, ignoring the bed.
export function supportGapMap(result){
 const output=result.outputs[0],bodies=result.supportPackage?.bodies||[];
 if(!output||!bodies.length)return null;
 const owned=[];
 function tree(mesh){
  const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(mesh.vertices,3)).setIndex(mesh.triangles);
  owned.push(g);
  return new MeshBVH(g,{indirect:true});
 }
 try{
  const support=tree(output);
  const models=bodies.filter(m=>m.id!==output.id).map(tree);
  const rows=(result.supportPreview.coverage||[]).filter(r=>r.face&&r.settings&&!r.suppressed&&!r.autoSupportReason);
  const overrides=rows.some(row=>row.override?.topGap||row.override?.bottomGap);
  const regions=overrides?rows.map(row=>({row,bvh:tree(row.face)})):[];
  const settings=result.analysis.printSupport;
  const stats={near:0,far:0,ok:0,min:Infinity,max:0,limited:false};
  const vertices=[],colors=[],palette=[0xe51c23,0xffcd12,0x00ad83].map(v=>new THREE.Color(v));
  const ray=new THREE.Ray(),point=new THREE.Vector3(),hitPoint=new THREE.Vector3();
  const bestRegion=(at,lower)=>{
   if(!overrides)return settings;
   let d=Infinity,selected=settings;
   for(const {row,bvh}of regions){
    const hit=lower?bvh.raycastFirst(new THREE.Ray(at,new THREE.Vector3(0,0,1)),THREE.DoubleSide):bvh.closestPointToPoint(at);
    if(hit&&hit.distance<d){d=hit.distance;selected=row.contactSettings||settings;}
   }
   return selected;
  };
  const sample=(a,b,c,u,v,lower)=>{
   point.copy(a).multiplyScalar(1-u-v).addScaledVector(b,u).addScaledVector(c,v);
   if(lower&&point.z<=settings.bedZ+.001)return;
   ray.origin.copy(point);ray.direction.set(0,0,lower?-1:1);
   let distance=Infinity,body;
   for(const model of models){
    const hit=model.raycastFirst(ray,THREE.DoubleSide,0,6);
    if(hit&&hit.distance<distance){hitPoint.copy(hit.point);distance=hit.distance;body=model;}
   }
   if(!body)return;
   const row=bestRegion(lower?point:hitPoint,lower);
   const gap=lower?row.bottomGap:row.topGap;
   if(gap==null)return;
   const nearest=body.closestPointToPoint(point);
   const d=nearest.distance;
   // The floor of a deliberately recessed groove, or a tie several layers
   // back, is not the contact surface. Keep locally nearest tips only.
   if(d>gap+.025&&support.closestPointToPoint(nearest.point).distance<d-.025)return;
   const tolerance=Math.max(.05,gap*.2);
   const index=d<gap-tolerance?0:d>gap+tolerance?1:2;
   stats[['near','far','ok'][index]]++;
   stats.min=Math.min(stats.min,d);stats.max=Math.max(stats.max,d);
   vertices.push(...point.toArray());colors.push(...palette[index].toArray());
  };
  const v=output.vertices,t=output.triangles,a=new THREE.Vector3(),b=a.clone(),c=a.clone(),n=a.clone(),e=a.clone();
  const step=Math.max(1,Math.ceil(t.length/90000));
  stats.limited=step>1;
  outer:for(let i=0;i<t.length;i+=3*step){
   a.fromArray(v,3*t[i]);b.fromArray(v,3*t[i+1]);c.fromArray(v,3*t[i+2]);
   n.subVectors(b,a).cross(e.subVectors(c,a));
   if(Math.abs(n.z)<.025*n.length()||n.lengthSq()<1e-14)continue;
   const count=Math.max(1,Math.min(14,Math.ceil(Math.sqrt(Math.abs(n.z))/2)));
   for(let x=0;x<count;x++)for(let y=0;y<count-x;y++){
    sample(a,b,c,(x+1/3)/count,(y+1/3)/count,n.z<0);
    if(vertices.length>=90000){stats.limited=true;break outer;}
   }
  }
  if(!vertices.length)return null;
  const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
   .setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const dots=new THREE.Points(geometry,new THREE.PointsMaterial({vertexColors:true,size:5,sizeAttenuation:false,
   depthTest:false,depthWrite:false,transparent:true,opacity:.92}));
  dots.renderOrder=42;
  return {dots,stats};
 }finally{owned.forEach(g=>g.dispose());}
}
