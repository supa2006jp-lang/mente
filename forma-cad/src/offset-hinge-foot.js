import * as R from 'replicad';

// For flat printing turn the second leaf 180° around Z. In that pose +X
// is up, both openings face up and both outer backs touch the same plane.
// Use the midpoint of the two backs, NOT the split, for unequal lid depths.
export function flatFoundation(bodies,boxes,s,pos,cylinder,probe){
 const floor=boxes[0][0][0],lid=boxes[1][1][0];
 const axisX=(lid+floor)/2,rise=(lid-floor)/2;
 const minimum=s.radius+s.gap+.02;
 const height=(s.recess?minimum:Math.max(minimum+1,pos.height-s.offset))+s.offset;
 // The rail below the 1:1 tangent must clear both the opposite rail
 // (open) and the swept barrel (closed). Widen it only for shallow stock.
 const width=Math.max(height-s.halfWidth+s.wall,height+s.ramp-rise+.6);
 if(width>height-s.gap/2-.02||rise<s.radius+s.gap+.65)return null;
 const rampStart=rise+width-height-s.ramp;
 const half=pos.length/2;
 const feet=boxes.map((box,i)=>{
  const direction=i?-1:1,base=i?lid:floor;
  const top=Math.min(rampStart,rise-s.radius-s.gap-.05,-direction*base-s.gap/2);
  if(top<.3)return null;
  const inner=base+direction*top;
  const x1=Math.min(base,inner),x2=Math.max(base,inner);
  // Probe a whole landing, including both shoulders. A curved or faceted
  // wall can be several mm behind its tangent at the ends of the strip.
  const footprint=polygonBand(bodies[i],x1,x2,half,width);
  if(footprint)return {base,x1,x2,top,direction,footprint};
  const room=Math.max(0,Math.min(box[1][2],-box[0][2])-half-.1);
  const shoulder=Math.min(room,width*1.25);
  const circle=cylinder(bodies[i]);
  if(circle&&Math.abs(circle.axis[0])>1-1e-8){
   const span=half+(shoulder<.1?0:shoulder);
   if(span+Math.abs(circle.origin[2])>=circle.radius)return null;
   return {base,x1,x2,top,direction,span,circle};
  }
  for(const add of [shoulder,shoulder/2,0]){
   const span=half+(add<.1?0:add);
   const seat=probe(i,x1,x2,-span,span);
   if(seat!=null)return {base,x1,x2,top,span,seat,direction};
  }
  return null;
 });
 if(feet.some(f=>!f))return null;
 return {axisX,rise,height,rampStart,width,feet,half};
}

// Take the actual three exterior flats of a prism. The two inclined
// faces are offset along their own normals and clipped at the original
// end vertices. In plan this gives a continuous C-shaped rim, including
// the sloping shoulders, with no chord across the inside of the polygon.
function polygonBand(body,x1,x2,half,width){
 const faces=body.faces,wings=[],tol=1e-5;
 try{
  for(const face of faces){
   if(face.geomType!=='PLANE')continue;
   const normal=face.normalAt(),[nx,ny,nz]=normal.toTuple();normal.delete();
   if(Math.abs(nx)>tol||ny<.15||Math.abs(nz)<.15)continue;
   const edges=face.edges;
   try{
    if(edges.length!==4||edges.some(e=>e.geomType!=='LINE'))continue;
    // Both longitudinal edges must span the full extrusion down to
    // the reference plane. Do not extrapolate through a step or taper.
    const ends=[];
    for(const edge of edges){
     const p=edge.startPoint,q=edge.endPoint,[x,y,z]=p.toTuple(),[u,v,w]=q.toTuple();
     p.delete();q.delete();
     if(Math.abs(y-v)<tol&&Math.abs(z-w)<tol&&Math.min(x,u)<=x1+tol&&Math.max(x,u)>=x2-tol)ends.push([y,z]);
    }
    if(ends.length!==2)continue;
    const [[top,start],[back,end]]=ends.sort((a,b)=>b[0]-a[0]);
    if(Math.abs(top)>tol||back>=-tol||(end-start)*nz<=0)continue;
    const corner=start+width*(1-ny)/nz;
    if(corner*Math.sign(nz)<half-tol||(end-corner)*Math.sign(nz)<.1)continue;
    if(Math.abs(start)>2*half||Math.abs(end)>3*half)continue;
    wings.push({sign:Math.sign(nz),start,corner,end,back,outer:back+width/ny});
   }finally{edges.forEach(e=>e.delete());}
  }
 }finally{faces.forEach(face=>face.delete());}
 if(wings.length!==2)return null;
 const [a,b]=wings.sort((l,r)=>l.sign-r.sign);
 if(a.sign===b.sign||a.start>=b.start)return null;
 return [[0,a.start],[a.back,a.end],[a.outer,a.end],[width,a.corner],
  [width,b.corner],[b.outer,b.end],[b.back,b.end],[0,b.start]];
}

// The outer edge flares back to the body on both ends. Extrude just that
// footprint down to each back plane. The inner edge is buried in the
// original wall, so the union follows the true arc or flats of the body.
// The common cavity is cut afterwards, using only the original two bodies.
export function offsetFoot(f,leaf,roundEdges=false){
 const radius=roundEdges?Math.min(.65,f.width*.36):0;
 const {width,half}=f,{span,seat,x1,x2,footprint,circle}=f.feet[leaf];
 if(circle){
  // Follow the cylinder itself, even on thin-walled tubes. A chord
  // between the endpoints of a long landing could fill part of the bore.
  const {origin:[,cy,cz],radius:bodyRadius}=circle;
  const onCircle=(z,delta=0)=>[cy+Math.sqrt((bodyRadius+delta)**2-(z-cz)**2),z];
  if(!radius){
   let path=R.draw([width,-half]).lineTo([width,half]);
   if(span>half)path=path.lineTo(onCircle(span,width));
   path=path.lineTo(onCircle(span)).threePointsArcTo(onCircle(-span),onCircle(0));
   if(span>half)path=path.lineTo(onCircle(-span,width));
   return path.close().sketchOnPlane('YZ',x1).extrude(x2-x1);
  }
  const corner=span>half?Math.min(radius,(span-half)*.3):radius;
  const path=R.draw([width,0]).lineTo([width,half]);
  if(span>half)path.lineTo(onCircle(span,width));
  if(corner)path.customCorner(corner);
  path.lineTo(onCircle(span)).threePointsArcTo(onCircle(-span),onCircle(0));
  if(span>half)path.lineTo(onCircle(-span,width));
  else path.lineTo([width,-half]);
  if(corner)path.customCorner(corner);
  if(span>half)path.lineTo([width,-half]);
  return path.close().sketchOnPlane('YZ',x1).extrude(x2-x1);
 }
 if(footprint){
  let path=R.draw(footprint[0]);
  for(const [i,p] of footprint.entries()){
   if(!i)continue;
   path=path.lineTo(p);
   if(radius&&(i===3||i===4))path=path.customCorner(radius);
  }
  return path.close().sketchOnPlane('YZ',x1).extrude(x2-x1);
 }
 const bevel=span-half;
 const side=width-Math.min(bevel*1.5,(width-seat)*.88);
 let path=R.draw([seat,-span]);
 if(bevel>0)path=path.lineTo([side,-span]);
 path=path.lineTo([width,-half]);
 if(radius)path.customCorner(radius);
 path=path.lineTo([width,half]);
 if(radius)path.customCorner(radius);
 if(bevel>0)path=path.lineTo([side,span]);
 return path.lineTo([seat,span]).close().sketchOnPlane('YZ',x1).extrude(x2-x1);
}

// In each leaf's print frame the profile X coordinate is outward and
// its Y coordinate is up. A mirrored leaf has the same load path. The
// cone and socket still share a single, unreflected axis.
export function flatKnuckle(s,f,leaf,start,end){
 const {base,direction,top}=f.feet[leaf];
 const x=u=>base+direction*u;
 const point=([out,up])=>[x(f.rise+up),f.height+out];
 const inner=f.height-s.halfWidth,bottom=x(top-.15);
 let path=R.draw([bottom,f.width]);
 const blend=s.reinforce?Math.max(0,Math.min(.8*s.wall,(f.rampStart-top+.15)*2,(s.points[0][0]+f.height-f.width)*2)):0;
 if(blend>.01){
  const start=f.rampStart-blend*(Math.SQRT2-1);
  const arc=a=>[x(start+blend*Math.sin(a)),f.width+blend*(1-Math.cos(a))];
  path=path.lineTo(arc(0)).threePointsArcTo(arc(Math.PI/4),arc(Math.PI/8));
 }else path=path.lineTo([x(f.rampStart),f.width]);
 path=path.lineTo(point(s.points[0]));
 if(s.arc)path=path.threePointsArcTo(point(s.points.at(-1)),point([0,s.flat]));
 else for(const p of s.points.slice(1))path=path.lineTo(point(p));
 return path.lineTo([bottom,inner]).close().sketchOnPlane('XY',start).extrude(end-start);
}
