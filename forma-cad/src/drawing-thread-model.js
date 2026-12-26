import * as R from 'replicad';
import {threadCylinderInfo} from './thread-cylinder.js';
import {checkedPipeThread,pipeProfile} from './pipe-thread.js';
import {exposedProfile} from './drawing-metric-threads.js';
import {movedPoint} from './drawing-thread-geometry.js';

export function threadFace(shape,{spec,output}){
 const face=threadCylinderInfo(shape,spec.surfacePoint);
 if(!face||typeof output.threadSource?.spec?.threadInternal==='boolean'&&
    face.internal!==output.threadSource.spec.threadInternal)return;
 const {origin,normal,height}=face;
 const a=normal.toArray(),axis=a.reduce((i,v,j)=>Math.abs(v)>Math.abs(a[i])?j:i,0);
 if(a[axis]<0){origin.addScaledVector(normal,height);normal.negate();face.fromTop=!face.fromTop;}
 const length=spec.fullLength?height:spec.length,offset=spec.fullLength?0:Number(spec.offset||0);
 if(!Number.isFinite(length+offset)||offset<0||length<=0||length+offset>height+.001||
    !(spec.pitch>0)||length/spec.pitch>100.00001)return;
 origin.addScaledVector(normal,face.fromTop?height-offset-length:offset);
 return {face,length,offset};
}

function dimensions(face,spec){
 const {internal,radius}=face;
 if(spec.profile===pipeProfile){
  const size=checkedPipeThread(spec),major=size.diameter/2+(internal?-1:1)*(spec.threadCylinderOffset||0);
  const p=size.pitch,h=size.height,flat=(p/2-h*Math.tan(27.5*Math.PI/180))/2,minor=major-h;
  return {diameter:size.diameter,pipeSize:spec.pipeSize,major,minor,
   profile:[[minor,flat-p/2],[major,-flat],[major,flat],[minor,p/2-flat]]};
 }
 const profile=exposedProfile(face,spec);
 if(!profile)throw Error('ねじ山の調整寸法を復元できません。');
 const radii=profile.exposed.map(p=>p[0]);
 return {diameter:radius*2,major:Math.max(...radii),minor:Math.min(...radii),profile:profile.exposed};
}

// Read each operation once, in its own stock coordinate frame. A through
// thread has two openings but contributes only one row to the parts list.
export function describeThread(features,step,bodiesAt){
 const {source,spec,index,output}=step;
 const stock=bodiesAt(source?.features??features.slice(0,index));
 try{
  const blank=stock.get(spec.target),info=blank&&threadFace(blank,step);
  if(!info)return;
  const {face,length,offset}=info;
  const position=(point,direction=false)=>(source?.transforms??[]).reduce(
   (value,move)=>movedPoint(move,value,direction),point).toArray();
  return {id:features[index].id??spec.id??spec.target,bodyId:output.id,internal:face.internal,
   ...dimensions(face,spec),origin:position(face.origin),axis:position(face.normal,true),length,offset,
   pitch:spec.pitch,leftHand:!!spec.leftHand,fromTop:face.fromTop,tipChamfer:spec.tipChamfer||0};
 }finally{stock.forEach(o=>o.delete());}
}

// Use the real major diameter as a smooth envelope for hidden-line
// removal. Both conventions add their inexpensive vector strokes later.
export function threadEnvelope(shape,face,length,description){
 const {major}=description,{radius,origin,normal,internal}=face;
 if(Math.abs(major-radius)<1e-6)return shape.clone();
 const remove=internal?major>radius:major<radius;
 const outside=Math.max(radius,major)+(internal===remove?0:.01);
 const inside=Math.min(radius,major)-(internal===remove ? .01 : 0);
 if(inside<.001)return;
 const cylinder=r=>R.makeCylinder(r,length,origin.toArray(),normal.toArray());
 const outer=cylinder(outside),inner=cylinder(inside);
 let band;
 try{
  band=outer.cut(inner);
  return remove?shape.cut(band):shape.fuse(band);
 }finally{band?.delete();inner.delete();outer.delete();}
}
