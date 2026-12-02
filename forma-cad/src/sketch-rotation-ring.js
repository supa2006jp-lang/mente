// A screen-sized ring stays easy to grab at any sketch zoom.
const radius=68;
const styles=`
.sketch-rotation-ring{position:absolute;inset:0;pointer-events:none;z-index:12}
.sketch-rotation-ring[hidden]{display:none!important}
.sketch-rotation-ring svg{position:absolute;width:100%;height:100%;overflow:visible;pointer-events:none}
.sketch-rotation-ring circle{fill:none}
.sketch-rotation-ring .rotation-track{stroke:#c77c12;stroke-width:3;stroke-dasharray:5 3}
.sketch-rotation-ring .rotation-hit{stroke:transparent;stroke-width:18;pointer-events:stroke;cursor:grab;touch-action:none}
.sketch-rotation-ring button{position:absolute;transform:translate(-50%,-50%);border:2px solid white;background:#ad6c08;color:white;border-radius:12px;width:48px;height:58px;padding:2px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;pointer-events:auto;cursor:grab;touch-action:none;box-shadow:0 2px 5px #0004}
.sketch-rotation-ring button b{font-size:26px;font-weight:normal;line-height:1}
.sketch-rotation-ring button strong{font-size:11px;line-height:1.2;white-space:nowrap}
.sketch-rotation-ring button:active,.sketch-rotation-ring .rotation-hit:active{cursor:grabbing}
.sketch-rotation-ring .rotation-readout{position:absolute;transform:translateX(-50%);white-space:nowrap;background:#fff3d5;color:#774400;border-radius:4px;padding:3px 6px;font-size:12px}
.sketch-rotation-ring[data-snapped=true] .rotation-track{stroke:#059669}
.sketch-rotation-ring[data-snapped=true] button{background:#05805f}
.sketch-rotation-ring[data-snapped=true] .rotation-readout{background:#d8faea;color:#075c46}`;

export function createSketchRotationRing(host,id,{caption='＋決定',action='クリックで回転を確定・ドラッグで角度を調整'}={}){
 if(!document.getElementById('sketch-rotation-ring-styles')){
  const style=document.createElement('style');
  style.id='sketch-rotation-ring-styles';style.textContent=styles;document.head.append(style);
 }
 const element=document.createElement('div');
 element.id=id;element.className='sketch-rotation-ring';element.hidden=true;
 element.innerHTML='<svg aria-hidden="true"><circle class="rotation-track"/><circle class="rotation-hit"/></svg><button type="button"><b aria-hidden="true">↻</b><strong></strong></button><span class="rotation-readout"></span>';
 host.append(element);
 const button=element.querySelector('button'),hit=element.querySelector('.rotation-hit'),readout=element.querySelector('span');
 button.querySelector('strong').textContent=caption;button.title=action;button.setAttribute('aria-label',action);
 const circles=element.querySelectorAll('circle');
 for(const circle of circles)circle.setAttribute('r',radius);
 let center=null,position=null,lastAngle,lastDirection,lastSnapped;
 function show(point,direction,angle,snapped=false){
  if(element.hidden)element.hidden=false;
  const recentered=center?.x!==point.x||center?.y!==point.y;
  if(recentered){
   center=point;
   for(const circle of circles){circle.setAttribute('cx',point.x);circle.setAttribute('cy',point.y);}
   readout.style.left=point.x+'px';readout.style.top=(point.y+radius+10)+'px';
  }
  if(recentered||angle!==lastAngle||direction!==lastDirection){
   const radians=angle*Math.PI/180*direction;
   position={x:point.x+Math.cos(radians)*radius,y:point.y-Math.sin(radians)*radius};
   button.style.left=position.x+'px';button.style.top=position.y+'px';
  }
  if(angle!==lastAngle||snapped!==lastSnapped){
   element.dataset.snapped=String(snapped);
   readout.textContent=(snapped?'吸着 ':'')+Number(angle.toFixed(2))+'°';
  }
  lastAngle=angle;lastDirection=direction;lastSnapped=snapped;
  return position;
 }
 function cursorAngle(event){
  const rect=host.getBoundingClientRect();
  return Math.atan2(center.y-(event.clientY-rect.top),event.clientX-rect.left-center.x)*180/Math.PI;
 }
 return {element,button,hit,radius,show,cursorAngle,get direction(){return lastDirection;}};
}
