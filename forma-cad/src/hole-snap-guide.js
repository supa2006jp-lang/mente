import {worldPoint} from './frames.js';
import {holeSnapLabels} from './hole-position-snap.js';

// No meshes or pickable geometry. Reproject the endpoints if the camera
// changes and remove the overlay when its owning operation ends.
export function holeSnapGuide(host,project){
 const doc=host.ownerDocument;
 const ns='http://www.w3.org/2000/svg';
 let layer,svg,tag,anchor,lines,signature,below=false;
 function clear(){
  if(!layer)return;
  layer.remove();layer=anchor=lines=null;signature='';
 }
 function update(){
  if(!layer)return;
  const p=project(anchor),ends=lines.map(project);
  const width=host.clientWidth,height=host.clientHeight;
  const next=[p.x,p.y,p.z,width,height,below,...ends.flatMap(e=>[e.x,e.y])].join(',');
  if(signature===next)return;
  signature=next;
  const hidden=p.z< -1||p.z>1||p.x<0||p.x>width||p.y<0||p.y>height;
  if(layer.hidden!==hidden)layer.hidden=hidden;
  layer.toggleAttribute('data-snap-visible',!hidden);
  const paths=svg.querySelectorAll('path');
  const path=ends.map(q=>'M'+q.x+','+q.y+'L'+p.x+','+p.y).join('');
  for(const item of paths)item.setAttribute('d',path);
  for(const [i,c] of [...svg.querySelectorAll('circle')].entries()){
   const q=i?ends[i-1]:p;
   c.setAttribute('cx',q.x);c.setAttribute('cy',q.y);
  }
  tag.style.left=Math.min(Math.max(70,p.x),Math.max(70,width-70))+'px';
  tag.style.top=(p.y<50||below&&p.y<height-50?p.y+17:p.y-42)+'px';
 }
 function show(result,face,world=p=>p,preferBelow=false){
  if(!result){clear();return;}
  below=preferBelow;
  if(!layer){
   layer=doc.createElement('div');layer.className='hole-snap-guide';layer.setAttribute('aria-hidden','true');
   svg=doc.createElementNS(ns,'svg');tag=doc.createElement('span');
   layer.append(svg,tag);host.append(layer);
  }
  if(layer.dataset.kind!==result.kind||lines?.length!==result.from.length){
   svg.replaceChildren();
   for(let i=0;i<2;i++)svg.append(doc.createElementNS(ns,'path'));
   for(let i=0;i<=result.from.length;i++){
    const c=doc.createElementNS(ns,'circle');
    c.setAttribute('r',i?4:8);svg.append(c);
   }
   layer.dataset.kind=result.kind;
   tag.textContent=holeSnapLabels[result.kind];
   signature='';
  }
  const position=uv=>world(worldPoint(face,uv));
  anchor=position(result.uv);lines=result.from.map(position);
  update();
 }
 return {show,update,clear};
}
