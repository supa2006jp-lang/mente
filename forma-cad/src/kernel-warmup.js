// Keep first paint free of CAD downloads. Begin warming after user interaction.
export function warmKernelOnInteraction(client,target=window,busyDialog=()=>null){
 let scheduled=false;
 function schedule(){
  if(target.requestIdleCallback)target.requestIdleCallback(warm,{timeout:3000});
  else warm();
 }
 function warm(){
  if(client.worker)return;
  // Some dialogs have an independent engine and active child workers.
  // A timer on the idle UI thread must not compete with their first build.
  const dialog=busyDialog();
  if(dialog?.open){dialog.addEventListener('close',schedule,{once:true});return;}
  client.warmup().catch(()=>{});
 }
 const start=()=>{
  if(scheduled)return;
  scheduled=true;
  target.removeEventListener('pointerdown',start);target.removeEventListener('keydown',start);
  setTimeout(schedule,1200);
 };
 target.addEventListener('pointerdown',start,{passive:true});target.addEventListener('keydown',start,{passive:true});
}
