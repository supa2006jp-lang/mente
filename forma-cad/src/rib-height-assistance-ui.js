import {KernelClient} from './kernel-client.js';

export function ribHeightAssistanceUI({menu,state,reference,choose}){
 const panel=document.createElement('section');panel.dataset.ribHeightAssistance='';panel.hidden=true;
 panel.innerHTML='<button type="button" data-rib-height-search>近い高さを探す</button><button type="button" data-rib-height-search-stop hidden>探索を中止</button><output data-rib-height-search-status role="status" style="display:block;font-size:12px"></output><div data-rib-height-candidates style="display:grid;gap:6px"></div>';
 menu.append(panel);const q=s=>panel.querySelector(s),start=q('[data-rib-height-search]'),stop=q('[data-rib-height-search-stop]'),status=q('output'),choices=q('[data-rib-height-candidates]');let action=null,epoch=0,worker=null,disposed=false,forced=null;
 const signature=a=>JSON.stringify([a.type,a.delta??0,a.tangentDelta??0,!!a.resize,a.resize?a.width:null,a.resize?a.height:null,a.basis||'bottom',a.offset??0,a.copy??null,a.contacts?.map(c=>[c.target,c.side,c.tangent,c.localHeight])]);
 function cancel(){epoch++;worker?.reset(Object.assign(Error('候補の探索を中止しました。'),{code:'cancelled'}));worker=null;stop.hidden=true;start.disabled=false;}
 const current=token=>!disposed&&menu.isConnected&&epoch===token&&(!state.current||state.current());
 function set(next,valid){const supported=['editContacts','batchMove','pasteColumn'].includes(next?.type);if(forced&&!supported)return;if(forced&&signature(next)!==forced)forced=null;cancel();action=next;panel.hidden=valid&&!forced||!supported;choices.replaceChildren();status.textContent='';}
 stop.onclick=()=>{cancel();status.textContent='探索を中止しました。';};
 start.onclick=async()=>{
  if(!action||disposed)return;cancel();const token=epoch,candidateAction=structuredClone(action),found=new Set(),attempts=new Map([[1,0],[-1,0]]),nextDistance=new Map([[1,0],[-1,0]]);start.disabled=true;stop.hidden=false;choices.replaceChildren();status.textContent='近くの高さと接続を検査しています…';let iterator;
  try{
   const search=state.plan(reference,{type:'heightSearch',action:candidateAction});iterator=search.candidates();worker=new KernelClient();
   for(const candidate of iterator){
    if(!current(token))break;if(found.has(candidate.direction)||attempts.get(candidate.direction)>=4||Math.abs(candidate.offset)<nextDistance.get(candidate.direction)-1e-6)continue;
    attempts.set(candidate.direction,attempts.get(candidate.direction)+1);
    nextDistance.set(candidate.direction,Math.abs(candidate.offset)+search.step*(2*attempts.get(candidate.direction)+1));
    status.textContent=(candidate.direction>0?'上':'下')+'へ '+Math.abs(candidate.offset)+' mm を検査しています…';
    try{const result=await worker.run(search.history,candidate.input);if(result.analysis?.checks?.errors)continue;}catch(e){if(!current(token))break;continue;}
    if(!current(token))break;found.add(candidate.direction);
    const button=document.createElement('button');button.type='button';button.dataset.ribHeightCandidate=String(candidate.offset);button.textContent=(candidate.direction>0?'上':'下')+'へ '+Math.abs(candidate.offset)+' mm を仮表示';button.onclick=()=>{if(!state.current||state.current())choose(candidate.action);};choices.append(button);
    if(found.size===2)break;
   }
   if(current(token))status.textContent=found.size?'検査済みの候補を選んで確認してください。':'上下10 mmの範囲で候補を確認できませんでした。';
  }catch(e){if(current(token))status.textContent=e.message;}
  finally{iterator?.return();if(epoch===token){worker?.reset();worker=null;stop.hidden=true;start.disabled=false;}}
 };
 return {set,force(next){forced=signature(next);set(next,false);},dispose(){disposed=true;cancel();}};
}
