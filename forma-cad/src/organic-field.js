import {BufferGeometry,BufferAttribute,Vector3,Ray,DoubleSide} from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {organicProfile} from './organic-profile.js';
import {inspectSculptSurface} from './sculpt-safety.js';

import {smoothUnion,measures,unionBounds,sample,contour} from './organic-lattice.js';
export {smoothUnion};
function distanceSource(mesh){
 const geo=new BufferGeometry();
 geo.setAttribute('position',new BufferAttribute(Float64Array.from(mesh.vertices),3));
 geo.setIndex(new BufferAttribute(Uint32Array.from(mesh.triangles),1));
 geo.computeBoundingBox();
 const bounds=[geo.boundingBox.min.toArray(),geo.boundingBox.max.toArray()];
 const tree=new MeshBVH(geo),p=new Vector3(),cast=new Ray(new Vector3(),new Vector3(1,0,0)),hit={};
 return {bounds,dispose:()=>geo.dispose(),scan(x,y,z,step,count,values,offset,k,band){
  const [lo,hi]=bounds;
  if(y<lo[1]-band||y>hi[1]+band||z<lo[2]-band||z>hi[2]+band)return;
  cast.origin.set(x,y+step*.00000027,z-step*.00000083);
  const hits=tree.raycast(cast,DoubleSide).map(h=>h.distance).sort((a,b)=>a-b);
  let inside=false,at=0;
  for(let i=0;i<count;i++){
   const X=x+i*step;
   if(X<lo[0]-band||X>hi[0]+band)continue;
   while(at<hits.length&&hits[at]<=i*step){
    if(!at||hits[at]-hits[at-1]>step*1e-8)inside=!inside;
    at++;
   }
   const d=tree.closestPointToPoint(p.set(X,y,z),hit,0,band)?.distance??band;
   values[offset+i]=smoothUnion(values[offset+i],inside?-d:d,k);
  }
 }};
}
export function organicSurface(spec,bodyMesh,progress){
 const info=organicProfile(spec),sources=[];
 try{
  for(const id of info.targets)sources.push(distanceSource(bodyMesh(id)));
  const boxes=[...info.path,...info.ellipsoids].map(measures).concat(sources.map(s=>s.bounds));
  const raw=unionBounds(boxes);
  const extra=(info.ellipsoids.length+sources.length+(info.path.length?1:0)>1)?info.blend:0;
  const bounds=raw.map((row,j)=>row.map(x=>x+(j?extra:-extra)));
  const span=raw[1].map((v,i)=>v-raw[0][i]),longest=Math.max(...span);
  if(extra>longest*.6)throw Error('なじませ幅が部品に対して大きすぎます。');
  const budget={draft:1500,normal:3500,fine:7400}[info.quality];
  let pitch=longest/27,mesh;
  for(let i=0;i<4;i++){
   progress?.({stage:'輪郭と接続を計算しています',current:i+1,total:4});
   mesh=contour(sample(info,bounds,sources,pitch));
   const count=mesh.triangles.length/3;
   if(!count)throw Error('輪郭が見つかりません。太さまたは配置を確認してください。');
   if(i===3||count>budget*.78&&count<budget*1.16)break;
   pitch*=Math.max(.36,Math.min(3.4,Math.sqrt(count/budget)));
  }
  if(mesh.triangles.length>30000)throw Error('面数が多すぎます。細かさを下げてください。');
  // A saddle on a grid face can produce a non-manifold dual edge. Try
  // different lattice origins deterministically; never store an open surface.
  for(let phase=0;phase<5;phase++){
   if(phase)mesh=contour(sample(info,bounds,sources,pitch,phase));
   if(!mesh.triangles.length||mesh.triangles.length>30000)continue;
   const checked=inspectSculptSurface(mesh);
   if(!checked.ok)continue;
   if(checked.checked.shells.length!==1)throw Error('離れた部分か閉じた空洞があります。部品を重ねて、なじませ幅を調整してください。');
   return {...mesh,pitch};
  }
  throw Error('面の接続を維持できません。細かさを変えるか、細い部分を太くしてください。');
 }finally{for(const source of sources)source.dispose();}
}
