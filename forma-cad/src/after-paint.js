// Start optional work after the immediate interaction has had a chance to
// paint. Cancellation also covers callbacks queued for an idle period.
export function afterPaint(task,view=globalThis,timeout=200){
 let frame,idle,timer,stopped=false;
 const run=()=>{if(!stopped){stopped=true;task();}};
 const defer=()=>{
  if(stopped)return;
  if(view.requestIdleCallback)idle=view.requestIdleCallback(run,{timeout});
  else timer=view.setTimeout(run,0);
 };
 if(view.requestAnimationFrame)frame=view.requestAnimationFrame(defer);
 else defer();
 return ()=>{
  stopped=true;
  if(frame!=null)view.cancelAnimationFrame?.(frame);
  if(idle!=null)view.cancelIdleCallback?.(idle);
  if(timer!=null)view.clearTimeout(timer);
 };
}
