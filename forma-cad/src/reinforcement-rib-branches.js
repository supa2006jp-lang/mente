import * as R from 'replicad';import {fuseSolids} from './solid-fuse.js';
export function branchRib(p,contacts,inner,axis){
 const owned=[],keep=s=>(owned.push(s),s),radius=p.branchDiameter/2,root=p.branchRootDiameter/2,x=inner+root,tangents=contacts.map(c=>c.tangent),center=(Math.min(...tangents)+Math.max(...tangents))/2,nodes=[],parts=[];let shape;
 try{for(const c of contacts){const tip=[inner+radius*.5,c.tangent,c.z+c.settings.tabHeight/2],horizontal=Math.hypot(tip[0]-x,tip[1]-center),z=Math.max(p.footThickness,tip[2]-Math.max(3,horizontal+radius)),base=[x,center,z];if(tip[2]-z<horizontal-.01)throw Error('枝の傾斜を45度以内にできません。接続高さを上げるか接続点を寄せてください。');const d=tip.map((v,i)=>v-base[i]),length=Math.hypot(...d);parts.push(keep(R.makeCylinder(radius,length+.3,base,d.map(v=>v/length))));nodes.push({tip,base});}
  const trunkTop=Math.max(...nodes.map(n=>n.base[2]))+radius;parts.push(keep(R.makeCylinder(root,trunkTop,[x,center,0])));shape=fuseSolids(parts);shape=shape.rotate(axis*90,[0,0,0],[0,0,1]);const result={shape,nodes,diameter:p.branchDiameter,rootDiameter:p.branchRootDiameter};shape=null;return result;
 }finally{shape?.delete();owned.reverse().forEach(s=>s.delete());}
}
