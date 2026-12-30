import {tunePhotoPart} from './organic-photo-parts.js';
import {clearMask,recordMask,retainMask} from './organic-mask.js';
import {attachLayer,rebound} from './organic-follow.js';
import {editLayer,layerAction,addRegion} from './organic-layer-ui.js';
import {savePhotos} from './organic-reference.js';
import {axes} from './organic-shapes.js';
import {organicPreset,organicProfile} from './organic-profile.js';
import {keyOf,rounded} from './organic-edit.js';
import {attachEnd,bridge,duplicateBranch,pose,setLinked,setSection} from './organic-rig.js';
import {outlineExample,outlineField,readCuts} from './organic-outlines.js';
import {readGuards,readGestures} from './organic-brush.js';

const handle=text=>{
 if(!text)return null;
 const [kind,i]=text.split('.');
 return {kind,i:+i};
};
function replaceShape(s,data){
 const blank={...organicPreset('tail'),detail:s.detail,points:[],blobs:[],...data};
 for(const key of Object.keys(s))delete s[key];
 Object.assign(s,blank);
}
export function commitPaint(s,stroke){
 if(stroke.brush==='mask'){
  attachLayer(organicProfile(s),stroke);recordMask(s,stroke,stroke.erase);return;
 }
 retainMask(s,stroke);
 const strokes=s.surface??=[];
 strokes.push(stroke);readGestures(strokes);
 attachLayer(organicProfile(s),stroke);
}
export function surfacePick(s,t,hit){
 const center=hit.point.map(rounded);
 if(t.brush==='region'){
  addRegion(s,t,hit);
 }else if(t.brush==='guard'){
  const normal=t.guardAxis==='auto'?hit.normal.slice():axes['XYZ'.indexOf(t.guardAxis)];
  (s.guards??=[]).push({kind:t.guardKind,center,normal:[...normal],radius:t.guardRadius});
  readGuards(s.guards);t.guardIndex=s.guards.length-1;
 }else if(t.brush==='cut'){
  const cut={center,diameters:t.cut.slice(),blend:t.roundCut,mirror:!!t.brushMirror,follow:t.follow!==false};
  attachLayer(organicProfile(s),cut);
  (s.cuts??=[]).push(cut);t.layer='cuts'+(s.cuts.length-1);
  readCuts(s.cuts);t.cutIndex=s.cuts.length-1;
 }else if(t.brush==='bridge'){
  if(t.body)replaceShape(s,{targets:[t.body,t.otherBody].filter(Boolean)});
  const h=bridge(s,t.firstHit,hit,t);organicProfile(s);
  return h;
 }
}

export function recallSettings(s,t,key){
 if(key==='cut'&&s.cuts?.length){
  t.cutIndex=Math.min(t.cutIndex,s.cuts.length-1);
  const q=s.cuts[t.cutIndex];t.cut=q.diameters.slice();t.roundCut=q.blend??0;
 }
 if(key==='guard'&&s.guards?.length){
  t.guardIndex=Math.min(t.guardIndex,s.guards.length-1);
  const g=s.guards[t.guardIndex];t.guardKind=g.kind;t.guardRadius=g.radius;
  const axis=axes.findIndex(n=>n.every((v,j)=>v===g.normal[j]));
  t.guardAxis=axis<0?'auto':'XYZ'[axis];
 }
}
export function organicActions(t,ui){
 function option(k,v){
  if(editLayer(t,ui,k,v))return true;
  if(['ik','ikPole','keepPhotos','brushMirror','follow','invert','scaleAxis'].includes(k)){
   t[k]=v;
   if(k==='ik'){t.multi=false;t.group=[];ui.panel();ui.sync();}
   return true;
  }
  if(['pullMode','guardKind','guardAxis','copyAxis','poseAxis','poseSide','carryBlobs','otherBody','source','autoDetail'].includes(k)){
   t[k]=v;
   if(k==='guardKind')ui.panel();
   return true;
  }
  if(['power','radius','edge','roundCut','poseAngle','copyAngle','guardRadius','spacing','reliefDepth','guardMargin','localScale','scaleDepth','regionDepth','regionHeight','regionWidth'].includes(k)){
   if(v!==''&&Number.isFinite(+v))t[k]=+v;
   return true;
  }
  if(/^cut[012]$/.test(k)){if(v!=='')t.cut[+k.at(-1)]=+v;return true;}
  const part=/^photo(Thick|Move)(\d+)$/.exec(k);
  if(part){
   const item=t.pads?.parts?.[+part[2]];
   if(item)tunePhotoPart(item,part[1]==='Thick'?+v:item.thickness??100,part[1]==='Move'?+v:item.advance??0);
   return true;
  }
  if(['ow','od','oh','oz'].includes(k)){
   t.pads[{ow:'width',od:'depth',oh:'height',oz:'z'}[k]]=v===''?NaN:+v;return true;
  }
  if(k==='cutIndex'||k==='guardIndex'){
   t[k]=+v;recallSettings(ui.shape(),t,k==='cutIndex'?'cut':'guard');ui.panel();ui.review();return true;
  }
  if(['anchor','endAnchor','branchMirror','localShape'].includes(k)){
   ui.change((s,h)=>{
    if(k==='localShape')setSection(s,h,v==='common'?null:{shape:v,ratio:v==='ellipse'?.65:1,roll:0});
    else if(k==='branchMirror')setLinked(s,h.kind,v);
    else attachEnd(s,h.kind,k,handle(v));
    organicProfile(s);
   });
   return true;
  }
  if(['localRatio','localRoll'].includes(k)){
   ui.adjust(k,(s,h)=>setSection(s,h,{...s.pointSections[keyOf(h)],[k==='localRatio'?'ratio':'roll']:k==='localRatio'?+v/100:+v}));
   return true;
  }
  if(/^(holeAt|guardAt)[012]$/.test(k)){
   if(v!=='')ui.adjust(k,s=>{
    const item=k.startsWith('hole')?s.cuts.at(Math.min(s.cuts.length-1,t.cutIndex)):s.guards.at(Math.min(s.guards.length-1,t.guardIndex));
    const info=k.startsWith('hole')?organicProfile(s):null;
    if(info)rebound(info,item);
    item.center[+k.at(-1)]=+v;
    if(info)attachLayer(info,item);
   });
   return true;
  }
  return false;
 }
 function action(k){
  if(layerAction(t,ui,k))return true;
  if(k==='maskClear'||k==='maskInvert'){
   ui.change(s=>{if(k==='maskClear')clearMask(s);else s.maskInverse=!s.maskInverse;});return true;
  }
  if(k==='maskAdd'||k==='maskErase'){t.maskErase=k==='maskErase';ui.panel();return true;}
  if(k==='samplePads'||k==='clearfront'||k==='clearside'){
   if(k==='samplePads')t.pads=outlineExample();
   else t.pads[k.slice(5)]=[];
   ui.panel();return true;
  }
  const commands={
   pose:(s,h)=>pose(s,h,{axis:t.poseAxis,degrees:t.poseAngle,reverse:t.poseSide==='root',carryBlobs:t.carryBlobs}),
   duplicate:(s,h)=>duplicateBranch(s,h,false,t.copyAngle,t.copyAxis),
   detach:(s,h)=>duplicateBranch(s,h,true),
   useBody:s=>{
    if(!t.source)throw Error('部品を選んでください。');
    replaceShape(s,{targets:[t.source]});return null;
   },
   buildPads:s=>{
    outlineField(t.pads);
    if(s.outlines){
     if(s.outlines.back&&JSON.stringify(s.outlines.front)!==JSON.stringify(t.pads.front))delete t.pads.back;
     s.outlines=structuredClone(t.pads);
    }
    else replaceShape(s,{outlines:structuredClone(t.pads)});
    savePhotos(t,s);
    return null;
   },
   cutResize:s=>{
    const q=s.cuts[Math.min(t.cutIndex,s.cuts.length-1)];q.diameters=t.cut.slice();q.blend=t.roundCut;readCuts(s.cuts);
   },
   guardResize:s=>{s.guards[Math.min(t.guardIndex,s.guards.length-1)].radius=t.guardRadius;readGuards(s.guards);},
   cutRemove:s=>{s.cuts.splice(Math.min(t.cutIndex,s.cuts.length-1),1);t.cutIndex=Math.max(0,Math.min(t.cutIndex,s.cuts.length-1));recallSettings(s,t,'cut');},
   guardRemove:s=>{s.guards.splice(Math.min(t.guardIndex,s.guards.length-1),1);t.guardIndex=Math.max(0,Math.min(t.guardIndex,s.guards.length-1));recallSettings(s,t,'guard');},
   removeStroke:s=>{s.surface.pop();}
  };
  if(!Object.hasOwn(commands,k))return false;
  ui.change(commands[k],['buildPads','useBody','duplicate','detach','pose'].includes(k));
  return true;
 }
 return {action,option};
}
