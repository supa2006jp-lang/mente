// Coordinates are in the part's local frame, before the print layout
// rotates or translates it. Canonicalize the direction of each bed edge.
export function footTracks(edges,lanes,ears){
 const inset=pt=>.8+(ears.find(e=>Math.hypot(e.x-pt[0],e.y-pt[1])<1e-4)?.diameter??0)/2;
 const tracks=[];
 for(const edge of edges){
  let {a,b,length}=edge;
  if(a[0]>b[0]+1e-5||Math.abs(a[0]-b[0])<=1e-5&&a[1]>b[1])[a,b]=[b,a];
  const dx=(b[0]-a[0])/length,dy=(b[1]-a[1])/length,normal=[-dy,dx],signs=new Set();
  for(const {side} of lanes){
   const dot=normal[side%2]*(side<2?1:-1);
   if(Math.abs(dot)>=Math.SQRT1_2-1e-6)signs.add(Math.sign(dot));
  }
  if(signs.size!==1)continue;
  const angle=Math.atan2(dy,dx)*180/Math.PI-[...signs][0]*90;
  tracks.push({a,dx,dy,angle,length,left:inset(a),right:length-inset(b)});
 }
 const order=(a,b)=>Math.abs(a-b)<1e-5?0:a-b;
 return tracks.sort((a,b)=>order(a.a[0],b.a[0])||order(a.a[1],b.a[1])||order(a.angle,b.angle));
}
export function footStation(track,edit){
 const {a,dx,dy,angle}=track;
 return {...edit,start:[a[0]+dx*edit.u,a[1]+dy*edit.u,0],angle};
}
export function automaticFeet(tracks,length,width){
 return tracks.flatMap((track,lane)=>{
  const left=track.left+width/2,right=track.right-width/2;
  if(right<left)return [];
  const count=Math.min(6,Math.ceil(track.length/26),1+Math.floor((right-left)/(width+1.5)));
  return Array.from({length:count},(_,i)=>({lane,u:count===1?(left+right)/2:left+(right-left)*i/(count-1),length,width}));
 });
}
export function footProblem(tracks,other,v,lineWidth){
 const track=tracks[v.lane];
 if(!track)return '接地辺が変わりました。補助足を自動に戻してください。';
 if(!Number.isFinite(v.length)||v.length<4||v.length>20)return '補助足の長さは4～20 mmです。';
 const min=Math.max(2,2*lineWidth);
 if(!Number.isFinite(v.width)||v.width<min||v.width>24)return '補助足の幅は'+min+'～24 mmです。';
 if(!Number.isFinite(v.u)||v.u-v.width/2<track.left-1e-5||v.u+v.width/2>track.right+1e-5)return '補助足が端や円に近すぎます。位置や幅を調整してください。';
 if(other.some(b=>b.lane===v.lane&&Math.abs(v.u-b.u)<(v.width+b.width)/2+.8-1e-5))return '補助足同士は0.8 mm以上離してください。';
 return '';
}
