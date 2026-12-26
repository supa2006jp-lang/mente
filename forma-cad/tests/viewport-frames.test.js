import test from 'node:test';
import assert from 'node:assert/strict';
import {installViewportFrames,requestViewportRender,requestCameraRender,requestHoverRender,
 requestOverlayFrame,cancelOverlayFrame} from '../src/viewport-frames.js';

test('viewport prioritises edits, preserves damping, settles once and idles outside the canvas',t=>{
 let seq=0,released=0,keepMoving=false;
 const frames=new Map(),timers=new Map(),renders=[];
 const target=()=>{
  const listeners=new Map();
  return {addEventListener(type,fn){listeners.set(type,fn);},emit(type,props={}){listeners.get(type)({type,...props});}};
 };
 const win=target(),doc=target(),scene=target(),canvas=target();
 const toolbar={closest:()=>true};
 const globals={window:win,document:doc,requestAnimationFrame:fn=>{frames.set(++seq,fn);return seq;},
  cancelAnimationFrame:id=>frames.delete(id),setTimeout:(fn,delay)=>{timers.set(++seq,{fn,delay});return seq;},
  clearTimeout:id=>timers.delete(id)};
 const prior=new Map();
 for(const [k,value] of Object.entries(globals)){prior.set(k,Object.getOwnPropertyDescriptor(globalThis,k));globalThis[k]=value;}
 t.after(()=>{for(const [k,descriptor] of prior)if(descriptor)Object.defineProperty(globalThis,k,descriptor);else delete globalThis[k];});
 const tick=expected=>{
  assert.equal(frames.size,1);
  const [key,paint]=frames.entries().next().value;frames.delete(key);paint(16*seq);
  assert.equal(renders.at(-1),expected);
 };
 const timer=delay=>{
  assert.equal(timers.size,1);
  const [id,task]=timers.entries().next().value;timers.delete(id);assert.equal(task.delay,delay);task.fn();
 };
 installViewportFrames({canvas,scene,render(mode){renders.push(mode);if(keepMoving)requestCameraRender();},release(){released++;}});
 tick('full');
 assert.equal(frames.size,0);
 const move=()=>win.emit('pointermove',{target:canvas,buttons:0});
 for(let i=0;i<20;i++)move();
 tick('hover');
 win.emit('wheel',{target:canvas});move();keepMoving=true;tick('camera');
 keepMoving=false;tick('camera');assert.equal(frames.size,0);
 win.emit('click',{target:canvas});move();requestCameraRender();tick('full');
 scene.emit('childadded',{child:{userData:{viewportHighlight:true}}});tick('hover');
 scene.emit('childremoved');requestHoverRender();tick('full');
 timer(120);tick('full');assert.equal(frames.size,0);
 win.emit('pointermove',{target:toolbar,buttons:0});assert.equal(frames.size,0);
 timer(30000);assert.equal(released,1);
 win.emit('pointermove',{target:toolbar,buttons:1});tick('full');
 let count=0;
 const overlay=()=>{count++;requestOverlayFrame(overlay);};
 requestOverlayFrame(overlay);tick('full');timer(120);tick('full');
 assert.equal(count,2);assert.equal(frames.size,0);cancelOverlayFrame(overlay);
 requestViewportRender();doc.hidden=true;doc.emit('visibilitychange');move();
 assert.equal(frames.size,0);assert.equal(timers.size,0);
 doc.hidden=false;doc.emit('visibilitychange');tick('full');
 canvas.emit('webglcontextlost');requestViewportRender();assert.equal(frames.size,0);
 canvas.emit('webglcontextrestored');tick('full');
 win.emit('pagehide');requestViewportRender();assert.equal(frames.size,0);
 win.emit('pageshow');tick('full');
});
