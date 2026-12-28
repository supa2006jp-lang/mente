// Memory is a hint for scheduling only. All jobs keep the same meshing,
// topology, colour and precision settings regardless of the available lanes.
export function memoryPressure(memory=globalThis.performance?.memory){
 const used=memory?.usedJSHeapSize,limit=memory?.jsHeapSizeLimit;
 if(!(used>0&&limit>0))return 0;
 return used>=limit*.82?2:used>=limit*.68?1:0;
}

export function laneBudget(ceiling,load,{device=globalThis.navigator}={}){
 const bytes=(device?.deviceMemory||4)*1024**3;
 let limit=ceiling,low=ceiling,healthy=0,changes=0,peak=0;
 function update(engineBytes=0){
  if(Number.isFinite(engineBytes))peak=Math.max(peak,engineBytes);
  const {busy=0,memory=0}=load()||{};
  // Count a whole independent native heap per lane, with room for the
  // editor, GPU uploads and the next body. Do not poll or wake idle lanes.
  const capacity=peak>0?Math.max(1,Math.floor(bytes*.16/peak)):ceiling;
  const pressure=Math.max(memory,memoryPressure(),busy);
  const requested=Math.min(capacity,pressure>=2?1:pressure?Math.max(1,ceiling-1):ceiling);
  const old=limit;
  if(requested<=limit){limit=requested;healthy=0;}
  else if(++healthy>=3){limit++;healthy=0;}
  if(limit!==old){changes++;low=Math.min(limit,low);}
  return limit;
 }
 update();
 return {update,get limit(){return limit;},get minimum(){return low;},get changes(){return changes;}};
}

// Small background updates may land together after an expensive camera
// frame. Give input priority, with a bounded trickle during long gestures
// and a short, paced drain after the pointer stops. No permanent timer.
export function createDisplayBudget({now=()=>performance.now(),later=setTimeout,cancel=clearTimeout}={}){
 const queue=new Set();
 let until=0,congested=0,timer,last=0,delayed=0;
 const busy=()=>!globalThis.document?.hidden&&now()<until;
 function input(event){
  const time=now();
  if(event.type==='pointercancel'||event.type==='blur'){until=0;return;}
  const gesture=event.type==='wheel'||event.buttons||event.type==='pointerdown';
  until=Math.max(until,time+(gesture?115:45));
  const lag=time-event.timeStamp;
  if(lag>48&&lag<3000)congested=time+450;
 }
 function pressure(){
  return {busy:now()<congested||queue.size>=6?2:busy()||queue.size>=2?1:0,memory:memoryPressure()};
 }
 function schedule(){
  if(timer!==undefined||!queue.size)return;
  const time=now();
  const delay=busy()?Math.min(until-time,Math.max(0,last+180-time)):12;
  timer=later(drain,Math.max(0,delay));
 }
 function drain(){
  timer=undefined;
  const time=now(),moving=busy();
  if(!moving||time-last>=180){
   let count=moving?1:globalThis.document?.hidden?queue.size:3;
   for(const finish of queue){
    finish();
    if(!--count)break;
   }
   last=time;
  }
  schedule();
 }
 function wait(signal,urgent=false){
  if(urgent||signal.aborted||(!busy()&&!queue.size))return;
  if(!queue.size)last=now();
  delayed++;
  return new Promise(resolve=>{
   function finish(){
    queue.delete(finish);
    signal.removeEventListener('abort',finish);
    if(!queue.size&&timer!==undefined){cancel(timer);timer=undefined;}
    resolve();
   }
   queue.add(finish);
   signal.addEventListener('abort',finish,{once:true});
   schedule();
  });
 }
 return {input,pressure,wait,get delayed(){return delayed;},get pending(){return queue.size;}};
}
export const displayBudget=createDisplayBudget();
