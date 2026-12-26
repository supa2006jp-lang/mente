import {BufferGeometry,Float32BufferAttribute,MeshBasicMaterial,Mesh,DoubleSide} from 'three';
import {LineMaterial} from 'three/addons/lines/LineMaterial.js';
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js';
import {LineSegments2} from 'three/addons/lines/LineSegments2.js';
import {surfaceOf,surfaceTable} from './selection-surfaces.js';
const coordinates=p=>p.isVector3?p.toArray():p;

// Share the same non-pickable overlay between the list, selection previews
// and freehand collection. The model material and hidden state never change.
export function createGroupOverlay({scene,render,host}){
 let object;
 function clear(){
  if(!object)return;
  scene.remove(object);object.geometry.dispose();object.material.dispose();object=null;
  delete host.dataset.batchPreview;render();
 }
 function show(kind,hits,erase=false,focus=false){
  clear();
  if(!hits.length)return;
  const data=[];
  if(kind==='edge'){
   for(const h of hits){
    const points=(h.arc||h.circle||h.curve)?.points||[h.a,h.b];
    for(let i=1;i<points.length;i++)data.push(...coordinates(points[i-1]),...coordinates(points[i]));
   }
   if(!data.length)return;
   object=new LineSegments2(new LineSegmentsGeometry().setPositions(data),
    new LineMaterial({color:erase?0xf34e50:focus?0x034ddd:0xff8300,linewidth:focus?6:4,transparent:true,depthTest:false,depthWrite:false}));
  }else if(kind==='face'){
   for(const hit of hits){
    const f=surfaceOf(hit),table=surfaceTable(hit.object);
    for(const i of f?.indices||[]){
     const t=table.triangle(i);
     for(const p of [t.a,t.b,t.c])data.push(...p.toArray());
    }
   }
   if(!data.length)return;
   const g=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(data,3));
   object=new Mesh(g,new MeshBasicMaterial({color:erase?0xff4646:focus?0xffcb28:0x14d6ea,transparent:true,opacity:focus ? .78 : .62,
    side:DoubleSide,depthTest:false,depthWrite:false}));
  }else return;
  object.raycast=()=>{};object.renderOrder=2050;scene.add(object);
  host.dataset.batchPreview=String(hits.length);render();
 }
 return {show,clear};
}
