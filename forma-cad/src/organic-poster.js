import * as T from 'three';
import {finishedRegions,inks} from './organic-regions.js';
import {tintGeometry} from './organic-region-view.js';
import {lineFrame} from './organic-contour-line.js';

// Reuse the editor's GL context; a six-card gallery never opens six renderers.
// The square crop matches lineFrame exactly so a pen stroke maps back to mm.
export function poster(renderer,scene,canvas,mesh,s,side,motion){
 const f=lineFrame(mesh,side),size=Math.min(renderer.domElement.width,renderer.domElement.height);
 if(!size)return f;
 const r=256/f.scale,dir=f.i?[1,0,0]:[0,side==='back'?1:-1,0];
 let near=Infinity,far=-Infinity;
 for(let j=1-f.i;j<mesh.vertices.length;j+=3){near=Math.min(near,mesh.vertices[j]);far=Math.max(far,mesh.vertices[j]);}
 const depth=(near+far)/2,span=Math.max(1,far-near,r);
 const eye=new T.OrthographicCamera(-r,r,r,-r,span*.5,span*3);
 const mid=new T.Vector3(f.i?depth:f.cx,f.i?f.cx:depth,f.cz);
 eye.up.set(0,0,1);eye.position.copy(mid).addScaledVector(new T.Vector3(...dir),span*2);eye.lookAt(mid);
 eye.right*=renderer.domElement.width/size;eye.left=-eye.right;
 eye.top*=renderer.domElement.height/size;eye.bottom=-eye.top;eye.updateProjectionMatrix();
 const stage=new T.Scene(),geo=new T.BufferGeometry();
 const paint=(g,color,order=0)=>{
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.82,color,
   polygonOffset:!!order,polygonOffsetUnits:-1,polygonOffsetFactor:-1,depthWrite:!order});
  const shape=new T.Mesh(g,material);shape.renderOrder=order;stage.add(shape);
 };
 try{
  for(const obj of scene.children)if(obj.isLight)stage.add(obj.clone());
  geo.setAttribute('position',new T.Float32BufferAttribute(mesh.vertices,3));
  geo.setIndex(Array.from(mesh.triangles));geo.computeVertexNormals();
  paint(geo,s.monochrome?0x398987:(s.inks||inks)[0]);
  if(!s.monochrome)for(const [i,p] of finishedRegions(s,true,motion).entries())for(const frame of p.tools){
   const patch=tintGeometry(geo,frame,p.through?Infinity:p.depth);
   if(patch)paint(patch,p.color,i+1);
  }
  renderer.render(stage,eye);
  const c=canvas.getContext('2d'),gl=renderer.domElement;
  c.clearRect(0,0,canvas.width,canvas.height);
  c.drawImage(gl,(gl.width-size)/2,(gl.height-size)/2,size,size,0,0,canvas.width,canvas.height);
  return f;
 }finally{
  for(const o of stage.children)if(o.isMesh){o.geometry.dispose();o.material.dispose();}
 }
}
