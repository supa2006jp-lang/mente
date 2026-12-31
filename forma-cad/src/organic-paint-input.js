import {forming} from './organic-clay-palette.js';
import {steadyLine} from './organic-clay-adjust.js';
import {clayInput} from './organic-clay-input.js';
import {mirrorRow} from './organic-shapes.js';
import {advect,trackInks} from './organic-ink-motion.js';
import {organicProfile} from './organic-profile.js';
import {faceGuards,hasExpression} from './organic-expression-print.js';
import {brushMask} from './organic-mask.js';
import {Vector3} from 'three';
import {simplifyLoop} from './organic-regions.js';
import {patterns} from './organic-relief.js';
import {paintPair,readGestures,readGuards,surfaceData} from './organic-brush.js';
import {padPoints} from './organic-panels.js';
import {limit,rounded} from './organic-edit.js';

function consume(e){e.stopImmediatePropagation();e.preventDefault();}
const dist=(a,b)=>Math.hypot(...a.slice(0,3).map((v,i)=>v-b[i]));
const sample=h=>[...h.point,...h.normal].map(v=>Math.round(v*1e5)/1e5);
const svgNS='http://www.w3.org/2000/svg';
export function paintInput(view,api){
 const {canvas,camera,controls}=view;
 const clay=clayInput(view,api);
 const signals=new AbortController(),on=(name,fn)=>canvas.addEventListener(name,fn,{capture:true,passive:false,signal:signals.signal});
 const layer=document.createElementNS(svgNS,'svg');
 layer.classList.add('og-paint');layer.setAttribute('aria-hidden','true');
 const outline=document.createElementNS(svgNS,'circle'),track=document.createElementNS(svgNS,'polyline');
 const twin=outline.cloneNode(false);
 twin.dataset.mirrorCursor='';twin.style.display='none';outline.style.display='none';
 layer.append(track,outline,twin);canvas.after(layer);
 let drag=null,frame=0;
 function scale(){return canvas.clientWidth*camera.zoom/(camera.right-camera.left);}
 function pos(e){const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];}
 function hide(){
  clay.hide();twin.style.display='none';outline.style.display='none';track.setAttribute('points','');
 }
 function ring(p,t){
  if(!t.brush)return hide();
  twin.style.display='none';
  if(t.brush==='flowOutline'||t.brush==='patch'||t.brush==='region'&&t.regionMode==='lasso'){outline.style.display='none';return;}
  const r=['stamp','repin'].includes(t.brush)?(t.brush==='stamp'&&t.piece!=='mine'?t.pieceSize/2:1):t.brush==='region'?t.regionWidth/2:t.brush==='cut'?t.cut[0]/2:t.brush==='guard'?t.guardRadius:t.brush==='bridge'?t.diameter/2:t.radius;
  outline.style.display='';outline.setAttribute('cx',p[0]);outline.setAttribute('cy',p[1]);
  outline.setAttribute('r',Math.max(3,scale()*r));layer.dataset.mode=t.brush;
  if(!t.brushMirror)return;
  const {s,ready}=api.state(),hit=s&&ready&&(drag?.picker||view).hit(p);
  if(!hit)return;
  const q=new Vector3(...mirrorRow(s,hit.point)).project(camera);
  const x=(1+q.x)*canvas.clientWidth/2,y=(1-q.y)*canvas.clientHeight/2;
  if(Math.hypot(p[0]-x,p[1]-y)<2)return;
  twin.setAttribute('cx',x);twin.setAttribute('cy',y);twin.setAttribute('r',Math.max(3,scale()*r));
  twin.style.display='';
 }
 function live(base,stroke,vertices){
  view.live(vertices);api.thickness(vertices);
  if(stroke.dragInks?.length){
   const {s,motion}=api.state();
   if(s)view.painted(s,advect(s,base,{vertices},stroke,motion),true);
  }
 }
 function proposal(){
  if(!drag||frame||drag.lasso||drag.stroke.brush==='flowGuide'||['refine','rebuild'].includes(drag.stroke.brush))return;
  frame=requestAnimationFrame(()=>{
   frame=0;if(!drag)return;
   const {base,stroke,guards,normals,floor}=drag;
   if(stroke.brush==='mask'){
    const s=api.state().s;
    view.tint(s.guards,brushMask(s,drag.profile,null,{...stroke,erase:stroke.erase!==!!s.maskInverse}));return;
   }
   live(base,stroke,paintPair(base,stroke,api.state().s,guards,normals,floor).vertices);
  });
 }
 function lassoHit(pixels){
  pixels=steadyLine(pixels,api.state().tool.steady,true);
  const min=[0,1].map(i=>Math.min(...pixels.map(p=>p[i]))),max=[0,1].map(i=>Math.max(...pixels.map(p=>p[i])));
  const mid=min.map((q,i)=>(q+max[i])/2);
  if(max.some((v,i)=>v-min[i]<4))throw Error('範囲を少し大きく囲んでください。');
  const sp=scale(),toWorld=(x,y,z)=>new Vector3(x,y,z).applyQuaternion(camera.quaternion);
  // Allow the stroke to start off the silhouette. Use an actual ray hit
  // inside the outline to set the depth for a shallow inlay.
  let anchor;
  for(const px of [mid,...pixels.filter((_,i)=>!(i%Math.ceil(pixels.length/24)))]){
   const hit=view.hit(px);
   if(hit){anchor=toWorld((mid[0]-px[0])/sp,(px[1]-mid[1])/sp,0).add(new Vector3(...hit.point));break;}
  }
  if(!anchor)throw Error('表面に重なるように範囲を囲んでください。');
  const loop=simplifyLoop(pixels.map(p=>[(p[0]-mid[0])/sp,(mid[1]-p[1])/sp]),Math.max(.025,.85/sp));
  return {point:anchor.toArray(),normal:toWorld(0,0,1).toArray(),right:toWorld(1,0,0).toArray(),loop};
 }
 function update(p){
  if(drag.lasso){
   if(dist(drag.pixels.at(-1),p)<2)return;
   drag.pixels.push(p);if(drag.pixels.length>512)drag.pixels=drag.pixels.filter((_,i)=>!(i%2));
   track.setAttribute('points',[...drag.pixels,drag.pixels[0]].join(' '));return;
  }
  if(drag.stroke.brush==='scale')return;
  const {start,stroke,picker,mode}=drag;
  const dx=p[0]-start[0],dy=p[1]-start[1];
  if(stroke.brush==='grab'||stroke.brush==='bend'){
   const delta=mode==='screen'?new Vector3(dx,-dy,0).applyQuaternion(camera.quaternion):
    mode==='normal'?new Vector3(...stroke.path[0].slice(3)).multiplyScalar(-dy):
    new Vector3().setComponent('XYZ'.indexOf(mode),Math.abs(dx)>Math.abs(dy)?dx:-dy);
   stroke.delta=delta.divideScalar(scale()).clampLength(0,stroke.radius*2).toArray().map(rounded);
   track.setAttribute('points',[start,p].join(' '));
   api.note(stroke.brush==='bend'?'曲げる ・ 先端を動かす方向へドラッグ':'伸ばす距離　'+(Math.hypot(...stroke.delta)*stroke.strength).toFixed(2)+' mm');
  }else{
   const last=drag.pixels.at(-1),length=Math.hypot(last[0]-p[0],last[1]-p[1]);
   if(length<1.5)return;
   // Interpolate sparse events in screen space and raycast every sample, so
   // a fast stroke still follows a curved surface instead of cutting across.
   const count=Math.min(32,Math.ceil(length/Math.max(2,stroke.radius*scale()*.28)));
   for(let i=1;i<=count;i++){
    const q=[last[0]+(p[0]-last[0])*i/count,last[1]+(p[1]-last[1])*i/count];
    const hit=picker.hit(q);if(!hit)continue;
    if(dist(stroke.path.at(-1),hit.point)<stroke.radius*.09)continue;
    drag.pixels.push(q);stroke.path.push(sample(hit));
    if(stroke.path.length>192){
     stroke.path=stroke.path.filter((_,i)=>i%2===0);
     drag.pixels=drag.pixels.filter((_,i)=>i%2===0);
    }
   }
   track.setAttribute('points',drag.pixels.join(' '));
  }
  proposal();
 }
 function finish(e,abort=false){
  if(!drag||e&&e.pointerId!==drag.id)return;
  if(e){consume(e);if(!abort)update(pos(e));}
  const {stroke,base,picker,id,lasso,pixels,guards,floor}=drag;
  drag=null;cancelAnimationFrame(frame);frame=0;
  picker?.dispose();controls.enabled=true;
  if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
  hide();
  if(lasso){
   if(!abort)try{api.pick(lassoHit(pixels));}catch(err){api.note(err.message,true);}
   return;
  }
  if(stroke.brush==='flowGuide'){if(!abort)api.guide(stroke.path);return;}
  if(stroke.brush==='mask'){
   const s=api.state().s;
   if(abort||!api.commit(stroke))view.tint(s.guards,brushMask(s,organicProfile(s)));
   return;
  }
  if(abort){live(base,stroke,base.vertices);api.note('表面の操作を中止しました。');return;}
  if((stroke.brush==='grab'||stroke.brush==='bend')&&Math.hypot(...stroke.delta)<.001){
   view.live(base.vertices);api.note('表面を押したまま、動かしたい方向にドラッグしてください。');return;
  }
  // Keep the visible dab until the worker returns its verified mesh.
  if(!['refine','rebuild'].includes(stroke.brush)){
   const vertices=paintPair(base,stroke,api.state().s,guards,undefined,floor).vertices;
   if(api.review?.({base,stroke,vertices,preview:live}))return;
   view.live(vertices);
  }
  if(!api.commit(stroke))live(base,stroke,base.vertices);
 }
 on('pointerdown',e=>{
  if(drag){consume(e);return;}
  const {s,tool:t,ready,base,busy}=api.state(),brush=t.brush;
  if(!s||!brush||forming(brush)||e.button!==0||!e.isPrimary||busy)return;
  if(!ready||!base){consume(e);api.note('プレビューができてから表面を選んでください。');return;}
  const p=pos(e);
  if(brush==='flowOutline'||brush==='patch'||brush==='region'&&t.regionMode==='lasso'){
   consume(e);hide();layer.dataset.mode='lasso';drag={id:e.pointerId,lasso:true,pixels:[p]};
   controls.enabled=false;canvas.setPointerCapture(e.pointerId);return;
  }
  const hit=view.hit(p);
  if(!hit)return;
  consume(e);hide();
  if(['cut','guard','bridge','region','repin','stamp','faceSeed','jointPick','gapPick'].includes(brush)){api.pick(hit);return;}
  const stroke={brush,path:[sample(hit)],radius:t.radius,strength:t.power/100,mirror:t.brushMirror,follow:t.follow};
  if(brush==='flowGuide')stroke.radius=2;
  const state=api.state();
  if(state.easy&&s.protectFace!==false&&hasExpression(s)&&!['mask','flowGuide'].includes(brush))stroke.protectFace=true;
  trackInks(s,t,stroke);
  if(patterns.includes(brush))Object.assign(stroke,{spacing:t.spacing,depth:t.reliefDepth,invert:t.invert});
  if(brush==='scale'){
   if(t.scaleDepth<0||t.scaleDepth>=t.radius){api.note('中心の深さは0以上で、ブラシ半径より小さくしてください。',true);return;}
   if(t.localScale===100){api.note('100% より大きくすると膨張、小さくすると収縮します。');return;}
   Object.assign(stroke,{strength:1,scale:t.localScale/100,axis:t.scaleAxis,pivot:hit.point.map((x,i)=>x-hit.normal[i]*t.scaleDepth)});
  }
  if(brush==='grab'||brush==='bend'){
   stroke.delta=[0,0,0];
   if(t.adaptive)stroke.adaptive=true;
  }
  if(brush==='refine'||brush==='rebuild')stroke.edge=t.edge;
  else if(t.autoDetail&&brush!=='restore'&&brush!=='smooth'&&brush!=='scale')stroke.detail=true;
  if(brush==='mask')stroke.erase=!!t.maskErase;
  try{if(brush!=='mask'&&brush!=='flowGuide')readGestures([stroke]);}catch(err){api.note(err.message,true);return;}
  const profile=s.maskStack?.length?organicProfile(s):null,mask=brushMask(s,profile);
  drag={id:e.pointerId,base,stroke,profile,mode:t.pullMode,start:p,pixels:[p],picker:view.captureSurface(),
    normals:surfaceData(base),guards:[...readGuards(s.guards),...stroke.protectFace?faceGuards(s,profile,state.motion):[],...mask?[mask]:[]],floor:s.limbRatios?.legs?(profile||organicProfile(s)).floor:s.floorZ};
  controls.enabled=false;canvas.setPointerCapture(e.pointerId);
  ring(p,t);proposal();
 });
 on('pointermove',e=>{
  const {s,tool:t,busy}=api.state();
  if(!s||!t.brush||forming(t.brush)||busy)return;
  if(drag&&drag.id!==e.pointerId)return;
  const p=pos(e);ring(p,t);
  if(drag){consume(e);update(p);}
 });
 on('pointerleave',()=>{if(!drag&&!clay.dragging())hide();});
 on('pointerup',e=>finish(e));on('pointercancel',e=>finish(e,true));on('lostpointercapture',e=>finish(e,true));
 on('wheel',e=>{if(drag)consume(e);});
 return {hide,cancel(){clay.cancel();finish(null,true);},dragging:()=>!!drag||clay.dragging(),dispose(){clay.dispose();finish(null,true);signals.abort();layer.remove();}};
}

export function bindOutlinePads(d,t,note){
 let current=null;
 function draw(e){
  const {pad,points}=current;
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(pad.getScreenCTM().inverse());
  const x=rounded(limit(p.x,0,200)),y=rounded(limit(232-p.y,0,232)),last=points.at(-1);
  if(last&&Math.hypot(x-last[0],y-last[1])<1.25)return;
  points.push([x,y]);
  if(points.length>512)current.points=points.filter((_,i)=>i%2===0);
  pad.querySelector('polygon').setAttribute('points',padPoints(current.points));
 }
 function finish(e,abort){
  if(!current||e&&e.pointerId!==current.id)return;
  const {pad,id,points}=current,key=pad.dataset.outline;
  if(e&&!abort)draw(e);
  if(abort||points.length<3){
   pad.querySelector('polygon').setAttribute('points',padPoints(t.pads[key]));
   if(!abort)note('枠の中で輪郭をひと筆で囲んでください。');
  }else{
   t.pads[key]=current.points;(t.traced??={})[key]=(t.traced[key]||0)+1;
   note('輪郭を記録しました。寸法を確認して下のボタンで反映します。');
  }
  current=null;if(pad.hasPointerCapture(id))pad.releasePointerCapture(id);
 }
 d.addEventListener('pointerdown',e=>{
  const pad=e.target.closest('[data-outline]');
  if(!pad||current||e.button!==0||!e.isPrimary||!t.pads)return;
  consume(e);current={pad,id:e.pointerId,points:[]};pad.setPointerCapture(e.pointerId);draw(e);
 });
 d.addEventListener('pointermove',e=>{if(current?.id===e.pointerId){consume(e);draw(e);}});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])d.addEventListener(event,e=>finish(e,event!=='pointerup'));
 return {dragging:()=>!!current,cancel:()=>finish(null,true)};
}
