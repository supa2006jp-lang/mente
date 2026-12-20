import * as THREE from 'three';
import {worldPoint} from './frames.js';
import {sketchPoints} from './regions.js';
import {bodySelectionLocked} from './selection-locks.js';
import {projectionEdge,projectionFace,projectSketch} from './sketch-projection.js';

function panel(){
 const dialog=document.createElement('dialog');
 dialog.id='sketch-projection-dialog';
 dialog.setAttribute('aria-labelledby','projection-title');
 dialog.innerHTML=`<style>
 /* Remove the floating controls that occlude selectable edges only while
    this modeless panel is mounted. Their expanded state is preserved. */
 #measurement,#selection-candidates,#sketch-banner,.navigation{visibility:hidden!important}
 #sketch-projection-dialog{position:fixed;inset:auto 14px 52px auto;margin:0;box-sizing:border-box;width:min(304px,94vw);max-height:78vh;overflow:auto;background:#172635;color:#edf6ff;border:1px solid #486078;box-shadow:0 8px 30px #0005;border-radius:12px;padding:16px;z-index:1200;font:13px/1.55 system-ui,sans-serif}
 #sketch-projection-dialog h2{margin:0;font-size:17px}
 #sketch-projection-dialog label{display:block;margin:12px 0 4px;color:#bfcede}
 #sketch-projection-dialog .projection-row{display:flex;align-items:center;gap:6px}
 #sketch-projection-dialog .projection-row>*{flex:1;min-width:0}
 #sketch-projection-dialog button,#sketch-projection-dialog select{padding:7px 8px;background:#263a50;color:inherit;border:1px solid #49647a;border-radius:6px;font-size:13px;cursor:pointer}
 #sketch-projection-dialog button:hover{background:#35516c}
 #sketch-projection-dialog button[aria-pressed=true]{border-color:#67d9ee;color:#99f1fa;background:#154559}
 #sketch-projection-dialog button:disabled{opacity:.45;cursor:default}
 #sketch-projection-dialog #projection-apply{background:#67dae9;color:#102437;font-weight:700}
 #sketch-projection-dialog #projection-pick-plane,#sketch-projection-dialog #projection-clear{flex:0 0 auto}
 #sketch-projection-dialog p{margin:10px 0;color:#b7c8db;font-size:12px}
 #sketch-projection-dialog #projection-note{min-height:38px;margin-bottom:4px;color:#dcbeff}
 #sketch-projection-dialog #projection-note[data-error]{color:#ffbc96}
 </style>
 <h2 id="projection-title">スケッチに投影</h2>
 <label for="projection-target">投影先</label>
 <div class="projection-row"><select id="projection-target"></select><button type="button" id="projection-pick-plane" aria-pressed="false">面を指定</button></div>
 <label id="projection-kind">投影する形状</label>
 <div class="projection-row" role="group" aria-labelledby="projection-kind">
  <button type="button" id="projection-edge">辺</button><button type="button" id="projection-face">面の輪郭</button>
 </div>
 <p role="status" id="projection-note"></p>
 <div class="projection-row"><output id="projection-count"></output><button type="button" id="projection-clear">選択解除</button></div>
 <p>紫色が投影後の形状です。元の立体を変更しても、投影したスケッチは変わりません。</p>
 <div class="projection-row"><button type="button" id="projection-cancel">キャンセル</button><button type="button" id="projection-apply">投影する</button></div>`;
 document.body.append(dialog);
 return dialog;
}

function previewGroup(sources,sketches,target){
 const group=new THREE.Group();
 function layer(paths,color,order){
  const lines=[],dots=[];
  for(const {points,closed} of paths){
   if(points.length===1)dots.push(...points[0]);
   else{
    for(let i=1;i<points.length;i++)lines.push(...points[i-1],...points[i]);
    if(closed)lines.push(...points.at(-1),...points[0]);
   }
  }
  const style={color,transparent:true,depthTest:false,depthWrite:false};
  for(const [array,isDot] of [[lines,false],[dots,true]]){
   if(!array.length)continue;
   const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(array,3));
   const obj=isDot?new THREE.Points(g,new THREE.PointsMaterial({...style,size:8,sizeAttenuation:false})):new THREE.LineSegments(g,new THREE.LineBasicMaterial(style));
   obj.renderOrder=order;obj.raycast=()=>{};group.add(obj);
  }
 }
 layer(sources.flatMap(s=>s.paths),0x00e4e5,1000);
 layer(sketches.map(f=>({points:sketchPoints(f).map(p=>worldPoint(target,p).toArray())})),0xc064ff,1001);
 return group;
}

export function installSketchProjection({after,scene,camera,canvas,getControls,context,findEdge,commit,notify,dispose,render}){
 const button=document.createElement('button');
 button.id='sketch-projection-tool';button.type='button';
 button.title='辺や面の輪郭をスケッチに投影（P）';
 button.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#62cbde" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M12 2v12m-4-4 4 4 4-4M7 12H5l-3 8h20l-3-8h-2"/><path d="M8 17h8" stroke-dasharray="1 3"/></svg>投影';
 after.after(button);
 let dialog,session,suppressEscape=false;
 window.addEventListener('keydown',event=>{
  if(event.isComposing)return;
  if(!session){
   if(event.key.toLowerCase()!=='p'||event.repeat||event.ctrlKey||event.metaKey||event.altKey||
    event.target.closest?.('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]'))return;
   event.preventDefault();event.stopImmediatePropagation();button.click();
  }else{
   event.stopImmediatePropagation();
   if(event.key==='Escape'){event.preventDefault();suppressEscape=true;session.close();}
   if(event.key==='Enter'&&!event.target.closest?.('select,button')){event.preventDefault();session.submit();}
  }
 },true);
 window.addEventListener('keyup',event=>{
  if(suppressEscape&&event.key==='Escape'){event.stopImmediatePropagation();suppressEscape=false;}
 },true);
 button.onclick=()=>{
  if(session){session.close();return;}
  try{
   const state=context();
   if(!state)return;
   dialog??=panel();
   open(state);
  }catch(error){notify(error.message);}
 };
 return {close:()=>session?.close()};
 function open(state){
  const get=id=>dialog.querySelector('#projection-'+id);
  const target=get('target'),apply=get('apply'),clear=get('clear'),note=get('note'),pickPlane=get('pick-plane');
  const planes=new Map(),chosen=new Map(),abort=new AbortController();
  const controls=getControls(),previousCursor=canvas.style.cursor,enabled=controls.enabled;
  let preview,sketches=[],mode=state.faces.length?'face':'edge',pickingPlane=false,busy=false;
  const handle={close,submit};session=handle;
  const hidden=state.overlays.filter(obj=>obj?.visible);
  for(const obj of hidden)obj.visible=false;
  render();
  function close(applied=false){
   if(session!==handle)return;
   session=null;abort.abort();dialog.onclose=null;dialog.close();dialog.remove();dialog=null;button.classList.remove('active');
   if(applied!==true)getControls().enabled=enabled;
   for(const obj of hidden)obj.visible=true;
   canvas.style.cursor=previousCursor;delete canvas.parentElement.dataset.projecting;
   if(preview)dispose(preview);
   preview=null;chosen.clear();render();
  }
  function submit(){
   if(apply.disabled||session!==handle)return;
   try{
    if(!state.valid())throw Error('モデルが変更されました。投影を開き直してください。');
    commit(sketches);close(true);
   }catch(error){message(error.message,true);}
  }
  function message(text,error=false){note.textContent=text;note.toggleAttribute('data-error',error);}
  function plane(id,label,value){
   if(!planes.has(id))target.add(new Option(label,id));
   planes.set(id,value);
  }
  function update(){
   if(preview){dispose(preview);preview=null;render();}
   sketches=[];apply.disabled=true;clear.disabled=!chosen.size;
   pickPlane.setAttribute('aria-pressed',String(pickingPlane));
   for(const kind of ['edge','face'])get(kind).setAttribute('aria-pressed',String(!pickingPlane&&mode===kind));
   const sources=[...chosen.values()],destination=planes.get(target.value);
   get('count').textContent=chosen.size+' 件選択';
   if(busy){message('形状を取得しています…');return;}
   try{
    if(sources.length){
     sketches=projectSketch(sources,destination,destination);
     if(sketches.length>state.capacity)throw Error('工程数の上限を超えます。選択を減らしてください。');
     preview=previewGroup(sources,sketches,destination);scene.add(preview);render();
     get('count').textContent=chosen.size+' 件選択 → '+sketches.length+' 図形';
    }
    apply.disabled=pickingPlane||!sketches.length;
    message(pickingPlane?'投影先にする平らな面をクリックしてください。':
     (mode==='face'?'面をクリックして外周と穴を選択します。':'立体の辺をクリックして選択します。')+'もう一度クリックすると解除できます。');
   }catch(error){message(error.message,true);}
  }
  async function pick(event){
   if(busy)return;
   busy=true;apply.disabled=true;
   try{
    const planeMode=pickingPlane,faceMode=planeMode||mode==='face';
    let mesh,index,hit;
    if(faceMode){
     const rect=canvas.getBoundingClientRect(),ray=new THREE.Raycaster();
     ray.setFromCamera({x:(event.clientX-rect.left)*2/rect.width-1,y:1-(event.clientY-rect.top)*2/rect.height},camera);
     const visible=[...state.meshes.values()].filter(m=>m.visible&&!bodySelectionLocked(m.userData.bodyId));
     hit=ray.intersectObjects(visible,false)[0];
     if(!hit)throw Error('立体の面をクリックしてください。');
     mesh=hit.object;index=hit.faceIndex;
    }else{
     hit=findEdge(event);
     if(!hit)throw Error('辺の近くをクリックしてください。');
     mesh=hit.mesh;
    }
    if(mesh.userData.drawingCoordinatesReady){
     await mesh.userData.drawingCoordinatesReady;
     if(session!==handle)return;
     if(!state.valid()||state.meshes.get(mesh.userData.bodyId)!==mesh)throw Error('モデルが変更されました。投影を開き直してください。');
     if(!faceMode)hit=findEdge(event)||hit;
    }
    if(planeMode){
     plane('picked','指定した面',projectionFace(mesh,index,true));
     target.value='picked';pickingPlane=false;
    }else{
     const source=faceMode?projectionFace(mesh,index):projectionEdge(hit);
     if(!chosen.delete(source.key))chosen.set(source.key,source);
    }
    busy=false;update();
   }catch(error){
    if(session!==handle)return;
    busy=false;update();message(error.message,true);
   }
  }
  target.replaceChildren();
  for(const item of state.planes)plane(item.id,item.label,item);
  for(const id of ['XY','XZ','YZ'])plane(id,id+' 平面',{plane:id,offset:0});
  target.value=state.initial;
  target.onchange=()=>{pickingPlane=false;update();};
  pickPlane.onclick=()=>{pickingPlane=!pickingPlane;update();};
  for(const id of ['edge','face'])get(id).onclick=()=>{mode=id;pickingPlane=false;update();};
  clear.onclick=()=>{chosen.clear();pickingPlane=false;update();};
  apply.onclick=submit;get('cancel').onclick=close;
  dialog.onclose=()=>{if(!dialog.open)close();};
  button.classList.add('active');controls.enabled=true;canvas.style.cursor='crosshair';
  // Keep ordinary left clicks out of the drawing tools, including the
  // pointerup that would otherwise add a segment. Middle/right still orbit.
  let orbit=false;
  const capture={capture:true,signal:abort.signal};
  for(const name of ['pointerdown','pointerup','mousedown','mouseup','click','dblclick','pointermove']){
   window.addEventListener(name,event=>{
    if(event.target!==canvas){
     if(name==='pointerdown'&&!dialog.contains(event.target)&&!button.contains(event.target)&&
       event.target.closest?.('header button,nav button,.tree-panel button,.properties button,#undo,#redo'))close();
     return;
    }
    if(name==='pointermove'?(event.buttons&6):event.button!==0)return;
    if(name==='pointerdown')orbit=event.shiftKey;
    if(orbit&&name.startsWith('pointer')&&(name!=='pointermove'||event.buttons))return;
    event.stopImmediatePropagation();
    if(name==='click'&&!event.shiftKey&&!orbit)pick(event);
   },capture);
  }
  dialog.show();
  canvas.parentElement.dataset.projecting='true';
  try{
   for(const edge of state.edges){
    const source=projectionEdge(edge);chosen.set(source.key,source);
   }
   for(const entry of state.faces){
    const mesh=state.meshes.get(entry.bodyId);
    if(!mesh)continue;
    const source=projectionFace(mesh,entry.paintSeed);chosen.set(source.key,source);
   }
   update();
  }catch(error){update();message(error.message,true);}
 }
}
