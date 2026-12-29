import {KernelClient} from './kernel-client.js';
import {assemblySource} from './trial-core.js';
import {limitJudgments,savedLimits,hasLimits,limitRevision} from './trial-limits.js';

export function installMonitor(desk){
 const {api,trigger}=desk;
 const worker=new KernelClient(),listeners=new Set();
 let timer,last,serial=0,state={readings:[],busy:false},previousWarning='';
 const nav=trigger.ownerDocument.querySelector('#design-desk [data-key=limits]');
 function show(readings,busy){
  state={readings,busy};
  const alerts=readings.filter(r=>r.state!=='ok');
  const warning=alerts.map(r=>r.id+'-'+r.state).join(',');
  if(!busy)for(const node of [trigger,nav]){
   if(!node)continue;
   if(alerts.length)node.dataset.limits=alerts.length;else delete node.dataset.limits;
  }
  if(alerts.length&&!busy&&warning!==previousWarning){
   api.notify('寸法の監視　'+alerts[0].label+(alerts.length>1?' など '+alerts.length+' 件':'')+'を確認してください。「制作」から確認できます。');
  }
  if(!busy)previousWarning=warning;
  for(const fn of listeners)fn(state);
 }
 async function evaluate(ticket,features){
  const rules=savedLimits();
  try{
   const values=JSON.parse(api.dimensions());
   let readings;
   if(rules.every(r=>r.kind==='named'))readings=rules.map(r=>({id:r.id,value:values[r.key]}));
   else{
    const {source}=assemblySource(features);
    ({readings}=await worker.request({features:source,spec:{type:'trialMeasure',rules,values}},90000));
   }
   if(ticket===serial&&features===api.features())show(limitJudgments(rules,readings),false);
  }catch(e){
   if(ticket!==serial)return;
   show(limitJudgments(rules,rules.map(r=>({id:r.id,error:e.message||'計測できませんでした。'}))),false);
  }
 }
 function schedule(force=false){
  if(!hasLimits()&&!last)return;
  const features=api.features(),rev=limitRevision(),dims=api.dimensions();
  if(force!==true&&last&&last.features===features&&last.rev===rev&&last.dims===dims)return;
  const ticket=++serial;
  clearTimeout(timer);if(state.busy)worker.reset();
  if(!hasLimits()){last=null;worker.reset();show([],false);return;}
  last={features,rev,dims};show([],true);
  timer=setTimeout(()=>evaluate(ticket,features),force===true?0:650);
 }
 for(const name of ['forma-design-change','forma-project-settings','forma-limits-updated'])window.addEventListener(name,schedule);
 desk.openLimits=()=>desk.open('limits');
 desk.monitor={subscribe(fn){listeners.add(fn);fn(state);return ()=>listeners.delete(fn);},refresh:()=>schedule(true)};
 schedule();
 return desk.monitor;
}
