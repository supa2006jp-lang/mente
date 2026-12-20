import * as THREE from 'three';
import {basisFor} from './frames.js';
import {makeGeometry} from './geometry.js';
import {holeProfileRotation,holeSections,sectionOutline,shapedHole} from './hole-profiles.js';
import {countersinkDepth} from './countersink.js';

function line(group,points,color,opacity=.85,closed=false){
 const Type=closed?THREE.LineLoop:THREE.Line;
 const stroke=new Type(new THREE.BufferGeometry().setFromPoints(points),
  new THREE.LineBasicMaterial({color,transparent:true,opacity,depthTest:false,depthWrite:false}));
 stroke.renderOrder=8;
 group.add(stroke);
}
function drawTool(group,plan,opacity,active){
 const f=plan.feature;
 const mesh=new THREE.Mesh(makeGeometry(f),new THREE.MeshBasicMaterial({
  color:active?0xe78065:0x237c9d,transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide}));
 group.add(mesh);
 const {u,v,n}=basisFor(f),origin=plan.point,sign=Math.sign(f.depth);
 const at=(x,y,depth)=>origin.clone().addScaledVector(u,x).addScaledVector(v,y).addScaledVector(n,sign*depth);
 const color=active?0xffac38:0x169fcd;
 const sections=f.countersink?[
  {shape:'circle',r:f.countersinkDiameter/2,start:0,end:0},
  {shape:'circle',r:f.diameter/2,start:countersinkDepth(f),end:Math.abs(f.depth)}
 ]:holeSections(f);
 const rotation=holeProfileRotation(f);
 for(const section of sections){
  const outline=sectionOutline(section,rotation);
  for(const z of new Set([section.start,section.end])){
   line(group,outline.map(([x,y])=>at(x,y,z)),color,z===0 ? .97 : z===Math.abs(f.depth) ? .45 : .73,true);
  }
  if(section.end>section.start){
   for(let i=0;i<4;i++){
    const [x,y]=outline[Math.floor(i*outline.length/4)];
    line(group,[at(x,y,section.start),at(x,y,section.end)],color,.38);
   }
  }
 }
 if(shapedHole(f))line(group,[origin,at(0,0,Math.abs(f.depth))],color,.38);
 for(const [a,b] of plan.guides||[])line(group,[a,b],0x02d9fb,1);
 if(!plan.bolt)return;
 const {bolt,fit,mate}=plan;
 if(mate){
  const count=Math.min(2400,Math.max(40,Math.ceil(24*mate.length/bolt.pitch)));
  const thread=Array.from({length:count+1},(_,i)=>{
   const h=mate.length*i/count,a=2*Math.PI*h/bolt.pitch;
   return at(bolt.d/2*Math.cos(a),-bolt.d/2*Math.sin(a),mate.start+h);
  });
  line(group,thread,0x00cba4,.8);
 }
 if(!plan.previewBolt)return;
 // X-ray envelope only. No preview mesh is added to the project history.
 const tint=fit.warnings.length?0xe66b35:0x00a8c7;
 function cylinder(top,bottom,from,to){
  if(to-from<.00001)return;
  const part=new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,to-from,48),
   new THREE.MeshBasicMaterial({color:tint,transparent:true,opacity:.43,depthTest:false,depthWrite:false}));
  part.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n);
  part.position.copy(at(0,0,(from+to)/2));
  part.renderOrder=7;group.add(part);
  for(const [r,z] of [[top,from],[bottom,to]]){
   line(group,sectionOutline({shape:'circle',r}).map(([x,y])=>at(x,y,z)),tint,.95,true);
  }
  for(let i=0;i<4;i++){
   const x=Math.cos(i*Math.PI/2),y=Math.sin(i*Math.PI/2);
   line(group,[at(x*top,y*top,from),at(x*bottom,y*bottom,to)],tint,.75);
  }
 }
 cylinder(bolt.head/2,bolt.flat?bolt.d/2:bolt.head/2,bolt.recess,bolt.base);
 cylinder(bolt.d/2,bolt.d/2,bolt.base,fit.end);
 if(!bolt.flat){
  const ring=Array.from({length:6},(_,i)=>at(Math.cos(i*Math.PI/3)*bolt.d*.46,Math.sin(i*Math.PI/3)*bolt.d*.46,bolt.recess));
  line(group,ring,0x174c63,.9,true);
 }
}
export function previewHoles(plans,placement,opacity){
 const group=new THREE.Group();
 for(const plan of plans)drawTool(group,plan,opacity,plan.point===placement.point);
 return group;
}
