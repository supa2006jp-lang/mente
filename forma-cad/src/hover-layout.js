// Layout reads can trigger a synchronous reflow when labels just moved.
// Share a single read during a pointer frame. Never cache a click or a drag.
let current=new WeakMap(),frame;
export function invalidateHoverRects(){current=new WeakMap();}
if(typeof window!=='undefined'){
 window.addEventListener('scroll',invalidateHoverRects,{capture:true,passive:true});
 window.addEventListener('resize',invalidateHoverRects,{passive:true});
}
export function hoverRect(element){
 let rect=current.get(element);
 if(!rect){
  rect=element.getBoundingClientRect();
  if(typeof requestAnimationFrame==='function'){
   current.set(element,rect);
   if(frame===undefined)frame=requestAnimationFrame(()=>{frame=undefined;invalidateHoverRects();});
  }
 }
 return rect;
}
export function probeRect(canvas,event){
 if(event.type!=='pointermove'||event.buttons||event.pointerType==='touch')return canvas.getBoundingClientRect();
 const rect=hoverRect(canvas);
 if(canvas.parentElement?.id==='canvas-host')hoverRect(canvas.parentElement);
 return rect;
}
