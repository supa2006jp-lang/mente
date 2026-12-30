import {printTabs,printDefaults} from './organic-fabrication.js';
import {Vector3} from 'three';
import {flowPanel,flowSettings,addFlowGuide,flowStroke} from './organic-flow.js';
import {facePanel,faceState,makeFace,changeFace} from './organic-face.js';
import {poses,posePanelHTML,restorePose,savePose} from './organic-pose-bank.js';
import {unpair} from './organic-unpair.js';
import {choosePart} from './organic-parts.js';
import {commitPaint} from './organic-actions.js';
import {trackInks} from './organic-ink-motion.js';
import {tangent} from './organic-motif.js';

export const extraTabs={...printTabs,face:facePanel,flow:(_,t)=>flowPanel(t),poses:posePanelHTML};
export const extraBrush={faceSeed:'face',flowOutline:'flow',flowGuide:'flow',jointPick:'figure'};
export function characterDefaults(t){
 printDefaults(t);
 Object.assign(t,flowSettings(),{poseTitle:'',poseConfirm:'',eyeSide:'both',sculptColors:true,photoDiff:false,photoSource:'auto',photoThreshold:42,traced:{},seedFace:false});
}
export function characterTools(t,ui){
 function paint(s,stroke){trackInks(s,t,stroke);commitPaint(s,stroke);}
 function flowWire(){
  if(t.panel!=='flow'||!t.flowArea)return;
  const {point,normal,right,loop}=t.flowArea,{u,v}=tangent(normal,right);
  const line=([x,y])=>new Vector3(...point).addScaledVector(u,x).addScaledVector(v,y).toArray();
  ui.view.boundary([...loop,loop[0]].map(line));
  for(const guide of t.flowLines)ui.view.boundary(guide.map(line),0x00cd98);
 }
 function pick(hit){
  if(t.brush==='faceSeed'){
   const mesh=ui.mesh();ui.stop();t.seedFace=false;
   ui.change(s=>makeFace(s,mesh,hit));return true;
  }
  if(t.brush==='flowOutline'){
   t.flowArea=hit;t.flowLines=[];ui.start('flowGuide');return true;
  }
  return false;
 }
 function guide(path){
  try{addFlowGuide(t,path);ui.repaint();ui.note('流れ '+t.flowLines.length+' 本。「囲んだ部分に模様を付ける」で反映します。');}
  catch(e){ui.note(e.message,true);}
 }
 function option(input,k,v){
  if(k.startsWith('face-')||k==='photoThreshold'){
   const out=input.closest('label')?.querySelector('output');if(out)out.textContent=v+out.dataset.unit;
   if(k==='photoThreshold'){t.photoThreshold=+v;ui.photos.refresh();}
  }else if(k==='photoDiff'||k==='photoSource'){
   t[k]=v;ui.repaint();
   if(t.photoDiff&&!t.overlay)ui.photos.action(t.pictures?.front||ui.shape().outlines?'overlay-front':'overlay-side');
   ui.photos.refresh(true);
  }else if(k==='sculptColors'){t.sculptColors=v;ui.repaint();}
  else if(k==='poseTitle')t.poseTitle=v;
  else if(k==='eyeSide'){t.eyeSide=v;ui.repaint();}
  else if(k==='flowKind'||k==='flowInvert')t[k]=v;
  else if(['flowSpacing','flowHeight','flowFade','flowDepth'].includes(k))t[k]=v===''?NaN:+v;
  else return false;
  return true;
 }
 function finish(k,v){
  const item=k.slice(5),value=['gap','height','size'].includes(item)?+v:+v/100;
  ui.change(s=>changeFace(s,ui.mesh(),item,value,t.eyeSide));
 }
 function action(k){
  if(k==='unpair-part'||k==='unpair-layer'){
   ui.change(s=>{
    const key=k==='unpair-part'?'regions.'+t.regionIndex:t.layer.replace(/(\d+)$/,'.$1');
    choosePart(s,t,key);unpair(s,t);
   });
  }else if(k==='autoFace')ui.change(s=>makeFace(s,ui.mesh()));
  else if(k==='seedFace'){
   if(!t.seedFace)ui.view.frame('front');
   t.seedFace=!t.seedFace;ui.start('faceSeed');
  }else if(k==='singleEye'){
   ui.change(s=>{
    const eyes=faceState(s).eyes;
    const a=eyes.find(a=>a.key===t.eyeSide)||eyes[0];
    choosePart(s,t,a.key);unpair(s,t);t.eyeSide=a.key;
   });
  }else if(k.startsWith('mood-'))ui.change(s=>changeFace(s,ui.mesh(),k.slice(5),0,t.eyeSide));
  else if(k==='removeMouth')ui.change(s=>{const a=faceState(s).mouth;if(a)s.regions.splice(a.i,1);});
  else if(k==='flowOutline'||k==='flowGuide')ui.start(k);
  else if(k==='flowUndo'){t.flowLines.pop();ui.repaint();}
  else if(k==='flowClear'){ui.stop();t.flowArea=null;t.flowLines=[];ui.repaint();}
  else if(k==='fillFlow'){
   const stroke=flowStroke(t);ui.stop();
   if(ui.change(s=>{paint(s,stroke);t.layer='surface'+(s.surface.length-1);})){
    t.flowArea=null;t.flowLines=[];ui.repaint();
   }
  }else if(k==='poseEdit'){
   const b=ui.shape().branches;const kind=b?.length?'branch0':ui.shape().points.length?'points':'blobs';
   ui.handle({kind,i:b?.length?b[0].points.length-1:0});
  }else if(k==='poseSave')ui.change(s=>{savePose(s,t.poseTitle);t.poseTitle='';});
  else if(/^pose(Write|Use|Drop)-\d+$/.test(k)){
   const [op,n]=k.split('-');
   if(op!=='poseUse'&&t.poseConfirm!==k){t.poseConfirm=k;ui.repaint();return true;}
   t.poseConfirm='';
   ui.change(s=>{
    if(op==='poseUse'){restorePose(s,+n);t.footFloor=null;t.footSpan=100;}
    if(op==='poseDrop')poses(s).splice(+n,1);
    if(op==='poseWrite')savePose(s,poses(s)[+n].name,true);
   });
  }else return false;
  return true;
 }
 return {paint,flowWire,pick,guide,action,option,finish};
}
