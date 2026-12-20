import {curvedProjectionTarget,projectSurfaceSketch} from './sketch-surface-projection.js';
import {surfaceSketchRecord} from './surface-sketch-data.js';
import * as THREE from 'three';
import {worldPoint,basisFor} from './frames.js';
import {sketchPoints,planeCoordinates} from './regions.js';
import {bodySelectionLocked} from './selection-locks.js';
import {projectionEdge,projectionFace,projectSketch,projectionSketchEntity,projectionSketchRegion} from './sketch-projection.js';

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
 #sketch-projection-dialog #projection-sketch-list{width:100%;margin-top:8px}
 #sketch-projection-dialog #projection-sketch-list[hidden]{display:none}
 #sketch-projection-dialog #projection-note[data-error]{color:#ffbc96}
 </style>
 <h2 id="projection-title">投影</h2>
 <label for="projection-target">投影先</label>
 <div class="projection-row"><select id="projection-target"></select><button type="button" id="projection-pick-plane" aria-pressed="false">面を指定</button></div>
 <label id="projection-kind">投影する形状</label>
 <div class="projection-row" role="group" aria-labelledby="projection-kind">
  <button type="button" id="projection-edge">辺</button><button type="button" id="projection-face">面の輪郭</button><button type="button" id="projection-sketch">スケッチ</button>
 </div>
 <select id="projection-sketch-list" aria-label="スケッチ全体を選択" hidden></select>
 <p role="status" id="projection-note"></p>
 <div class="projection-row"><output id="projection-count"></output><button type="button" id="projection-clear">選択解除</button></div>
 <p>紫色が投影後の形状です。元の形状を残し、平面にはスケッチ、曲面には3D曲線を作成します。</p>
 <div class="projection-row"><button type="button" id="projection-cancel">キャンセル</button><button type="button" id="projection-apply">投影する</button></div>`;
 document.body.append(dialog);
 return dialog;
}

// Plane projection preserves the source position, even beyond the finite face.
function outsideFace(sketches,bounds){
 const box=new THREE.Box2();
 for(const f of sketches)for(const [u,v] of sketchPoints(f))box.expandByPoint(new THREE.Vector2(u,v));
 return !box.intersectsBox(bounds);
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
 layer(target?.curved?(sketches[0]?.surfaceProjection.paths||[]).map(points=>({points})):sketches.map(f=>({points:sketchPoints(f).map(p=>worldPoint(target,p).toArray())})),0xc064ff,1001);
 return group;
}

// Sketch strokes may be visible through a body. Pick in screen pixels, then
// try the filled region. The dedicated sketch filter never selects a body.
function pickSketchSource(event,state,canvas,camera){
 const box=canvas.getBoundingClientRect(),x=event.clientX-box.left,y=event.clientY-box.top;
 const p=new THREE.Vector3();
 let best=null,distance=8,depth=Infinity;
 camera.updateMatrixWorld(true);
 for(const f of state.sourceSketches.values()){
  const basis=basisFor(f),offset=planeCoordinates(f).offset;
  let previous;
  for(const [u,v] of sketchPoints(f)){
   p.copy(basis.n).multiplyScalar(offset).addScaledVector(basis.u,u).addScaledVector(basis.v,v).project(camera);
   const q={x:(p.x+1)*box.width/2,y:(1-p.y)*box.height/2,z:p.z};
   const a=previous||q;previous=q;
   if(q.z< -1||q.z>1||a.z< -1||a.z>1)continue;
   const dx=q.x-a.x,dy=q.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));
   const d=Math.hypot(x-a.x-t*dx,y-a.y-t*dy),z=a.z+t*(q.z-a.z);
   if(d<distance||d===distance&&z<depth){best=f;distance=d;depth=z;}
  }
 }
 if(best)return projectionSketchEntity(best);
 const ray=new THREE.Raycaster();
 ray.setFromCamera({x:2*x/box.width-1,y:1-2*y/box.height},camera);
 for(const hit of ray.intersectObjects(state.regionObjects(),false)){
  const source=projectionSketchRegion(hit.object.userData.region,state.sourceSketches);
  if(source)return source;
 }
 throw Error('スケッチの線、点、または青い領域をクリックしてください。');
}

export function installSketchProjection({after,scene,camera,canvas,getControls,context,findEdge,commit,notify,dispose,render}){
 const button=document.createElement('button');
 button.id='sketch-projection-tool';button.type='button';
 button.title='辺・面の輪郭・スケッチを投影。スケッチは曲面にも投影できます（P）';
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
  const list=get('sketch-list'),groups=new Map(),kinds=['edge','face','sketch'];
  const hasSketch=state.profiles.length>0||state.preselected.length>0;
  let explicitTarget=false,faceKey=null;
  const controls=getControls(),previousCursor=canvas.style.cursor,enabled=controls.enabled;
  let preview,sketches=[],mode=hasSketch?'sketch':state.faces.length?'face':'edge',pickingPlane=false,busy=false;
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
   else Array.from(target.options).find(option=>option.value===id).text=label;
   planes.set(id,value);
  }
  function selectTarget(){
   explicitTarget=true;pickingPlane=false;
   if(planes.get(target.value)?.curved&&mode!=='sketch'){chosen.clear();mode='sketch';}
  }
  function setFace(mesh,index){
   const value=curvedProjectionTarget(mesh,index)||projectionFace(mesh,index,true);
   plane('picked',value.label||'指定した面',value);
   target.value='picked';selectTarget();
  }
  function update(){
   if(preview){dispose(preview);preview=null;render();}
   sketches=[];apply.disabled=true;clear.disabled=!chosen.size;
   pickPlane.setAttribute('aria-pressed',String(pickingPlane));
   list.hidden=mode!=='sketch'||!groups.size;
   for(const kind of kinds)get(kind).setAttribute('aria-pressed',String(!pickingPlane&&mode===kind));
   const sources=[...chosen.values()],destination=planes.get(target.value);
   get('count').textContent=chosen.size+' 件選択';
   if(busy){message('形状を取得しています…');return;}
   try{
    if(sources.length){
     if(destination?.curved)sketches=[surfaceSketchRecord(projectSurfaceSketch(sources,destination))];
     else if(destination)sketches=projectSketch(sources,destination,destination);
     if(sketches.length>state.capacity)throw Error('工程数の上限を超えます。選択を減らしてください。');
     preview=previewGroup(sources,sketches,destination);scene.add(preview);render();
     if(destination)get('count').textContent=chosen.size+' 件選択 → '+(destination.curved?sketches[0].surfaceProjection.paths.length+' 経路':sketches.length+' 図形');
    }
    apply.disabled=pickingPlane||!sketches.length;
    if(mode==='sketch'&&!pickingPlane){
     if(!state.sourceSketches.size)message('投影するスケッチを表示して、選択ロックを解除してください。');
     else if(!chosen.size)message('スケッチの線や青い領域をクリックするか、一覧からスケッチ全体を選択してください。');
     else if(!destination)message('「面を指定」を押して、投影先の平面または曲面をクリックしてください。');
     else if(destination.curved)message((sketches[0].surfaceProjection.partial?'曲面に当たる部分だけを投影します。':'')+'スケッチに垂直な方向へ、クリックした側に投影します。紫色の3D曲線を確認してください。');
     else if(destination.bounds&&outsideFace(sketches,destination.bounds))message('紫色の投影位置が面の外にあります。面の上に重ねるにはスケッチの位置を調整してください。',true);
     else message('面に垂直に投影します。紫色の位置を確認してください。もう一度クリックすると選択を解除できます。');
     return;
    }
    message(pickingPlane?'投影先にする平面または曲面をクリックしてください。':
     (mode==='face'?'面をクリックして外周と穴を選択します。':'立体の辺をクリックして選択します。')+'もう一度クリックすると解除できます。');
   }catch(error){
    apply.disabled=true;sketches=[];
    if(!preview&&sources.length){preview=previewGroup(sources,[],destination);scene.add(preview);render();}
    message(pickingPlane?'投影先にする平面または曲面をクリックしてください。':error.message,!pickingPlane);
   }
  }
  async function pick(event){
   if(busy)return;
   busy=true;apply.disabled=true;
   try{
    const planeMode=pickingPlane,faceMode=planeMode||mode==='face';
    if(mode==='sketch'&&!planeMode){
     const source=pickSketchSource(event,state,canvas,camera);
     if(!chosen.delete(source.key))chosen.set(source.key,source);
     busy=false;update();return;
    }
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
     setFace(mesh,index);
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
  const pending=new Option('面を選択…','pending');pending.disabled=true;target.add(pending);
  target.value=hasSketch?'pending':state.initial;
  target.onchange=()=>{selectTarget();update();};
  list.replaceChildren(new Option('スケッチ全体を追加…',''));
  for(const f of state.sourceSketches.values()){
   const id=f.groupId||f.id;
   if(!groups.has(id)){
    groups.set(id,[]);
    list.add(new Option(f.groupNumber?'スケッチ'+f.groupNumber:f.name,id));
   }
   groups.get(id).push(f);
  }
  list.onchange=()=>{
   const members=groups.get(list.value);list.value='';
   if(!members)return;
   for(const f of members){
    const source=projectionSketchEntity(f);
    chosen.set(source.key,source);
   }
   pickingPlane=false;update();
  };
  pickPlane.onclick=()=>{pickingPlane=!pickingPlane;update();};
  for(const id of kinds)get(id).onclick=()=>{
   if(id==='sketch'&&mode!=='sketch'){
    // A preselected face can become the destination instead of
    // accidentally copying that face along with the selected sketch.
    const entry=state.faces.length===1?state.faces[0]:null;
    if(!explicitTarget){
     target.value='pending';
     if(entry&&chosen.has(faceKey)){
      try{
       setFace(state.meshes.get(entry.bodyId),entry.paintSeed);
      }catch{/* Keep the destination pending for an unsupported face. */}
     }
    }
    chosen.clear();
   }else if(mode==='sketch'&&id!=='sketch'){
    chosen.clear();
    if(planes.get(target.value)?.curved)explicitTarget=false;
    if(!explicitTarget)target.value=state.initial;
   }
   mode=id;pickingPlane=false;update();
  };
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
   if(hasSketch){
    for(const id of state.preselected){
     const source=projectionSketchEntity(state.sourceSketches.get(id));chosen.set(source.key,source);
    }
    for(const region of state.profiles){
     const source=projectionSketchRegion(region,state.sourceSketches);
     if(source)chosen.set(source.key,source);
    }
    update();return;
   }
   for(const edge of state.edges){
    const source=projectionEdge(edge);chosen.set(source.key,source);
   }
   for(const entry of state.faces){
    const mesh=state.meshes.get(entry.bodyId);
    if(!mesh)continue;
    const source=projectionFace(mesh,entry.paintSeed);faceKey=source.key;chosen.set(source.key,source);
   }
   update();
  }catch(error){update();message(error.message,true);}
 }
}
