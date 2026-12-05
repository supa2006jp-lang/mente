import {ribContextSelection} from './rib-context-selection.js';
import {ribContextExtras} from './rib-context-extras.js';
import {ribTransferUI} from './rib-transfer-ui.js';
import {ribColumnControls} from './rib-column-controls.js';
import {continuedRibSelection} from './rib-context-continuity.js';
import {ribHeightAssistanceUI} from './rib-height-assistance-ui.js';
import {ribContactFocus} from './rib-contact-focus.js';
import {rememberRibContextSize} from './rib-contact-preference.js';
import {ribColumnPreview,proposedRibContacts} from './rib-column-preview.js';
import * as THREE from 'three';
import {sameRibColumn,sameRibContact} from './rib-contact-delete.js';
import {pickRibContact,pickRibHeightContact,visibleRibHit} from './rib-contact-picking.js';
export {contactAtPoint} from './rib-contact-picking.js';
let closeActive=null,escapeHeld=false;
if(typeof window!=='undefined')for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{if(!['Escape','Esc'].includes(e.key)||!closeActive&&!escapeHeld)return;e.preventDefault();e.stopImmediatePropagation();if(type==='keydown'){escapeHeld=true;closeActive?.();}else escapeHeld=false;},true);
export function ribContactContext({scene,canvas,camera,context,notify}){
 const heights=ribColumnPreview({canvas,camera});
 const focus=ribContactFocus(scene,canvas);let assistance=null,focusEnabled=false,menuObserver=null;
 let menu=null,mark=null,hover=null,menuState=null,pointer=null,timer=null,view='',heightDown=null,consumeClick=false,continuityEpoch=0,pending=false;
 function clearMark(){delete canvas.dataset.ribRejectedContacts;heights.clear();mark?.removeFromParent();mark?.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});mark=null;}
 function clearHover(){hover?.removeFromParent();hover?.geometry.dispose();hover?.material.dispose();hover=null;delete canvas.dataset.ribContactHover;}
 function close(keepSelection=false){continuityEpoch++;pending=false;menuObserver?.disconnect();menuObserver=null;assistance?.dispose();assistance=null;focus.clear();if(!keepSelection)selection.clear();if(closeActive===close)closeActive=null;menu?.remove();menu=null;menuState?.suspendHeights?.(false);menuState=null;clearMark();clearHover();delete canvas.dataset.ribContactPreview;}
 function fitMenu(){if(!menu)return;const r=menu.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(r.left,innerWidth-r.width-8))+'px';menu.style.top=Math.max(8,Math.min(r.top,innerHeight-r.height-8))+'px';}
 function watchMenu(){menu.style.boxSizing='border-box';menu.style.maxHeight='calc(100vh - 16px)';menu.style.overflow='auto';menuObserver?.disconnect();menuObserver=new ResizeObserver(fitMenu);menuObserver.observe(menu);}
 window.addEventListener('resize',fitMenu);
 function box(c,color,offset=[0,0,0],delta=0,opacity=.45){const b=c.bridge;if(!b)return null;const start=Math.max(.05,b.start),length=b.end-start,mesh=new THREE.Mesh(new THREE.BoxGeometry(length,b.halfWidth*2,b.height),new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthTest:true,depthWrite:false}));mesh.userData.ribContextMark=true;mesh.userData.ribPreviewContact=c;mesh.rotation.z=Math.atan2(b.direction[1],b.direction[0]);mesh.position.set(b.origin[0]+b.direction[0]*(start+b.end)/2+offset[0],b.origin[1]+b.direction[1]*(start+b.end)/2+offset[1],b.origin[2]+b.height/2+offset[2]+delta);mesh.renderOrder=1100;return mesh;}
 function stateAt(x,y){const rect=canvas.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2),camera);return {state:context(ray),rect};}
 function locate(x,y){const {state,rect}=stateAt(x,y);if(!state||state.current&&!state.current())return {state:null,contact:null};return {state,contact:pickRibContact({contacts:state.contacts,objects:state.objects,camera,rect,x,y})};}
 function hoverTick(){timer=null;if(menu||!pointer)return;const c=locate(pointer.x,pointer.y).contact;clearHover();view=camera.matrixWorld.elements.join(',')+':'+camera.zoom;if(c){hover=box(c,0x43e7ed,[0,0,0],0,.6);if(hover)scene.add(hover);canvas.dataset.ribContactHover=JSON.stringify([c.target,c.side,c.localHeight,c.tangent]);}}
 const surfaceTarget=target=>target===canvas||!!target.closest?.('#center-markers,#edge-overlay,#selected-point-marker');
 window.addEventListener('pointermove',e=>{if(!surfaceTarget(e.target)){pointer=null;clearHover();return;}pointer={x:e.clientX,y:e.clientY};if(e.buttons||menu){clearHover();return;}if(!timer)timer=setTimeout(hoverTick,90);},true);canvas.addEventListener('pointerdown',()=>clearHover());canvas.addEventListener('wheel',()=>clearHover(),{passive:true});
 // Clear stale hints after a model, camera or dialog change, even without motion.
 setInterval(()=>{selection.check();if(menu&&menuState?.current&&!menuState.current()){close();return;}if(!hover&&!menu)return;const next=camera.matrixWorld.elements.join(',')+':'+camera.zoom;if(next!==view){view=next;clearHover();}if(hover&&pointer&&!locate(pointer.x,pointer.y).contact)clearHover();},160);
 const selection=ribContextSelection({scene,canvas,locate,context,box,notify,onSelect:()=>{close(true);closeActive=close;}});
 function open(e,located,resume=null){
  if(e.button!==2)return false;const {state,contact:c}=located||locate(e.clientX,e.clientY);if(!c){let added;try{added=state?.pickAdd?.(e.clientX,e.clientY);}catch(error){notify(error.message);return !!state;}return added?openAdd(e,state,added):!!state?.editing;}const selected=resume?.action?.contacts?resume.action.contacts.map(old=>state.contacts.find(r=>sameRibContact(r,old)&&r.ribFeatureId===old.ribFeatureId)).filter(Boolean):selection.forContact(c,state),deleteAction=()=>selected.length>1?{type:'batchDelete',contacts:selected}:{type:'delete'};if(!selected.length)return false;close(true);document.getElementById('solid-face-menu')?.remove();menuState=state;closeActive=close;
  menu=document.createElement('div');menu.dataset.ribContactMenu='';menu.setAttribute('role','dialog');menu.setAttribute('aria-label','横つなぎ');menu.style.cssText='position:fixed;z-index:1210;width:285px;max-height:calc(100vh - 16px);overflow:auto;max-width:calc(100vw - 16px);padding:10px;background:#153342;color:#edf7ff;border:1px solid #6eb6c9;border-radius:8px;display:grid;gap:8px';
  menu.innerHTML='<button type="button" data-rib-height-pin></button><button type="button" data-rib-contact-delete>削除して残りを等間隔に</button><div style="display:flex;align-items:center;gap:7px"><label style="display:flex;align-items:center;gap:6px">本数 <input data-rib-column-count type="number" min="1" max="264" step="1" style="width:65px" aria-label="この列の本数"></label><button type="button" data-rib-column-apply>本数を適用</button></div><select data-rib-column-origin aria-label="元に戻す列" hidden></select><button type="button" data-rib-column-restore>この列を元に戻す</button><output data-rib-column-summary style="font-size:12px"></output><span data-rib-column-error role="status" style="font-size:12px;color:#ffb1a9"></span>';
  const q=s=>menu.querySelector(s),count=state.contacts.filter(r=>sameRibColumn(r,c)).length,countInput=q('[data-rib-column-count]'),summary=q('[data-rib-column-summary]'),error=q('[data-rib-column-error]'),remove=q('[data-rib-contact-delete]'),apply=q('[data-rib-column-apply]'),restore=q('[data-rib-column-restore]'),select=q('[data-rib-column-origin]'),origins=state.origins(c);countInput.value=String(count);const pin=q('[data-rib-height-pin]');pin.textContent=c.heightLocked?'高さの固定を解除':'この高さを固定';pin.setAttribute('aria-pressed',String(!!c.heightLocked));
  origins.forEach((o,i)=>select.add(new Option('側 '+(o.side+1)+'・列 '+(i+1)+'（'+o.contacts.length+'本）',i)));const index=origins.findIndex(o=>o.side===c.side&&Math.abs(o.tangent-c.tangent)<.025);if(index>=0)select.value=String(index);select.hidden=origins.length<2&&index>=0||!origins.length;restore.disabled=!origins.length;if(origins.length&&index<0)restore.textContent='選んだ列を元に戻す';
  const restoreAction=()=>{const o=origins[Number(select.value)];return {type:'restore',side:o?.side,tangent:o?.tangent};};
  function paintPlan(plan,failed=false){
   const ref=plan.reference||c,offset=plan.worldSpace?[0,0,0]:c.bridge.origin.map((v,i)=>v-ref.bridge.origin[i]),after=plan.after||plan.rows.filter(r=>sameRibColumn(r,c)),removed=plan.removedRows||(plan.removed?[plan.removed]:plan.before.filter(r=>!after.some(a=>sameRibContact(a,r))));
   mark=new THREE.Group();mark.userData.ribContextMark=true;
   for(const row of removed){const mesh=box(row,0xff526f,offset,0,.75);if(mesh)mark.add(mesh);}
   for(const row of after){const mesh=box(row,0x3bbdeb,offset,row.localHeight-(row.previousHeight??row.localHeight),.5);if(mesh)mark.add(mesh);}
   for(const row of plan.rejected||[]){const mesh=box(row,0xff526f,offset,0,.9);if(mesh){mesh.material.depthTest=false;delete mesh.userData.ribPreviewContact;mesh.userData.ribRejected=true;mark.add(mesh);}}
   scene.add(mark);state.suspendHeights?.(true);heights.show([...proposedRibContacts(plan,c),...proposedRibContacts({...plan,after:plan.rejected||[]},c).map(r=>({...r,ribInvalid:true}))]);canvas.dataset.ribRejectedContacts=String(plan.rejected?.length||0);
  }
  let focusRows=selected;
  function preview(action){if(!menu)return false;clearMark();error.textContent='';try{
   if(state.current&&!state.current())throw Error('モデルが変わりました。選び直してください。');const {plan}=state.plan(c,action);paintPlan(plan);
   summary.textContent=action.type==='editContacts'?('高さ '+(plan.delta>=0?'+':'')+plan.delta+' mm'+(plan.tangentDelta?' ／ 横 '+(plan.tangentDelta>=0?'+':'')+plan.tangentDelta+' mm':'')+(action.resize?' ／ '+action.width+' × '+action.height+' mm':'')+'（仮表示）'):action.type==='batchMove'?(plan.delta>=0?'+':'')+plan.delta+' mm（仮表示）':action.type==='size'?action.width+' × '+action.height+' mm（仮表示）':['pin','batchPin'].includes(action.type)?(action.pinned?'高さを固定':'高さの固定を解除'):plan.column+' → '+plan.remaining+' 本'+(plan.remaining>1&&Number.isFinite(plan.spacing)?' ／ '+Number(plan.spacing.toFixed(2))+' mm':'')+'（仮表示）';
   canvas.dataset.ribContactPreview=JSON.stringify({type:action.type,before:plan.column,after:plan.remaining,spacing:plan.spacing,delta:plan.delta,tangentDelta:plan.tangentDelta,columns:plan.columnCount,removed:plan.removedRows?.length??(plan.removed?1:0)});focusRows=proposedRibContacts(plan,c);if(focusEnabled)focus.show(state.objects,focusRows);assistance?.set(action,true);return true;
  }catch(e){if(e.plan)paintPlan(e.plan,true);else state.suspendHeights?.(false);summary.textContent='';error.textContent=e.message;delete canvas.dataset.ribContactPreview;assistance?.set(action,false);return false;}}
  async function commit(action){
   if(!preview(action))return;const plan=state.plan(c,action).plan,rect=menu.getBoundingClientRect(),ui={columns:columnControls.snapshot(),details:['data-rib-edit-menu','data-rib-scope-menu'].filter(a=>menu.querySelector('['+a+']')?.open),scroll:menu.scrollTop,left:rect.left,top:rect.top};
   close();const token=continuityEpoch;pending=true;closeActive=close;
   try{
    if(state.current&&!state.current())throw Error('モデルが変わりました。選び直してください。');canvas.dataset.ribContactUpdate='running';await state.change(c,action);
    if(!rememberRibContextSize(action,plan))notify('寸法は適用しました。次回用の設定を保存できませんでした。');
    if(token===continuityEpoch){
     const next=context(),rows=continuedRibSelection({before:state,after:next,reference:c,selected,action,plan});
     if(rows.length&&selection.replace(rows,next))open({button:2,clientX:ui.left-20,clientY:ui.top-12},{state:next,contact:rows.find(r=>sameRibContact(r,c))||rows[0]},{continued:true,ui});
    }
    canvas.dataset.ribContactUpdate='done';
   }catch(e){canvas.dataset.ribContactUpdate='error';if(token===continuityEpoch&&['mirror','batchMove','pasteColumn','editContacts','spacing'].includes(action.type))showCopyFailure(e,plan,c,action);notify(e.message);}
   finally{if(token===continuityEpoch){pending=false;if(!menu&&closeActive===close)closeActive=null;}}
  }
  pin.onclick=()=>commit({type:'pin',pinned:!c.heightLocked});
  remove.onclick=()=>commit(deleteAction());restore.onclick=()=>commit(restoreAction());
  for(const type of ['pointerenter','focus']){remove.addEventListener(type,()=>preview(deleteAction()));restore.addEventListener(type,()=>{if(!restore.disabled)preview(restoreAction());});}select.onchange=()=>preview(restoreAction());
  const columnControls=ribColumnControls({menu,state,reference:c,preview,commit,resume:resume?.ui?.columns});
  document.body.append(menu);remove.disabled=selected.some(r=>r.heightLocked)||!preview(deleteAction());ribContextExtras({menu,contacts:selected,preview,commit});const transfer=ribTransferUI({menu,contacts:selected,reference:c,preview,commit,notify,copyColumn:()=>state.plan(c,{type:'copyColumn'}).copy,copyDone:()=>close(),selectScope:scope=>{try{selection.selectScope(c,state,scope);open(e,{state,contact:c});}catch(error){notify(error.message);}}});
  assistance=ribHeightAssistanceUI({menu,state,reference:c,choose:action=>transfer.setAction(action)});watchMenu();
  const focused=document.createElement('label');focused.style.cssText='display:flex;gap:6px;align-items:center';focused.innerHTML='<input type="checkbox" data-rib-focus style="width:auto;min-width:0;flex:none;margin:0">編集中の接続を見やすく';q('[data-rib-column-summary]').before(focused);focused.firstChild.checked=focusEnabled;focused.firstChild.onchange=()=>{focusEnabled=focused.firstChild.checked;if(focusEnabled)focus.show(state.objects,focusRows);else focus.clear();};
  if(c.heightLocked)preview({type:'pin',pinned:true});apply.disabled=true;const size=menu.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(e.clientX+20,innerWidth-size.width-8))+'px';menu.style.top=Math.max(8,Math.min(e.clientY+12,innerHeight-size.height-8))+'px';
  if(resume?.continued){
   for(const a of resume.ui.details){const d=q('['+a+']');if(d)d.open=true;}
   clearMark();paintPlan({worldSpace:true,reference:c,before:[],after:selected,column:selected.length,remaining:selected.length});summary.textContent='';error.textContent='';delete canvas.dataset.ribContactPreview;assistance.set(null,true);menu.scrollTop=resume.ui.scroll;menu.tabIndex=-1;menu.focus({preventScroll:true});menu.dataset.ribContinued='true';
  }else (c.heightLocked?pin:remove).focus({preventScroll:true});
  focusRows=selected;if(focusEnabled)focus.show(state.objects,focusRows);if(resume?.action){transfer.setAction(resume.action);if(resume.failed)assistance.force(resume.action);}return true;
 }
 function showCopyFailure(error,plan,c,action){
  const current=context();if(!current)return;close();menuState=current;closeActive=close;
  const level=error.message.match(/高さ\s*([\d.]+)\s*mm/),all=proposedRibContacts(plan,c),specific=level?all.filter(r=>Math.abs(r.localHeight-Number(level[1]))<.03):[],rows=specific.length?specific:all;
  mark=new THREE.Group();mark.userData.ribContextMark=true;for(const row of rows){const mesh=box(row,0xff526f,[0,0,0],0,.9);if(mesh){mesh.material.depthTest=false;delete mesh.userData.ribPreviewContact;mark.add(mesh);}}scene.add(mark);heights.show(rows.map(r=>({...r,ribInvalid:true})));canvas.dataset.ribRejectedContacts=String(rows.length);
  menu=document.createElement('div');menu.dataset.ribContactMenu='';menu.dataset.ribCopyFailure='';menu.setAttribute('role','dialog');menu.setAttribute('aria-label','コピーできない接続');menu.style.cssText='position:fixed;z-index:1210;left:50%;top:40%;width:280px;max-width:calc(100vw - 30px);padding:12px;background:#153342;color:#edf7ff;border:1px solid #ff8e9e;border-radius:8px;display:grid;gap:8px';
  const title=document.createElement('strong'),message=document.createElement('output'),button=document.createElement('button');title.textContent=['batchMove','editContacts'].includes(plan.type)?'変更を中止しました':plan.type==='pasteColumn'?'貼り付けを中止しました':'コピーを中止しました';message.textContent=error.message.replace(/^[^：\n]+：/,'').split('。')[0]+'。';message.dataset.ribColumnError='';button.type='button';button.textContent='閉じる';button.onclick=()=>close();menu.append(title,message,button);
  if(['batchMove','editContacts','pasteColumn'].includes(action?.type)){const retry=document.createElement('button');retry.type='button';retry.dataset.ribRetryHeight='';retry.textContent='高さを調整・候補を探す';retry.onclick=()=>{const next=context(),contact=next?.contacts.find(r=>sameRibContact(r,c)&&r.ribFeatureId===c.ribFeatureId);if(!contact)return;open({button:2,clientX:innerWidth/2,clientY:innerHeight*.3},{state:next,contact},{action,failed:true});};menu.append(retry);}document.body.append(menu);watchMenu();
 }
 function openAdd(e,state,added){
  close();document.getElementById('solid-face-menu')?.remove();menuState=state;closeActive=close;menu=document.createElement('div');menu.dataset.ribContactMenu='';menu.setAttribute('role','dialog');menu.setAttribute('aria-label','横つなぎを追加');menu.style.cssText='position:fixed;z-index:1210;width:260px;max-width:calc(100vw - 16px);padding:10px;background:#153342;color:#edf7ff;border:1px solid #6eb6c9;border-radius:8px;display:grid;gap:8px';
  menu.innerHTML='<label>高さ（mm）<input data-rib-add-height type="number" step="0.01" style="width:100px"></label><button type="button" data-rib-contact-add>ここに1本追加</button><output data-rib-column-error role="status"></output>';document.body.append(menu);
  const button=menu.querySelector('[data-rib-contact-add]'),height=menu.querySelector('[data-rib-add-height]'),status=menu.querySelector('output');height.value=added.contact?.localHeight??'';
  function preview(){clearMark();try{
   if(!added.contact)throw Error(added.error||'部品の側面を選んでください。');if(state.current&&!state.current())throw Error('モデルが変わりました。選び直してください。');
   const {plan}=state.plan(added.contact,{type:'add',height:height.valueAsNumber}),rows=proposedRibContacts(plan,added.contact);mark=new THREE.Group();mark.userData.ribContextMark=true;
   for(const row of rows){const mesh=box(row,0x3bbdeb);if(mesh)mark.add(mesh);}scene.add(mark);state.suspendHeights?.(true);heights.show(rows);status.textContent=rows[0].localHeight.toFixed(2)+' mm';canvas.dataset.ribContactPreview=JSON.stringify({type:'add',after:1,height:rows[0].localHeight});button.disabled=false;return true;
  }catch(error){button.disabled=true;status.textContent=error.message;state.suspendHeights?.(false);delete canvas.dataset.ribContactPreview;return false;}}
  height.oninput=preview;button.onclick=async()=>{if(!preview())return;const action={type:'add',height:height.valueAsNumber};close();try{if(state.current&&!state.current())throw Error('モデルが変わりました。選び直してください。');canvas.dataset.ribContactUpdate='running';await state.change(added.contact,action);canvas.dataset.ribContactUpdate='done';}catch(error){canvas.dataset.ribContactUpdate='error';notify(error.message);}};height.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(!button.disabled)button.click();}};preview();
  const size=menu.getBoundingClientRect();menu.style.left=Math.max(8,Math.min(e.clientX+20,innerWidth-size.width-8))+'px';menu.style.top=Math.max(8,Math.min(e.clientY+12,innerHeight-size.height-8))+'px';return true;
 }
 window.addEventListener('rib-height-context',e=>{const {contact,dialogId,x,y}=e.detail||{},state=context();if(!contact||!state||state.dialogId!==dialogId||state.current&&!state.current())return;const c=state.contacts.find(r=>sameRibContact(r,contact));if(c)open({button:2,clientX:x,clientY:y},{state,contact:c});});
 function previewContact(e){if(!mark||!menuState)return null;const rect=canvas.getBoundingClientRect(),ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);mark.updateMatrixWorld(true);const hit=ray.intersectObject(mark,true)[0],front=ray.intersectObjects(menuState.objects,true).find(visibleRibHit);if(!hit?.object.userData.ribPreviewContact||front&&front.distance<hit.distance-.05)return null;return {contact:hit.object.userData.ribPreviewContact,state:menuState};}
 // Right-click menus are opened by the viewport's normal pointer-up handler.
 // The release must reach OrbitControls, otherwise its drag remains active.
 window.addEventListener('pointerdown',e=>{
  if(menu?.contains(e.target))return;heightDown=null;
  if(e.button===0&&surfaceTarget(e.target)&&!e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
   const proposed=previewContact(e),{state,rect}=proposed?{state:proposed.state}:stateAt(e.clientX,e.clientY);
   if(state?.showHeights&&(!state.current||state.current())){const contact=proposed?.contact||pickRibHeightContact({contacts:state.contacts,objects:state.objects,camera,rect,x:e.clientX,y:e.clientY});if(contact){heightDown={contact,state,x:e.clientX,y:e.clientY,id:e.pointerId,view:[...camera.matrixWorld.elements,camera.zoom]};if(proposed){consumeClick=true;e.preventDefault();e.stopImmediatePropagation();return;}}}
  }
  if(menu||pending)close();
 },true);
 window.addEventListener('pointerup',e=>{
  const down=heightDown;heightDown=null;if(!down||e.pointerId!==down.id)return;
  if(consumeClick){e.preventDefault();e.stopImmediatePropagation();}
  if(e.button===0&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<5&&down.view.every((v,i)=>Math.abs(v-([...camera.matrixWorld.elements,camera.zoom][i]))<1e-6)&&(!down.state.current||down.state.current())){close();down.state.showHeights(down.contact);}
 },true);
 window.addEventListener('pointercancel',()=>{heightDown=null;consumeClick=false;},true);
 window.addEventListener('blur',()=>{heightDown=null;consumeClick=false;close();});
 window.addEventListener('contextmenu',e=>{if(menu&&surfaceTarget(e.target))e.preventDefault();},true);
 window.addEventListener('click',e=>{if(consumeClick){consumeClick=false;e.preventDefault();e.stopImmediatePropagation();}},true);
 return {open,close};
}
