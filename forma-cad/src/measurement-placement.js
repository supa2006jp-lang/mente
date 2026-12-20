import {Vector3} from 'three';
import {findPanelSpace,projectedBounds} from './panel-placement.js';

export function createMeasurementPlacement({panel,host,camera,getTargets,canMove,getPoint=()=>null}){
 const viewport=host.parentElement;
 const floatingControls=[...viewport.querySelectorAll('#snap-controls,.view-cube,#reference-plane-control,.navigation')];
 let dirty=true,previous=null,lastTargets=[],lastPoint=null,lastCamera='';
 const observer=new ResizeObserver(()=>{dirty=true;});
 for(const element of [panel,host,...floatingControls])observer.observe(element);

 function move(offsetX=0,offsetY=0){
  const value=offsetX||offsetY?`${offsetX}px ${offsetY}px`:'';
  if(panel.style.translate!==value)panel.style.translate=value;
 }
 const overlaps=(point,width,height,rect,gap)=>point.x+width+gap>rect.left&&point.x-gap<rect.right&&
  point.y+height+gap>rect.top&&point.y-gap<rect.bottom;

 return {update(){
  if(panel.hidden||panel.dataset.panelPosition==='manual'||!canMove()){
   move();previous=null;lastTargets=[];dirty=true;
   return;
  }
  const targets=getTargets(),point=getPoint();
  const changed=point!==lastPoint||targets.length!==lastTargets.length||targets.some((target,i)=>target!==lastTargets[i]);
  if(!targets.length){
   if(changed){move();previous=null;lastTargets=[];dirty=true;}
   return;
  }
  const cameraState=host.dataset.cameraState;
  if(!dirty&&!changed&&cameraState===lastCamera)return;
  if(!changed&&panel.matches(':hover,:has(:focus-visible)')){
   const current=panel.getBoundingClientRect(),screen=viewport.getBoundingClientRect();
   if(current.left>=screen.left-1&&current.top>=screen.top-1&&current.right<=screen.right+1&&current.bottom<=screen.bottom+1)return;
  }
  dirty=false;lastCamera=cameraState;lastTargets=[...targets];lastPoint=point;
  if(changed)previous=null;

  const width=host.clientWidth,height=host.clientHeight,panelWidth=panel.offsetWidth,panelHeight=panel.offsetHeight;
  if(!width||!height||!panelWidth||!panelHeight)return;
  const base={x:panel.offsetLeft,y:panel.offsetTop};
  const margin=10,gap=10;
  camera.updateMatrixWorld();
  let model=targets.map(target=>projectedBounds(target,camera,width,height)).filter(Boolean);
  if(model.length>8)model=[model.reduce((bounds,b)=>({
   left:Math.min(bounds.left,b.left),top:Math.min(bounds.top,b.top),
   right:Math.max(bounds.right,b.right),bottom:Math.max(bounds.bottom,b.bottom),
  }))];
  if(point){
   const p=new Vector3(...point).project(camera),x=(p.x+1)*width/2,y=(1-p.y)*height/2;
   if(p.z>=-1&&p.z<=1&&x>=0&&y>=0&&x<=width&&y<=height)
    model.push({left:x-20,right:x+20,top:y-20,bottom:y+20,weight:panelWidth*panelHeight});
  }
  if(!model.some(rect=>overlaps(base,panelWidth,panelHeight,rect,gap))&&!previous&&
    base.x>=0&&base.y>=0&&base.x+panelWidth<=width&&base.y+panelHeight<=height){move();return;}
  const screen=viewport.getBoundingClientRect();
  const controls=floatingControls.filter(element=>!element.hidden&&element.getClientRects().length).map(element=>{
   const r=element.getBoundingClientRect();
   return {left:r.left-screen.left,top:r.top-screen.top,right:r.right-screen.left,bottom:r.bottom-screen.top,weight:4};
  });
  const spot=findPanelSpace({
   width,height,panelWidth,panelHeight,gap,previous,allowOverlap:true,
   margin:Math.max(0,Math.min(margin,(width-panelWidth)/2,(height-panelHeight)/2)),
   obstacles:[...model,...controls],
   anchor:{x:base.x+panelWidth/2,y:base.y+panelHeight/2},
  });
  previous=spot;
  move(spot?spot.x-base.x:0,spot?spot.y-base.y:0);
 }};
}
