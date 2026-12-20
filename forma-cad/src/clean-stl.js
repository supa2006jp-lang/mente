// STL stores independent Float32 triangles. CAD tessellation can leave a
// collapsed triangle at a spherical pole, even when the BREP is a valid solid.
// Remove only exactly zero-area facets; preserve all printable geometry bytes.
export function cleanBinaryStl(data){
 let view;
 if(data instanceof DataView)view=data;
 else if(data instanceof ArrayBuffer)view=new DataView(data);
 else if(ArrayBuffer.isView(data))view=new DataView(data.buffer,data.byteOffset,data.byteLength);
 else throw Error('STLの出力データを確認できません');
 if(view.byteLength<84)throw Error('STLの出力データが不完全です');
 const count=view.getUint32(80,true);
 if(view.byteLength!==84+count*50)throw Error('STLの三角形データが不完全です');
 const p=new Float32Array(9);
 let removed=null,kept=count;
 for(let i=0;i<count;i++){
  const offset=84+i*50+12;
  for(let j=0;j<9;j++){
   const value=view.getFloat32(offset+j*4,true);
   if(!Number.isFinite(value))throw Error('STLに不正な頂点座標があります');
   p[j]=value;
  }
  const ux=p[3]-p[0],uy=p[4]-p[1],uz=p[5]-p[2];
  const vx=p[6]-p[0],vy=p[7]-p[1],vz=p[8]-p[2];
  if(uy*vz-uz*vy===0&&uz*vx-ux*vz===0&&ux*vy-uy*vx===0){
   removed??=new Uint8Array(count);
   removed[i]=1;
   kept--;
  }
 }
 if(!kept)throw Error('STLに出力できる面がありません');
 if(!removed)return data;
 const bytes=new Uint8Array(84+kept*50);
 const source=new Uint8Array(view.buffer,view.byteOffset,view.byteLength);
 let start=0,next=0;
 for(let i=0;i<count;i++){
  if(!removed[i])continue;
  const end=84+i*50;
  if(end>start)bytes.set(source.subarray(start,end),next);
  next+=end-start;start=end+50;
 }
 bytes.set(source.subarray(start),next);
 const result=new DataView(bytes.buffer);result.setUint32(80,kept,true);
 return result;
}
