import * as R from 'replicad';

const tuple=v=>{try{return v.toTuple();}finally{v.delete();}};

// Locate contact patches on the true inset contour. The section cut takes
// its datum from the same point, including on rotated parts and round lids.
function padStations(face,fit,bedLimit){
 const edges=face.edges,sites=[];
 try{
  for(const edge of edges){
   const length=edge.length,straight=edge.geomType==='LINE';
   if(!(length>2.4))continue;
   const fullCircle=edge.geomType==='CIRCLE'&&edges.length===1;
   const count=fullCircle?8:straight?(length>=13?2:1):Math.max(1,Math.min(8,Math.round(length/12)));
   const width=Math.min(3.2,length/count*.55);
   for(let i=0;i<count;i++){
    const fraction=straight&&count===2?Math.min(.24,5/length):(i+.5)/count;
    const t=straight&&i===1?1-fraction:fraction;
    const [x,y,z]=tuple(edge.pointAt(t)),[tx,ty]=tuple(edge.tangentAt(t));
    const size=Math.hypot(tx,ty);
    if(size<1e-8)continue;
    let nx=ty/size,ny=-tx/size;
    const probe=R.makeVertex([x+.04*nx,y+.04*ny,z]);
    try{if(R.measureDistanceBetween(probe,face)<.01){nx=-nx;ny=-ny;}}finally{probe.delete();}
    // The side-print trim is a 45 degree plane in the hinge frame.
    // Omit a pad entirely if that plane would cut through its contact.
    if(bedLimit&&-bedLimit.sign*x-Math.abs(ny)*width/2-Math.abs(nx)*fit.height<=bedLimit.edge+fit.end+.03)continue;
    sites.push({x,y,nx,ny,width});
   }
  }
 }finally{for(const e of edges)e.delete();}
 if(sites.length<2)throw Error('横ガタ防止の突起を置ける辺が足りません。差し込み部の形状を確認してください。');
 return sites;
}

export function addPlayPads(neck,profile,offset,base,mouth,pad,bedLimit,taper,hold){
 const sites=padStations(profile,pad,bedLimit);
 // Intersect the same 45 degree tapered offset at each station. The
 // footprint follows arcs exactly and never clips across the lid wall.
 const skin=hold(taper([[base,offset-pad.height],[mouth+pad.land,offset-pad.height],[mouth+pad.end,offset]]));
 const patches=[];
 for(const {x,y,nx,ny,width} of sites){
  const window=hold(R.makeBox([-.65,-width/2,base-.1],[pad.height+.1,width/2,mouth+pad.end+.1])
   .rotate(Math.atan2(ny,nx)*180/Math.PI,[0,0,0],[0,0,1]).translate([x,y,0]));
  const patch=hold(skin.intersect(window));
  if(!(R.measureVolume(patch)>1e-6))throw Error('横ガタ防止の突起に必要な面積がありません。');
  patches.push(patch.clone());
 }
 const group=hold(R.makeCompound(patches).asShape3D());
 pad.sites=sites;
 return hold(neck.fuse(group));
}

// The shared upright frame always has the pivot at +Y. Measure from the
// collar, not the global box, so turning the hinge also turns this mask.
export function keepFrontRidge(ring,neckOuter,peak,half,hold){
 const box=neckOuter.boundingBox;
 const [[,front],[,rear]]=box.bounds;box.delete();
 const until=front+(rear-front)/3;
 const bounds=ring.boundingBox;
 const [[left,bottom],[right]]=bounds.bounds;bounds.delete();
 const mask=hold(R.makeBox([left-1,bottom-1,peak-half-1],[right+1,until,peak+half+1]));
 const trimmed=hold(ring.intersect(mask));
 if(!(R.measureVolume(trimmed)>1e-6))throw Error('ヒンジの反対側に固定山を残せません。全周の山に戻してください。');
 return {trimmed,until};
}
