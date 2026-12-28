// One-way, job-local ports. Native handles cannot cross a WASM instance.
// No ports, validation results or motion inputs are part of the saved model.
// Losing a preparer only disables this optimization, never a required check.
const warmInputs=new WeakMap();
const waitMs=3500;
function receive(port){
 return new Promise(resolve=>{
  let timer;
  const end=value=>{clearTimeout(timer);port.close();resolve(value);};
  port.onmessage=e=>end(e.data);
  port.onmessageerror=()=>end(null);
  timer=setTimeout(()=>end(null),waitMs);
 });
}
export function prepareMotionInputs(pair,q,count,warm=false){
 if(!q.jointLatch||!count||pair.size>2*1024*1024||typeof MessageChannel==='undefined')return [];
 const slots=Array.from({length:count},()=>({out:{},from:{}})),saved={};
 try{
  for(const kind of q.autoFillet?['fixed']:['clearance','fixed']){
   const owner=slots[kind==='fixed'&&count>1?1:0],outputs=owner.out[kind]=[];
   for(const slot of slots){
    if(slot===owner)continue;
    const {port1,port2}=new MessageChannel();
    outputs.push(port1);slot.from[kind]=port2;
   }
   // A solver that has just finished meshing or was not yet running when
   // the preview started can join on init. Only this pair owns the promise.
   if(warm){
    const {port1,port2}=new MessageChannel();
    outputs.push(port1);saved[kind]=receive(port2);
   }
  }
  if(warm)warmInputs.set(pair,{key:JSON.stringify(q),saved});
  return slots;
 }catch{
  for(const slot of slots)for(const port of inputTransfers(slot))port.close();
  return [];
 }
}
export function inputTransfers(slot){
 return slot?[...Object.values(slot.from),...Object.values(slot.out).flat()]:[];
}
export function previousInputs(pair,q){
 const hit=warmInputs.get(pair);
 if(!hit||hit.key!==JSON.stringify(q))return null;
 // Send only to a late arrival. A worker that was already warmed keeps
 // its own native inputs. The dispatch loop never waits on these ports,
 // even if one of the producer workers is lost or the user cancels.
 return ()=>{
  const slot={out:{},from:{}};
  try{
   for(const [kind,promise] of Object.entries(hit.saved)){
    const {port1,port2}=new MessageChannel();
    slot.from[kind]=port2;
    promise.then(value=>{
     try{port1.postMessage(value);}catch{}finally{port1.close();}
    });
   }
   return slot;
  }catch{for(const port of inputTransfers(slot))port.close();return null;}
 };
}
export async function exchangeMotionInputs(checker,slot){
 if(!slot)return;
 const waiting=Object.entries(slot.from).map(async([key,port])=>[key,await receive(port)]);
 // Publish before waiting for the companion input, including on failure.
 for(const [kind,ports] of Object.entries(slot.out)){
  let value=null;
  try{value=checker.prepareInput(kind);}
  catch(error){if(error instanceof WebAssembly.RuntimeError)throw error;}
  finally{
   for(const port of ports){
    try{port.postMessage(value);}catch{}finally{port.close();}
   }
  }
 }
 checker.useInputs(Object.fromEntries(await Promise.all(waiting)));
}
