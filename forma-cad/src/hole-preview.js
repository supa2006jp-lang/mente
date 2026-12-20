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
 // Give the centre a constant screen-space hit target even on tiny holes.
 const handle=new THREE.Points(new THREE.BufferGeometry().setFromPoints([origin]),
  new THREE.PointsMaterial({size:active?12:9,sizeAttenuation:false,color:active?0xffffff:0x78daef,
   depthWrite:false,depthTest:false,transparent:true}));
 const dot=new THREE.Points(handle.geometry.clone(),new THREE.PointsMaterial({
  size:active?8:5,sizeAttenuation:false,color:active?0x087c97:0x0d5266,depthWrite:false,depthTest:false,transparent:true}));
 handle.renderOrder=20;dot.renderOrder=21;group.add(handle,dot);
 const sections=f.countersink&&!f.holeChamfer?[
  {shape:'circle',r:f.countersinkDiameter/2,start:0,end:0},
  {shape:'circle',r:f.diameter/2,start:countersinkDepth(f),end:Math.abs(f.depth)}
 ]:holeSections(f);
 const rotation=holeProfileRotation(f);
 for(const section of sections){
  const outline=sectionOutline(section,rotation),end=section.endR?sectionOutline({...section,r:section.endR},rotation):outline;
  for(const z of new Set([section.start,section.end])){
   line(group,(z===section.start?outline:end).map(([x,y])=>at(x,y,z)),color,z===0 ? .97 : z===Math.abs(f.depth) ? .45 : .73,true);
  }
  if(section.end>section.start){
   for(let i=0;i<4;i++){
    const [x,y]=outline[Math.floor(i*outline.length/4)];
    const [ex,ey]=end[Math.floor(i*end.length/4)];
    line(group,[at(x,y,section.start),at(ex,ey,section.end)],color,.38);
   }
  }
 }
 if(shapedHole(f))line(group,[origin,at(0,0,Math.abs(f.depth))],color,.38);
 for(const [a,b] of plan.guides||[])line(group,[a,b],0x02d9fb,1);
 if(!plan.bolt)return;
 const {bolt,fit,mate}=plan;
 if(plan.tool){
  const t=plan.tool,ink=t.blocked?0xd53124:0x148a60,r=t.diameter/2;
  const outline=sectionOutline({shape:'circle',r});
  for(const z of [bolt.recess,bolt.recess-t.length])line(group,outline.map(([x,y])=>at(x,y,z)),ink,.88,true);
  for(let i=0;i<4;i++){
   const x=Math.cos(i*Math.PI/2)*r,y=Math.sin(i*Math.PI/2)*r;
   line(group,[at(x,y,bolt.recess),at(x,y,bolt.recess-t.length)],ink,.7);
  }
  if(t.blocked)line(group,outline.map(([x,y])=>at(x,y,bolt.recess-t.at)),ink,1,true);
 }
 if(mate&&mate.kind!=='thread'){
  const outline=sectionOutline({shape:'circle',r:mate.diameter/2});
  for(const z of [mate.start,mate.start+mate.length])line(group,outline.map(([x,y])=>at(x,y,z)),0x019b76,.88,true);
  for(let i=0;i<4;i++){
   const [x,y]=outline[i*24];line(group,[at(x,y,mate.start),at(x,y,mate.start+mate.length)],0x019b76,.68);
  }
  if(mate.pocket){
   const a=mate.pocket.angle*Math.PI/180,h=mate.end-mate.pocket.depth;
   const poly=Array.from({length:6},(_,i)=>[Math.cos(a+i*Math.PI/3)*mate.radius,Math.sin(a+i*Math.PI/3)*mate.radius]);
   for(const z of [h,mate.end])line(group,poly.map(([x,y])=>at(x,y,z)),0x009469,1,true);
   for(const [x,y] of poly)line(group,[at(x,y,h),at(x,y,mate.end)],0x009469,.72);
  }
 }
 if(mate?.kind==='thread'){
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
