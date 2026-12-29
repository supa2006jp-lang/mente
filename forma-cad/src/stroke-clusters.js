// Group touching sections only within the same object and neighboring layers.
// Sample long edges as well as endpoints, since tessellation varies by height.
export function strokeClusters(rows,spacing=.38){
 const nodes=[],parents=[],cells=new Map(),dist=Math.min(1,Math.max(.05,spacing));
 function root(i){while(i!==parents[i]){parents[i]=parents[parents[i]];i=parents[i];}return i;}
 let steps=0;
 for(const r of rows){
  if(!r.red.length)continue;
  if(nodes.length+r.red.length/4>80000)return null;
  const layer=r.number;
  for(let k=0;k<r.red.length;k+=4){
   const owner=r.owners?.[k/4]||0,id=nodes.length;
   const [x,y,a,b]=r.red.subarray(k,k+4),n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/dist));
   if((steps+=n)>350000)return null;
   nodes.push({owner,x,y,a,b,layer,low:r.z-r.height,high:r.z});parents.push(id);
   for(let j=0;j<=n;j++){
    const px=Math.floor((x+(a-x)*j/n)/dist),py=Math.floor((y+(b-y)*j/n)/dist);
    for(let u=px-1;u<=px+1;u++)for(let v=py-1;v<=py+1;v++){
     const index=cells.get(owner+','+u+','+v);
     if(index!==undefined&&layer-nodes[index].layer<=1)parents[root(id)]=root(index);
    }
    cells.set(owner+','+px+','+py,id);
   }
  }
 }
 const map=new Map();
 nodes.forEach((s,i)=>{
  const k=root(i);
  if(!map.has(k))map.set(k,{owner:s.owner,first:s.layer,last:s.layer,bounds:[Infinity,Infinity,-Infinity,-Infinity],length:0,lines:[]});
  const item=map.get(k);
  item.last=s.layer;item.length+=Math.hypot(s.x-s.a,s.y-s.b);item.lines.push(s);
  const b=item.bounds;
  b[0]=Math.min(b[0],s.x,s.a);b[1]=Math.min(b[1],s.y,s.b);b[2]=Math.max(b[2],s.x,s.a);b[3]=Math.max(b[3],s.y,s.b);
 });
 return [...map.values()].sort((a,b)=>b.length-a.length);
}
