import {requestOverlayFrame,cancelOverlayFrame} from './viewport-frames.js';
import * as THREE from 'three';
import {ribLabelPositions} from './rib-focus-data.js';
export function proposedRibContacts(plan,selected){
 const ref=plan.reference||selected,offset=plan.worldSpace?[0,0,0]:selected.bridge.origin.map((v,i)=>v-ref.bridge.origin[i]);
 return (plan.after||plan.rows.filter(c=>c.target===selected.target&&c.side===selected.side&&Math.abs(c.tangent-selected.tangent)<.025)).map(c=>{const delta=c.localHeight-(c.previousHeight??c.localHeight),origin=c.bridge.origin.map((n,i)=>n+offset[i]+(i===2?delta:0));return {...c,point:origin.map((n,i)=>n+(i<2?c.bridge.direction[i]*(c.dimensions?.cutOffset??.6):c.bridge.height/2)),bridge:{...c.bridge,origin}};});
}
export function ribColumnPreview({canvas,camera}){
 let host=null,frame=0;
 function clear(){cancelOverlayFrame(frame);frame=0;host?.remove();host=null;}
 function show(contacts){clear();host=document.createElement('div');host.dataset.ribProposedHeights='';host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:1100';document.body.append(host);const labels=contacts.map(c=>{const el=document.createElement('output');el.dataset.ribProposedHeight=String(c.localHeight);el.textContent=(c.heightLocked?'🔒 ':'')+c.localHeight.toFixed(2)+' mm';el.style.cssText='position:absolute;width:104px;height:27px;box-sizing:border-box;padding:4px;background:#12364b;color:#9fe6ff;border:1px solid #49c7ff;border-radius:4px;font:12px sans-serif;text-align:center;white-space:nowrap';if(c.ribInvalid){el.dataset.ribRejectedHeight=String(c.localHeight);el.textContent='× '+c.localHeight.toFixed(2)+' mm';el.style.color='#ffb1a9';el.style.borderColor='#ff7088';}el.hidden=true;host.append(el);return {c,el};});
  function tick(){frame=requestOverlayFrame(tick);const r=canvas.getBoundingClientRect(),points=labels.map((row,id)=>{const v=new THREE.Vector3(...row.c.point).project(camera);return {...row,id,x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2,z:v.z};}).filter(p=>p.z>=-1&&p.z<=1),placed=ribLabelPositions(points,{left:r.left+8,right:r.right-8,top:r.top+8,bottom:r.bottom-8});for(const row of labels)row.el.hidden=true;for(const row of placed){row.el.hidden=false;row.el.style.left=row.x+'px';row.el.style.top=row.y+'px';row.el.dataset.point=JSON.stringify(row.c.point);}}
  tick();
 }
 return {show,clear};
}
