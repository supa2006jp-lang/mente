import * as THREE from 'three';
export function installInteractionDetail({scene,meshes,canvas,canUse,host}){
 const label=document.createElement('label');label.style.cssText='font-size:12px;white-space:nowrap;display:flex;align-items:center;gap:5px';label.title='小さく見える精密な部品は軽く表示し、拡大や選択で元の精度に戻します。視点の操作中は解像度を下げたり枠で表示したりします。寸法や出力に影響はありません。';label.innerHTML='<input id="interaction-detail-enabled" type="checkbox" checked>表示を自動軽量化';document.querySelector('.navigation').append(label);
 let down=null,saved=[],helpers=[],wheelTimer=null;
 function restore(){for(const [object,visible] of saved)object.visible=visible;saved=[];for(const helper of helpers){helper.geometry.dispose();helper.material.dispose();helper.removeFromParent();}helpers=[];delete host.dataset.interactionDetail;}
 // Capture at the window: the CAD Shift-orbit handler stops propagation on
 // the canvas, so later canvas listeners would never see that camera gesture.
 window.addEventListener('pointerdown',event=>{if(event.target===canvas&&(event.shiftKey||event.button===1||event.button===2||event.pointerType==='touch')&&canUse())down={id:event.pointerId,x:event.clientX,y:event.clientY};},{capture:true});
 window.addEventListener('pointermove',event=>{
  if(!down||event.pointerId!==down.id||saved.length||!label.querySelector('input').checked||!canUse()||Math.hypot(event.clientX-down.x,event.clientY-down.y)<4)return;
  simplify();
 },{capture:true});
 function simplify(){
  if(saved.length||!label.querySelector('input').checked||!canUse())return;
  const triangles=mesh=>(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3;
  const total=[...meshes.values()].filter(m=>m.visible).reduce((n,m)=>n+triangles(m),0);
  for(const mesh of meshes.values()){
   if(!mesh.visible||triangles(mesh)<(total>400000?10000:200000))continue;
   const materials=Array.isArray(mesh.material)?mesh.material:[mesh.material];if(materials.every(material=>!material.visible)&&!mesh.children.some(child=>child.visible&&child.userData.volumeColor&&child.material.visible))continue;
   const helper=new THREE.Box3Helper(new THREE.Box3().setFromObject(mesh),0x3f9bb0);helper.name='interactive-outline';scene.add(helper);helpers.push(helper);
   for(const object of [...materials,...mesh.children]){saved.push([object,object.visible]);object.visible=false;}
  }
  if(saved.length)host.dataset.interactionDetail='outline';
 }
 canvas.addEventListener('wheel',()=>{simplify();clearTimeout(wheelTimer);wheelTimer=setTimeout(restore,160);},{passive:true,capture:true});
 const finish=()=>{down=null;clearTimeout(wheelTimer);restore();};for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,finish,{capture:true});label.querySelector('input').onchange=finish;
 return {restore};
}
