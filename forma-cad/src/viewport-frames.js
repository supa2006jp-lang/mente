// Only the modelling viewport drives the camera and the projected labels.
// A label may ask to run again next frame without keeping the GPU awake.
import {displayBudget} from './display-budget.js';
const overlays=new Set();
let wake,painting=false,motionMeter;
// Listen to frames the viewport already needs. Recording must never wake
// an otherwise idle viewport or create a second animation loop.
export function observeViewportMotion(meter){motionMeter=meter;}
export function requestViewportRender(){wake?.();}
export function requestCameraRender(){wake?.('camera');}
export function requestHoverRender(){wake?.('hover');}
export function requestOverlayFrame(callback){
 overlays.add(callback);
 if(!painting)requestViewportRender();
 return callback;
}
export function cancelOverlayFrame(callback){overlays.delete(callback);}

export function installViewportFrames({canvas,scene,render,release,rotating}){
 let frame=null,settleTimer=null,idleTimer=null,lost=false,suspended=false,full=false,cameraMoved=false,needsSettle=false;
 let pointerOnly=true;
 const visible=()=>!document.hidden&&!lost&&!suspended;
 function invalidate(motion=false,settled=false){
  if(!visible())return;
  if(idleTimer!==null){clearTimeout(idleTimer);idleTimer=null;}
  if(settleTimer!==null){clearTimeout(settleTimer);settleTimer=null;}
  // A click, new geometry or other state change must never be downgraded to a
  // camera-only frame by a later pointer event in the same animation frame.
  pointerOnly&&=motion==='pointer';
  full||=!motion;
  cameraMoved||=motion==='camera';
  needsSettle||=!settled;
  if(frame===null)frame=requestAnimationFrame(paint);
 }
 function paint(time){
  frame=null;
  if(!visible())return;
  const motion=full?'full':cameraMoved?'camera':'hover';
  const passive=pointerOnly&&!overlays.size;
  pointerOnly=true;full=false;cameraMoved=false;
  painting=true;
  try{
   for(const update of [...overlays]){
    if(overlays.delete(update))update(time);
   }
   render(motion,passive);
   motionMeter?.present();
  }finally{painting=false;}
  // Camera damping and explicit scene updates schedule their own frames.
  // Only one trailing refresh is needed for overlays throttled to 90 ms.
  if(frame!==null)return;
  if(needsSettle){
   needsSettle=false;
   settleTimer=setTimeout(()=>{settleTimer=null;invalidate(false,true);},120);
  }
  else idleTimer=setTimeout(()=>{idleTimer=null;release();},30000);
 }
 function pause(){
  motionMeter?.reset();
  if(frame!==null)cancelAnimationFrame(frame);
  frame=null;full=false;cameraMoved=false;needsSettle=false;
  clearTimeout(settleTimer);settleTimer=null;
  clearTimeout(idleTimer);idleTimer=null;
  release();
 }
 wake=invalidate;
 const input=['pointerdown','pointermove','pointerup','pointercancel','pointerout','wheel',
  'keydown','keyup','click','dblclick','contextmenu','input','change','submit','reset',
  'focus','blur','scroll','resize','load','drop','close','toggle','transitionend'];
 function onInput(event){
  const move=event.type==='pointermove';
  // Moving across toolbar labels changes only CSS hover. Still capture drags,
  // exits, clicks and commands that explicitly request a viewport update.
  if(move&&!event.buttons&&event.target?.closest?.('.workspace-tabs,.top-menu-rail,nav.toolbar'))return;
  const turning=move&&event.buttons&&rotating?.(event);
  if(event.type==='blur'||event.type==='pointercancel'||
    (move||event.type==='pointerdown'||event.type==='wheel')&&
    (event.target===canvas||event.target?.closest?.('section.viewport,.fusion-view-cube')))displayBudget.input(event);
  if(motionMeter&&event.isTrusted&&visible()){
   if(event.type==='wheel'&&event.target===canvas)motionMeter.input('zoom',event.timeStamp);
   // The extrusion and split handles are siblings of the canvas host.
   else if(move&&event.buttons&&(event.target===canvas||event.target?.closest?.('section.viewport,.fusion-view-cube'))){
    motionMeter.input(turning?'rotate':'drag',event.timeStamp);
   }else if(event.type==='pointercancel'||event.type==='blur')motionMeter.reset();
  }
  if(turning||event.target===canvas&&(event.type==='wheel'||move&&!(event.buttons&1))){
   invalidate(move&&!event.buttons?'pointer':'camera');
  }else invalidate();
 }
 for(const name of input)window.addEventListener(name,onInput,{capture:true,passive:true});
 // Async tools may replace a preview without another input event. Ignore scene
 // edits made by the render pass itself (grids, highlights, selection helpers).
 const sceneChanged=event=>{if(!painting)invalidate(event.child?.userData?.viewportHighlight?'hover':false);};
 scene.addEventListener('childadded',sceneChanged);
 scene.addEventListener('childremoved',sceneChanged);
 document.addEventListener('visibilitychange',()=>document.hidden?pause():invalidate());
 window.addEventListener('pagehide',()=>{suspended=true;pause();});
 window.addEventListener('pageshow',()=>{suspended=false;invalidate();});
 canvas.addEventListener('webglcontextlost',()=>{lost=true;pause();});
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;invalidate();});
 invalidate();
}
