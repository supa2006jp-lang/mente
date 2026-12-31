import {fileImport} from './organic-mesh-import.js';
import {hasShape,seedShape,seedLabels,centeredPlane} from './organic-start-shapes.js';
import {startMenu} from './organic-start-menu.js';
import {photoBuildPanel} from './organic-photo-build-panel.js';
import {organicPreset} from './organic-profile.js';
import {bindRoots} from './organic-edit.js';

// Keep the entry experience separate from the CAD history. Only a real
// editable spec is handed to the kernel, never a placeholder or a screen ID.
export function startFlow(dialog,lesson,tool,ui){
 const {el,view,bodies,read,message}=ui;
 const host=el('.og-view'),hint=document.createElement('div');
 hint.className='og-first-cue';hint.hidden=true;host.append(hint);
 const notice=document.createElement('div');
 notice.className='og-question og-start-confirm';notice.hidden=true;
 notice.setAttribute('role','alert');
 notice.innerHTML='この操作で今の調整がリセットされます。<div><button type="button" data-origin="cancel">今の形を残す</button><button type="button" data-origin="confirm">作り直す</button></div>';
 el('.og-beginner').before(notice);
 let pending=null,photoRoot=null,photoSource=null,stopPhotos=null,photoPrefs={},candidate=null;
 const model=()=>hasShape(read().s);
 const step=()=>lesson.step().page;
 const preparing=()=>lesson.isGuided()&&step()===1;
 const unconfirmed=()=>preparing()&&!!el('.og-beginner [data-origin-mm]:not([data-origin-mm="pen"])[data-typing]');
 const blocked=()=>!!pending||!!candidate||unconfirmed()||preparing()&&ui.drawing();
 const mustAsk=()=>unconfirmed()||!lesson.fresh()||ui.editing||lesson.sizing()||!!read().s.surface?.length;
 // Next always names the action that is currently possible. The progress
 // tabs stay gated until the edit has been applied and checked by the worker.
 function shortcut(){
  if(pending||!preparing())return null;
  if(candidate)return ['採用して調整へ →','[data-trace-use]'];
  if(unconfirmed())return lesson.way()==='ink'?read().s.pillow?['厚さを反映','[data-origin=puff-resize]']:['太さを反映','[data-origin=widths]']:['寸法を反映','[data-origin=resize]'];
  if(lesson.way()==='photo'&&!model()){
   if(!photoPrefs.views?.front?.scan)return ['正面写真を選ぶ','[data-camera=front]'];
   return ['立体をプレビュー','[data-trace-go]'];
  }
  if(lesson.way()==='ink'&&!model()&&!ui.drawing()&&tool.brush!=='clayPuff')return ['線を描く','[data-origin=sketch]'];
  return null;
 }
 function updateNext(){
  const action=shortcut();
  if(!action)return;
  const next=el('[data-beginner=next]'),target=el('.og-beginner '+action[1]);
  next.textContent=action[0];
  next.disabled=read().busy||!target||target.disabled;
 }
 function runNext(){
  const action=shortcut();
  if(!action)return false;
  const target=el('.og-beginner '+action[1]);
  if(target&&!target.disabled)target.click();
  return true;
 }
 function cancel(){
  const had=!!pending;pending=null;notice.hidden=true;
  if(had)lesson.sync();return had;
 }
 function replace(action){
  if(model()&&mustAsk()){
   pending=action;notice.hidden=false;lesson.sync();
   el('[data-origin=cancel]').focus();el('.og-edit').scrollTop=0;return;
  }
  cancel();action();
 }
 function setShape(way,seed,spec,page=1,initial=false,edited=false){
  if(way!=='photo')photoPrefs={};
  cancel();
  ui.replace({way,seed,spec,page,initial,edited});
 }
 function showSolid(id,initial=false){
  if(!bodies.some(b=>b.id===id))throw Error('加工する部品を選んでください。');
  const spec={...seedShape('empty'),targets:[id],keep:true};
  const plane=centeredPlane(ui.positions(id));
  if(plane)spec.plane=plane;
  setShape('solid','',spec,1,initial);
 }
 function start(k,first){
  if(k==='solid'){
   const id=bodies.some(b=>b.id===tool.source)?tool.source:bodies[0]?.id;
   return showSolid(id,first);
  }
  if(k==='samples')return setShape(k,'',organicPreset('cub'),1,first);
  if(k==='ink'||k==='photo'){
   tool.penWidth=12;
   return setShape(k,'empty',seedShape('empty'),1,first);
  }
  setShape(k,'sphere',seedShape('sphere'),k==='clay'?2:1,first);
 }
 const files=fileImport(dialog,{bodies:ui.allBodies,geometry:ui.geometry,accept(meshSource,first){
  const spec={...seedShape('empty'),meshSource};
  const plane=centeredPlane(meshSource.vertices);if(plane)spec.plane=plane;
  menu.leave();setShape('solid','',spec,1,first);
 }});
 const menu=startMenu(dialog,{
  el,bodies,start,file:files.open,hasModel:model,shouldConfirm:mustAsk,
  continueClay(){
   ui.keepClay();
  },
  full(first){
   if(!model()||first)ui.full(first);
   else if(lesson.active())lesson.click('switch');
  }
 });
 function choose(k){
  if(k==='menu'){
   if(tool.patch||lesson.closing())return message('先に今の操作を確定するか、取り消してください。',true);
   cancel();menu.open();return;
  }
  if(k==='exit'){menu.leave();ui.exit();return;}
  menu.choose(k);
 }
 function onStep(way,n,old){
  if(n===2&&old===1&&['basics','clay','solid'].includes(way))ui.grab();
  if(n===2&&way==='ink'){if(read().s.pillow)ui.grab();else ui.points();}
  if(n===1&&way==='ink'&&view.orientation()==='iso')view.frame('front');
 }
 function place(point){
  if(!lesson.place()||pending||ui.unavailable())return;
  const s=seedShape('sphere',24);
  if(point){
   s.blobs[0].splice(0,3,point[0],point[1],12);
   const plane=centeredPlane(point);if(plane)s.plane=plane;
  }
  setShape('basics','sphere',s,1,false,true);
 }
 function mountPhoto(){
  const root=preparing()&&lesson.way()==='photo'?el('.og-photo-input'):null;
  const {s}=read();
  if(root===photoRoot&&(!root||s===photoSource))return;
  stopPhotos?.();stopPhotos=null;photoRoot=root;photoSource=null;candidate=null;
  if(!root)return;
  photoSource=s;
  stopPhotos=photoBuildPanel(root,photoPrefs,{
   host,unavailable:ui.unavailable,read,picture:view.picture,preview:ui.preview,fromBlank:true,updateNext,
   showCandidate(result){
    if(!candidate&&!result)return;
    candidate=result;
    if(result){
     view.show([result.mesh],true,'front');hint.hidden=true;
     if(result.model.regions?.length)view.painted(result.model);
     message('まだ仮の形です。立体を回して確認し、「採用して調整へ」を押します。');
    }else{
     ui.redraw();message('条件を変えたら、もう一度「立体をプレビュー」を押します。');
    }
    showCue();lesson.sync();
   },
   operation(replaceModel){
    const s=seedShape('empty');replaceModel(s);
    replace(()=>setShape('photo','',s,2,false,true));
   }
  });
 }
 function showCue(){
  const open=preparing()&&!model()&&!candidate;
  hint.hidden=!open;
  host.classList.toggle('og-blank',open);
  if(open){
   const text=tool.brush==='clayPuff'?'ここで輪郭を囲みます':lesson.way()==='ink'?(ui.drawing()?'ここに線を描きます':'「線を描く」で開始'):lesson.way()==='photo'?'写真を選んで立体をプレビュー':'押した場所に球を置きます';
   if(hint.textContent!==text)hint.textContent=text;
  }
 }
 function sync(){
  const {mode,busy}=read();
  const btn=el('[data-start=menu]');
  btn.hidden=mode!=='shape';btn.disabled=busy||lesson.closing();
  if(!preparing())cancel();
  mountPhoto();showCue();updateNext();
 }
 function number(key){
  const input=el('[data-origin-mm="'+key+'"]');
  if(!input||!input.validity.valid||!Number.isFinite(input.valueAsNumber)){
   input?.focus();
   throw Error(input?'「'+input.getAttribute('aria-label')+'」は '+input.min+'〜'+input.max+' mm で指定してください。':'寸法を入力してください。');
  }
  return input.valueAsNumber;
 }
 function input(t){
  if(t.dataset.originRange){
   const k=t.dataset.originRange;
   if(k==='radius'||k==='power')tool[k]=t.valueAsNumber;
   t.closest('label').querySelector('output').textContent=t.value+' '+t.dataset.unit;
   return true;
  }
  if(!t.dataset.originMm)return false;
  if(t.dataset.originMm==='pen'){
   if(t.validity.valid&&t.value!==''){tool.penWidth=t.valueAsNumber;message('太さ '+tool.penWidth+' mm の線を描きます。');}
   else message('線の太さは 0.5〜200 mm で指定してください。',true);
  }else{
   t.toggleAttribute('data-typing',!t.validity.valid||t.valueAsNumber!==Number(t.defaultValue));
   for(const b of dialog.querySelectorAll('.og-beginner [data-origin="resize"],.og-beginner [data-origin="widths"],.og-beginner [data-origin="puff-resize"]'))b.classList.toggle('og-choose-primary',!!unconfirmed());
   lesson.sync();
   if(unconfirmed())message('「反映」または Enter で入力した寸法を適用します。');
   else message('現在の寸法から変更はありません。');
  }
  return true;
 }
 function change(t){
  if(t.hasAttribute('data-origin-source')){
   const id=t.value;t.value=read().s.targets[0];
   if(id!==t.value)replace(()=>showSolid(id));
   return true;
  }
  if(t.hasAttribute('data-origin-keep')){
   const keep=t.checked;
   ui.operation(s=>{s.keep=keep;});return true;
  }
  if(t.hasAttribute('data-origin-mirror')){tool.brushMirror=t.checked;return true;}
  return false;
 }
 function click(k){
  try{
   if(k==='cancel')return cancel();
   if(k==='confirm'){
    const run=pending;cancel();run?.();return;
   }
   if(k==='file')return files.open();
   if(k==='off')return ui.off();
   if(!preparing())return;
   if(k==='puff-resize'){
    const depth=number('puff');
    return ui.operation(s=>{s.pillow.depth=depth;s.pillow.radius=depth/2;tool.puffDepth=depth;},true);
   }
   if(k==='puff')return replace(()=>{
    if(model())start('ink',false);
    ui.puff();
   });
   if(k==='sketch')return ui.draw();
   if(k==='middle')return place();
   if(k==='ink')return start('ink',false);
   if(k==='widths'){
    const a=number('first'),b=number('last');
    return ui.operation(s=>{
     const line=s.points;
     const d=[0];
     for(let i=1;i<line.length;i++)d.push(d.at(-1)+Math.hypot(...line[i].slice(0,3).map((v,j)=>v-line[i-1][j])));
     if(!d.at(-1))throw Error('少し長い線を描いてください。');
     for(const [i,p] of line.entries())p[3]=+(a+(b-a)*d[i]/d.at(-1)).toFixed(4);
     bindRoots(s);
    });
   }
   if(k==='resize'||Object.hasOwn(seedLabels,k)){
    const way=lesson.way();
    const seed=k==='resize'?lesson.mark().seed:k;
    const next=k==='resize'?seedShape(seed,number('size'),seed==='cylinder'?number('height'):undefined):seedShape(seed);
    if(k==='resize'&&read().s.blobs[0]){
     next.blobs[0][0]=read().s.blobs[0][0];next.blobs[0][1]=read().s.blobs[0][1];
    }
    const update=()=>setShape(way,seed,next,1,false,k==='resize');
    const current=read().s;
    if(k==='resize'&&current.blobs?.length===1&&current.blobShapes?.length===1&&!current.surface?.length&&
      !current.points.length&&!current.branches?.length&&!current.outlines&&!current.targets?.length&&!current.cuts?.length){
     if(next.blobs[0].every((v,i)=>v===current.blobs[0][i])){
      for(const t of dialog.querySelectorAll('[data-origin-mm]')){t.value=t.defaultValue;t.removeAttribute('data-typing');}
      el('[data-origin=resize]')?.classList.remove('og-choose-primary');
      lesson.sync();message('現在の形にこの寸法が反映されています。');return;
     }
     ui.operation(s=>{s.blobs=next.blobs;},true);return;
    }
    replace(update);
   }
  }catch(e){message(e.message,true);}
 }
 function dispose(){files.dispose();stopPhotos?.();photoPrefs={};}
 function pillow(stamp){
  if(!preparing()||model()||lesson.way()!=='ink')return false;
  const spec={...seedShape('empty'),pillow:stamp};
  const plane=centeredPlane(stamp.path[0].slice(0,3));if(plane)spec.plane=plane;
  setShape('ink','',spec,1,false,true);
  return true;
 }
 return {choose,menu,pillow,sync,onStep,input,change,click,place,cancel,dispose,blocked,runNext,updateNext,penInvalid:()=>!!el('.og-beginner [data-origin-mm=pen]:invalid'),waiting:()=>!!pending};
}
