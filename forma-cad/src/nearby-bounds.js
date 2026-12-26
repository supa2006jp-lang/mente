// A temporary broad phase for local mesh tests. Keep coordinates as doubles
// and source indices intact. Exact distance / normal tests stay in the caller.
// Neither traversal nor its callbacks use shared scratch state: a query about
// the middle of an edge can run more point queries on the very same tree.
export function nearbyBounds(count,bounds){
 const boxes=new Float64Array(count*6),order=new Uint32Array(count);
 for(let i=0;i<count;i++){
  boxes.set(bounds(i),6*i);
  order[i]=i;
 }
 function build(start,end,depth){
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let j=start;j<end;j++){
   const i=order[j]*6;
   x0=Math.min(x0,boxes[i]);y0=Math.min(y0,boxes[i+1]);z0=Math.min(z0,boxes[i+2]);
   x1=Math.max(x1,boxes[i+3]);y1=Math.max(y1,boxes[i+4]);z1=Math.max(z1,boxes[i+5]);
  }
  const node={x0,y0,z0,x1,y1,z1,start,end,left:null,right:null};
  if(end-start<=8||depth>=40)return node;
  const spans=[x1-x0,y1-y0,z1-z0];
  const axis=spans.indexOf(Math.max(...spans));
  const split=[x0+x1,y0+y1,z0+z1][axis];
  let mid=start;
  for(let j=start;j<end;j++){
   const k=order[j],i=k*6+axis;
   if(boxes[i]+boxes[i+3]<split){order[j]=order[mid];order[mid++]=k;}
  }
  // Many long facets may span the same split. Keep recursion bounded even
  // when every centre lands on the same side.
  if(mid===start||mid===end)mid=Math.floor((start+end)/2);
  node.left=build(start,mid,depth+1);
  node.right=build(mid,end,depth+1);
  return node;
 }
 const root=build(0,count,0);
 function visit(node,x,y,z,tolerance,test){
  if(x<node.x0-tolerance||x>node.x1+tolerance||y<node.y0-tolerance||y>node.y1+tolerance||
     z<node.z0-tolerance||z>node.z1+tolerance)return false;
  if(node.left)return visit(node.left,x,y,z,tolerance,test)||visit(node.right,x,y,z,tolerance,test);
  for(let j=node.start;j<node.end;j++){
   const k=order[j],i=k*6;
   if(x<boxes[i]-tolerance||y<boxes[i+1]-tolerance||z<boxes[i+2]-tolerance||
      x>boxes[i+3]+tolerance||y>boxes[i+4]+tolerance||z>boxes[i+5]+tolerance)continue;
   if(test(k))return true;
  }
  return false;
 }
 return (x,y,z,tolerance,test)=>visit(root,x,y,z,tolerance,test);
}
