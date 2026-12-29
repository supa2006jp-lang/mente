import {button,row,stack,card,heading,field,el,input,select,note} from './design-controls.js';
import {versions,revisionLabel} from './design-revisions.js';
import {createBackup,reviewBackup,restoreBackup} from './trial-backup.js';

export async function backupPane(scope){
 const {api,status,alive,run,view}=scope;
 const place=stack(),preview=stack();
 const records=await versions.list().catch(()=>null);if(!alive())return;
 const groups=new Map();
 for(const item of records||[])if(!groups.has(item.project))groups.set(item.project,item.name+' ・ '+item.project.slice(0,5));
 const filter=select([['','全設計の保存済みの版'],...[...groups]],'');
 const filtered=()=>records?.filter(r=>!filter.value||r.project===filter.value)??[];
 const summary=el('small');
 const tick=enabled=>input('checkbox','',{checked:enabled});
 const settings=tick(true),print=tick(true),history=tick(!!records?.length);
 const describe=()=>{
  const rows=filtered();
  summary.textContent=records?'保存済み '+rows.length+' 版　'+(rows.reduce((sum,r)=>sum+r.bytes,0)/1e6).toFixed(2)+' MB（圧縮前）':'このブラウザーでは版の一覧を取得できません。';
  filter.disabled=!history.checked;
 };
 history.disabled=!records?.length;filter.onchange=history.onchange=describe;describe();
 let ticket=0;
 const stop=button('中止',()=>{ticket++;status('処理を中止しました。');});
 const check=id=>{if(!alive()||id!==ticket)throw Error('処理を中止しました。');};
 const save=button('バックアップを保存',()=>run(save,async()=>{
  const rows=history.checked?filtered():[];
  if(!rows.length&&!settings.checked&&!print.checked)throw Error('保存する項目を選択してください。');
  const id=++ticket;setBusy(true);
  try{
   const zip=await createBackup({profile:api.profile(),records:rows,includeSettings:settings.checked,includePrint:print.checked,status,check:()=>check(id)});
   check(id);
   api.download(zip,'FORMA-backup-'+new Date().toISOString().slice(0,10)+'.zip','application/zip');
   status('選択した内容をZIPに保存しました。保存済みの版 '+rows.length+' 件。');
  }finally{setBusy(false);}
 }),'primary');
 const file=input('file','',{accept:'.zip,application/zip'});file.hidden=true;
 const choose=button('復元するZIPを選ぶ',()=>file.click());
 function setBusy(v){save.disabled=choose.disabled=v;stop.hidden=!v;place.inert=v;}
 setBusy(false);
 file.onchange=()=>run(null,async()=>{
  const f=file.files[0];file.value='';if(!f)return;
  const id=++ticket;setBusy(true);preview.replaceChildren();
  try{
   status('ファイルを照合中…');
   const plan=await reviewBackup(f,{check:()=>check(id),status,validate:api.validateRevision});
   check(id);
   const a=tick(!!plan.settings),b=tick(!!plan.print),c=tick(!!plan.versions.length);
   const options=row();
   if(plan.settings)options.append(field('画面・ツール設定を置き換える',a));
   if(plan.print)options.append(field('印刷条件を設定して記録を追加',b));
   if(plan.versions.length)options.append(field('保存した版を追加',c));
   const details=el('details'),info=stack();info.classList.add('dd-scroll');
   details.append(el('summary','追加する版を確認'),info);
   for(const {record:r} of plan.versions)info.append(el('small',r.name+'　'+revisionLabel(r.number)+'　'+r.comment));
   details.hidden=!plan.versions.length;
   const apply=button('選択した内容を復元',()=>run(apply,async()=>{
    if(!a.checked&&!b.checked&&!c.checked)throw Error('復元する項目を選択してください。');
    check(id);
    const flags={settings:a.checked,print:b.checked,history:c.checked};
    preview.inert=true;save.disabled=choose.disabled=true;
    try{
     const result=await restoreBackup(plan,flags);
     if(alive()){
      preview.replaceChildren(note('復元しました。版を '+result.added+' 件追加しました。'+(result.renumbered?'同じ番号の別の版 '+result.renumbered+' 件には未使用の番号を付けました。':'')+'現在の形状は変わりません。'),
       row(button('版管理を開く',()=>scope.open('history')),button('続けてバックアップ',()=>scope.open('backup'))));
      status(flags.print?'復元した印刷条件を設計に残すときは、ファイルを保存してください。':'復元が完了しました。');
      place.hidden=true;
     }
    }finally{preview.inert=false;save.disabled=choose.disabled=false;}
   }),'primary');
   preview.replaceChildren(card(el('h4','照合済み　'+f.name),
    el('p','追加 '+plan.versions.length+' 版 ／ 同じ版 '+plan.duplicates+' 件は除外'+
     (plan.print?'\n'+plan.print.profile.printer+'　'+plan.print.profile.material+'　ノズル '+plan.print.profile.nozzleDiameter+' mm ／ 印刷記録 '+plan.print.ratings.length+' 件':'')),
    details,options,row(apply,button('やめる',()=>{preview.replaceChildren();status('');}))));
   status('内容を確認してから復元してください。');
   preview.scrollIntoView({block:'nearest'});
  }finally{setBusy(false);}
 });
 place.append(card(el('h4','保存する内容'),row(field('お気に入り・ツールバー・吸着設定',settings),field('印刷条件・校正・印刷記録',print)),
   row(field('設計の版',history),filter),summary,row(save)));
 view.append(heading('バックアップと復元','PCの移行やブラウザーのデータを消す前に、ローカルの設定と保存した版をまとめられます。'),
  note('編集中の形状を残すには、先に「設計の版管理」で保存します。未保存の作業や自動保存は対象外です。'),
  place,row(choose,stop,file),preview,el('small','ZIPには選んだ設計ファイルが含まれます。復元時はデータの照合後に対象を選べます。サーバーへは送信しません。'));
}
