import * as R from 'replicad';
const bounds=s=>{const b=s.boundingBox;try{return b.bounds;}finally{b.delete();}};
function web(points,width){const plane=new R.Plane([0,width/2,0],[1,0,0],[0,-1,0]);try{const d=R.draw(points[0]);for(const p of points.slice(1))d.lineTo(p);return d.close().sketchOnPlane(plane).extrude(width);}finally{plane.delete();}}
export function contourProfiles(body,p){
 const [lo,hi]=bounds(body),height=hi[2],step=Math.max(p.contourStep,height/100),zs=[0];for(let z=step;z<height;z+=step)zs.push(z);zs.push(height);const profiles=Array.from({length:p.sides},()=>[]);
 for(const z of zs){const slab=R.makeBox([lo[0]-1,lo[1]-1,Math.max(0,z-step)],[hi[0]+1,hi[1]+1,Math.min(height,z+step)+.001]);let hit;try{hit=body.intersect(slab);const [a,b]=Math.abs(R.measureVolume(hit))>1e-7?bounds(hit):[lo,hi];for(let side=0;side<p.sides;side++)profiles[side].push({z,inner:(side<2?b[side]:-a[side-2])+p.gap});}finally{hit?.delete();slab.delete();}}
 // Raising the envelope keeps it outside the whole sampled bands and limits slope to 45 degrees.
 for(const values of profiles){for(let i=1;i<values.length;i++)values[i].inner=Math.max(values[i].inner,values[i-1].inner-(values[i].z-values[i-1].z));for(let i=values.length-2;i>=0;i--)values[i].inner=Math.max(values[i].inner,values[i+1].inner-(values[i+1].z-values[i].z));}return profiles;
}
export function contourAt(profile,z){const i=profile.findIndex(p=>p.z>=z);if(i<0)return profile.at(-1).inner;if(i===0)return profile[0].inner;const a=profile[i-1],b=profile[i];return a.inner+(b.inner-a.inner)*(z-a.z)/(b.z-a.z);}
export function contourPanel(profile,side,across,top,p,preferred=[]){
 const owned=[],keep=s=>(owned.push(s),s),parts=[];let result;
 try{const nodes=[...profile.filter(n=>n.z<top),{z:top,inner:contourAt(profile,top)}],wall=p.wallThickness,outer=n=>n.inner+wall+p.rootExtra*(1-n.z/top),points=[...nodes.map(n=>[n.inner,n.z]),...nodes.slice().reverse().map(n=>[outer(n),n.z])];
  const fullPanel=keep(web(points,across*2));let panel=fullPanel,windowCount=0;const min=Math.min(...nodes.map(n=>n.inner)),max=Math.max(...nodes.map(outer));
  if(p.wallStyle==='windows'){const frame=Math.max(2.4,p.lineWidth*3),span=2*across-2*frame,columns=Math.max(1,Math.ceil(span/12)),width=span/columns-frame*.5,step=width+frame,rows=Math.floor((top-2*frame)/step);if(rows*columns>200)throw Error('窓が多すぎます。部品を小さくするか段数を減らしてください。');
   if(width>=3)for(let c=0;c<columns;c++)for(let r=0;r<rows;r++){const y=-across+frame+c*span/columns+width/2,z=frame+r*step+width/2,h=width/2;if(preferred.some(c=>Math.abs(c.tangent-y)<h+(c.settings?.tabWidth??p.tabWidth)&&Math.abs(c.z-z)<h+(c.settings?.tabHeight??p.tabHeight)+1))continue;const cutter=keep(web([[y-h,z],[y,z-h],[y+h,z],[y,z+h]],max-min+2).rotate(90,[0,0,0],[0,0,1]).translate([(min+max)/2,0,0]));panel=keep(panel.cut(cutter));windowCount++;}}
  const inner=nodes[0].inner,end=outer(nodes[0]),x0=inner-Math.min(p.footWidth,p.gap-.75),x1=end+p.footWidth,y0=-across-1.5,y1=across+1.5;
  const foot=keep(R.drawRoundedRectangle(x1-x0,y1-y0,Math.min(1.65,(x1-x0)/3)).translate((x0+x1)/2,0).sketchOnPlane('XY').extrude(p.footThickness));
  const h=Math.min(16.3,top),endTop=contourAt(profile,h)+wall+p.rootExtra*(1-h/top),heel=keep(web([[end-.5,p.footThickness/2],[end+p.footWidth+.9,p.footThickness/2],[endTop-.5,h]],p.braceThickness));
  const rotate=s=>s.clone().rotate(side*90,[0,0,0],[0,0,1]);result={parts:[rotate(panel),rotate(foot),rotate(heel)],panel:null,fullPanel:rotate(fullPanel),windowCount};result.panel=result.parts[0];return result;
 }catch(e){result?.parts.forEach(s=>s.delete());result?.fullPanel.delete();throw e;}finally{owned.reverse().forEach(s=>s.delete());}
}
