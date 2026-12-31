// Empty is an editing state. It must never be sent to the geometry worker.
export const seedLabels={sphere:'球',box:'立方体',cylinder:'円柱',empty:'空の状態'};
export function seedShape(kind,size=40,height=40){
 if(!Object.hasOwn(seedLabels,kind))throw Error('最初の形を選んでください。');
 const s={type:'organic',mode:'shape',targets:[],keep:false,points:[],blobs:[],blend:4,detail:'normal'};
 if(kind==='empty')return s;
 const h=kind==='cylinder'?height:size;
 if(![size,h].every(n=>Number.isFinite(n)&&n>=2&&n<=500))throw Error('大きさは 2〜500 mm で指定してください。');
 if(Math.max(size,h)>Math.min(size,h)*10)throw Error('細すぎて形が崩れます。直径と高さの比を10倍以内にしてください。');
 s.blobs=[[0,0,h/2,size,size,h]];
 s.blobShapes=[kind];
 return s;
}
export function hasShape(s){
 return !!(s.pillow||s.meshSource||s.points?.length||s.blobs?.length||s.outlines||s.equations||s.targets?.length);
}

// Reopen a native feature from its geometry, without storing the dialog or
// routing state in the design. A new stroke starts with empty branch/lock lists.
export function guidedOrigin(s){
 if(s.meshSource)return ['solid',''];
 if(s.pillow)return ['ink','pillow'];
 if(s.photoRecipe&&s.outlines)return ['photo',''];
 if(s.outlines||s.equations||s.figureGuide||s.animal||s.branches?.length)return null;
 if(s.targets?.length)return s.targets.length===1&&!s.points?.length&&!s.blobs?.length?['solid','']:null;
 if(s.blobShapes?.length===1&&s.blobs?.length===1&&!s.points?.length&&
    ['sphere','box','cylinder'].includes(s.blobShapes[0]))return ['basics',s.blobShapes[0]];
 if(!s.blobs?.length&&s.points?.length>=2&&Array.isArray(s.branches)&&Array.isArray(s.locks))return ['ink',''];
 return null;
}

// A model placed away from the document origin should mirror around its
// own centre. Set the plane once, before the first stroke can change it.
export function centeredPlane(positions){
 if(!positions?.length)return;
 let lo=Infinity,hi=-Infinity;
 for(let i=0;i<positions.length;i+=3){
  const x=positions[i];lo=Math.min(lo,x);hi=Math.max(hi,x);
 }
 const offset=(lo+hi)/2;
 if(Math.abs(offset)>1e-6&&Math.abs(offset)<=20000)return {normal:[1,0,0],offset};
}

export function readBlobShapes(kinds,count){
 if(kinds==null)return;
 if(!Array.isArray(kinds)||kinds.length>count||!kinds.every(k=>k==='sphere'||k==='box'||k==='cylinder'))
  throw Error('基本形の種類と数を確認してください。');
 return kinds;
}
// The same signed field is used for live, fine, blended and saved meshes.
// The three diameters remain independently editable in the numeric editor.
export function solidDistance(kind,a,b,c){
 if(kind==='box')return (x,y,z)=>{
  const dx=Math.abs(x)-a,dy=Math.abs(y)-b,dz=Math.abs(z)-c;
  const u=Math.max(0,dx),v=Math.max(0,dy),w=Math.max(0,dz);
  return Math.sqrt(u*u+v*v+w*w)+Math.min(0,Math.max(dx,dy,dz));
 };
 if(kind==='cylinder')return (x,y,z)=>{
  const u=x/a,v=y/b,dr=(Math.sqrt(u*u+v*v)-1)*Math.min(a,b),dz=Math.abs(z)-c;
  return dr>0&&dz>0?Math.sqrt(dr*dr+dz*dz):Math.max(dr,dz);
 };
}

function mapUnitCube(kind,x,y,z){
 if(kind==='box')return [x,y,z];
 if(kind==='cylinder'){
  // Concentric square-to-disk map. Caps and barrel share each edge vertex.
  if(!x&&!y)return [0,0,z];
  const row=Math.abs(x)>Math.abs(y),r=row?x:y,t=Math.PI/4*(row?y:x)/r;
  return row?[x*Math.cos(t),x*Math.sin(t),z]:[y*Math.sin(t),y*Math.cos(t),z];
 }
 const a=x*x,b=y*y,c=z*z;
 return [x*Math.sqrt(1-(b+c)/2+b*c/3),y*Math.sqrt(1-(c+a)/2+c*a/3),z*Math.sqrt(1-(a+b)/2+a*b/3)];
}

// Start on an exact rim with an evenly distributed, closed brush mesh.
// Keep legacy ellipsoids and Boolean operations on the existing field path.
export function seedMesh(info){
 const kind=info.blobShapes?.[0];
 if(!kind||info.ellipsoids.length!==1||info.path.length||info.tracks?.length||
  info.floor!=null||info.outlines||info.targets?.length||info.motifs?.length||
  info.accessories?.length||info.cuts?.length||info.blobFrames?.[0])return null;
 const base=info.ellipsoids[0];
 const n={draft:10,normal:18,fine:24}[info.quality];
 const height=kind==='cylinder'?Math.max(4,Math.min(32,2*Math.round(n*base[5]/(base[3]+base[4])))):n;
 const sizes=[n,n,height],ids=new Map(),vertices=[],triangles=[];
 function vertex(q){
  const key=(q[2]*(n+1)+q[1])*(n+1)+q[0];
  if(ids.has(key))return ids.get(key);
  const p=mapUnitCube(kind,...q.map((v,i)=>v*2/sizes[i]-1)),id=vertices.length/3;
  for(let i=0;i<3;i++)vertices.push(base[i]+base[i+3]*p[i]/2);
  ids.set(key,id);return id;
 }
 const sq=(i,j)=>(vertices[i*3]-vertices[j*3])**2+(vertices[i*3+1]-vertices[j*3+1])**2+(vertices[i*3+2]-vertices[j*3+2])**2;
 for(let axis=0;axis<3;axis++)for(const side of [0,1]){
  const u=(axis+(side?1:2))%3,v=(axis+(side?2:1))%3;
  const q=[0,0,0];q[axis]=sizes[axis]*side;
  const at=(x,y)=>{q[u]=x;q[v]=y;return vertex(q);};
  for(let y=0;y<sizes[v];y++)for(let x=0;x<sizes[u];x++){
   const a=at(x,y),b=at(x+1,y),c=at(x+1,y+1),d=at(x,y+1);
   if(sq(a,c)<=sq(b,d))triangles.push(a,b,c,a,c,d);
   else triangles.push(a,b,d,b,c,d);
  }
 }
 return {vertices,triangles,pitch:Math.max(...sizes.map((count,i)=>base[i+3]/count))};
}
