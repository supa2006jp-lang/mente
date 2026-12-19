import {requestOverlayFrame,cancelOverlayFrame} from './viewport-frames.js';
import * as THREE from 'three';
import {ribFreeRect,ribLabelPositions} from './rib-focus-data.js';
// World-space anchors are projected again after orbiting; labels remain clickable
// outside the docked form and preserve their model-space meaning.
export function ribDirectionOverlay({dialog,canvas,camera,state,choose}){
 const host=document.createElement('div');host.hidden=true;host.dataset.ribDirectionOverlay=dialog.id;host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:1090;overflow:hidden';document.body.append(host);
 const vector=new THREE.Vector3(),labels=[0,90,180,270].map((direction,i)=>{
  const button=document.createElement('button');button.type='button';button.dataset.ribDirection=direction;button.textContent=['＋X','＋Y','−X','−Y'][i];button.style.cssText='position:absolute;pointer-events:auto;width:104px;height:27px;min-height:0;padding:4px;border:2px solid #149cb8;border-radius:20px;background:#123545;color:white;font:13px sans-serif';button.title=button.textContent+'側を起点に補強する';button.setAttribute('aria-label',button.title);button.onpointerdown=e=>e.stopPropagation();button.onclick=e=>{e.stopPropagation();choose(direction);};host.append(button);return {label:button,direction};
 });for(const row of labels){const icon=document.createElement('span');icon.textContent='➜ ';icon.setAttribute('aria-hidden','true');icon.style.display='inline-block';row.label.prepend(icon);}let frame=0,last=0;
 function stop(){cancelOverlayFrame(frame);frame=0;host.hidden=true;}
 function tick(time){frame=requestOverlayFrame(tick);if(time-last<90)return;last=time;const s=state();host.hidden=!dialog.open||!s;if(host.hidden)return;
  const rect=canvas.getBoundingClientRect(),free=ribFreeRect(rect,dialog.getBoundingClientRect()),[a,b]=s.bounds,center=a.map((v,i)=>(v+b[i])/2),size=Math.max(b[0]-a[0],b[1]-a[1],8),screenCenter=new THREE.Vector3(...center).project(camera),points=labels.map((l,i)=>{const angle=i*Math.PI/2,p=[center[0]+Math.cos(angle)*(size/2+8),center[1]+Math.sin(angle)*(size/2+8),center[2]],v=vector.fromArray(p).project(camera);l.label.firstElementChild.style.transform="rotate("+Math.atan2(-(v.y-screenCenter.y)*rect.height,(v.x-screenCenter.x)*rect.width)+"rad)";l.label.disabled=!!s.disabled;const active=((l.direction-s.direction+360)%360)/90<(s.sides||1);l.label.setAttribute('aria-pressed',String(active));l.label.style.background=active?'#087f97':'#123545';l.label.hidden=true;return {...l,id:i,x:rect.left+(v.x+1)*rect.width/2,y:rect.top+(1-v.y)*rect.height/2,clipped:v.z<-1||v.z>1};}).filter(p=>!p.clipped);
  for(const p of ribLabelPositions(points,free,4)){p.label.hidden=false;Object.assign(p.label.style,{left:p.x+'px',top:p.y+'px'});}
 }
 dialog.addEventListener('close',stop);return {start(){stop();frame=requestOverlayFrame(tick);},stop};
}
