import * as R from 'replicad';
import {contourAt} from './reinforcement-rib-contour.js';
const digitSegments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
const bars={a:[0,2.8,1.4,3.1],b:[1.1,1.55,1.4,2.8],c:[1.1,.3,1.4,1.55],d:[0,0,1.4,.3],e:[0,.3,.3,1.55],f:[0,1.55,.3,2.8],g:[0,1.4,1.4,1.7]};
function web(points,width){const plane=new R.Plane([0,width/2,0],[1,0,0],[0,-1,0]);try{const d=R.draw(points[0]);for(const point of points.slice(1))d.lineTo(point);return d.close().sketchOnPlane(plane).extrude(width);}finally{plane.delete();}}
export function segmentRibPanel(panel,{p,side,top,across,inner,profile,contacts,anchor}){
 if(!p.segmented)return {panel:panel.clone(),sections:[],cuts:[],removed:0};
 const owned=[],keep=s=>(owned.push(s),s),inside=z=>profile?contourAt(profile,z):inner,thickness=z=>p.wallThickness+p.rootExtra*(1-z/top),outer=z=>inside(z)+thickness(z),remaining=p.lineWidth*p.segmentWebLines,cuts=[];let result=panel.clone();
 try{
  if(top/p.segmentHeight>20)throw Error('分割が20段を超えます。分割の高さを大きくしてください。');
  for(let target=p.segmentHeight;target<top-6;target+=p.segmentHeight){let z;
   for(const shift of [0,-2,2,-4,4,-6,6]){const candidate=target+shift,half=Math.max(.8,(thickness(candidate)-remaining)*1.5);if(candidate-half<18||candidate+half>top-3||cuts.some(c=>Math.abs(c.height-candidate)<8)||contacts.some(c=>candidate+half>c.z-Math.max(0,c.inner+.48-c.surface-(c.settings?.freeNeck??p.freeNeck))-.6&&candidate-half<c.z+(c.settings?.tabHeight??p.tabHeight)+.6))continue;z=candidate;break;}
   if(z===undefined)continue;const depth=thickness(z)-remaining,half=Math.max(.8,depth*1.5),zs=[...new Set([z-half,...(profile||[]).filter(n=>n.z>z-half&&n.z<z+half).map(n=>n.z),z,z+half].map(v=>Math.round(v*1e6)/1e6))].sort((a,b)=>a-b),points=zs.map(h=>[Math.max(inside(h)+remaining,outer(h)-depth*(1-Math.abs(h-z)/half)),h]);const far=Math.max(...zs.map(outer))+2;
   const cutter=keep(web([...points,[far,z+half],[far,z-half]],2*across+3).rotate(side*90,[0,0,0],[0,0,1]));const next=result.cut(cutter);result.delete();result=next;cuts.push({height:z,remaining,half});
  }
  const breaks=[0,...cuts.map(c=>c.height),top],sections=[];
  for(let i=0;i<breaks.length-1;i++){const number=i+1,mid=(breaks[i]+breaks[i+1])/2,y=-across+.55,z=mid-1.55,angle=(p.direction+side*90)*Math.PI/180,x=outer(mid),point=[anchor[0]+x*Math.cos(angle)-y*Math.sin(angle),anchor[1]+x*Math.sin(angle)+y*Math.cos(angle),anchor[2]+mid];let numbered=false;
   // Carve the number in the solid border, retaining the rest of the wall.
   if(breaks[i+1]-breaks[i]>5&&across*2>String(number).length*1.8+1)for(const [j,digit]of [...String(number)].entries())for(const bar of digitSegments[Number(digit)]){const [y0,z0,y1,z1]=bars[bar],lo=z+z0,hi=z+z1,near=Math.max(inside(lo)+remaining,Math.min(outer(lo),outer(hi))-.18),far=Math.max(outer(lo),outer(hi))+.05;if(far<=near)continue;const cutter=keep(R.makeBox([near,y+j*1.8+y0,lo],[far,y+j*1.8+y1,hi]).rotate(side*90,[0,0,0],[0,0,1])),next=result.cut(cutter);result.delete();result=next;numbered=true;}
   const cutLine=i?[-across,across].map(t=>[anchor[0]+outer(breaks[i])*Math.cos(angle)-t*Math.sin(angle),anchor[1]+outer(breaks[i])*Math.sin(angle)+t*Math.cos(angle),anchor[2]+breaks[i]]):null;sections.push({cutLine,number,side,from:breaks[i],to:breaks[i+1],point,numbered,direction:[Math.cos(angle),Math.sin(angle),0],cutAt:i?anchor[2]+breaks[i]:null});
  }
  const out={panel:result,sections,cuts,removed:Math.max(0,Math.abs(R.measureVolume(panel))-Math.abs(R.measureVolume(result)))};result=null;return out;
 }finally{result?.delete();owned.reverse().forEach(s=>s.delete());}
}
