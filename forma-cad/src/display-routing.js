// Verified CAD -> viewport analysis -> editor. Send a single snapshot
// down a one-shot port. The verifier keeps its own storage for persistence
// and for a complete retry if a worker or port is lost.
export function forwardDisplayMesh(part,send){
 if(!part?.receipt||!part.mesh||part.mesh.triangles.length<2048*3||
    typeof MessageChannel!=='function')return false;
 const {port1,port2}=new MessageChannel();
 try{
  const {mesh,...slot}=part;
  port1.postMessage(mesh);
  send({...slot,port:port2},[port2]);
  return true;
 }catch{port2.close();return false;}
 finally{port1.close();}
}
export function receiveDisplayMesh(port){
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>finish(null),5000);
  function finish(data){
   clearTimeout(timer);port.close();
   if(!data?.vertices||!data.triangles||!data.normals)reject(Error('表示用形状を取得できませんでした'));
   else resolve(data);
  }
  port.onmessage=event=>finish(event.data);
  port.onmessageerror=()=>finish(null);
 });
}
// Match cadGeometry + viewportSnapshot exactly, including the type and
// order of each field used in the persistent analysis checksum.
export function verifiedViewportInput({vertices,triangles,normals,faceGroups,planarFaces}){
 const wide=vertices.length/3>65535&&triangles.some(i=>i>=65535);
 return {positions:new Float32Array(vertices),native:vertices,
  indices:wide?triangles:new Uint16Array(triangles),
  picking:triangles.length>=2048*3&&triangles.length<=1_000_000*3,
  normals:normals instanceof Float32Array?normals:new Float32Array(normals),
  faceGroups,planarFaces,faceted:false,warmOnly:false};
}
