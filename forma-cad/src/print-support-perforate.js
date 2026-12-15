import * as R from 'replicad';
import {supportShapeBounds as bounds,supportBoxesTouch as touch} from './print-support-solid-groups.js';
import {turnShape} from './print-support-rib-frame.js';
import {supportOverlapVolume as overlap} from './print-support-boolean.js';

const count=shape=>{const parts=shape.solids;try{return parts.length;}finally{parts.forEach(s=>s.delete());}};

// In the rib's own frame the long direction is horizontal. A row is usable
// only if at least two holes and the intervening bridges fit in intact wall.
export function perforateWall(wall,record,p,info,{hold,box,roof,sole,obstacles}){
 const {axis,id,angle=0}=record,along=1-axis;
 const [a,b]=bounds(wall),length=b[along]-a[along],thickness=b[axis]-a[axis];
 const {perforationPitch:pitch,perforationWidth:width,perforationLayers:layers,layerHeight:layer}=p;
 const span=Math.ceil(p.perforationLength/layer-1e-6)*layer,bridge=layers*layer;
 const shoulder=Math.max(1,p.lineWidth*2,bridge),guard=Math.max(.6,p.lineWidth);
 const neck=p.snapEnd!=='off'?p.snapLayers*layer:0;
 const from=a[axis],to=b[axis],rows=[],slots=[];
 const columns=Math.ceil(length/pitch-1e-6)-1;
 if(columns<1||thickness<p.lineWidth-.001)return wall;
 for(let i=1;i<=columns;i++){
  if(info.holes+slots.length>=768){info.limited=true;break;}
  const x=a[along]+length*i/(columns+1),l=x-width/2,r=x+width/2;
  if(l<a[along]+shoulder+guard||r>b[along]-shoulder-guard)continue;
  const section=hold(wall.intersect(box(from-1,to+1,l-guard,r+guard,a[2]-1,b[2]+1)));
  for(const part of section.solids.map(hold)){
   const [lo,hi]=bounds(part);
   const zMin=lo[2]+sole+neck+shoulder,zMax=hi[2]-roof-neck-shoulder;
   const start=p.bedZ+Math.ceil((zMin-p.bedZ)/layer-1e-6)*layer;
   const n=Math.floor((zMax-start+bridge+1e-6)/(span+bridge));
   if(n<2)continue;
   const row=[];
   for(let j=0;j<n;j++){
    if(info.holes+slots.length+row.length>=768){info.limited=true;break;}
    const z=start+j*(span+bridge);
    const check=box(from,to,l-guard,r+guard,z-shoulder/2,z+span+shoulder/2);
    // A slope, local widening, or a tool notch can cross a nominal row.
    const v=R.measureVolume(check);
    if(overlap(part,check)<v-Math.max(.0001,v*.00001))continue;
    const zone=turnShape(check,angle,hold),region=bounds(zone);
    if(obstacles.some(o=>touch(region,o.box)&&overlap(o.shape,zone)>.00001))continue;
    row.push({z,tool:box(from-.1,to+.1,l,r,z,z+span)});
   }
   if(row.length<2)continue;
   slots.push(...row.map(h=>h.tool));
   rows.push({id,axis,angle,at:x,width,length:span,bridge,levels:row.map(h=>h.z)});
  }
 }
 if(!slots.length)return wall;
 const tool=hold(R.makeCompound(slots.map(s=>s.clone())).asShape3D());
 const result=hold(wall.cut(tool));
 if(count(result)!==count(wall)||R.measureVolume(result)<.5*R.measureVolume(wall))return wall;
 info.rows.push(...rows);info.holes+=slots.length;
 return result;
}
