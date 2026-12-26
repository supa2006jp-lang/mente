import * as THREE from 'three';
import {roundPointMaterial} from './round-point-material.js';

// A viewport uses at most five fixed styles. Only the selected geometry
// changes as the pointer moves. Keep its programs and textures reusable.
export function highlightMaterials(){
 const styles=new Map();
 function get(kind){
  if(styles.has(kind))return styles.get(kind);
  let material;
  if(kind==='edge')material=new THREE.LineBasicMaterial({color:0xff8000,depthTest:false,depthWrite:false});
  else if(kind==='point'||kind==='pending'){
   const point=kind==='point';
   material=roundPointMaterial({color:point?0x00af64:0x24c9f2,size:point?13:9,sizeAttenuation:false,depthTest:false,depthWrite:false});
  }else{
   const behind=kind==='behind';
   material=new THREE.MeshBasicMaterial({depthWrite:false,depthTest:!behind,transparent:true,color:0x24c9f2,
    opacity:behind?.63:.36,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  }
  styles.set(kind,material);
  return material;
 }
 function dispose(){
  for(const m of styles.values()){m.map?.dispose();m.dispose();}
  styles.clear();
 }
 return {get,dispose};
}
