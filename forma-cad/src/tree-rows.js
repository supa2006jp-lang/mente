// Native row virtualization keeps keyboard traversal, drag targets, browser
// find and history search intact. The browser remembers actual row sizes and
// draws a buffer ahead of scrolling in both directions. Small lists stay cheap.
export function installTreeRendering(doc){
 const style=doc.createElement('style');
 style.textContent=`
 #bodies .tree-row[data-placeholder]{box-sizing:border-box;height:var(--body-placeholder-height,78px);overflow:hidden}
 #bodies .tree-row[data-placeholder]>.row-label{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 @supports (content-visibility:auto) and (contain-intrinsic-size:auto 32px){
  @media screen{
   #bodies[data-windowed] .tree-row[data-body-id],
   #features[data-windowed] .tree-row[data-history-feature],
   #history-organizer-list[data-windowed] > * {
    content-visibility:auto;
    contain-intrinsic-block-size:auto 26px;
   }
   #features[data-windowed] .tree-row[data-history-feature] {
    contain-intrinsic-inline-size:auto 115px;
    contain-intrinsic-block-size:auto 35px;
   }
  }
 }`;
 doc.head.append(style);
}
export function windowTreeRows(root,count){
 root.toggleAttribute('data-windowed',count>=40);
}

// Keep a searchable name and a tab stop for each body. Only the rows near the
// scrollport need the full editor, SVG eye, lock and export controls.
const decorators=new WeakMap();
export function decorateTreeRow(row,decorate){
 for(const el of row.querySelectorAll('.part-tree-control'))el.remove();
 if(!decorate){decorators.delete(row);return;}
 decorators.set(row,decorate);
 if(!row.hasAttribute('data-placeholder'))decorate();
}

export function createBodyRowWindow(root){
 const entries=new WeakMap(),panel=root.closest('.tree-panel');
 const sizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(records=>{
  for(const record of records){
   const entry=entries.get(record.target),height=record.borderBoxSize?.[0]?.blockSize;
   if(!entry?.eye||!height||height<25)continue;
   entry.height=height;
   if(!estimated&&entry.simple){
    estimated=height;root.style.setProperty('--body-placeholder-height',height+'px');
   }
  }
 }):null;
 let estimated=0,dragged;
 const watcher=panel&&typeof IntersectionObserver==='function'?new IntersectionObserver(records=>{
  for(const record of records){
   const entry=entries.get(record.target);
   if(!entry?.watching)continue;
   entry.near=record.isIntersecting;
   if(entry.near)mount(entry);
   else park(entry);
  }
 },{root:panel,rootMargin:'320px 0px'}):null;
 function mount(entry){
  if(!entry||entry.eye)return;
  const {row}=entry;
  row.removeAttribute('data-placeholder');
  row.style.removeProperty('height');
  row.replaceChildren();
  Object.assign(entry,entry.make(row));
  decorators.get(row)?.();
  sizeObserver?.observe(row);
 }
 function park(entry){
  if(!entry?.watching||entry.near||entry.row===dragged)return;
  const {row}=entry;
  if(row.hasAttribute('data-placeholder')||row.contains(document.activeElement))return;
  sizeObserver?.unobserve(row);
  row.dataset.placeholder='';
  if(entry.height)row.style.height=entry.height+'px';
  const title=document.createElement('span');
  title.className='row-label';title.tabIndex=0;title.setAttribute('role','button');title.textContent=entry.title;
  row.replaceChildren(title);
  entry.eye=entry.isolate=null;
 }
 function owner(target){return entries.get(target.closest?.('[data-body-id]'));}
 root.addEventListener('focusin',event=>{
  const entry=owner(event.target);
  if(!entry||entry.eye)return;
  mount(entry);
  entry.row.querySelector('.row-label')?.focus();
 });
 root.addEventListener('click',event=>{
  const entry=owner(event.target);
  if(!entry||entry.eye)return;
  mount(entry);
  entry.row.querySelector('.row-label')?.dispatchEvent(new MouseEvent('click',{bubbles:true,ctrlKey:event.ctrlKey,metaKey:event.metaKey}));
 });
 root.addEventListener('focusout',event=>{
  const entry=owner(event.target);
  if(entry?.watching&&!entry.near)queueMicrotask(()=>park(entry));
 });
 root.addEventListener('dragstart',event=>{dragged=owner(event.target)?.row;},true);
 root.addEventListener('dragend',()=>{const entry=entries.get(dragged);dragged=null;park(entry);},true);
 function forget(entry){
  if(!entry)return;
  if(entry.watching)watcher.unobserve(entry.row);
  entry.watching=false;
  sizeObserver?.unobserve(entry.row);
  entries.delete(entry.row);
  if(dragged===entry.row)dragged=null;
 }
 return {
  create(id,title,mesh,make,simple){
   const row=document.createElement('div');row.className='tree-row';row.dataset.bodyId=id;
   const entry={row,title,mesh,make,simple,near:false,watching:false};entries.set(row,entry);
   return entry;
  },
  sync(entry,total,index){
   if(watcher&&total>=64){
    if(entry.watching)return;
    entry.watching=true;
    // The first screen must be operable before the observer's first callback.
    if(index<12)mount(entry);else park(entry);
    watcher.observe(entry.row);
   }else{
    if(entry.watching){watcher.unobserve(entry.row);entry.watching=false;entry.near=false;}
    mount(entry);sizeObserver?.unobserve(entry.row);
   }
  },
  ensure(entry){
   mount(entry);
   // A canvas action can address an off-screen row without scrolling to it.
   if(entry?.watching&&!entry.near)queueMicrotask(()=>park(entry));
   return entry?.row;
  },
  forget
 };
}

// Reconcile by node identity. Keep focus, expanded groups and scroll positions
// in place when only one row, or one of its controls, changes.
export function syncChildren(root,desired){
 const keep=new Set(desired);
 for(const node of [...root.childNodes])if(!keep.has(node))node.remove();
 let current=root.firstChild;
 for(const node of desired){
  if(current!==node)root.insertBefore(node,current);
  else current=current.nextSibling;
 }
}

const listeners=new WeakMap(),latest=new WeakMap();
export function connectTreeRows(root,update){
 listeners.set(root,update);
 const rows=latest.get(root);
 if(rows)update(rows);
}
export function setTreeRows(root,rows){
 const old=latest.get(root);
 if(old&&old.length===rows.length&&rows.every((row,i)=>row===old[i]))return;
 latest.set(root,rows);
 const update=listeners.get(root);
 if(update)update(rows);else syncChildren(root,rows);
}
export function forgetTreeRow(root,row){
 const rows=latest.get(root);
 if(rows?.includes(row))setTreeRows(root,rows.filter(item=>item!==row));
 else row.remove();
}
