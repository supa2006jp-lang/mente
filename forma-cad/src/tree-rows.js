// Native row virtualization keeps keyboard traversal, drag targets, browser
// find and history search intact. The browser remembers actual row sizes and
// draws a buffer ahead of scrolling in both directions. Small lists stay cheap.
export function installTreeRendering(doc){
 const style=doc.createElement('style');
 style.textContent=`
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
