import {Vector3,Ray,DoubleSide} from 'three';
import {sculptTree} from './sculpt-surface.js';
import {onScreen} from './organic-clay-view.js';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

// Match a freehand stroke to the nearby visible rim on any orthographic
// view. Work in the frame of the stroke itself, so a sloping back and a
// vertical cheek are treated identically. Save only the 3D rim and offsets.
export function drawOutline(mesh,p,line,radius,amount=100,mirror=false){
 if(!Array.isArray(line)||line.length<2||line.length>1024||line.some(pt=>!Array.isArray(pt)||pt.length!==2||!pt.every(Number.isFinite)))
  throw Error('輪郭に沿って線を引いてください。');
 if(!(radius>=.2&&radius<=1000&&amount>=1&&amount<=100))throw Error('半径と強さを確認してください。');
 const {camera,width,height,mm}=p,[x,y]=line[0],[ex,ey]=line.at(-1);
 const length=Math.hypot(ex-x,ey-y)*mm;
 if(length<mm*12)throw Error('輪郭に沿ってもう少し長い線を引いてください。');
 const start=new Vector3(x*2/width-1,1-y*2/height,0).unproject(camera);
 const u=onScreen(camera,ex-x,ey-y,mm).normalize();
 const w=new Vector3().setFromMatrixColumn(camera.matrixWorld,2).normalize(),v=w.clone().cross(u);
 const samples=[];
 for(const [sx,sy] of line){
  const d=onScreen(camera,sx-x,sy-y,mm),s=d.dot(u);
  if(s<(samples.at(-1)?.[0]||0)-length*.18)throw Error('線を折り返さず、輪郭に沿って一方向に描いてください。');
  if(!samples.length||s>samples.at(-1)[0]+1e-8)samples.push([s,d.dot(v)]);
 }
 const count=clamp(Math.ceil(length/Math.max(mm*3,radius*.075)),6,64);
 const rows=[];let cursor=0;
 for(let i=0;i<=count;i++){
  const along=length*(i+.01)/(count+.02);
  while(cursor<samples.length-2&&along>samples[cursor+1][0])cursor++;
  const [a,b]=samples[cursor],[c,d]=samples[cursor+1];
  rows.push({along,want:b+(d-b)*(along-a)/(c-a),hits:[]});
 }
 const {vertices:xyz,triangles:tris}=mesh,proj=new Float64Array(xyz.length),tmp=new Vector3();
 for(let i=0;i<xyz.length;i+=3){
  tmp.fromArray(xyz,i).sub(start);
  proj[i]=tmp.dot(u);proj[i+1]=tmp.dot(v);proj[i+2]=tmp.dot(w);
 }
 const edges=new Map(),n=xyz.length/3;
 const lo=Math.min(...rows.map(s=>s.want))-radius,hi=Math.max(...rows.map(s=>s.want))+radius;
 for(let i=0;i<tris.length;i+=3){
  const a=tris[i]*3,b=tris[i+1]*3,c=tris[i+2]*3;
  const front=(proj[b]-proj[a])*(proj[c+1]-proj[a+1])-(proj[c]-proj[a])*(proj[b+1]-proj[a+1])>0;
  for(let k=0;k<3;k++){
   const f=tris[i+k],g=tris[i+(k+1)%3],l=f*3,r=g*3;
   if(Math.max(proj[l],proj[r])<0||Math.min(proj[l],proj[r])>length||
      Math.max(proj[l+1],proj[r+1])<lo||Math.min(proj[l+1],proj[r+1])>hi)continue;
   const key=Math.min(f,g)*n+Math.max(f,g);
   if(!edges.has(key)){edges.set(key,front);continue;}
   const twin=edges.get(key);edges.delete(key);
   if(twin===front)continue;
   for(const row of rows){
    if((proj[l]>row.along)===(proj[r]>row.along))continue;
    const h=(row.along-proj[l])/(proj[r]-proj[l]);
    const across=proj[l+1]+(proj[r+1]-proj[l+1])*h,depth=proj[l+2]+(proj[r+2]-proj[l+2])*h;
    if(Math.abs(row.want-across)<=radius)row.hits.push({across,depth,d:row.want-across});
   }
  }
 }
 const tree=sculptTree(mesh),ray=new Ray(),path=[],offsets=[];
 let previous,clipped=false;
 for(const row of rows){
  const score=q=>Math.abs(q.d)+(previous ? .18*Math.abs(previous.depth-q.depth):0);
  row.hits.sort((a,b)=>score(a)-score(b)||b.depth-a.depth);
  for(const h of row.hits){
   const point=start.clone().addScaledVector(u,row.along).addScaledVector(v,h.across).addScaledVector(w,h.depth);
   const distance=camera.far*.65;
   ray.origin.copy(point).addScaledVector(w,distance);ray.direction.copy(w).negate();
   const first=tree.raycastFirst(ray,DoubleSide);
   if(first&&first.distance<distance-Math.max(.001,mm*.07))continue;
   if(previous&&Math.abs(previous.depth-h.depth)>Math.max(radius,length*.3))continue;
   path.push([...point.toArray(),...v.toArray()]);
   offsets.push(clamp(h.d/radius,-.55,.55));if(Math.abs(h.d)>radius*.55)clipped=true;
   previous=h;break;
  }
 }
 if(path.length<Math.ceil(rows.length*.8))throw Error('輪郭から離れています。ふちに近いところから描くか、半径を広げてください。');
 if(Math.max(...offsets.map(Math.abs))<.003)throw Error('元の輪郭と重なっています。線の中央を少し内側か外側にずらしてください。');
 const pane=['正面','右側面','上面','立体'][p.index]||'輪郭';
 return {clipped,stroke:{name:'輪郭を描き直す ・ '+pane,brush:'trace',path,offsets,radius,strength:amount/100,mirror,follow:true}};
}
