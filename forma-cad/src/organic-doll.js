// The control points at the neck, waist, shoulders, elbows, wrists, hips,
// knees and ankles remain editable before the mechanical cuts are applied.
export function poseDoll(){
 const arm={name:'腕',mirror:true,anchor:{kind:'blobs',i:2,offset:[12,0,4]},
  points:[[12,0,132,16],[28,0,132,16],[40,0,132,16.5],[51,0,132,14],[61,0,132,14],[70,0,132,11.7],[80,0,132,13],[84,0,132,10]]};
 const leg={name:'脚',mirror:true,anchor:{kind:'blobs',i:0,offset:[11,0,-2]},
  points:[[11,0,92,19],[11,0,82,19],[11,0,66,18.8],[11,0,47,16.4],[11,1.8,33,16.2],[11,0,16,12.4],[11,0,8,12.6]]};
 return {blend:2.2,roundness:.58,autoBlend:false,figureGuide:'stance',floorZ:0,flatFeet:true,
  blobs:[[0,0,94,41,25,26],[0,0,165,28,26,34],[0,0,128,37,25,31],[0,0,111,26,22,35],[0,0,146,13,13,18],
   [11,-4,5.8,17.6,28,13.6],[-11,-4,5.8,17.6,28,13.6]],branches:[arm,leg]};
}
export function dollGuides(s){
 const [a,b]=s.branches||[];
 if(s.quickPose||!s.blobs?.[4]||!a?.points?.[5]||!b?.points?.[5]||s.figureGuide!=='stance')return [];
 if(!s.blobs[0]||!s.blobs[2])return [];
 const waist=s.blobs[0].slice(0,3).map((v,k)=>v+(s.blobs[2][k]-v)*13/34);
 const rows=[{kind:'waist',axis:'z+',center:waist},{kind:'neck',axis:'z+',center:s.blobs[4].slice(0,3)}];
 for(const sign of [1,-1]){
  const center=p=>[sign*p[0],p[1],p[2]];
  const axis='x'+(sign>0?'+':'-');
  for(const [i,kind] of ['shoulder','elbow','wrist'].entries())
   rows.push({kind,center:center(a.points[1+i*2]),axis,span:[0,Math.max(2*a.points[0][3]+s.blobs[4][5]/9,14.1)],...(kind==='shoulder'?{facing:'z-'}:{})});
  for(const [i,kind] of ['hip','knee','ankle'].entries())
   rows.push({kind,center:center(b.points[1+i*2]),axis:'z-',span:[Math.max(2*Math.abs(b.points[1+i*2][0]),15.6),0]});
 }
 return rows;
}
