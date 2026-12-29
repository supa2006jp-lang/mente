import {Box3} from 'three';
import {KernelClient} from './kernel-client.js';
import {trialDimension} from './machining-value-trials.js';
import {designCompute} from './design-compute.js';
import {el,button} from './design-controls.js';

const round=x=>Math.round(x*1000)/1000;
export const notMeasured=Symbol('not measured');
export async function searchInterval(failed,probe,current=()=>true,checkpoint=null){
 // A timeout proves nothing about geometry. Keep both bounds unchanged and
 // retry the same unresolved value on the next, longer inspection.
 if(!Number.isFinite(failed)||failed<=.001)return null;
 let {best=null,upper=failed,checked=0}=checkpoint||{};
 const next=()=>round(((best?.value||0)+upper)*.5);
 const done=v=>v<.001||v<=best?.value||v>=upper||best&&upper-best.value<=.02;
 for(let i=0;i<10&&current();i++){
  const value=next();
  if(done(value))break;
  const result=await probe(value);
  if(!current())return null;
  if(result===notMeasured)return {best,upper,checked,paused:true,unverified:value};
  checked++;
  if(result)best={value,result};
  else upper=value;
 }
 return current()?{best,upper,checked,paused:!done(next()),unverified:next()}:null;
}
export async function testedLimit(failed,probe,current=()=>true){
 return (await searchInterval(failed,probe,current))?.best||null;
}
async function verify(context,key,signal,report,checkpoint,attempt,pause){
 const client=new KernelClient(),end=Date.now()+Math.min(120000,14000*(2**attempt));
 const current=()=>!signal.aborted&&context.isCurrent();
 const cancel=()=>client.reset();
 signal.addEventListener('abort',cancel,{once:true});
 try{
  return await searchInterval(context.spec[key],async value=>{
   if(pause()||end-Date.now()<500)return notMeasured;
   const operation={...context.spec,[key]:value};delete operation.partialMode;
   report(value);
   try{
    const result=await client.run(context.features,{type:'machiningValueTrial',operation},{timeout:Math.min(60000,4500*(3**attempt),end-Date.now()),signal});
    const reports=result.analysis?.geometryHealth?.rows||[];
    if(result.outputs?.length&&result.outputs.every(o=>o.brep&&o.shapeMetrics?.solids>0&&reports.some(row=>row.id===o.id&&row.valid)))return result;
   }catch(error){
    if(signal.aborted)throw error;
    if(['timeout','trial-time','cancelled'].includes(error.code)||/時間上限|長引いて|時間切れ|タイムアウト/.test(error.message))return notMeasured;
   }
   return false;
  },current,checkpoint);
 }finally{signal.removeEventListener('abort',cancel);client.reset();}
}

export function simpleCorrections(type,get,bounds,contact){
 const choices=[],suggest=(id,value,label)=>{
  if(Number.isFinite(value)&&value!==Number(get(id)))choices.push({id,value:round(value),label});
 };
 if(type==='hole'){
  const diameter=Number(get('hole-diameter')),depth=Number(get('hole-depth')),outer=Number(get('hole-counterbore-diameter'));
  if(get('hole-counterbore')&&diameter>0&&outer<=diameter)suggest('hole-counterbore-diameter',diameter+2,'座ぐりを穴より広げる');
  if(get('hole-counterbore')&&!get('hole-through')&&depth>0&&Number(get('hole-counterbore-depth'))>=depth)suggest('hole-counterbore-depth',depth*.5,'座ぐり深さを穴の半分にする');
  if(!get('hole-through')&&depth<=0)suggest('hole-depth',5,'穴の深さを指定する');
  if(diameter<=0)suggest('hole-diameter',3,'穴径を指定する');
 }
 if((type==='split'||type==='enclose')&&bounds){
  const plane=get(type==='split'?'cad-plane':'cad-enclosureSplit'),axis={XY:'z',YZ:'x',XZ:'y'}[plane];
  const key=type==='split'?'cad-offset':'cad-splitOffset';
  if(axis)suggest(key,(bounds.min[axis]+bounds.max[axis])*.5,'分割面を部品の中央に置く');
  if(type==='enclose'&&Number(get('cad-thickness'))>2)suggest('cad-thickness',2,'囲みの壁を薄くする');
 }
 if(type==='join'&&Number(get('cad-cutClearance'))>0)suggest('cad-cutClearance',0,'切り取りの余裕をなくす');
 if(type==='join'&&contact)choices.push(contact);
 if(type==='coilJoint'){
  const wire=Number(get('cad-wire')),pitch=Number(get('cad-pitch'));
  if(wire>0&&pitch<2*wire+.1)suggest('cad-pitch',2*wire+.1,'巻き間隔を広げる');
  if(Number(get('cad-turns'))>1)suggest('cad-turns',1,'巻き数を減らす');
 }
 return choices;
}

export function installDesignRescue(desk){
 const {api}=desk,byId=id=>document.getElementById(id);
 const dialog=byId('tools-dialog'),error=byId('cad-error'),holes=byId('hole-error');
 const bounds=id=>{
  const mesh=api.meshes().get(id);if(!mesh)return;
  const box=new Box3().setFromObject(mesh);
  return box.isEmpty()?null:box;
 };
 const get=id=>{const e=byId(id);return e?.type==='checkbox'?e.checked:e?.value;};
 const controls=message=>{
  const box=el('div',null,'design-rescue');
  box.setAttribute('role','status');box.hidden=true;message.after(box);return box;
 };
 const cad=controls(error),hole=controls(holes);
 let abort,timer;
 function clear(){
  clearTimeout(timer);abort?.abort();abort=null;
  cad.hidden=true;cad.replaceChildren();
 }
 function alternatives(type,box){
  box.hidden=true;box.replaceChildren();
  let contact;
  const target=get('cad-target'),base=bounds(target);
  if(type==='join'&&base){
   const candidate=[...api.meshes().keys()].find(id=>{
    if(id===target||id===get('cad-other'))return false;
    const b=bounds(id);return b&&base.intersectsBox(b);
   });
   if(candidate&&[...byId('cad-other')?.options||[]].some(opt=>opt.value===candidate))contact={id:'cad-other',value:candidate,label:'外形が重なる候補　'+api.bodyName(candidate)};
  }
  const choices=simpleCorrections(type,get,base,contact).filter(c=>byId(c.id)&&!byId(c.id).disabled);
  if(!choices.length)return;
  box.append(el('strong','修正候補（形状は未検証）'));
  for(const {id,value,label} of choices){
   const text=typeof value==='number'?label+'　'+value+(id==='cad-turns'?' 回':' mm'):label;
   box.append(button(text,()=>{
    box.hidden=true;
    const input=byId(id);if(!input||input.disabled)return;
    input.value=String(value);
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.dispatchEvent(new Event('change',{bubbles:true}));
    api.notify('候補を入力しました。仕上がりを確認してから実行してください。');
   }));
  }
  box.hidden=false;
 }
 function show(type,failure){
  clear();
  if(!dialog.open||type!==get('cad-command')||!failure||['cancelled','preview-manual'].includes(failure.code))return;
  const key=trialDimension(type),timedOut=['timeout','preview-timeout-cached','trial-time'].includes(failure.code);
  if(!key&&timedOut)return;
  if(!key){alternatives(type,cad);return;}
  const input=byId('cad-'+key);
  if(!input||!input.validity.valid||!input.value||Number(input.value)<=0)return;
  const controller=abort=new AbortController(),signal=controller.signal;
  timer=setTimeout(async()=>{
   const context=api.trial(type,input,{[key]:Number(input.value)});
   if(!context||!context.isCurrent()||signal.aborted)return;
   let attempt=0,checkpoint;
   const search=async()=>{
    if(signal.aborted||!context.isCurrent()){clear();return;}
    let paused=false;
    const progress=el('span','加工できる寸法を検査中…');
    const pause=button('一時停止',()=>{
     paused=true;pause.disabled=true;progress.textContent='今の検査が終わったら停止します。';
    });
    cad.replaceChildren(progress,pause,button('中止',clear));cad.hidden=false;
    try{
     checkpoint=await designCompute.run(()=>verify(context,key,signal,value=>{
      progress.textContent=value+' mm の形状を検査中…'+(checkpoint?.best?'　確認済み '+checkpoint.best.value+' mm':'');
     },checkpoint,attempt++,()=>paused),{signal,latest:context.isCurrent});
     if(signal.aborted||!context.isCurrent())return;
     const candidate=checkpoint?.best;
     const message=candidate?'検査を通った最大の候補　'+candidate.value+' mm':checkpoint?.paused?'検査を一時停止しました。':'試した範囲では有効な寸法を確認できませんでした。';
     cad.replaceChildren(el('strong',message));
     if(checkpoint?.paused)cad.append(el('span',checkpoint.unverified+' mm は未確認です。'),button('続きから探す',search));
     if(candidate)cad.append(button('この値でプレビュー',()=>{
      if(context.isCurrent())context.choose(candidate);
      else api.notify('対象か寸法が変わりました。候補を探し直してください。');
      clear();
     }));
    }catch(error){if(!signal.aborted)cad.replaceChildren(el('span',error.message||'探索を中止しました。'),button('続きから探す',search));}
   };
   if(timedOut){
    cad.replaceChildren(el('span','計算が時間内に終わりませんでした。小さい寸法から順に試せます。'),button('加工できる寸法を探す',search));
    cad.hidden=false;
   }else await search();
  },520);
 }
 dialog.addEventListener('close',clear);
 dialog.addEventListener('input',clear,true);
 byId('cad-command').addEventListener('change',clear);
 new MutationObserver(()=>{if(!error.textContent)clear();}).observe(error,{childList:true,characterData:true,subtree:true});
 new MutationObserver(()=>{
  if(!holes.textContent||byId('hole-panel').hidden){hole.hidden=true;return;}
  alternatives('hole',hole);
 }).observe(holes,{childList:true,characterData:true,subtree:true});
 desk.rescue=show;
}
