import {cutAxes,cutFromPoints,cutTrace,cutPosition,dot2} from './drawing-cut-path.js';
import {viewPoints} from './drawing-annotations.js';
import {drawingPaperPoint,drawingPointOmitted} from './drawing-break.js';

export const cutModes='<option value="angled">斜め（2点）</option><option value="step-horizontal">段付き（横に進む）</option><option value="step-vertical">段付き（縦に進む）</option>';
export const cutButtons='<button id="drawing-cut-back" type="button" hidden>1点戻す</button><button id="drawing-cut-finish" type="button" hidden>段付き断面を確定</button>';
export const cutAngleField='<label id="drawing-cut-angle-label" hidden>切断角度 (°)<input id="drawing-cut-angle" type="number" min="0" max="179.999999" step="any"></label>';

export function cutHint(mode,count=0){
 if(mode==='angled')return count?'同じ図の2点目を選ぶと斜め断面ができます。':'切断線が通る2点を同じ図で選びます。円の中心にも吸着します。';
 if(mode.startsWith('step-'))return (count?count+'点を選択中。':'')+'通したい穴の中心を同じ図で順に選び、「段付き断面を確定」またはEnterで作ります。';
 return '正投影図に切断線を置いてください。円の中心・端点に吸着します';
}

export function cutPointsInView(view){
 return [...(view.holeMachining??[]).map(h=>h.center),...(view.threadShafts??[]).map(h=>h.center),...viewPoints(view)];
}

export function snapCutPick(view,frame,p,free){
 let best=p,distance=2.3/frame.scale;
 if(!free)for(const point of cutPointsInView(view)){
  if(drawingPointOmitted(frame,point))continue;
  const d=Math.hypot(point[0]-p[0],point[1]-p[1]);
  if(d<distance){best=point;distance=d;}
 }
 return best;
}

export function dragCutPick(section,view,frame,p,free,origin){
 const offset=cutPosition(section,p);
 let best=offset,distance=1.5/frame.scale;
 const {along,across}=cutAxes(section);
 if(!free)for(const q of cutPointsInView(view)){
  if(drawingPointOmitted(frame,q))continue;
  const candidate=cutPosition(section,q);
  if(section.steps&&Math.abs((dot2(p,across)-offset)-(dot2(q,across)-candidate))>1e-5)continue;
  if(Math.abs(candidate-offset)<distance){best=candidate;distance=Math.abs(candidate-offset);}
 }
 return Number.isFinite(best)?best:origin;
}

export function drawCutPreview(svg,mode,picks,cursor,view,frame){
 const ns=svg.namespaceURI;
 const group=document.createElementNS(ns,'g');
 group.setAttribute('data-action-preview','true');
 group.setAttribute('pointer-events','none');
 const draw=(name,attrs)=>{
  const child=document.createElementNS(ns,name);
  for(const [k,val] of Object.entries(attrs))child.setAttribute(k,String(val));
  group.append(child);
 };
 const map=p=>drawingPaperPoint(frame,p);
 let path=[];
 if(picks.length<16){
  try{
   const s=cutFromPoints('',mode,[...picks,cursor]);
   path=cutTrace(s,view.viewBox);
  }catch{ /* waiting for a second distinct point */ }
 }
 if(path.length)draw('path',{d:'M '+path.map(p=>map(p).join(' ')).join(' L '),stroke:'#007f9c','stroke-width':.5,fill:'none','stroke-dasharray':'2 1'});
 for(const point of [...picks,cursor]){
  const [cx,cy]=map(point);
  draw('circle',{cx,cy,r:1.15,stroke:'#006988','stroke-width':.45,fill:point===cursor?'white':'#2cd2e6'});
 }
 svg.append(group);
}

export function pivotCutAngle(s,box,angle){
 const center=[box[0]+box[2]/2,box[1]+box[3]/2],{along,across}=cutAxes(s);
 const pivot=along.map((v,i)=>v*dot2(center,along)+across[i]*s.coordinate);
 return {angle,coordinate:dot2(pivot,cutAxes({...s,angle}).across)};
}
