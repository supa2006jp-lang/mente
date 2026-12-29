import {BufferGeometry,BufferAttribute,Vector3,Ray,DoubleSide} from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {organicProfile} from './organic-profile.js';
import {inspectSculptSurface} from './sculpt-safety.js';

// Negative inside. Compact smooth minimum: outside the chosen blend band the
// other operand makes no contribution. Sample existing solids with a parity
// scan per row and distances to real triangles rather than bounding boxes.
export function smoothUnion(a,b,k){
 const overlap=k-Math.abs(a-b);
 return Math.min(a,b)-(overlap>0?overlap*overlap/(4*k):0);
}
const measures=([x,y,z,a,b=a,c=a])=>[[x-a/2,y-b/2,z-c/2],[x+a/2,y+b/2,z+c/2]];
function unionBounds(boxes){
 return [0,1].map(j=>[0,1,2].map(i=>(j?Math.max:Math.min)(...boxes.map(b=>b[j][i]))));
}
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
function sample(info,bounds,sources,h,phase=0){
 const {path,ellipsoids,blend:k}=info,band=2*h+k;
 const origin=bounds[0].map((v,j)=>v-h*(2.415+phase*[.137,.273,.331][j]%1));
 const size=bounds[1].map((v,i)=>Math.ceil((v-origin[i])/h)+4);
 const [nx,ny,nz]=size,n=nx*ny*nz,slab=nx*ny;
 if(!Number.isSafeInteger(n)||n>1_400_000)throw Error('形状に対して計算範囲が広すぎます。部品の距離を縮めてください。');
 const values=new Float32Array(n).fill(band);
 function paint([lo,hi],func,mix){
  const a=lo.map((v,i)=>Math.max(0,Math.floor((v-band-origin[i])/h)));
  const b=hi.map((v,i)=>Math.min(size[i]-1,Math.ceil((v+band-origin[i])/h)));
  for(let z=a[2];z<=b[2];z++)for(let y=a[1];y<=b[1];y++){
   const Y=origin[1]+y*h,Z=origin[2]+z*h;
   let off=z*slab+y*nx+a[0];
   for(let x=a[0];x<=b[0];x++,off++){
    const d=func(origin[0]+x*h,Y,Z);
    values[off]=mix?smoothUnion(values[off],d,k):Math.min(values[off],d);
   }
  }
 }
 // Exact distance envelope of a linearly varying sphere on each short span.
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],r=a[3]/2,dr=b[3]/2-r;
  const len=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const [u,v,w]=[0,1,2].map(j=>(b[j]-a[j])/(len||1));
  const slope=Math.abs(dr)<len?dr/Math.sqrt(len*len-dr*dr):0;
  paint(unionBounds([measures(a),measures(b)]),(x,y,z)=>{
   x-=a[0];y-=a[1];z-=a[2];
   const f=u*x+v*y+w*z,radial=Math.max(0,x*x+y*y+z*z-f*f);
   const t=Math.abs(dr)>=len?(dr>0?len:0):Math.max(0,Math.min(len,f+slope*Math.sqrt(radial)));
   return Math.sqrt(radial+(f-t)**2)-r-(len?t/len*dr:Math.max(0,dr));
  },false);
 }
 for(const blob of ellipsoids){
  const [cx,cy,cz,dx,dy,dz]=blob,a=dx/2,b=dy/2,c=dz/2;
  paint(measures(blob),(x,y,z)=>{
   const u=(x-cx)/a,v=(y-cy)/b,w=(z-cz)/c;
   return (Math.sqrt(u*u+v*v+w*w)-1)*Math.min(a,b,c);
  },true);
 }
 for(const source of sources)for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)
  source.scan(origin[0],origin[1]+y*h,origin[2]+z*h,h,nx,values,z*slab+y*nx,k,band);
 return {values,size,origin,h};
}

// One vertex per crossed cell. Join the four incident cells around every
// sign-changing edge in a consistent orientation, using the shorter diagonal.
function contour({values:v,size:[nx,ny,nz],origin,h}){
 const strides=[1,nx,nx*ny],corners=Array.from({length:8},(_,i)=>(i&1)+((i>>1)&1)*nx+(i>>2)*nx*ny);
 const ids=new Int32Array(v.length).fill(-1),vertices=[],triangles=[];
 const sq=(i,j)=>{i*=3;j*=3;return (vertices[i]-vertices[j])**2+(vertices[i+1]-vertices[j+1])**2+(vertices[i+2]-vertices[j+2])**2;};
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
  const idx=z*nx*ny+y*nx+x;
  let mask=0;
  for(let i=0;i<8;i++)if(v[idx+corners[i]]<0)mask|=1<<i;
  if(!mask||mask===255)continue;
  const q=[0,0,0];let count=0;
  for(let a=0;a<8;a++)for(let j=0;j<3;j++){
   if(a&(1<<j))continue;
   const b=a|(1<<j);
   if(((mask>>a)&1)===((mask>>b)&1))continue;
   const d=v[idx+corners[a]];
   q[0]+=a&1;q[1]+=(a>>1)&1;q[2]+=a>>2;
   q[j]+=d/(d-v[idx+corners[b]]);count++;
  }
  const id=ids[idx]=vertices.length/3;
  for(let j=0;j<3;j++)vertices.push(origin[j]+h*([x,y,z][j]+Math.max(.012,Math.min(.988,q[j]/count))));
  for(let j=0;j<3;j++){
   if((v[idx]<0)===(v[idx+strides[j]]<0))continue;
   const f=strides[(j+1)%3],g=strides[(j+2)%3];
   let a=ids[idx-f],b=ids[idx-f-g],c=ids[idx-g];
   if(!(a>=0&&b>=0&&c>=0))throw Error('形状が計算範囲からはみ出しました。なじませ幅を小さくしてください。');
   if(v[idx]>=0)[a,c]=[c,a];
   if(sq(id,b)<sq(a,c))triangles.push(id,a,b,id,b,c);
   else triangles.push(id,a,c,a,b,c);
  }
 }
 return {vertices,triangles};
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
