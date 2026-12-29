import {timePanel} from './trial-time-view.js';
import {rememberDuration} from './trial-times.js';
import {KernelClient,subscribeKernelActivity} from './kernel-client.js';
import {designCompute,jobTypes,inputGuard} from './design-compute.js';
import {button,el,row,stack,card,note,heading} from './design-controls.js';

export function jobFeature({spec,name,dimensionLinks},result){
 if(!result?.outputs?.length||!Array.isArray(result.remove))throw Error('加工結果を確認できません。');
 if(result.analysis?.partialFillet)throw Error('一部の辺のみ加工できます。フィレット画面で対象と半径を確認してください。');
 if(result.analysis?.connectionCheck?.bodies?.some(b=>b.count>1))throw Error('離れた部品があります。結合画面でつながりを確認してください。');
 const saved=structuredClone(spec);
 if(saved.type==='mirror'&&result.analysis?.mirrorPlane){Object.assign(saved,result.analysis.mirrorPlane);delete saved.mirrorFace;}
 if(saved.type==='fillet')delete saved.partialMode;
 return {kind:'cadop',id:saved.id,name,spec:saved,...result,...(dimensionLinks?{dimensionLinks}:{})};
}

export function installDesignJobs(desk){
 const {api,trigger}=desk,dialog=document.getElementById('tools-dialog'),command=document.getElementById('cad-command');
 const submit=document.getElementById('cad-apply'),background=button('裏で計算');
 background.id='cad-background';background.type='submit';background.hidden=true;
 background.title='画面を閉じて計算を続けます。「制作」から結果を確認して適用できます。';
 submit.after(background);
 function visible(){
  background.hidden=!dialog.open||!jobTypes.has(command.value)||!api.canQueue(command.value);
  background.disabled=submit.disabled;
 }
 command.addEventListener('change',visible);
 dialog.addEventListener('input',visible);
 new MutationObserver(visible).observe(dialog,{attributes:true,attributeFilter:['open']});
 new MutationObserver(visible).observe(submit,{attributes:true,attributeFilter:['disabled']});
 subscribeKernelActivity(event=>designCompute.activity(event));
 const jobs=[];
 let draw=null,serial=0;
 function sync(){if(jobs.length)trigger.dataset.count=String(jobs.length);else delete trigger.dataset.count;draw?.();}
 function remove(job){
  job.abort.abort();job.client?.reset();
  const index=jobs.indexOf(job);if(index>=0)jobs.splice(index,1);
  sync();
 }
 window.addEventListener('forma-design-replaced',()=>{
  for(const job of [...jobs])remove(job);
  designCompute.clear();
 });
 const valid=job=>!job.abort.signal.aborted&&job.guard(api.features())&&
  (!job.dimensions||job.dimensions===api.dimensions());
 async function perform(job,source,cached){
  const client=job.client=new KernelClient(),signal=job.abort.signal;
  try{
   const result=cached||await designCompute.run(()=>{
    job.phase='計算中';sync();
    return client.run(source,job.spec,{signal,foreground:true,onProgress:info=>{
     if(info.stage&&info.stage!==job.progress){job.progress=info.stage;sync();}
    }});
   },{signal,latest:()=>!signal.aborted&&valid(job)});
   if(signal.aborted)return;
   job.feature=jobFeature(job,result);
   if(cached)rememberDuration({id:job.spec.id,type:job.spec.type,ms:0,mode:'reuse'});
   job.phase='計算完了';job.progress=cached?'確認済みの形状を再利用しました。':'';
   api.notify(job.name+'の計算が完了しました。「制作」から結果を確認できます。');
  }catch(error){
   if(signal.aborted)return;
   job.error=error.message;job.phase='計算を中断しました';
   api.notify(job.name+'の計算を中断しました。「制作」で確認してください。');
  }finally{client.reset();job.client=null;sync();}
 }
 desk.queue=({name,spec,dimensionLinks,cached})=>{
  if(!jobTypes.has(spec.type)||!api.canQueue(spec.type))throw Error('この編集は通常の「実行」を使用してください。');
  if(jobs.length>=6)throw Error('「制作」の計算結果を適用または破棄してから追加してください。');
  const source=api.features(),job={name,number:++serial,spec:structuredClone(spec),dimensionLinks:structuredClone(dimensionLinks),
   dimensions:dimensionLinks?api.dimensions():null,guard:inputGuard(source,spec),phase:'待機中',abort:new AbortController()};
  jobs.push(job);sync();dialog.close();
  api.notify('裏で計算します。完了後に「制作」→「計算中・結果」を開いてください。');
  void perform(job,source,cached);
 };
 desk.register('jobs','計算中・結果',scope=>{
  const {view,status,run,onLeave}=scope,area=stack(),summary=el('small');
  view.append(heading('計算中・結果','加工画面で「裏で計算」を選ぶと、計算を続けながら別の部品を編集・計測できます。結果は比較後に適用します。'),summary,area,timePanel(scope));
  draw=()=>{
   summary.textContent='自動調整　同時に最大 '+designCompute.limit+' 件　／　プレビュー再利用 '+designCompute.hits+' 回';
   area.replaceChildren();
   if(!jobs.length){area.append(note('待機中の計算はありません。ファイルを切り替えると未適用の結果は破棄されます。'));return;}
   for(const job of jobs){
    const ready=!!job.feature,stale=!valid(job);
    const name=job.number+'　'+job.name;
    const actions=row(button(ready||job.error?'破棄':'中止',()=>remove(job)));
    if(ready&&!stale){
     const accept=button('比較して適用',()=>run(accept,async()=>{
      if(!valid(job))throw Error('対象部品が変わりました。計算し直してください。');
      if(await api.acceptJob(job.feature,()=>scope.alive()&&valid(job))){
       remove(job);status(job.name+'を適用しました。「元に戻す」で取り消せます。');
      }else status('まだ適用していません。');
     }),'primary');
     actions.prepend(accept);
    }
    const info=stale?'対象または参照先が変更されたため適用できません。計算し直してください。':job.error||job.progress;
    area.append(card(row(el('h4',name,'dd-grow'),el('strong',stale?'再計算が必要':job.phase)),
     ...(info?[note(info,!!job.error||stale)]:[]),actions));
   }
  };
  onLeave(()=>{draw=null;});draw();
 });
}
