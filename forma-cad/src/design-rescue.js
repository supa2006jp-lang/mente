import {Box3} from 'three';
import {KernelClient} from './kernel-client.js';
import {trialDimension} from './machining-value-trials.js';
import {designCompute} from './design-compute.js';
import {el,button} from './design-controls.js';

const round=x=>Math.round(x*1000)/1000;
export async function testedLimit(failed,probe,current=()=>true){
 // Look for a successful interval first. A failing CAD operation need not
 // be monotone, so report only a value that was actually built and checked.
 if(!Number.isFinite(failed)||failed<=.001)return null;
 let best=null,upper=failed;
 for(let i=0;i<10&&current();i++){
  const value=round(best?(best.value+upper)*.5:upper*.5);
  if(value<.001||value<=best?.value||value>=upper||best&&upper-best.value<=.02)break;
  const result=await probe(value);
  if(!current())return null;
  if(result)best={value,result};
  else upper=value;
 }
 return current()?best:null;
}

async function verify(context,key,signal,report){
 const client=new KernelClient(),end=Date.now()+9500;
 const current=()=>!signal.aborted&&context.isCurrent();
 const cancel=()=>client.reset();
 signal.addEventListener('abort',cancel,{once:true});
 try{
  return await testedLimit(context.spec[key],async value=>{
   if(end-Date.now()<200)return false;
   const operation={...context.spec,[key]:value};delete operation.partialMode;
   report(value);
   try{
    const result=await client.run(context.features,{type:'machiningValueTrial',operation},{timeout:Math.min(2600,end-Date.now()),signal});
    const reports=result.analysis?.geometryHealth?.rows||[];
    if(result.outputs?.length&&result.outputs.every(o=>o.brep&&o.shapeMetrics?.solids>0&&reports.some(row=>row.id===o.id&&row.valid)))return result;
   }catch(error){if(signal.aborted)throw error;}
   return false;
  },current);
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
  if(!dialog.open||type!==get('cad-command')||!failure||['cancelled','timeout','preview-manual','preview-timeout-cached'].includes(failure.code))return;
  const key=trialDimension(type);
  if(!key){alternatives(type,cad);return;}
  const input=byId('cad-'+key);
  if(!input||!input.validity.valid||!input.value||Number(input.value)<=0)return;
  const controller=abort=new AbortController(),signal=controller.signal;
  timer=setTimeout(async()=>{
   const context=api.trial(type,input,{[key]:Number(input.value)});
   if(!context||!context.isCurrent()||signal.aborted)return;
   const progress=el('span','加工できる寸法を検査中…');
   cad.replaceChildren(progress,button('停止',clear));cad.hidden=false;
   try{
    const candidate=await designCompute.run(()=>verify(context,key,signal,value=>{progress.textContent=value+' mm の形状を検査中…';}),{signal,latest:context.isCurrent});
    if(signal.aborted||!context.isCurrent())return;
    const message=candidate?'検査を通った最大の候補　'+candidate.value+' mm':'試した範囲では有効な寸法を確認できませんでした。';
    cad.replaceChildren(el('strong',message));
    if(candidate)cad.append(button('この値でプレビュー',()=>{
     if(context.isCurrent())context.choose(candidate);
     else api.notify('対象か寸法が変わりました。候補を探し直してください。');
     clear();
    }));
   }catch{if(!signal.aborted)clear();}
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
