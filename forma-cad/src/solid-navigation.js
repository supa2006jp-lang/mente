import {Vector3} from 'three';
import {projectedBounds} from './panel-placement.js';
import {selectionCandidates} from './selection-candidates.js';

const pointKinds=['vertex','midpoint','faceCenter'];
export const targetKind=k=>pointKinds.includes(k)?'point':k==='surface'||k==='plane'?'face':k;

export function pickOptions(candidates,id){
 const result=new Map();
 for(const k of ['body','face','edge',...pointKinds]){
  const hit=candidates.find(c=>c.bodyId===id&&c.kind===k);
  if(hit&&!result.has(targetKind(k)))result.set(targetKind(k),hit);
 }
 return result;
}

// Keep alternatives from one ray. A later click in the tree, different
// document or other body must never use the old ray to change selection.
export function createSelectionSwitch({project,choose,highlight}){
 let pick=null;
 function remember(ray){
  pick=ray?{...ray,keys:new Set()}:null;
 }
 function options(ctx){
  if(!pick||ctx.history!==pick.history||ctx.ids.length!==1||ctx.size>1||!ctx.point)return;
  const id=ctx.ids[0],mesh=ctx.meshes.get(id);
  if(!mesh?.visible||!ctx.available.includes(id))return;
  if(!pick.keys.has(ctx.key)){
   if(pick.keys.size&&!pick.switching)return;
   const pos=project(new Vector3(...ctx.point));
   if(!pick.switching&&Math.hypot(pos.x-pick.x,pos.y-pick.y)>16)return;
   if(pick.id&&pick.id!==id)return;
   pick.id=id;pick.keys.add(ctx.key);
  }
  if(!pick.choices){
   const {hits,edges,vertices,midpoints}=pick;
   const all=selectionCandidates(hits.filter(h=>h.object===mesh),edges.filter(h=>h.mesh===mesh),
    {mode:'auto',features:ctx.history,vertices:vertices.filter(h=>h.mesh===mesh),midpoints:midpoints.filter(h=>h.mesh===mesh)});
   pick.choices=pickOptions(all,id);
  }
  const ref=pick;
  if(ref.choices.size<2)return;
  return {choices:ref.choices,highlight,async change(c){
   if(ref!==pick)return;
   highlight(null);ref.switching=true;
   try{await choose(c);}
   finally{ref.switching=false;}
  }};
 }
 async function selectWall(hit){
  remember(null);
  await choose({kind:'face',bodyId:hit.object.userData.bodyId,hit});
 }
 return {remember,options,selectWall};
}

export function dockRight(x,width,panelWidth,gap=28){
 return x<panelWidth+gap&&width-x>panelWidth+gap;
}

// Switch sides only if the pick would be covered. Never relocate while a
// number is being typed or the user is holding a manually positioned menu.
export function solidDock({host,panel,nav,meshes,camera,project}){
 let previous=null,lastWidth=0,auto=false,manual=false,override=false,blockedBottom;
 const button=nav?.querySelector('#viewport-navigation-toggle');
 const fold=()=>nav?.hasAttribute('data-collapsed');
 button?.addEventListener('click',event=>{
  if(event.isTrusted){manual=fold();override=!manual;auto=false;lastWidth=0;}
 });
 function update(ctx){
  const mode=host.dataset.solidMode||'',current=ctx?.key||mode||null;
  if(!current){
   if(auto&&fold())button?.click();
   auto=override=false;previous=null;delete panel.dataset.solidDock;return;
  }
  const w=host.clientWidth,h=host.clientHeight;
  const focus=ctx?.point&&project(new Vector3(...ctx.point));
  const signature=[w,h,panel.offsetWidth,Math.round(focus?.x||0),Math.round(focus?.y||0),Math.round(camera.zoom*100),mode].join('/');
  if(previous===current&&lastWidth===signature)return;
  if(previous!==current)override=false;
  previous=current;lastWidth=signature;
  if(ctx&&!panel.contains(panel.ownerDocument.activeElement)){
   const parent=(panel.offsetParent||host).getBoundingClientRect(),bounds=host.getBoundingClientRect();
   const edge=focus?focus.x+bounds.left-parent.left:null;
   if(edge!==null&&dockRight(edge,parent.width,panel.offsetWidth)&&panel.dataset.panelPosition!=='manual')
    panel.dataset.solidDock='right';
   else delete panel.dataset.solidDock;
  }
  if(!button||manual||override||fold()&&!auto)return;
  if(!fold())blockedBottom=host.getBoundingClientRect().bottom-nav.getBoundingClientRect().top;
  const bottom=h-(blockedBottom||0)-12;
  const list=mode?[...meshes.keys()]:ctx?.ids||[];
  const blocks=focus&&focus.y>=bottom||list.some(id=>{
   const box=projectedBounds(meshes.get(id),camera,w,h);
   return box&&box.bottom>=bottom;
  });
  if(blocks&&!fold()){auto=true;button.click();}
  else if(!blocks&&auto&&fold()){auto=false;button.click();}
 }
 // When the camera fits the selected body the automatically collapsed
 // toolbar may reopen. Reserve its expanded height in the fitted view.
 return {update,get expandedBottom(){return auto&&fold()?blockedBottom||0:0;}};
}

const setting='forma.solid.continue.v1';
export function createSolidContinuation({history,restore,ready,available}){
 let enabled=true,pending=null,waiting=null,latestRevision=null;
 try{enabled=localStorage.getItem(setting)!=='off';}catch{}
 function remember(ids){
  pending=enabled&&ids?.length?{ids:[...ids],before:history()}:null;
 }
 function committed(before,record){
  const plan=pending;pending=waiting=null;
  const after=history();
  latestRevision=record&&Array.isArray(before)&&after.length>before.length&&
   !before.some(f=>f.id===after.at(-1)?.id)?new WeakSet([after]):null;
  if(!record||!plan||plan.before!==before||!enabled)return;
  resume(plan.ids);
 }
 function resume(ids){
  if(!enabled||!ids?.length)return;
  waiting={ids,revision:history()};
  requestAnimationFrame(update);
 }
 function update(){
  if(!waiting)return;
  if(!enabled||history()!==waiting.revision){waiting=null;return;}
  if(!ready())return;
  const ids=waiting.ids.filter(available);waiting=null;
  if(ids.length)restore(ids);
 }
 function cancel(){pending=waiting=null;}
 return {remember,committed,cancel,update,resume,
  latest:revision=>latestRevision?.has(revision)&&revision===history()?revision.at(-1):null,
  get enabled(){return enabled;},set enabled(on){
  enabled=on;if(!on)cancel();
  try{localStorage.setItem(setting,on?'on':'off');}catch{}
 }};
}
