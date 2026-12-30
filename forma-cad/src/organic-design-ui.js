import {tunePanel} from './organic-joint-fit-panel.js';
import {photoBuildPanel} from './organic-photo-build-panel.js';
import {changePosture,setFur} from './organic-pet-pose-panel.js';
import {walk} from './organic-quadruped.js';
import {recordPanel} from './organic-kit-record-panel.js';
import {fitPanel} from './organic-kit-fit-panel.js';
import {accessoryPanel} from './organic-accessory-panel.js';
import {compareTail} from './organic-tail-stand.js';
import {applyKit,kitImages} from './organic-kit-panel.js';
import {cadPosition} from './cad-coordinates.js';
import {captureGrasp} from './organic-grasp.js';
import {organicProfile} from './organic-profile.js';
import {variantGallery} from './organic-gallery.js';
import {portraitPad} from './organic-portrait-panel.js';
import {pairedView} from './organic-paired-view.js';
import {setTotalHeight} from './organic-balance.js';
import {previewSize} from './organic-beginner.js';
import {hangDrawing} from './organic-height-panel.js';
import {cropPad} from './organic-crop-pad.js';
import {designFields,button,tabs,tabNames} from './organic-design-fields.js';
import {projection,tracePad} from './organic-design-pad.js';
import {setOption,contourKeys,canDress} from './organic-wardrobe.js';
import {styleName,replaceEars,stylize} from './organic-mix.js';
import {comparePoses,choosePose} from './organic-print-poses.js';
import {cutBox,labelProfile,setFitting} from './organic-products.js';
import {hasEars} from './organic-animals.js';
import {setMount} from './organic-pedestal.js';
import {parseTextFont,textSketchLayout} from './text-sketch.js';
import {createTextFontLibrary,DEFAULT_TEXT_FONT} from './text-fonts.js';
import {designStyle} from './organic-design-style.js';

const fonts=createTextFontLibrary(parseTextFont);
const tabBar=(list,key)=>list.map(k=>button('tab:'+k,tabNames[k],'aria-pressed="'+(key===k)+'"')).join('');
function showPoses(host,rows){
 host.replaceChildren();
 const tip=document.createElement('p');
 tip.textContent='オレンジは支えが必要そうな所です。面積は下向きの面を真下に投影した目安です。台座・金具は含みません。';host.append(tip);
 const group=document.createElement('div');group.className='od-gallery';host.append(group);
 for(const r of rows){
  const card=document.createElement('button');card.type='button';card.dataset.design='pose:'+r.id;
  card.disabled=r.id==='current'||!!r.error;
  card.dataset.best=!!r.best;
  const title=document.createElement('b');title.textContent=r.name;card.append(title);
  if(r.error){const p=document.createElement('small');p.textContent=r.error;card.append(p);}
  else{
   const canvas=document.createElement('canvas');canvas.width=canvas.height=170;canvas.setAttribute('aria-hidden','true');
   projection(canvas,r.mesh,'front',r.warning);card.append(canvas);
   const mark=document.createElement('span');mark.textContent=r.best?'おすすめ':r.margin==null||r.margin<0?'接地に注意':r.id==='current'?'比較元':'この姿勢へ';
   card.append(Math.round(r.area)+' mm²',mark);
  }
  group.append(card);
 }
}
export function designDock(d,ui){
 const style=document.createElement('style');style.textContent=designStyle;d.append(style);
 const root=document.createElement('div');root.className='og-design';root.hidden=true;
 ui.el('.og-beginner').before(root);
 root.innerHTML='<div class="od-topline"><button type="button" data-design="open" aria-expanded="false" aria-controls="od-panel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path d="m4 16 11-11 4 4L8 20H4zM12 8l4 4M5 2v7M1.5 5.5h7M19 14v7M15.5 17.5h7"/></svg>作品アレンジ<span></span></button><button type="button" data-design="clay" title="輪郭をつかんで4つの角度から編集">輪郭・4画面</button></div>'+
  '<div id="od-panel" hidden><div class="od-dual"><span>正面と右面を並べて編集</span><button type="button" aria-pressed="false" data-design="dual">2画面</button></div><div class="od-tabs"></div><div class="od-fields"></div><p role="status" class="od-alert" hidden></p></div>';
 const el=sel=>root.querySelector(sel);
 const opener=el('[data-design=open]'),panel=el('#od-panel'),bar=el('.od-tabs'),body=el('.od-fields'),alert=el('.od-alert');
 let reopen,printRecords,open=false,key='',prior='',lastMesh,serial=0,priorS,job,stopPhoto;
 function invalidate(){stopPhoto?.();stopPhoto=null;serial++;job?.abort();job=null;}
 const prefs={radius:10,power:80,view:'front',mirror:false,proof:'face',cropMode:'box',cropView:'front',depth:100,clip:null,whole:false,angle:45};
 const pair=pairedView(ui,prefs);
 function feedback(msg){
  alert.hidden=!msg;alert.textContent=msg;
 }
 function refresh(force=false){
  const {s,mode,busy,mesh,step,ready,info}=ui.read();
  root.hidden=mode!=='shape'||!!(step.easy&&step.page===1&&!s.proofPiece);
  root.inert=busy;
  const clay=el('[data-design=clay]');clay.hidden=!!s.proofPiece;clay.disabled=!ready||!mesh?.vertices;
  if(root.hidden){reopen=null;prior='';invalidate();pair.toggle(false);return;}
  if(s.proofPiece&&!priorS?.proofPiece){open=true;key='proof';}
  priorS=s;
  const list=tabs(s);
  if(!list.includes(key))key=list[0];
  opener.setAttribute('aria-expanded',String(open));panel.hidden=!open;
  opener.querySelector('span').textContent=s.proofPiece?'部分試し刷り':list.includes('parts')?'パーツ・輪郭・グッズ':list.map(x=>tabNames[x]).slice(0,3).join('・');
  if(!open){prior='';invalidate();pair.toggle(false);return;}
  el('.od-dual').hidden=!!s.proofPiece;
  if(s.proofPiece)pair.toggle(false);else pair.sync();
  const head=tabBar(list,key);
  if(head!==bar.dataset.tabs){bar.innerHTML=head;bar.dataset.tabs=head;}
  if(!canDress(s))prefs.proof='custom';
  if(lastMesh!==mesh)prefs.clip=null;
  if(!hasEars(s)&&['left','right'].includes(prefs.proof))prefs.proof='face';
  try{
   const html=designFields(key,{s,info,ready,mesh,bodies:ui.bodies},prefs);
   const needsMesh=['line','support','proof','goods','ideas','portrait','kit','reconstruct'].includes(key);
   if(!force&&prior===html&&(!needsMesh||mesh===lastMesh)&&!(reopen&&ready&&!busy))return;
   prior=html;lastMesh=mesh;invalidate();feedback('');body.innerHTML=html;
   if(key==='kit'){
    fitPanel(body,ui,prefs);tunePanel(body,ui,prefs);printRecords=recordPanel(body,prefs,ui);
    if(reopen&&ready&&!busy){
     const pending=reopen;reopen=null;
     queueMicrotask(()=>{if(open&&key==='kit'&&ui.read().s?.kit===pending.kit&&d.open)checkPieces(pending.pose).catch(e=>feedback(e.message));});
    }
   }else reopen=null;
   if(key==='dress')accessoryPanel(body,prefs,ui,feedback);
   if(key==='reconstruct')stopPhoto=photoBuildPanel(body,prefs,ui);
   if(key==='portrait')portraitPad(body,prefs,ui,feedback);
   if(el('[data-hang]')&&info?.fittings?.hang&&mesh)hangDrawing(el('[data-hang]'),mesh,info);
   if(key==='line'&&ready&&mesh)tracePad(body,mesh,prefs,ui);
   if(el('[data-crop]')&&ready&&mesh)cropPad(body,mesh,prefs,ui);
   if(el('[data-proof]')&&ready&&mesh)projection(el('[data-proof]'),mesh,s.proofClip?.view||'front',null,cutBox({...s,proofPiece:s.proofPiece||prefs.proof,fullProofBase:s.proofPiece?s.fullProofBase:prefs.whole},mesh,info?.pedestal));
  }catch(e){prior='';body.replaceChildren();feedback(e.message);}
 }
 async function poses(){
  const {s,mesh,ready}=ui.read();
  if(!ready||!mesh)return;
  invalidate();
  const request=job=new AbortController();
  const stamp=serial,host=el('[data-poses]'),btn=el('[data-design=poses]');
  const current=()=>stamp===serial&&d.open&&ui.read().mesh===mesh;
  btn.disabled=true;
  try{
   const rows=await comparePoses(s,mesh,prefs.angle,current,(i,n)=>{if(current())host.textContent='比較中　'+i+' / '+n;},s=>ui.preview(s,request.signal));
   if(current()){showPoses(host,rows);host.scrollIntoView({block:'nearest'});}
  }finally{if(request===job)job=null;if(current())btn.disabled=false;}
 }
 async function suggest(){
  if(!ui.read().ready)return;
  invalidate();const request=job=new AbortController(),stamp=serial;
  const target=el('[data-variants]'),btn=el('[data-design=suggest]'),input=ui.read().s;
  const current=()=>d.open&&serial===stamp&&ui.read().s===input&&target.isConnected;
  btn.disabled=true;
  try{await variantGallery(target,ui,request,current,prefs.keep);}
  finally{if(current())btn.disabled=false;if(job===request)job=null;}
 }
 async function checkPieces(resume){
  if(!ui.read().ready)return;
  pair.toggle(false);invalidate();const request=job=new AbortController(),stamp=serial;
  const target=el('[data-kit-result]'),btn=el('[data-design="kit:preview"]'),input=ui.read().s;
  const current=()=>d.open&&serial===stamp&&ui.read().s===input&&target.isConnected;
  btn.disabled=true;
  const revise=(kit,pose)=>{
   if(!current()||ui.unavailable())return;
   if(ui.operation(s=>{s.kit=kit;},true))reopen={kit,pose};
  };
  try{await kitImages(target,ui,request,current,printRecords,revise,resume);}
  catch(err){if(current()){target.textContent='';throw err;}}
  finally{if(current())btn.disabled=false;}
 }
 const val=k=>el('[data-val="'+k+'"]').valueAsNumber;
 async function product(key,remove){
  if(key!=='label'){
   const value=remove?null:key==='loop'?{diameter:val('ring'),wall:val('wall'),...(ui.read().s.fittings?.loop?.balanced?{balanced:true}:{})}:{diameter:val('bore'),depth:val('depth')};
   ui.operation(s=>setFitting(s,key,value),true);return;
  }
  if(remove){ui.operation(s=>{delete s.pedestal.label;},true);return;}
  const name=el('[data-name]').value.trim(),height=val('height'),depth=val('cut');
  if(!name||[...name].length>12)throw Error('名前を1〜12文字で入力してください。');
  if(!(height>=3&&height<=14&&depth>=.25&&depth<=1.5))throw Error('文字高は3〜14 mm、深さは0.25〜1.5 mmで指定します。');
  const stamp=++serial,btn=el('[data-design="set:label"]'),spec=ui.read().s;
  btn.disabled=true;btn.setAttribute('aria-busy','true');const old=btn.textContent;btn.textContent='文字を準備中…';
  try{
   const font=await fonts.load(DEFAULT_TEXT_FONT);
   if(!d.open||stamp!==serial||spec!==ui.read().s||ui.unavailable()||name!==el('[data-name]').value.trim()||height!==val('height')||depth!==val('cut'))return;
   const label=labelProfile(name,height,depth,textSketchLayout(font,{text:name,height,spacing:.45}));
   ui.operation(s=>{if(!s.pedestal)setMount(s,'shape','round');s.pedestal.label=label;},true);
  }finally{btn.disabled=false;btn.removeAttribute('aria-busy');btn.textContent=old;}
 }
 root.addEventListener('input',e=>{
  e.stopPropagation();
  const t=e.target,k=t.dataset.slide;
  if(key==='kit'&&!t.closest('[data-kit-result],[data-key-trial],[data-print-record]')&&el('[data-kit-result]')){
   invalidate();el('[data-kit-result]').textContent='「分割設定を更新」で変更を反映します。';
   el('[data-design="kit:preview"]').disabled=true;
  }
  if(t.hasAttribute('data-fur-amount'))t.closest('label').querySelector('output').textContent=t.value+'%';
  if(k){const o=t.closest('label').querySelector('output');o.textContent=k==='look'?styleName(+t.value):t.value+o.dataset.suffix;}
 });
 root.addEventListener('change',e=>{
  e.stopPropagation();
  if(ui.unavailable())return;
  const t=e.target,k=t.dataset.slide,v=t.value,opt=t.dataset.optDesign;
  if(t.dataset.poseCheck)ui.operation(s=>changePosture(s,t.dataset.poseCheck,t.checked),true);
  else if(t.hasAttribute('data-fur-amount'))ui.operation(s=>changePosture(s,'amount',+v));
  else if(k==='look')ui.operation(s=>stylize(s,+v));
  else if(k)ui.operation(s=>setOption(s,k,+v));
  else if(opt==='cropMode'||opt==='cropView'){prefs[opt]=v;prefs.clip=null;refresh(true);}
  else if(opt==='keep'){prefs.keep=v;refresh(true);}
  else if(opt==='angle'){prefs.angle=+v;refresh(true);}
  else if(['hand','accent','collar','shirt','pack','fabric'].includes(opt))ui.operation(s=>setOption(s,opt,v));
  else if(t.hasAttribute('data-foot-base')){prefs.whole=t.checked;refresh(true);}
  else if(t.hasAttribute('data-reinforce'))ui.operation(s=>setOption(s,'strengthen',t.checked));
  else if(t.hasAttribute('data-radius'))prefs.radius=+v||10;
  else if(t.hasAttribute('data-power'))prefs.power=+v||80;
  else if(t.hasAttribute('data-trace-pair'))prefs.mirror=t.checked;
 });
 root.addEventListener('click',async e=>{
  e.stopPropagation();
  const b=e.target.closest('button');if(!b||ui.unavailable())return;
  feedback('');
  try{
   if(b.dataset.outfit){
    if(b.getAttribute('aria-pressed')==='true'&&!(b.dataset.outfit.startsWith('tail:')&&ui.read().s.tailStand))return;
    const [k,v]=b.dataset.outfit.split(':');
    ui.operation(s=>{
     if(k==='tail')delete s.tailStand;
     if(k==='prop'&&v!=='none')delete s.grasp;
     if(k==='ear')replaceEars(s,v);else setOption(s,k,v);
    },k==='prop');
    return;
   }
   const [action,k]=(b.dataset.design||'').split(':');
   switch(action){
    case 'open':open=!open;refresh(true);return;
    case 'kit':{
     if(k==='clear')ui.operation(s=>{delete s.kit;},true);
     else if(k==='set'){if(ui.operation(s=>applyKit(el,body,val,s),true))refresh(true);}
     else if(k==='unsole')ui.operation(s=>{delete s.kit.stance;},true);
     else if(k==='untrim')ui.operation(s=>{delete s.kit.reliefs;},true);
     else if(k==='preview')await checkPieces();
     return;
    }
    case 'release':ui.operation(s=>{delete s.grasp;},true);return;
    case 'grasp':{
     const id=el('[data-grasp]').value,ref=ui.bodies.find(o=>o.id===id);
     const target=captureGrasp(cadPosition(ui.source(id))?.array,id,ref?.name,val('gripGap'),val('reach'));
     ui.operation(s=>{setOption(s,'prop','none');s.grasp=target;organicProfile(s);},true);return;
    }
    case 'suggest':await suggest();return;
    case 'dual':ui.host.querySelector('.od-inspect [data-leave]')?.click();pair.toggle(!pair.active());return;
    case 'fixTotal':ui.operation(s=>setTotalHeight(s,val('total'),previewSize([ui.read().mesh]),ui.read().info),true);return;
    case 'unfix':ui.operation(s=>{delete s.sizeLock;});return;
    case 'balance':ui.operation(s=>{const r=s.fittings.loop;r.balanced=!r.balanced;},true);return;
    case 'tab':key=k;refresh(true);return;
    case 'line':prefs.view=k;refresh(true);return;
    case 'look':ui.operation(s=>stylize(s,+k));return;
    case 'neutral':ui.operation(s=>{for(const f of contourKeys)setOption(s,f,0);});return;
    case 'compare':ui.compare();return;
    case 'poses':await poses();return;
    case 'unstand':ui.operation(s=>{delete s.tailStand;},true);return;
    case 'stand':{
     if(!ui.read().ready)return;
     invalidate();const request=job=new AbortController(),stamp=serial,target=el('[data-tripod]'),s=ui.read().s;
     const current=()=>stamp===serial&&d.open&&target.isConnected&&s===ui.read().s;
     b.disabled=true;
     try{await compareTail(ui,target,request,current);}finally{if(current())b.disabled=false;}
     return;
    }
    case 'clay':{
     const {editClay}=await import('./organic-clay-editor.js');
     if(d.open&&ui.read().ready&&!ui.unavailable()&&!ui.host.querySelector('.od-clay')){
      ui.host.querySelector('.od-inspect [data-leave]')?.click();pair.toggle(false);
      invalidate();job=new AbortController();
      editClay(ui,job.signal);
     }
     return;
    }
    case 'detail':{
     if(!ui.read().ready||!ui.read().mesh)throw Error('立体の更新が終わってからお試しください。');
     const {detailEditor}=await import('./organic-detail-editor.js');
     if(d.open&&ui.read().ready&&open&&!ui.unavailable()){
      invalidate();job=new AbortController();
      detailEditor(ui,k,job.signal);
     }
     return;
    }
    case 'walk':ui.operation(s=>walk(s,k),true);return;
    case 'fur':ui.operation(s=>setFur(s,k),true);return;
    case 'pose':ui.operation(s=>choosePose(s,k),true);return;
    case 'remove':case 'set':await product(k,action==='remove');return;
    case 'bare':ui.operation(s=>{for(const k of ['collar','shirt','pack','loft','fabric'])setOption(s,k,k==='loft'?100:k==='fabric'?'plain':'none');});return;
    case 'back':case 'front':pair.toggle(false);ui.frame(action);return;
    case 'base':ui.operation(s=>setMount(s,'shape','round'),true);return;
    case 'piece':prefs.proof=k;refresh(true);return;
    case 'stl':ui.proof(prefs.proof,prefs.whole,true,prefs.clip);return;
    case 'download':ui.proof(prefs.proof,prefs.whole,false,prefs.clip);return;
    case 'whole':ui.operation(s=>{delete s.proofPiece;delete s.fullProofBase;delete s.proofClip;},true);return;
   }
  }catch(e){feedback(e.message);ui.message(e.message,true);}
 });
 return {sync:()=>refresh(),dispose(){invalidate();pair.dispose();prefs.photo=null;prefs.views=null;}};
}
