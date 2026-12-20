import {Vector3} from 'three';
import {basisFor} from './frames.js';
import {axisHits,mm} from './hole-layout.js';
import {holeProfileRotation} from './hole-profiles.js';
import {sectionImage} from './hole-section.js';

// The section is spanned by the slot/diameter and the bore axis. The camera
// only chooses which half to hide. Inspecting never changes the view pose.
export function holeInspection(mouth,meshes,look){
 const bodyId=mouth.target,mesh=meshes.get(bodyId);
 if(!mouth.hole||!mesh?.visible)throw Error('表示中の穴を選択してください。');
 const point=new Vector3(mouth.x,mouth.y,mouth.z);
 const {u,v,n}=basisFor(mouth);
 if(mouth.depth>0){n.negate();v.negate();}
 const face={plane:'CUSTOM',frame:{u:u.toArray(),v:v.toArray(),n:n.toArray()},offset:point.dot(n)};
 const feature={...mouth,...face,depth:-Math.abs(mouth.depth)};
 if(mouth.depth>0&&feature.holeSlot)feature.holeSlot={...feature.holeSlot,angle:-feature.holeSlot.angle};
 const angle=holeProfileRotation(feature)+(feature.holePrint?.type==='tear'?Math.PI/2:0);
 const across=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle));
 const normal=across.clone().cross(n).normalize(),reverse=normal.dot(look)<0;
 const frame={u:across.toArray(),v:n.toArray(),n:normal.toArray()};
 const view={active:true,target:bodyId,plane:'CUSTOM',frame,offset:point.dot(normal),reverse,
  keep:reverse?'negative':'positive',preview:false,identify:false};
 const depth=Math.abs(mouth.depth),through=!!(mouth.throughAll||mouth.holeThrough);
 const report={thickness:depth,bottom:null};
 if(!through){
  // A ray down an existing hole hits its floor first. Stop at the first
  // cavity or exit, never measure across a gap into another wall.
  const hits=axisHits(mesh.geometry,point,n);
  const floor=hits.findIndex(h=>h.facing>0);
  if(floor>=0&&Math.abs(hits[floor].depth-depth)<.005){
   const exit=hits.slice(floor+1).find(h=>h.facing<0);
   if(exit){report.thickness=exit.depth;report.bottom=exit.depth-hits[floor].depth;}
  }
 }
 return {view,report,html:sectionImage({feature,bodyId,point,face,report,through},meshes),
  summary:through?'貫通穴':report.bottom===null?'中心の底厚は測定できません':'中心の底厚 約 '+mm(report.bottom)+' mm'};
}
