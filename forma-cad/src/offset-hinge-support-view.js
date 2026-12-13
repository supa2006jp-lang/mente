import * as THREE from 'three';
import {measureHingePrint} from './offset-hinge-print.js';

// Sample the displayed pose in build coordinates, including slider rotation.
// Markers are separate from both solids and only live in the preview group.
export function hingeSupportView(input,summary){
 let timer,layer;
 function clear(){
  clearTimeout(timer);
  if(layer){
   for(const mark of layer.children){mark.geometry.dispose();mark.material.dispose();}
   layer.removeFromParent();
   layer=null;
  }
  summary.textContent='';
 }
 function update(group){
  clear();
  if(!input.checked||!group)return;
  summary.textContent='表示中の角度を診断中…';
  timer=setTimeout(()=>{
   if(!group.parent)return;
   try{
    const solids=group.children.slice(0,2).map(mesh=>{
     mesh.updateMatrix();
     const v=mesh.geometry.getAttribute('position').clone().applyMatrix4(mesh.matrix);
     return {vertices:v.array,triangles:mesh.geometry.index.array};
    });
    const points={floating:[],overhang:[],bridge:[]},stride={floating:1,overhang:1,bridge:1};
    const count={floating:0,overhang:0,bridge:0};
    const result=measureHingePrint(solids,(kind,x,y,z)=>{
     if(count[kind]++%stride[kind])return;
     const a=points[kind];
     // Bound the display cost on a long roof while retaining samples
     // across its entire area. The measurement itself uses every cell.
     if(a.length>=120000){
      for(let i=0;i<20000;i++)for(let j=0;j<3;j++)a[3*i+j]=a[6*i+j];
      a.length=60000;stride[kind]*=2;
     }
     a.push(x,y,z);
    });
    layer=new THREE.Group();
    group.add(layer);
    for(const [kind,color,size] of [['bridge',0x8334d4,3],['overhang',0xff6400,4],['floating',0xf01940,6]]){
     if(!points[kind].length)continue;
     const geometry=new THREE.BufferGeometry();
     geometry.setAttribute('position',new THREE.Float32BufferAttribute(points[kind],3));
     const material=new THREE.PointsMaterial({color,size,sizeAttenuation:false,transparent:true,opacity:.86,depthWrite:false,depthTest:false});
     const marks=new THREE.Points(geometry,material);
     marks.renderOrder=40+size;layer.add(marks);
    }
    summary.textContent=layer.children.length?
     '浮き '+result.floating+' か所　張り出し 約 '+result.overhang+' mm²　最長ブリッジ '+result.bridge+' mm':
     'この向きでは候補が見つかりませんでした。';
   }catch(e){summary.textContent='簡易診断を表示できません。'+e.message;}
  },120);
 }
 return {update,clear};
}
