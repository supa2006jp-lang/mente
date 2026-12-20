import * as THREE from 'three';

export const ridgeColor='#e62988';
const layerName='snap-lid-ridge-preview';

// Select whole faces of the finished body. In the insertion direction the
// two flanks end at the crest, or at the two tangent circles of the fillet.
// A partial bead also has end faces running from one root to the other.
export function ridgeTriangles(output,info,spec){
 const cover=info.cover,fit=(cover??info).ridgeFit;
 if(!fit||!output.faceGroups?.length)return [];
 const {top,bottom,tip}=fit,h=fit.height+(tip?.loss??0);
 const tangent=span=>tip?tip.radius*h/Math.hypot(h,span):0;
 const low=(tip?.offset??0)-tangent(bottom),high=(tip?.offset??0)+tangent(top);
 // The fixed body's first local axis points into the lid in every hinge
 // orientation. Sliding the opening angle only moves the second body.
 const frame=info.swing?.frame;
 if(cover&&!frame)return [];
 const [nx,ny,nz]=cover?frame:[0,0,1];
 const peak=cover?cover.point[0]*nx+cover.point[1]*ny+cover.point[2]*nz:
  (spec.pose==='print'?info.bodyHeight:info.seam)+spec.insertion/2;
 const {vertices:v,triangles:ix}=output,selected=[];
 const near=(a,b)=>Math.abs(a-b)<.00005;
 for(const {start,count} of output.faceGroups){
  let min=Infinity,max=-Infinity,crest=false;
  for(let j=start;j<start+count;j++){
   const i=3*ix[j],z=v[i]*nx+v[i+1]*ny+v[i+2]*nz-peak;
   min=Math.min(min,z);max=Math.max(max,z);
   if(min< -bottom-.00005||max>top+.00005)break;
   if(near(z,low)||near(z,high))crest=true;
  }
  if(!crest||max-min<1e-7)continue;
  if(near(min,-bottom)&&near(max,low)||near(min,high)&&near(max,top)||
     tip&&near(min,low)&&near(max,high)||near(min,-bottom)&&near(max,top)){
   for(let j=start;j<start+count;j++)selected.push(ix[j]);
  }
 }
 return selected;
}

export function ridgePreview(toggle,getBody){
 toggle.addEventListener('input',event=>{
  event.stopPropagation();
  const layer=getBody()?.getObjectByName(layerName);
  if(layer)layer.visible=toggle.checked;
 });
 return (output,info,spec)=>{
  const body=getBody();
  if(!body?.material.visible)return;
  const faces=ridgeTriangles(output,info,spec);
  if(!faces.length)return;
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',body.geometry.getAttribute('position'));
  g.setAttribute('normal',body.geometry.getAttribute('normal'));
  g.setIndex(faces);
  const clippingPlanes=body.material.clippingPlanes;
  const ridge=new THREE.Mesh(g,new THREE.MeshStandardMaterial({
   color:ridgeColor,roughness:.58,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,clippingPlanes
  }));
  ridge.name=layerName;
  ridge.visible=toggle.checked;
  // Include the far side of the ring even when it faces away from the
  // camera. A section cut should only show the exposed surfaces.
  if(!clippingPlanes){
   const hidden=new THREE.Mesh(g,new THREE.MeshBasicMaterial({
    color:ridgeColor,transparent:true,opacity:.38,side:THREE.DoubleSide,forceSinglePass:true,
    depthWrite:false,depthFunc:THREE.GreaterDepth
   }));
   ridge.add(hidden);
  }
  body.add(ridge);
 };
}
