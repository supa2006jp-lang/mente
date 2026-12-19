import {requestOverlayFrame,cancelOverlayFrame} from './viewport-frames.js';
import {footDragHandles} from './rib-foot-handles.js';
import * as THREE from 'three';
import {ribFreeRect,ribLabelPositions} from './rib-focus-data.js';
export function footLengthOverlay({dialog,canvas,camera,controls,onCount,onEdit,onMove,onReject,maxLength}){
 const host=document.createElement('div');host.dataset.ribFootOverlay=dialog.id;host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:1091;overflow:hidden';document.body.append(host);
 const handles=onMove&&controls?footDragHandles({dialog,host,canvas,camera,controls,onMove,onReject,maxLength}):null;
 let entries=[],preview=null,frame=0,last=0,disabled=false,selected=null,hovered=null;const vector=new THREE.Vector3();
 function select(index){selected=index;last=0;}
 function clear(){handles?.clear();cancelOverlayFrame(frame);frame=0;entries=[];preview=null;hovered=null;host.replaceChildren();onCount(0);}
 function tick(time){frame=requestOverlayFrame(tick);if(time-last<90)return;last=time;
  host.hidden=!dialog.open||!preview?.visible||!preview.parent;if(host.hidden){handles?.clear();onCount(0);return;}if(handles?.active())return;
  const rect=canvas.getBoundingClientRect(),free=ribFreeRect(rect,dialog.getBoundingClientRect()),points=entries.map((e,id)=>{const v=vector.fromArray(e.point).project(camera);return {...e,id,x:rect.left+(v.x+1)*rect.width/2,y:rect.top+(1-v.y)*rect.height/2,clipped:v.z<-1||v.z>1};}).filter(e=>!e.clipped);
  for(const e of entries){e.label.hidden=e.line.hidden=true;if(e.handle)e.handle.hidden=true;}
  // Handles remain available even when no room is left for their text label.
  for(const p of points){if(!p.handle||p.x<free.left+8||p.x>free.right-8||p.y<free.top+8||p.y>free.bottom-8)continue;p.handle.hidden=false;p.handle.style.left=p.x-8+'px';p.handle.style.top=p.y-8+'px';p.handle.dataset.selected=String(p.directionIndex===selected);p.handle.style.outline=p.directionIndex===selected?'2px solid #ffd16b':'';}
  const fallback=points.find(p=>p.length>=1)||points[0],wanted=points.filter(p=>p.directionIndex===selected||p.directionIndex===hovered||selected===null&&hovered===null&&p===fallback).map(p=>({...p,priority:p.directionIndex===hovered?2:1}));
  const occupied=[...document.querySelectorAll('[data-rib-height-label]:not([hidden])')].map(e=>e.getBoundingClientRect()),placed=ribLabelPositions(wanted,free,2).filter(p=>!occupied.some(b=>p.x<b.right+4&&p.x+p.width>b.left-4&&p.y<b.bottom+4&&p.y+p.height>b.top-4));
  for(const p of placed){p.label.hidden=p.line.hidden=false;Object.assign(p.label.style,{left:p.x+'px',top:p.y+'px'});const dx=p.x+p.width/2-p.anchor[0],dy=p.y+p.height/2-p.anchor[1];Object.assign(p.line.style,{left:p.anchor[0]+'px',top:p.anchor[1]+'px',width:Math.hypot(dx,dy)+'px',transform:'rotate('+Math.atan2(dy,dx)+'rad)'});}
  onCount(placed.length);
 }
 dialog.addEventListener('close',()=>{clear();selected=null;});
 return {clear,selected:select,setDisabled(value){disabled=value;for(const e of entries){e.label.disabled=value;if(e.handle)e.handle.disabled=value;}if(value)handles?.clear();},load(rows,root){clear();preview=root;host.hidden=false;entries=rows.map(r=>{
  const label=document.createElement(onEdit?'button':'span'),line=document.createElement('i');label.dataset.footLengthLabel='';label.dataset.footIndex=r.directionIndex;label.textContent=r.name.replace(/（.*）/,'')+' '+r.length.toFixed(1)+' mm';label.style.cssText='position:absolute;z-index:1;box-sizing:border-box;width:104px;height:27px;min-height:0;margin:0;padding:5px;background:#083748;color:#fff;border:1px solid #26c7ec;border-radius:4px;font:12px sans-serif;text-align:center;white-space:nowrap';
  if(onEdit){label.type='button';label.disabled=disabled;label.style.pointerEvents='auto';label.title=r.name+'の延長を調整';label.setAttribute('aria-label',label.title+'（'+r.length.toFixed(1)+' mm）');label.onpointerdown=e=>e.stopPropagation();label.onclick=e=>{e.stopPropagation();select(r.directionIndex);onEdit(r);};}line.style.cssText='position:absolute;height:1px;background:#26c7ec;transform-origin:0 0';label.hidden=line.hidden=true;host.append(line,label);
  const handle=handles?.create(r,root,label,line);if(handle){handle.disabled=disabled;handle.dataset.zero=String(r.length<1);handle.style.background=r.length<1?'#81969e':'#0785a5';handle.style.borderStyle=r.length<1?'dashed':'solid';handle.onpointerenter=()=>{hovered=r.directionIndex;last=0;};handle.onpointerleave=()=>{hovered=null;last=0;};handle.onfocus=()=>select(r.directionIndex);handle.addEventListener('pointerdown',()=>select(r.directionIndex));}
  return {...r,label,line,handle};});if(entries.length)frame=requestOverlayFrame(tick);}};
}
