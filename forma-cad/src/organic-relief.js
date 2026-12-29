// Arc distance and signed distance across the stroke use physical millimetres.
// Keep pattern spacing independent of mouse event rate or the camera zoom.
export const patterns=['fur','feather','scales'];
const smooth=u=>u*u*(3-2*u);
const wave=x=>(.5+.5*Math.cos(2*Math.PI*x))**3;
export function relief(brush,along,across,length,radius,pitch){
 const u=along/pitch,v=across/pitch,x=Math.abs(across)/radius;
 const end=length>0?Math.max(.08,Math.min(1,along/(.75*radius),(length-along)/(.75*radius))):1;
 const envelope=smooth(Math.max(0,1-x*x))*end;
 if(brush==='fur'){
  const track=v+.14*Math.sin(u*1.4+v*.4)+.08*Math.sin(u*4);
  const taper=.64+.36*Math.cos(u*1.5+Math.round(track)*2.43);
  return envelope*taper*(wave(track)-.18);
 }
 if(brush==='feather'){
  const shaft=Math.exp(-((v/.17)**2));
  return envelope*Math.max(shaft,.75*wave(u-Math.abs(v)*.71-.35*x*x)-.13);
 }
 let ridge=0;
 for(let i=Math.floor(u)-1;i<=Math.floor(u)+1;i++){
  const offset=v/1.5+(i%2)*.5;
  const d=2*(offset-Math.round(offset));
  const arc=u-i-.68*Math.sqrt(Math.max(0,1-d*d));
  ridge=Math.max(ridge,Math.exp(-((arc/.19)**2))*(.6+.4*Math.abs(d)));
 }
 return envelope*(.35-ridge);
}
export function regionalChange(mesh,stroke,guards,guardWeight,floor){
 const {pivot,radius,scale,strength,axis='all'}=stroke,src=mesh.vertices,vertices=[...src];
 const delta=(scale-1)*strength;
 let moved=0;
 for(let i=0;i<src.length;i+=3){
  if(floor!=null&&src[i+2]<=floor+1e-6)continue;
  const d=Math.hypot(src[i]-pivot[0],src[i+1]-pivot[1],src[i+2]-pivot[2])/radius;
  if(d>=1)continue;
  const weight=delta*smooth(Math.min(1,(1-d)/.52))*(1-guardWeight(guards,src[i],src[i+1],src[i+2]));
  if(!weight)continue;
  for(let k=0;k<3;k++)if(axis==='all'||'XYZ'[k]===axis)
   vertices[i+k]+=weight*(src[i+k]-pivot[k]);
  if(floor!=null)vertices[i+2]=Math.max(floor,vertices[i+2]);
  if(guards.length&&guardWeight(guards,vertices[i],vertices[i+1],vertices[i+2])===1){
   vertices.splice(i,3,src[i],src[i+1],src[i+2]);continue;
  }
  if(vertices[i]!==src[i]||vertices[i+1]!==src[i+1]||vertices[i+2]!==src[i+2])moved++;
 }
 return {vertices,triangles:mesh.triangles,moved};
}
