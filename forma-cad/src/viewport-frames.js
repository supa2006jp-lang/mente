// Only the modelling viewport drives the camera and the projected labels.
// A label may ask to run again next frame without keeping the GPU awake.
const overlays=new Set();
let wake,painting=false;
export function requestViewportRender(){wake?.();}
export function requestOverlayFrame(callback){
 overlays.add(callback);
 if(!painting)requestViewportRender();
 return callback;
}
export function cancelOverlayFrame(callback){overlays.delete(callback);}

export function installViewportFrames({canvas,scene,render,release}){
 let frame=null,deadline=0,idleTimer=null,lost=false,suspended=false;
 const visible=()=>!document.hidden&&!lost&&!suspended;
 function schedule(){
  if(frame===null&&visible())frame=requestAnimationFrame(paint);
 }
 function invalidate(){
  if(!visible())return;
  if(idleTimer!==null){clearTimeout(idleTimer);idleTimer=null;}
  // Let layout settle and include the final update of labels throttled to 90 ms.
  deadline=performance.now()+120;
  schedule();
 }
 function paint(time){
  frame=null;
  if(!visible())return;
  painting=true;
  try{
   for(const update of [...overlays]){
    if(overlays.delete(update))update(time);
   }
   render();
  }finally{painting=false;}
  if(time<deadline)schedule();
  if(frame===null)idleTimer=setTimeout(()=>{idleTimer=null;release();},30000);
 }
 function pause(){
  if(frame!==null)cancelAnimationFrame(frame);
  frame=null;
  clearTimeout(idleTimer);idleTimer=null;
  release();
 }
 wake=invalidate;
 const input=['pointerdown','pointermove','pointerup','pointercancel','pointerout','wheel',
  'keydown','keyup','click','dblclick','contextmenu','input','change','submit','reset',
  'focus','blur','scroll','resize','load','drop','close','toggle','transitionend'];
 for(const name of input)window.addEventListener(name,invalidate,{capture:true,passive:true});
 // Async tools may replace a preview without another input event. Ignore scene
 // edits made by the render pass itself (grids, highlights, selection helpers).
 const sceneChanged=()=>{if(!painting)invalidate();};
 scene.addEventListener('childadded',sceneChanged);
 scene.addEventListener('childremoved',sceneChanged);
 document.addEventListener('visibilitychange',()=>document.hidden?pause():invalidate());
 window.addEventListener('pagehide',()=>{suspended=true;pause();});
 window.addEventListener('pageshow',()=>{suspended=false;invalidate();});
 canvas.addEventListener('webglcontextlost',()=>{lost=true;pause();});
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;invalidate();});
 invalidate();
}
