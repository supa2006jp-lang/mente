import {depthWeight} from './organic-clay-influence.js';
// Screen coordinates are only for the drawing pad. Store the matched edge
// locations and offsets on the model in mm, so a file reopens at any zoom.
export function lineFrame(mesh,view){
 const i=view==='side'?1:0,v=mesh.vertices;
 let left=Infinity,bottom=Infinity,right=-Infinity,top=-Infinity;
 for(let j=0;j<v.length;j+=3){
  left=Math.min(left,v[j+i]);right=Math.max(right,v[j+i]);
  bottom=Math.min(bottom,v[j+2]);top=Math.max(top,v[j+2]);
 }
 const scale=432/Math.max(.01,right-left,top-bottom),cx=(left+right)/2,cz=(top+bottom)/2;
 return {i,cx,cz,scale,point:(x,z)=>[256+(x-cx)*scale,256+(cz-z)*scale],
  model:(x,y)=>[cx+(x-256)/scale,cz-(y-256)/scale]};
}
function intersection(mesh,along,across,pos){
 const {vertices:v,triangles:t}=mesh;
 let lower=null,upper=null;
 for(let j=0;j<t.length;j++){
  const a=t[j]*3,b=t[j%3===2?j-2:j+1]*3;
  const p=v[a+along],q=v[b+along];
  if((p>pos)===(q>pos))continue;
  const f=(pos-p)/(q-p);
  const r=v[a+across]*(1-f)+v[b+across]*f;
  if(!lower||r<lower[across]||r>upper[across]){
   const hit=[0,1,2].map(k=>v[a+k]*(1-f)+v[b+k]*f);
   if(!lower||r<lower[across])lower=hit;
   if(!upper||r>upper[across])upper=hit;
  }
 }
 return lower?[lower,upper]:null;
}
export function traceOutline(mesh,view,line,radius,amount=100,mirror=false){
 if(!['front','side'].includes(view)||!(radius>=.2&&radius<=1000)||!(amount>=1&&amount<=100))throw Error('見る向き・範囲・強さを確認してください。');
 if(!Array.isArray(line)||line.length<2||line.length>1024||line.some(p=>p.length!==2||p.some(x=>!Number.isFinite(x))))throw Error('輪郭の近くに線を引いてください。');
 const f=lineFrame(mesh,view),first=line[0],last=line.at(-1),dx=last[0]-first[0],dy=last[1]-first[1];
 const horizontal=Math.abs(dx)>Math.abs(dy);
 const n=Math.min(48,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/5));
 if(n<4)throw Error('もう少し長く、輪郭に沿って線を引いてください。');
 const along=horizontal?f.i:2,across=horizontal?2:f.i;
 const along2=horizontal?0:1;
 const rows=[];let cursor=0;
 for(let j=0;j<=n;j++){
  const a=along2,target=first[a]+(last[a]-first[a])*(j+.35)/(n+.7);
  while(cursor<line.length-1&&(line[cursor][a]>target)===(line[cursor+1][a]>target))cursor++;
  if(cursor>=line.length-1)break;
  const p=line[cursor],q=line[cursor+1],t=(target-p[a])/(q[a]-p[a]);
  const xy=f.model(...p.map((v,k)=>v+(q[k]-v)*t)),pos=xy[a],want=xy[1-a];
  const ends=intersection(mesh,along,across,pos);if(!ends)continue;
  const distance=ends.map(e=>Math.abs(e[across]-want));
  if(Math.min(...distance)>radius*1.5)continue;
  rows.push({want,ends,distance});
 }
 if(rows.length<3)throw Error('輪郭から離れています。線の両端を今の輪郭に近づけてください。');
 const side=Number(rows.reduce((sum,q)=>sum+q.distance[0]-q.distance[1],0)>0);
 const path=[],offsets=[];
 const normal=[0,0,0];normal[across]=side?1:-1;
 for(const row of rows){
  const p=row.ends[side],d=row.want-p[across];
  if(Math.abs(d)>radius*1.5)continue;
  path.push([...p,...normal]);
  offsets.push(Math.max(-.55,Math.min(.55,d/radius))*(side?1:-1));
 }
 if(path.length<3||Math.max(...offsets.map(Math.abs))<.005)throw Error('変更する幅がありません。元の輪郭から少し離して描きます。');
 return {name:'輪郭を描き直す ・ '+(view==='side'?'右面':'正面'),brush:'trace',path,offsets,
  radius,strength:amount/100,mirror:!!mirror&&view==='front',follow:true};
}

export function traceChange(mesh,s,guards,guardWeight,floor){
 const v=mesh.vertices,vertices=[...v],r=s.radius;let moved=0;
 const points=s.path;
 for(let i=0;i<v.length;i+=3){
  let wx=0,wy=0,wz=0,total=0,closest=Infinity;
  for(let j=0;j<points.length;j++){
   const p=points[j];
   const d=((v[i]-p[0])**2+(v[i+1]-p[1])**2+(v[i+2]-p[2])**2)/(r*r);
   if(d>=1)continue;
   const depth=depthWeight(s,v[i]-p[0],v[i+1]-p[1],v[i+2]-p[2]);
   const w=(1-d)**3/(.05+d),q=s.offsets[j]*w*depth;
   total+=w;closest=Math.min(closest,d);
   wx+=q*p[3];wy+=q*p[4];wz+=q*p[5];
  }
  if(!total)continue;
  const weight=(1-closest)**2*r*s.strength*(1-guardWeight(guards,v[i],v[i+1],v[i+2]))/total;
  if(weight<=0||Math.hypot(wx,wy,wz)*weight<1e-8)continue;
  const x=v[i]+wx*weight,y=v[i+1]+wy*weight,z=Math.max(floor??-Infinity,v[i+2]+wz*weight);
  if(guardWeight(guards,x,y,z)>=1)continue;
  vertices[i]=x;vertices[i+1]=y;vertices[i+2]=z;moved++;
 }
 return {vertices,triangles:mesh.triangles,moved};
}
