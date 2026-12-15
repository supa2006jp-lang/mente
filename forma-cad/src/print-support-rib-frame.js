// Layout coordinates are rotated around the build axis. Trim and clearance
// checks are always made in the original model coordinates.
export function turnPoint([x,y,z],angle){
 const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 return [c*x-s*y,s*x+c*y,z];
}
export function turnShape(s,angle,hold){
 return angle?hold(s.clone().rotate(angle,[0,0,0],[0,0,1])):s;
}
export function ribFrameTies(make,part,bodies,p,onProgress,hold,pairs,prism){
 const angle=p.ribAngle;
 if(!angle)return make(part.wallRecords,prism,bodies,p,onProgress,part.tieSections,pairs);
 const local=s=>turnShape(s,-angle,hold);
 const map=new Map(part.wallRecords.map(r=>[r,{...r,shape:local(r.shape)}]));
 const result=make([...map.values()],local(prism),new Map([...bodies].map(([id,s])=>[id,local(s)])),p,onProgress,[],
  pairs.map(pair=>pair.map(r=>map.get(r))));
 result.shapes=result.shapes.map(s=>s.rotate(angle,[0,0,0],[0,0,1]));
 return result;
}
export function ribFrameWindows(make,shape,records,ties,p,onProgress,protectedShapes,hold){
 if(!p.ribAngle)return make(shape,records,ties,p,onProgress,protectedShapes);
 const local=s=>turnShape(s,-p.ribAngle,hold);
 const result=make(local(shape),records.map(r=>({...r,shape:local(r.shape)})),ties.map(local),p,onProgress,protectedShapes.map(local));
 result.shape=result.shape.rotate(p.ribAngle,[0,0,0],[0,0,1]);
 for(const cut of result.cuts)cut.angle=p.ribAngle;
 return result;
}
