// Keep a bounded session history. No features, meshes, file paths or user text.
const clock=()=>globalThis.performance?.now()??Date.now();
export function workTimings({now=clock,limit=120,threshold=200}={}){
 let enabled=true,revision=0,seq=0;
 const rows=[],listeners=new Set();
 const notify=()=>{for(const fn of listeners)fn();};
 function clear(){revision++;rows.length=0;notify();}
 function record(label,ms,state='done'){
  // Tiny jobs would quickly bury the expensive operations.
  if(!enabled||!Number.isFinite(ms)||ms<0||ms<8&&state==='done')return;
  rows.push({id:++seq,label,ms,slow:ms>=threshold,state});
  if(rows.length>limit)rows.shift();
  notify();
 }
 function begin(label){
  if(!enabled)return ()=>{};
  const start=now(),version=revision;
  let done=false;
  return (state='done',description=label)=>{
   if(done||!enabled||revision!==version)return;
   done=true;
   record(description,Math.max(0,now()-start),state);
  };
 }
 return {begin,record,clear,threshold,get enabled(){return enabled;},
  setEnabled(value){enabled=!!value;revision++;notify();},
  list:()=>rows.map(row=>({...row})).reverse(),
  subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}
 };
}
export const workLog=workTimings();
export const beginWork=label=>workLog.begin(label);
export function measureWork(label,work){
 const end=beginWork(label);
 try{
  const value=work();
  if(value?.then)return value.then(result=>{end();return result;},e=>{end(workOutcome(e));throw e;});
  end();return value;
 }catch(e){end(workOutcome(e));throw e;}
}
export function workOutcome(error){
 return error?.name==='AbortError'||error?.code==='cancelled'?'cancelled':'error';
}
