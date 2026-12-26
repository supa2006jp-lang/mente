// The attraction band is expressed in the dimension shown to the user.
// Use a second, screen-space limit so close-up drafting stays precise.
export function wholeMillimetres(value){
 const size=Math.round(Math.abs(value));
 return size>=1&&size<=10000&&Math.abs(Math.abs(value)-size)<=.25+1e-10?Math.sign(value)*size:null;
}
export function withinSizeSnap(a,b,project){
 const p=project(a),q=project(b);
 return !!p&&!!q&&Math.hypot(q.x-p.x,q.y-p.y)<=6+1e-8;
}

// Intersect the finite segment with the requested radius in the sketch
// plane. Never pull a contact off its edge or jump to a different edge.
function alongEdge(start,point,edge,radius){
 if(!edge||edge.some(p=>p.distanceToSquared(point)<1e-12))return null;
 const [a,b]=edge,u=b.clone().sub(a),length=u.length();
 if(length<1e-7)return null;
 u.multiplyScalar(1/length);
 const foot=start.clone().sub(a).dot(u);
 const base=a.clone().addScaledVector(u,foot);
 const h2=radius*radius-base.distanceToSquared(start);
 if(h2 < -1e-9)return null;
 const h=Math.sqrt(Math.max(0,h2));
 let nearest=null,best=Infinity;
 for(const t of [foot-h,foot+h]){
  if(t<0||t>length)continue;
  const candidate=a.clone().addScaledVector(u,t);
  const distance=candidate.distanceToSquared(point);
  if(distance<best){best=distance;nearest=candidate;}
 }
 return nearest;
}

// A diameter of 17 mm places the cursor 8.5 mm from the centre. For a
// line the same operation scales its direction without changing the angle.
// Point snaps, perpendicular feet and grid intersections are already exact.
export function radialSizeSnap({start,point,project,kind,edge,diameter=false,angleLocked=false,locked=false,enabled=true,altKey=false}){
 if(!enabled||altKey||locked||!start||!['free','angle','boundary','referenceBoundary'].includes(kind))return null;
 const factor=diameter?2:1,delta=point.clone().sub(start),length=delta.length();
 const size=wholeMillimetres(length*factor);
 if(size===null)return null;
 const radius=size/factor;
 let candidate;
 if(kind==='boundary'||kind==='referenceBoundary'){
  // A fixed line direction and a boundary determine an exact intersection.
  if(angleLocked)return null;
  candidate=alongEdge(start,point,edge,radius);
 }else candidate=start.clone().addScaledVector(delta,radius/length);
 return candidate&&withinSizeSnap(point,candidate,project)?candidate:null;
}
