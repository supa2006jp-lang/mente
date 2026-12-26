import {rangeFaceHits} from './box-selection.js';
import {rangeEdgeHits} from './selection-filter.js';
import {lassoRegion} from './selection-region.js';

const svgNS='http://www.w3.org/2000/svg';
export function rangeGesture({canvas,host,camera,getFeatures,meshes},session,erase){
 const rect=canvas.getBoundingClientRect(),parent=host.getBoundingClientRect();
 const lasso=session.region==='lasso',points=[];
 const svg=document.createElementNS(svgNS,'svg'),path=document.createElementNS(svgNS,'path');
 svg.id='selection-region';
 Object.assign(svg.style,{position:'absolute',pointerEvents:'none',zIndex:49,
  left:rect.left-parent.left+'px',top:rect.top-parent.top+'px',width:rect.width+'px',height:rect.height+'px'});
 path.setAttribute('fill-rule','evenodd');
 path.setAttribute('stroke-width','1.75');
 path.setAttribute('stroke',erase?'#c2333b':'#006b95');
 path.setAttribute('fill',erase?'#e6374930':'#00a5d12b');
 if(session.crossing)path.setAttribute('stroke-dasharray','6 3');
 svg.append(path);host.append(svg);
 function sample(event,final=false){
  const point={x:event.clientX-rect.left,y:event.clientY-rect.top},prev=points.at(-1);
  if(!final&&prev&&Math.hypot(point.x-prev.x,point.y-prev.y)<2)return;
  if(lasso||points.length<2)points.push(point);else points[1]=point;
  const a=points[0],b=points.at(-1);
  path.setAttribute('d',lasso?'M'+points.map(p=>p.x+','+p.y).join('L')+'Z':
   'M'+a.x+','+a.y+'H'+b.x+'V'+b.y+'H'+a.x+'Z');
 }
 function finish(event){
  sample(event,true);
  const a=points[0],b=points.at(-1);
  const region=lasso?lassoRegion(points):null;
  if(lasso&&!region)return [];
  const bounds=region||{left:Math.min(a.x,b.x),right:Math.max(a.x,b.x),top:Math.min(a.y,b.y),bottom:Math.max(a.y,b.y)};
  if(bounds.right-bounds.left<2||bounds.bottom-bounds.top<2)return [];
  const box={...bounds,crossing:session.crossing,scope:session.scope,region};
  camera.updateMatrixWorld(true);
  const args=[[...meshes.values()],camera,rect.width,rect.height,box];
  return session.kind==='face'?rangeFaceHits(getFeatures(),...args):rangeEdgeHits(...args);
 }
 return {sample,finish,remove:()=>svg.remove()};
}
