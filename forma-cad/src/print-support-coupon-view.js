import * as THREE from 'three';
import {savePrintSupport3mf} from './print-support-3mf.js';

export function installSupportCoupon({$,anchor,host,canvas,camera,scene,meshes,download,state,stopPick,run,show,restore,save}){
 const panel=document.createElement('details');
 panel.dataset.id='support-coupon';
 panel.style.cssText='border-top:1px solid #c2dce0;padding:8px 0';
 const field=(k,label,limits='')=>'<label>'+label+'<input type="number" data-id="coupon-'+k+'" step="any" '+limits+'></label>';
 panel.innerHTML='<summary>実モデルの部分試験印刷</summary><small>水色の枠で本体・土台・リブを一緒に切り出します。上端はリブの上から約5 mmまで。元の設計は変わりません。</small>'+
  '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 8px">'+field('x','中心 X (mm)')+field('y','中心 Y (mm)')+
  field('width','幅 (mm)','min="6" max="160" value="24"')+field('depth','奥行き (mm)','min="6" max="160" value="24"')+'</div>'+
  '<div class="editor-actions"><button type="button" data-id="coupon-pick">リブをクリックして指定</button><button type="button" data-id="coupon-preview">試験片を確認</button></div>'+
  '<small role="status" data-id="coupon-status" style="display:block;margin:5px 0"></small>'+
  '<div class="editor-actions"><button type="button" data-id="coupon-back">全体に戻す</button><button type="button" data-id="coupon-save">試験片を3MF出力</button></div>';
 anchor.append(panel);
 const q=k=>$('coupon-'+k),keys=['x','y','width','depth'];
 const values=()=>Object.fromEntries(keys.map(k=>[k,q(k).valueAsNumber]));
 let frame=null,picking=false,target=null,disabled=true;
 function end(){
  picking=false;q('pick').classList.remove('accent');q('pick').textContent='リブをクリックして指定';
 }
 function hide(){
  if(!frame)return;
  frame.removeFromParent();frame.geometry.dispose();frame.material.dispose();frame=null;
 }
 function clear(){
  end();hide();q('status').textContent='';
 }
 function output(){return state().preview?.children.find(m=>m.userData.supportOutputId);}
 function draw(){
  hide();
  const mesh=output();
  if(disabled||!mesh||!panel.open||state().trial)return;
  const b=new THREE.Box3().setFromObject(mesh);
  if(target!==state().input.target||!q('x').value&&!q('y').value){
   const center=b.getCenter(new THREE.Vector3());
   for(const k of ['x','y'])q(k).value=+center[k].toFixed(3);
   target=state().input.target;
  }
  const {x,y,width:w,depth:d}=values();
  if(!Number.isFinite(x+y+w+d)||Math.min(w,d)<6||Math.max(w,d)>160)return;
  b.min.set(x-w/2,y-d/2,state().input.bedZ);b.max.set(x+w/2,y+d/2,b.max.z+5);
  frame=new THREE.Box3Helper(b,0x039ebf);
  frame.material.depthTest=false;frame.renderOrder=52;state().preview.add(frame);
 }
 function sync(visible,locked){
  const trial=state().trial;
  panel.hidden=!visible;
  disabled=!visible||locked||!output();
  for(const key of [...keys,'pick','preview'])q(key).disabled=disabled||!!trial;
  q('back').disabled=q('save').disabled=disabled||!trial;
  if(disabled)end();
  draw();
 }
 panel.ontoggle=()=>{if(!panel.open){end();if(state().trial)restore();}draw();};
 panel.oninput=()=>{q('status').textContent='';draw();};
 q('pick').onclick=()=>{
  if(picking){end();return;}
  stopPick();picking=true;q('pick').classList.add('accent');q('pick').textContent='位置指定を終了';
  q('status').textContent='オレンジのリブや薄皮をクリックしてください。';
 };
 function pick(event){
  if(!picking||!output())return false;
  const r=canvas.getBoundingClientRect(),ray=new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2((event.clientX-r.left)/r.width*2-1,1-(event.clientY-r.top)/r.height*2),camera);
  const hit=ray.intersectObject(output(),false)[0];
  if(hit){
   for(const k of ['x','y'])q(k).value=+hit.point[k].toFixed(3);
   end();draw();q('status').textContent='水色の枠を確認して「試験片を確認」を押してください。';
  }
  return true;
 }
 q('preview').onclick=async()=>{
  end();const input=state().input;
  q('status').textContent='試験片の切り口と3MFの形状を検査中…';
  try{
   const data=await run({type:'printSupportCoupon',settings:input,...values()});
   if(!data||!panel.open)return;
   const {pkg,width,depth,height,delta}=data;
   const group=new THREE.Group(),hidden=[],labels=[];
   for(const row of pkg.bodies){
    const geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(row.vertices,3)).setIndex(row.triangles);
    geometry.computeVertexNormals();
    const support=row.id===input.id;
    group.add(new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:support?0xe4a755:0x6caec0,transparent:!support,opacity:support?1:.52,side:THREE.DoubleSide})));
   }
   group.position.fromArray(delta).multiplyScalar(-1);
   for(const mesh of [state().preview,...meshes.values()]){hidden.push([mesh,mesh.visible]);mesh.visible=false;}
   for(const label of host.querySelectorAll('[data-support-rib-labels],[data-support-roof-labels]')){labels.push([label,label.hidden]);label.hidden=true;}
   hide();scene.add(group);
   show({kind:'coupon',pkg,group,hidden,labels});
   q('status').textContent='切り出し範囲 '+width+' × '+depth+' mm ／ 高さ '+height.toFixed(2)+' mm。層のすき間と切り口の浮きをスライサーでも確認してください。';
  }catch(error){q('status').textContent=error.message;}
 };
 q('back').onclick=restore;
 q('save').onclick=()=>save(current=>savePrintSupport3mf(state().trial.pkg,download,current,'rib-sample.3mf'));
 return {sync,clear,pick,end,get picking(){return picking;},reset(){clear();target=null;}};
}
