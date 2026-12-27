import {syncChildren,connectTreeRows,decorateTreeRow} from './tree-rows.js';
import {getPartSettings,exportIncluded,selectionLocked} from './workflow-state.js';
import {updatePartSettings} from './part-settings.js';
import {featureEnabled} from './feature-switches.js';
const button=(text,title,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.title=title;b.setAttribute('aria-label',title);b.onclick=e=>{e.preventDefault();e.stopPropagation();fn();};return b;};
export function installPartTree(api){
 const bodies=document.querySelector('#bodies'),sketches=document.querySelector('#sketches');if(!bodies||!sketches)return;
 const style=document.createElement('style');style.textContent='.part-tree-folder{border-left:2px solid #8da8b7;margin:5px 0;padding-left:4px}.part-tree-folder>summary{display:flex;align-items:center;flex-wrap:wrap;gap:3px;cursor:pointer;font-size:12px;padding:4px 0}.part-tree-folder>summary:before{content:"▸"}.part-tree-folder[open]>summary:before{content:"▾"}.part-tree-folder>summary>span{flex:1;min-width:60px;overflow-wrap:anywhere}.part-tree-folder button,.part-tree-tools button,.tree-row .part-tree-control{padding:2px 4px;font-size:11px;min-width:0}.part-tree-folder[data-drop=true]{outline:2px solid #269eb4}.part-tree-tools{display:flex;gap:4px;flex-wrap:wrap;margin:4px 0}.part-tree-folder .tree-row{flex-wrap:wrap}.part-tree-folder .tree-row>.row-label{min-width:80px}.part-tree-control[aria-pressed=true]{background:#cdebf3;color:#123b49}';document.head.append(style);
 const expanded=new Map();let queued=false,dragKeys=[];
 const guard=fn=>{if(!api.ready()){api.notify('編集中の操作を終了してください。');return;}try{fn();}catch(e){api.notify(e.message);}};
 function settings(keys,action,value){guard(()=>api.setParts(updatePartSettings(getPartSettings(),keys,action,value)));}
 function move(keys,id){settings(keys,'move',id);}
 function folderKeys(id){const all=api.visibilityEntries().map(e=>e.key),parts=getPartSettings();return id?all.filter(k=>parts.folders.find(f=>f.id===id)?.entries.includes(k)):all.filter(k=>!parts.folders.some(f=>f.entries.includes(k)));}
 const controls=new WeakMap(),folders=new Map();
 const requested=new Map(),visibility=new Map();let toolbar;
 function visibilityButton(id,name,shown){
  return button(shown?'隠す':'表示',name+'全体を'+(shown?'非表示':'表示'),()=>guard(()=>api.setVisibility(folderKeys(id),shown)));
 }
 function updateVisibility({id,hidden}){
  const key='body:'+id,group=visibility.get(key);
  if(!group)return;
  const before=!!group.shown.size;
  if(hidden)group.shown.delete(key);else group.shown.add(key);
  const after=!!group.shown.size;
  if(before===after)return;
  for(const kind of ['body','sketch']){
   const folder=folders.get(kind+':'+group.id);
   if(!folder)continue;
   folder.summary.querySelector('button').replaceWith(visibilityButton(group.id,group.name,after));
   folder.state=null;
  }
 }
 function draw(){
  queued=false;observer.disconnect();
  try{
   const parts=getPartSettings(),entries=new Map(api.visibilityEntries().map(e=>[e.key,e]));
   const owners=new Map();
   for(const folder of parts.folders)for(const key of folder.entries)owners.set(key,folder.id);
   const members=new Map();
   for(const key of entries.keys()){
    const fid=owners.get(key)||'';
    if(!members.has(fid))members.set(fid,[]);
    members.get(fid).push(key);
   }
   visibility.clear();
   for(const f of [...parts.folders,{id:'',name:'未分類'}]){
    const keys=members.get(f.id)||[],group={id:f.id,name:f.name,shown:new Set(keys.filter(key=>!entries.get(key).hidden))};
    for(const key of keys)visibility.set(key,group);
   }
   const live=new Set();
   for(const [root,kind]of [[bodies,'body'],[sketches,'sketch']]){
    const all=requested.get(root)||[...root.querySelectorAll(kind==='body'?'[data-body-id]':'[data-sketch-group],[data-sketch-member-of],[data-surface-projection]')];
    const curves=[],sketchChildren=new Map(),rows=[];
    for(const item of all){
     const id=item.dataset.sketchMemberOf;
     if(id){
      if(!sketchChildren.has(id))sketchChildren.set(id,[]);
      sketchChildren.get(id).push(item);
     }else if(item.dataset.surfaceProjection)curves.push(item);
     else if(item.classList.contains('tree-row'))rows.push(item);
    }
    if(!featureEnabled('partFolders')){
     for(const row of rows)if(controls.delete(row)){
      row.removeAttribute('data-part-key');row.draggable=false;row.ondragstart=row.ondragend=null;
      decorateTreeRow(row,null);
     }
     syncChildren(root,all);continue;
    }
    const desired=[...curves],containers=new Map();
    if(kind==='body'){
     if(!toolbar){
    const tools=document.createElement('div');tools.className='part-tree-tools';
    tools.append(button('＋フォルダー','左の一覧にフォルダーを作成',()=>guard(()=>{const name=prompt('フォルダー名');if(!name?.trim())return;const p=getPartSettings();if(p.folders.length>=100)throw Error('フォルダーは100個までです。');p.folders.push({id:crypto.randomUUID(),name:name.trim().slice(0,60),entries:[]});api.setParts(p);})),button('一括整理','選んでまとめて整理する',()=>document.querySelector('#batch-visibility-open')?.click()));toolbar=tools;
     }
     desired.push(toolbar);
    }
    for(const f of [...parts.folders,{id:'',name:'未分類'}]){
     const token=kind+':'+f.id;
     live.add(token);
     let folder=folders.get(token);
     if(!folder){
    const d=document.createElement('details');d.className='part-tree-folder';d.dataset.folderId=f.id;d.dataset.kind=kind;d.open=expanded.get(kind+f.id)!==false;d.ontoggle=()=>expanded.set(kind+f.id,d.open);
    d.ondragover=e=>{if(!dragKeys.length)return;e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move';d.dataset.drop='true';};
    d.ondragleave=e=>{if(!d.contains(e.relatedTarget))delete d.dataset.drop;};
    d.ondrop=e=>{e.preventDefault();e.stopPropagation();delete d.dataset.drop;if(dragKeys.length)move(dragKeys,f.id||null);dragKeys=[];};
      folder={d};folders.set(token,folder);
     }
     const {d}=folder;
    const keys=members.get(f.id)||[],available=keys.map(k=>entries.get(k)).filter(Boolean),hasVisible=available.some(e=>!e.hidden),locked=keys.length>0&&keys.every(selectionLocked),ids=keys.filter(k=>k.startsWith('body:')),included=ids.some(k=>exportIncluded(k.slice(5)));
     const state=JSON.stringify([f.name,!!keys.length,hasVisible,locked,included]);
     if(state!==folder.state){
    const summary=document.createElement('summary'),title=document.createElement('span');title.textContent=f.name;summary.append(title);
    for(const b of [visibilityButton(f.id,f.name,hasVisible),button(locked?'解除':'鍵',f.name+'全体の選択ロックを'+(locked?'解除':'設定'),()=>settings(folderKeys(f.id),'lock',!locked)),button(included?'出力✓':'出力−',f.name+'全体の出力を'+(included?'除外':'含める'),()=>settings(folderKeys(f.id),'export',!included))]){b.disabled=!keys.length;summary.append(b);}
      folder.summary=summary;folder.state=state;
     }
     desired.push(d);containers.set(f.id,{d,items:[folder.summary]});
    }
    for(const row of rows){
     const key=kind+':'+(kind==='body'?row.dataset.bodyId:row.dataset.sketchGroup);
     const items=containers.get(owners.get(key)||'').items;items.push(row);
     if(kind==='sketch'&&sketchChildren.has(row.dataset.sketchGroup))items.push(...sketchChildren.get(row.dataset.sketchGroup));
     const state=JSON.stringify([key,entries.get(key)?.name,selectionLocked(key),kind==='body'&&exportIncluded(key.slice(5)),
      featureEnabled('independentExport'),featureEnabled('selectionLocks'),row.dataset.pendingSketch]);
     if(controls.get(row)===state)continue;
     controls.set(row,state);
    row.dataset.partKey=key;row.draggable=!row.dataset.pendingSketch;row.ondragstart=e=>{const chosen=api.selectedVisibilityKeys();dragKeys=chosen.includes(key)?chosen:[key];e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',key);};row.ondragend=()=>{dragKeys=[];for(const el of document.querySelectorAll('.part-tree-folder[data-drop]'))delete el.dataset.drop;};
    const name=entries.get(key)?.name;
    decorateTreeRow(row,name===undefined?null:()=>{
     if(featureEnabled('selectionLocks')){const locked=selectionLocked(key),b=button(locked?'鍵✓':'鍵',name+'の選択ロック',()=>settings([key],'lock',!locked));b.className='part-tree-control';b.setAttribute('aria-pressed',String(locked));row.append(b);}
     if(kind==='body'&&featureEnabled('independentExport')){const included=exportIncluded(key.slice(5)),b=button(included?'出力✓':'出力−',name+'の出力対象',()=>settings([key],'export',!included));b.className='part-tree-control';b.setAttribute('aria-pressed',String(included));row.append(b);}
    });
    }
    for(const {d,items} of containers.values())syncChildren(d,items);
    syncChildren(root,desired);
   }
   for(const key of folders.keys())if(!live.has(key))folders.delete(key);
  }finally{observer.observe(bodies,{childList:true});observer.observe(sketches,{childList:true});}
 }
 const schedule=()=>{if(!queued){queued=true;queueMicrotask(draw);}},observer=new MutationObserver(schedule);
 for(const root of [bodies,sketches])connectTreeRows(root,rows=>{requested.set(root,rows);draw();});
 window.addEventListener('forma-workflow-settings',event=>{
  if(event.detail?.visibility)updateVisibility(event.detail.visibility);
  else schedule();
 });window.addEventListener('forma-workflow-restored',()=>{expanded.clear();folders.clear();schedule();});draw();
}
