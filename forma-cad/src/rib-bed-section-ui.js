import {sectionSpans,spanOverlap} from './rib-bed-sections.js';

export function paintBedSection(canvas,section,height,full){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 const {part,aid,contact,length}=section;
 const center=contact.length?(contact[0][0]+contact.at(-1)[1])/2:0;
 const span=full?length+2:Math.max(4,9*height,section.depth*2.8);
 const scale=(w-48)/span,base=h-42,offset=w/2-(full?length/2:center)*scale;
 const X=x=>offset+x*scale,Y=z=>base-z*scale;
 ctx.fillStyle='#0d1c29';ctx.fillRect(0,0,w,h);
 // Fill between consecutive intersections. Holes and multiple shells stay
 // separate without assuming a convex part or relying on triangle winding.
 function paint(ranges,row,color){
  ctx.fillStyle=color;
  for(const [l,r] of ranges)ctx.fillRect(X(l),row,(r-l)*scale,1);
 }
 for(let row=0;row<base;row++){
  const z=(base-row-.5)/scale;
  const solid=sectionSpans(part,z),support=sectionSpans(aid,z);
  paint(solid,row,'#58bed7');paint(support,row,'#b68a45');
  if(z<height){
   const selected=spanOverlap(support,[[0,length]]);
   paint(selected,row,'#ffc265');paint(spanOverlap(solid,selected),row,'#fa6471');
  }
 }
 ctx.strokeStyle='#95aaba';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(0,base+1);ctx.lineTo(w,base+1);ctx.stroke();
 const spacing=span>18?5:span>8?2:1;
 ctx.font='22px sans-serif';ctx.fillStyle='#cedbe3';ctx.textAlign='center';
 for(let u=Math.ceil((20-offset)/(scale*spacing))*spacing;X(u)<w-26;u+=spacing){
  ctx.fillRect(X(u),base,2,8);ctx.fillText(String(u),X(u),base+32);
 }
 ctx.fillStyle='#d6e2ea';ctx.font='19px sans-serif';ctx.fillText('mm',w-21,base+32);
 if(!full){
  ctx.setLineDash([7,6]);ctx.strokeStyle='#f8fafc';ctx.beginPath();
  ctx.moveTo(0,Y(height/2));ctx.lineTo(w,Y(height/2));ctx.stroke();ctx.setLineDash([]);
  for(const [a,b] of contact){
   ctx.fillStyle='#fff';
   for(const u of [a,b])ctx.fillRect(X(u)-1,Y(height)-12,2,scale*height+10);
  }
 }
}
