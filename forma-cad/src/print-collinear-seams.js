// A face that becomes collinear in Float32 carries no printable area. Its two
// short edges can still meet an unsplit long edge across the seam. Split that
// neighbouring triangle at the existing vertex without moving the surface.
export function stitchCollinearSeams(vertices,triangles,slots,collapsed){
 if(!collapsed.length)return 0;
 const coord=i=>vertices.slice(3*i,3*i+3).join(','),points=new Map();
 for(const i of collapsed)points.set(coord(i),i);
 const label=new Int32Array(vertices.length/3).fill(-1);
 for(let i=0;i<label.length;i++)label[i]=points.get(coord(i))??-1;
 const key=(a,b)=>Math.min(a,b)+','+Math.max(a,b),pending=[];
 for(let i=0;i<collapsed.length;i+=3){
  const ids=collapsed.slice(i,i+3).map(j=>label[j]);
  if(new Set(ids).size!==3)continue;
  const axis=[0,1,2].find(k=>ids.some(j=>vertices[3*j+k]!==vertices[3*ids[0]+k]));
  ids.sort((a,b)=>vertices[3*a+axis]-vertices[3*b+axis]);pending.push(ids);
 }
 if(!pending.length)return 0;
 const watched=new Map();
 for(const [a,b,c] of pending)for(const k of [key(a,b),key(b,c),key(a,c)])watched.set(k,null);
 let repaired=0;
 for(let pass=0;pass<pending.length;pass++){
  for(const k of watched.keys())watched.set(k,null);
  for(let i=0;i<triangles.length;i+=3)for(let j=0;j<3;j++){
   const a=label[triangles[i+j]],b=label[triangles[i+(j+1)%3]];if(a<0||b<0)continue;
   const k=key(a,b);if(!watched.has(k))continue;
   const hit=watched.get(k);if(hit)hit.count++;else watched.set(k,{count:1,i,j,a,b});
  }
  let changed=false;const used=new Set();
  for(const [x,m,z] of pending){
   const edge=watched.get(key(x,z));if(edge?.count!==1||used.has(edge.i))continue;
   const left=watched.get(key(edge.a,m)),right=watched.get(key(m,edge.b));
   if(left?.count!==1||right?.count!==1||left.a!==m||right.b!==m)continue;
   const {i,j}=edge,a=triangles[i+j],b=triangles[i+(j+1)%3],c=triangles[i+(j+2)%3];
   triangles[i]=a;triangles[i+1]=m;triangles[i+2]=c;triangles.push(m,b,c);slots.push(slots[i/3]);
   used.add(i);changed=true;repaired++;
  }
  if(!changed)break;
 }
 return repaired;
}
