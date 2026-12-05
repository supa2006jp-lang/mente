import * as R from 'replicad';
const volume=s=>Math.abs(R.measureVolume(s));
// Cut the already joined wall once, after collecting contacts from both sides.
// A larger guard diamond must be completely inside the wall so openings never become edge notches.
export function cutBothWallWindows({aid,input,parts,inner,y0,y1,keep,onProgress}){
 const frame=Math.max(2.4,input.lineWidth*3),half=Math.min(4,(y1-y0-2*frame)/2),windows=[];
 if(half<1.5)return {aid,windows};
 const angle=-input.direction*Math.PI/180,top=Math.max(...parts.map(p=>p.analysis.printStages.wallTop));
 const contacts=parts.flatMap(p=>p.analysis.contactDetails).map(c=>({y:c.point[0]*Math.sin(angle)+c.point[1]*Math.cos(angle),z:c.point[2],width:c.dimensions.width,height:c.dimensions.height}));
 function diamond(x,y,z,r,depth){const plane=new R.Plane([x,y,z],[0,1,0],[1,0,0]);try{return keep(R.draw([-r,0]).lineTo([0,r]).lineTo([r,0]).lineTo([0,-r]).close().sketchOnPlane(plane).extrude(depth).rotate(input.direction,[0,0,0],[0,0,1]));}finally{plane.delete();}}
 for(let y=y0+frame+half;y<=y1-frame-half+.001;y+=2*half+frame){
  for(let z=20+half;z<top-frame-half&&windows.length<48;z+=2*half+frame){
   if(contacts.some(c=>Math.abs(c.y-y)<half+c.width/2+frame&&Math.abs(c.z-z)<half+c.height+frame))continue;
   const guard=diamond(inner+.02,y,z,half+frame,input.wallThickness-.04),hit=keep(aid.intersect(guard));
   if(volume(hit)<volume(guard)*.998)continue;
   const cutter=diamond(inner-input.rootExtra-.1,y,z,half,input.wallThickness+2*input.rootExtra+.2),next=keep(aid.cut(cutter)),removed=volume(aid)-volume(next);
   if(removed<=1e-6)continue;
   aid=next;windows.push({y,z,half,removedVolume:removed});onProgress?.({stage:'両側の接続を避けて抜き窓を作成しています：'+windows.length+'個'});
  }
 }
 return {aid,windows};
}
