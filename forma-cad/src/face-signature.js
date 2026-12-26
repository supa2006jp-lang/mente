// Hash the Float32 render coordinates in triangle order, even when the
// geometry also retains double-precision CAD coordinates.
export function signature(geometry,ranges){
 const position=geometry.attributes.position,index=geometry.index;
 const bits=new Uint32Array(position.array.buffer,position.array.byteOffset,position.array.length);
 let hash=2166136261;
 for(const range of ranges){
  const {start,count}=range??{};
  if(!Number.isInteger(start)||!Number.isInteger(count)||start<0||count<=0||
   start%3||count%3||start+count>(index?.count??position.count))return null;
  for(let i=start;i<start+count;i++){
   const vertex=index?index.getX(i):i;
   for(let k=0;k<3;k++)hash=Math.imul(hash^bits[vertex*3+k],16777619);
  }
 }
 return (hash>>>0).toString(16);
}
