import * as R from 'replicad';

// Local X crosses the split, +Y points out of the case and Z follows
// the pin. Move the entire joint, including its lands, by one translation.
// The clearance tools below never cut the pin, cam, bearing or spring.
export function hingePocket(s,pos,side,flat,boxes){
 const radial=side?.radius??s.radius;
 // Preserve saved 0–50% dimensions exactly. The remaining stroke also
 // takes up the original running gap so the last preset is truly flush.
 const outside=side?.flat??(flat?s.halfWidth:s.halfHeight);
 const originalProjection=pos.height+outside;
 const travel=s.embedPercent<=50?2*radial*s.embedPercent/100:
  radial+(originalProjection-radial)*(s.embedPercent-50)/50;
 const height=s.embedPercent===100?-outside:pos.height-travel;
 const cuts=[];
 const pad=s.gap+.025;
 const cylinder=(r,z1,z2)=>{
  const radius=r+pad;
  if(radius>height+1e-5)cuts.push({radius,z1:z1-pad,z2:z2+pad});
 };
 const slot=(x1,x2,depth,z1,z2)=>{
  if(depth>1e-5)cuts.push({x1,x2,depth,z1:z1-pad,z2:z2+pad});
 };
 // With an inset pivot, the two backs overlap at 180° even beyond
 // the ends of the bearing. Cut both to just behind the pivot plane
 // over their shared reach. For intermediate angles the separating
 // plane turns by half the lid angle. The longer back beyond the tip
 // is never reached, so leave its outside face intact.
 const swing=s.gap/2+.025-height;
 let back;
 if(swing>1e-5){
  const axis=flat?.axisX??0;
  const reach=Math.min(Math.max(axis-boxes[0][0][0],side?side.rail+side.land:0),
   Math.max(boxes[1][1][0]-axis,side?s.pin+.1+side.land:0))+pad;
  back={x1:axis-reach,x2:axis+reach,depth:swing,
   z1:Math.min(...boxes.map(b=>b[0][2]))-1,z2:Math.max(...boxes.map(b=>b[1][2]))+1};
 }
 if(side){
  const sign=side.reverse?-1:1;
  for(const f of side.stations){
   const ends=[sign*(f.shift+f.start),sign*(f.shift+f.end)];
   const lo=Math.min(...ends),hi=Math.max(...ends);
   cylinder(radial,lo,hi);
   if(side.symmetric){
    // At full opening the central web swings across the opposite land.
    const half=Math.min(.65*s.pin,Math.max(.8,s.wall*.65));
    slot(0,side.rail+side.land+pad,half+pad-height,lo,hi);
   }
  }
  if(side.stations.length>1){
   const ends=[sign*side.start,sign*side.end];
   cylinder(s.pin,Math.min(...ends),Math.max(...ends));
  }
 }else if(flat){
  // The backs can differ in depth. Preserve the contact pads at both
  // backs and clear the span between them for the moving knuckles.
  const [a,b]=flat.feet;
  slot(a.base+a.top,b.base-b.top,travel,-pos.span/2,pos.span/2);
 }else{
  // A tangent cylinder or a shallow landing uses the upright knuckles.
  // Their 45° ramps start at the lowered surface instead of a long pad.
  const half=pos.front+Math.max(s.flat,2*s.wall)+pad;
  slot(-half,half,pos.recess+travel,-pos.span/2,pos.span/2);
 }
 const depth=Math.max(0,...cuts.map(c=>c.depth??c.radius-height));
 const room=Math.min(...boxes.map(box=>-box[0][1]));
 const wall=s.bodyMode==='container'?s.bodyWall:0;
 if(s.autoEmbed&&s.bodyMode==='keep'&&depth>0&&room-depth<s.bodyWall)
  throw Error('元のボディの奥に '+s.bodyWall+' mm の厚みを残せません。');
 if(depth>0&&depth+2*wall>=room-1e-4)
  throw Error('埋め込みで奥の壁まで届きます。埋め込み量または壁厚を小さくしてください。');
 return {travel,height,cuts,depth,percent:s.embedPercent,originalProjection,back,swing:back?.depth??0};
}

// Apply the same profile to the two shell blanks. Enlarge its envelope
// before removing it from the cavity tool, leaving the specified wall on
// the curved seat, both shoulders and each axial end of the recess.
export function relievePocket(shape,pocket,hold,wall=0,seam=0){
 if(!pocket)return shape;
 for(const c of pocket.back?[pocket.back,...pocket.cuts]:pocket.cuts){
  const z0=c.z1-wall,z1=c.z2+wall;
  const tool=hold(c.radius?
   R.makeCylinder(c.radius+wall,z1-z0,[0,pocket.height,z0]):
   R.makeBox([c.x1-wall-seam,-c.depth-wall,z0],[c.x2+wall+seam,1,z1]));
  shape=hold(shape.cut(tool));
 }
 return shape;
}

// Snap features follow a shared rim. Set the rim back at the hinge so
// neither its bead nor its groove breaks through the new seat. Use a
// tapered transition to keep the inset contours continuous.
export function pocketRim(shape,pocket,hold){
 if(!pocket?.depth)return shape;
 const {depth:d,cuts,back}=pocket;
 if(back)shape=relievePocket(shape,{cuts:[back]},hold);
 const z0=Math.min(...cuts.map(c=>c.z1));
 const z1=Math.max(...cuts.map(c=>c.z2));
 const box=shape.boundingBox;
 const [[x0],[x1]]=box.bounds;box.delete();
 const tool=hold(R.draw([-d,z0]).lineTo([-d,z1]).lineTo([1,z1+d+1])
  .lineTo([1,z0-d-1]).close().sketchOnPlane('YZ',x0-1).extrude(x1-x0+2));
 return hold(shape.cut(tool));
}
