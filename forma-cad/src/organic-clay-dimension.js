import {Vector3} from 'three';

const unit=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)&&Math.abs(Math.hypot(...v)-1)<1e-5;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const valid=(x,lo,hi)=>Number.isFinite(x)&&x>=lo&&x<=hi;
export function checkMeasure(s){
 const {u,v,half,axis,target,anchor}=s.clay;
 if(!unit(u)||!unit(v)||Math.abs(dot(u,v))>1e-5||!Array.isArray(half)||half.length!==2||
   !half.every(n=>valid(n,.01,1e5))||![0,1,2].includes(axis)||!valid(target,.05,1e4)||
   ![-1,0,1].includes(anchor)||s.mirror||s.clay.keep||s.strength!==1)
  throw Error('寸法を変える範囲と、指定する長さを確認してください。');
}

// A through selection is stored as a pair of strips in model space.
// Re-evaluate its contents on the current tessellation instead of storing
// vertex numbers, a camera or the original resolution of the screen.
export function measureWindow(mesh,p,x0,y0,x1,y1){
 const {camera:c,mm,width,height}=p;
 const u=new Vector3().setFromMatrixColumn(c.matrixWorld,0).normalize();
 const v=new Vector3().setFromMatrixColumn(c.matrixWorld,1).normalize();
 const center=new Vector3((x0+x1)/width-1,1-(y0+y1)/height,0).unproject(c);
 const half=[Math.abs(x1-x0)*mm/2,Math.abs(y1-y0)*mm/2];
 if(Math.min(...half)<.01||Math.min(Math.abs(x1-x0),Math.abs(y1-y0))<5)throw Error('寸法を変える部分を、少し大きく囲んでください。');
 const normal=u.clone().cross(v);
 const s={name:'輪郭 ・ 寸法を指定',brush:'smooth',path:[[...center.toArray(),...normal.toArray()]],radius:1,strength:1,mirror:false,
  follow:false,clay:{action:'measure',keep:false,u:u.toArray(),v:v.toArray(),half,axis:0,target:1,anchor:0}};
 const range=measureRange(mesh.vertices,s);
 const mid=new Vector3(...range.min).lerp(new Vector3(...range.max),.5);
 center.addScaledVector(normal,mid.sub(center).dot(normal));
 s.path[0]=[...center.toArray(),...normal.toArray()];
 return {stroke:s,range};
}
export function measureRange(vertices,s){
 const {u,v,half}=s.clay,o=s.path[0],ids=[];
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],dist=new Float64Array(vertices.length/3);
 for(let i=0;i<vertices.length;i+=3){
  const x=vertices[i]-o[0],y=vertices[i+1]-o[1],z=vertices[i+2]-o[2];
  const a=Math.abs(x*u[0]+y*u[1]+z*u[2])-half[0],b=Math.abs(x*v[0]+y*v[1]+z*v[2])-half[1];
  if(a>1e-6||b>1e-6){dist[i/3]=Math.hypot(Math.max(0,a),Math.max(0,b));continue;}
  ids.push(i);
  for(let j=0;j<3;j++){
   min[j]=Math.min(min[j],vertices[i+j]);max[j]=Math.max(max[j],vertices[i+j]);
  }
 }
 if(ids.length<3)throw Error('枠の中に面がありません。目的の部分を囲み直してください。');
 return {ids,min,max,dist,size:max.map((n,i)=>n-min[i])};
}
export function measureChange(mesh,s,guards,guardWeight,floor){
 const v=mesh.vertices,vertices=[...v],{axis:k,target,anchor}=s.clay;
 const {min,max,size,dist,ids}=measureRange(v,s);
 if(size[k]<.049)throw Error('選んだ方向には厚みがありません。別の方向を選んでください。');
 const factor=target/size[k];
 if(factor<.25-1e-7||factor>3+1e-7)throw Error('一度に指定できる寸法は元の25〜300%です。');
 const center=anchor<0?min[k]:anchor>0?max[k]:(min[k]+max[k])/2;
 const radius=Math.max(s.radius,Math.abs(target-size[k])*(anchor?2:1));
 let moved=0;
 for(let i=0;i<v.length;i+=3){
  if(floor!=null&&v[i+2]<=floor+1e-5)continue;
  const t=dist[i/3]/radius;if(t>=1)continue;
  const w=(1-t*t*(3-2*t))*(1-guardWeight(guards,v[i],v[i+1],v[i+2]));
  const from=Math.max(min[k],Math.min(max[k],v[i+k]));
  const x=v[i+k]+(from-center)*(factor-1)*w;
  vertices[i+k]=k===2&&floor!=null?Math.max(floor,x):x;
  if(Math.abs(vertices[i+k]-v[i+k])>1e-9)moved++;
 }
 const measured=a=>{
  let low=Infinity,high=-Infinity;
  for(const i of ids){low=Math.min(low,a[i+k]);high=Math.max(high,a[i+k]);}
  return high-low;
 };
 return {vertices,triangles:mesh.triangles,moved,measured};
}
