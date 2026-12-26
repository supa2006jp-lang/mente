import {createSelectionProbe,pickRadii} from './selection-probe.js';
import {createSelectionView,lensZoom} from './selection-assist-view.js';
import {selectionControls} from './selection-assist-controls.js';
import {createSelectionUndo} from './selection-undo.js';
import {edgeWire} from './solid-edge-loop.js';
import {edgeRoutes} from './selection-edge-groups.js';
import {edgeCandidateKey} from './selection-candidates.js';

const editable=e=>e.isComposing||e.target?.closest?.('input,select,textarea,[contenteditable=true]');
const heldMode=key=>({KeyF:'face',KeyG:'edge'})[key];
const consume=e=>{e.preventDefault();e.stopImmediatePropagation();};

export function installSelectionAssist(api){
 const {host,canvas,ready,getMode,getFeatures,choose,notify,render,meshes}=api;
 const view=createSelectionView(api),probe=createSelectionProbe(api);
 let held='',pin=false,deepKey=false,pointer=null,press=null,lens=false,path=null,revision;
 let index=0,options=[],lastMode=null,frame=null,shown=null,originalPose=null;
 const depth=()=>pin||deepKey;
 const temporary=()=>path?'edge':heldMode(held);
 const mode=()=>temporary()||getMode();
 const ui=selectionControls({host,onChange:()=>refresh(),onThrough:()=>{
  if(!ready()){notify('立体の選択に戻ってからお使いください');return;}
  endPath();pin=!pin;index=0;api.closeCandidates();refresh();
 },onUndo:()=>void back()});
 const history=createSelectionUndo({...api,changed:ui.setUndo});
 const radii=()=>pickRadii(ui.sensitivity,lens?lensZoom:1);
 function status(){
  const type=temporary(),deep=depth();
  const text=lens?'5倍ルーペ　左ボタンを離して選択　Esc で中止':
   path?'つながった終点の辺をクリック'+(path.routes.length>1?'　Tab で経路を切替 '+(index+1)+'/'+path.routes.length:'')+'　Esc で中止':
   deep?'奥を選択'+(options.length>1?'　Tab で切替 '+(index+1)+'/'+options.length:'')+'　Esc で中止':
   type?(type==='face'?'面だけ　F':'辺だけ　G')+' を離すと元に戻ります':'';
  const mark=text+type+deep;
  if(shown!==mark){shown=mark;ui.status(text,type,deep);}
  view.through(deep);
 }
 function clear(){
  view.remove();api.markEdge(null);options=[];
  if(path){api.pathPreview(null);path.routes=[];path.key=null;}
 }
 function endPath(){
  if(!path)return;
  api.pathPreview(null);path=null;index=0;delete host.dataset.pickPath;
 }
 function stopPress(){
  if(press)clearTimeout(press.timer);
  press=null;
  if(lens){lens=false;view.closeLens();}
  if(frame!==null){cancelAnimationFrame(frame);frame=null;}
 }
 function reset(){
  const active=held||pin||deepKey||lens||path;
  stopPress();endPath();held='';pin=deepKey=false;index=0;
  if(active)api.cancelBox();
  clear();status();render();
 }
 async function back(){
  if(!ready())return;
  reset();api.closeCandidates();
  try{
   if(await history.back())notify('選択を1つ戻しました');
   else notify('戻せる選択はありません');
  }catch(error){notify(error.message);}
 }
 function route(hit){
  const key=hit&&edgeCandidateKey(hit);
  if(path.key!==key){
   path.key=key;index=0;
   path.routes=hit?edgeRoutes(path.mesh,path.start,hit,path.graph):[];
  }
  if(index>=path.routes.length)index=0;
  const choice=path.routes[index];
  api.pathPreview(choice);
  return choice;
 }
 function update(e,cycle=false){
  if(!ready()){reset();return null;}
  pointer=e;
  const pos=lens?view.lensPosition(e):e,selected=mode(),deep=depth();
  if(!cycle&&!path&&(lastMode!==selected||!deep||!options.length))index=0;
  lastMode=selected;
  options=probe(pos,{mode:selected,radii:radii(),through:deep,bodyId:path?.id,add:e.ctrlKey||e.metaKey});
  if(!path&&index>=options.length)index=0;
  const current=options[path?0:index];
  if(path)route(current?.hit);
  api.markEdge(current?.kind==='edge'?current.hit:null);
  view.show(current,deep);
  status();
  if(lens)view.drawLens(pos);
  return current;
 }
 function refresh(){
  status();
  if(pointer&&ready())update(pointer,true);
  else render();
 }
 function cycle(step){
  const count=path?path.routes.length:options.length;
  if(count>1&&pointer){
   index=(index+step+count)%count;
   if(path){api.pathPreview(path.routes[index]);status();}
   else refresh();
  }
 }
 function startPath(ctx){
  if(!ready()||ctx.history!==getFeatures()||ctx.edges.length!==1)return;
  reset();api.closeCandidates();
  const id=ctx.ids[0],mesh=meshes.get(id);
  if(!mesh?.visible)return;
  path={id,mesh,ctx,start:ctx.edges[0],graph:edgeWire(mesh),routes:[],key:null};
  host.dataset.pickPath='true';status();render();
 }
 function commit(current,event,zoomed=false){
  if(path){
   const choice=path.routes[index];
   if(!choice){notify('同じ部品で、始点からつながる別の辺を選んでください');return;}
   const ctx=path.ctx;
   endPath();clear();status();api.commitPath(ctx,choice.hits);
   return;
  }
  const deep=depth();
  if(!current){
   if(deep)notify('ここには奥の候補がありません。別の位置を選ぶか、Escで中止できます。');
   else if(mode()==='point')notify('頂点、辺の中点、面の中心に近づけてください');
   else if(zoomed)notify('ルーペ内に選択できる対象がありません');
   return;
  }
  pin=false;index=0;
  clear();status();api.closeCandidates();
  Promise.resolve(choose(current,!!(event.ctrlKey||event.metaKey||event.shiftKey))).catch(error=>notify(error.message));
 }
 function click(e){
  if(!ready()||(!path&&!depth()&&!held&&getMode()!=='point'))return false;
  const candidate=update(e,true);
  commit(candidate,e);
  return true;
 }
 function hover(e){
  if(!ready()){view.remove();return false;}
  if(lens)return true;
  if(!pointer||Math.hypot(e.clientX-pointer.clientX,e.clientY-pointer.clientY)>2)index=0;
  if(!temporary()&&!depth()&&api.overSketch(e)){pointer=e;clear();return true;}
  update(e);return true;
 }
 // Keep standard model clicks in the primary handler so the candidate list,
 // sketch choices, hole editing and Ctrl selections remain available.
 function vertexAt(e,edge){
  if(edge.circle||edge.distance>radii().auto||!ready()||getMode()!=='auto'||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return false;
  const c=probe(e,{mode:'auto',radii:radii()})[0];
  if(c?.kind!=='point')return false;
  choose(c,false);return true;
 }
 function start(e){
  if(e.button!==0||e.altKey||e.shiftKey||e.ctrlKey||e.metaKey||e.pointerType==='touch'||!ready()||path)return;
  stopPress();
  const anchor={clientX:e.clientX,clientY:e.clientY},id=e.pointerId;
  press={anchor,id,timer:setTimeout(()=>{
   if(!press||!ready()||!meshes.size||revision!==getFeatures())return;
   if(!probe(anchor,{mode:mode(),radii:radii(),through:depth()}).length)return;
   api.cancelBox();api.closeCandidates();
   try{
    if(!view.openLens(anchor))return;
    lens=true;pointer=anchor;index=0;
    if(!canvas.hasPointerCapture(id))canvas.setPointerCapture(id);
    update(anchor);
   }catch(error){reset();notify('ルーペを表示できませんでした。'+error.message);}
  },430)};
 }
 function drag(e){
  if(!press||e.pointerId!==press.id)return;
  if(!lens){
   if(Math.hypot(e.clientX-press.anchor.clientX,e.clientY-press.anchor.clientY)>4)stopPress();
   return;
  }
  consume(e);pointer=e;
  if(frame===null)frame=requestAnimationFrame(()=>{
   frame=null;
   if(lens)update(pointer);
  });
 }
 function end(e){
  if(!press||e.pointerId!==press.id)return;
  if(!lens){stopPress();return;}
  consume(e);
  if(e.type!=='pointerup'||e.button!==0||!ready()){reset();return;}
  const selected=update(e,true);
  stopPress();api.cancelBox();status();commit(selected,e,true);
 }
 canvas.addEventListener('pointerdown',start,{capture:true});
 window.addEventListener('pointermove',drag,{capture:true});
 for(const name of ['pointerup','pointercancel'])window.addEventListener(name,end,{capture:true});
 canvas.addEventListener('pointerleave',()=>{
  if(!lens){pointer=null;index=0;clear();status();}
 });
 canvas.addEventListener('wheel',e=>{
  if((depth()||path)&&ready()){consume(e);cycle(e.deltaY<0?-1:1);return;}
  if(lens){consume(e);return;}
  stopPress();clear();
 },{capture:true,passive:false});
 window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||editable(e))return;
  if(e.key==='Escape'&&(press||held||depth()||path)){consume(e);reset();return;}
  if(!ready()||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Tab'&&(depth()||path)){consume(e);cycle(e.shiftKey?-1:1);return;}
  if(e.repeat||e.shiftKey)return;
  if(e.key==='Backspace'&&!lens){consume(e);void back();return;}
  if(lens||path||(!heldMode(e.code)&&e.code!=='KeyH'))return;
  consume(e);api.closeCandidates();
  if(e.code==='KeyH')deepKey=true;else held=e.code;
  index=0;refresh();
 },{capture:true});
 window.addEventListener('keyup',e=>{
  if(e.code===held&&held)held='';
  else if(e.code==='KeyH'&&deepKey)deepKey=false;
  else return;
  index=0;refresh();
 },{capture:true});
 window.addEventListener('blur',()=>{pointer=null;reset();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){pointer=null;reset();}});
 function sync(){
  const model=getFeatures();
  if(revision!==model){
   revision=model;pointer=null;reset();
  }
  if(!ready()){
   if(press||held||depth()||path||host.dataset.pickPreview)reset();
   return;
  }
  if(path&&(!path.mesh.visible||api.getState().edges[0]!==path.start||!api.allowed(path.id)))reset();
  history.sync();
  const pose=api.camera.matrixWorld.elements;
  if(originalPose&&pose.some((v,i)=>v!==originalPose[i])&&!lens){
   if(host.dataset.pickPreview)clear();
   pointer=null;
  }
  if(!originalPose||pose.some((v,i)=>v!==originalPose[i]))originalPose=pose.slice();
 }
 return {sync,hover,click,vertexAt,startPath,reset,radii,mode,withDepth:view.withDepth,
  get active(){return !!(held||depth()||path||lens);}};
}
