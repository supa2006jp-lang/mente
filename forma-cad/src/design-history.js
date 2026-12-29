import {el,button,row,stack,card,select,field,note,heading,input} from './design-controls.js';
import {activeRevision,versions,recordRevision,revisionLabel,revisionName} from './design-revisions.js';

export function installDesignHistory(desk){
 desk.register('history','設計の版管理',async({api,view,run,alive,status,close})=>{
  const caption=heading('設計の版管理','コメントと一緒に現在の設計を保存します。過去の版を開いて修正すると、その版から新しい案を作れます。');
  const comment=input('text','',{placeholder:'例　ふたのすき間を0.3 mmに変更',maxLength:180,className:'dd-grow'});
  comment.setAttribute('aria-label','版のコメント');
  const save=button('現在の版を保存',()=>run(save,async()=>{
   status('設計とプレビューを保存中…');
   const item=await recordRevision(api,comment.value,alive);
   if(!alive())return;
   comment.value='';await refresh(item.project);
   status(revisionLabel(item.number)+' を保存しました。通常のファイル保存も行ってください。');
  }),'primary');
  save.disabled=!api.features().length;
  if(save.disabled)comment.placeholder='スケッチか部品を作ると保存できます';
  comment.disabled=save.disabled;
  comment.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)save.click();};
  const area=stack();
  view.append(caption,row(comment,save),el('small','版はこのブラウザー内に保存されます。サイトのデータを消す前に必要な版をダウンロードしてください。'),area);
  async function refresh(project){
   const entries=await versions.list();
   if(!alive())return;
   if(!entries.length){
    area.replaceChildren(card(el('h4','はじめての版を保存する'),
     el('p','試作の前に、今の形を R01 として残せます。寸法や変更内容をコメントに書いて「現在の版を保存」を押します。'),
     note('次に保存すると R02 になります。「現在と比較」で変更箇所を見比べたり、「開いて分岐」で元の版から別の形を試したりできます。')));
    return;
   }
   const names=new Map();
   for(const entry of entries)if(!names.has(entry.project))names.set(entry.project,entry.name+' ／ '+new Date(entry.time).toLocaleString('ja-JP')+' ／ '+entry.project.slice(0,5));
   const filter=select([['','すべての設計'],...names],project||''),list=stack();
   area.replaceChildren(field('表示する設計',filter),list);
   const byId=new Map(entries.map(e=>[e.id,e]));
   const render=()=>{
    list.replaceChildren();
    for(const entry of entries.filter(item=>!filter.value||filter.value===item.project)){
     const parent=byId.get(entry.parent),label=revisionLabel(entry.number),name=revisionName(entry.name,entry.number)+'.forma.json';
     const read=async()=>{
      const blob=await versions.read(entry.id);
      if(!blob)throw Error('保存した設計が見つかりません。');
      if(!alive())throw Error('読み込みを中止しました。');
      return blob;
     };
     const restore=button('開いて分岐',()=>run(restore,async()=>{
      const blob=await read();
      await api.openDocument(blob,name,alive,blob.size);
      close();
     }));
     const compare=button('現在と比較',()=>run(compare,async()=>{await api.compare(await read(),label,alive);}));
     compare.disabled=!api.features().length;
     const download=button('ファイル保存',()=>run(download,async()=>api.download(await read(),name,'application/json')));
     const lineage=parent?' ← '+revisionLabel(parent.number):entry.parent?'（元の版は別の環境）':'';
     const heading=el('h4',label+lineage+(entry.id===activeRevision()?.id?'　編集中の基準':''),'dd-grow');
     const details=stack(row(heading,el('small',new Date(entry.time).toLocaleString('ja-JP'))),
      el('strong',entry.comment||entry.name),el('small',entry.name+' ・ '+entry.count+'工程 ・ '+Math.ceil(entry.bytes/1024)+' KB'),
      row(compare,button('差分・交換',()=>desk.open('exchange',{id:entry.id})),button('部品だけ戻す',()=>desk.open('workshop',{tool:'restore',id:entry.id})),restore,download));
     const record=card(details);
     if(entry.image?.startsWith('data:image/jpeg;base64,')){
      const image=el('img');image.alt=label+' の保存時の形状';image.loading='lazy';image.src=entry.image;
      record.classList.add('dd-revision');record.prepend(image);
     }
     list.append(record);
    }
   };
   filter.onchange=render;render();
  }
  await refresh(activeRevision()?.project);
 });
}
