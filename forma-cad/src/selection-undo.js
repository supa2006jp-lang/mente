import {Vector3} from 'three';

const vec=p=>new Vector3(...p);
const empty=()=>({kind:'empty',items:[]});
export function selectionSnapshot(s){
 if(s.point)return {kind:'point',items:[{...s.point}]};
 if(s.bodies.size)return {kind:'body',items:[...s.bodies]};
 if(s.edges.length)return {kind:'edge',items:[...s.edges]};
 if(s.faces.length)return {kind:'face',items:s.faces.map(({bodyId,point,normal,paintSeed,key})=>({bodyId,point,normal,index:paintSeed,key}))};
 return empty();
}
function identity(s){
 const pt=p=>p.map(n=>Math.round(n*1e5)).join(',');
 return s.kind+':'+s.items.map(i=>{
  if(s.kind==='body')return i;
  if(s.kind==='face')return i.key;
  if(s.kind==='point')return [i.bodyId,i.kind,pt(i.point)].join(':');
  return [i.bodyId,i.curve?.key||i.arc?.key||(i.circle?pt(i.circle.center)+'/'+i.circle.radius:[pt(i.a),pt(i.b)].sort().join('/'))].join(':');
 }).join('|');
}
export function restoreHits(saved,meshes,allowed){
 if(saved.kind==='empty')return [];
 const hits=[];
 for(const entry of saved.items){
  const id=saved.kind==='body'?entry:entry.bodyId;
  if(id&&(!meshes.get(id)?.visible||!allowed(id)))return null;
  const mesh=meshes.get(id);
  if(saved.kind==='face'){
   const index=entry.index,geometry=mesh?.geometry;
   if(!geometry||!Number.isInteger(index)||index<0||3*index+2>=(geometry.index||geometry.attributes.position).count)return null;
   hits.push({object:mesh,faceIndex:index,point:vec(entry.point),face:{normal:vec(entry.normal)}});
  }else if(saved.kind==='edge'){
   if(!mesh)return null;
   hits.push({...entry,mesh,point:vec(entry.point),a:vec(entry.a),b:vec(entry.b)});
  }else hits.push(entry);
 }
 return hits;
}

// Selection changes are separate from feature history. Store only lightweight
// references, never geometry clones. A new model revision invalidates all IDs.
export function createSelectionUndo({getState,getFeatures,meshes,allowed,restore,changed}){
 let revision,stack=[],last=null,busy=false;
 function sync(){
  if(busy)return;
  const next=getFeatures();
  if(next!==revision){revision=next;stack=[empty()];last=null;changed(false);}
  const s=getState();
  const stamp=[s.point,s.edges,s.edges.length,s.edges.at(-1),s.faces,s.faces.length,s.bodies,s.bodies.size];
  if(last&&last.every((v,i)=>stamp[i]===v))return;
  last=stamp;
  const item=selectionSnapshot(s);
  if(identity(item)===identity(stack.at(-1)))return;
  if(!item.items.length&&!stack.at(-1)?.items.length)return;
  stack.push(item);
  if(stack.length>33)stack.shift();
  changed(stack.length>1);
 }
 async function back(){
  if(busy)return false;
  sync();
  if(stack.length<2)return false;
  const before=revision;
  busy=true;
  try{
   while(stack.length>1){
    stack.pop();
    const target=stack.at(-1),hits=restoreHits(target,meshes,allowed);
    if(!hits)continue;
    await restore(target.kind,hits);
    return before===getFeatures();
   }
   return false;
  }finally{busy=false;last=null;sync();changed(stack.length>1);}
 }
 return {sync,back,get available(){return stack.length>1&&!busy;}};
}
