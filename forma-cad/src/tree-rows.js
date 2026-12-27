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
