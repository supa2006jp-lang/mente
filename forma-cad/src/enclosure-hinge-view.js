import * as THREE from 'three';
import {KernelClient} from './kernel-client.js';
import {enclosureHingePairs} from './enclosure-hinge-state.js';
export function createEnclosureHingeView({scene,host,anchor,read}){
 const worker=new KernelClient(),group=new THREE.Group();scene.add(group);let opened=false,preview=null,previous=null,pairId='',revision=0,pairKey='';
 const button=document.createElement('button');button.id='enclosure-hinge-toggle';button.type='button';button.textContent='ヒンジ軸・ずれ';button.hidden=true;button.title='現在のCAD形状から本体の芯と蓋の穴の軸を測定します';anchor.before(button);
 const panel=document.createElement('div');panel.id='enclosure-hinge-status';panel.hidden=true;panel.style.cssText='position:absolute;left:14px;top:55px;z-index:14;max-width:330px;padding:8px 10px;border:1px solid #80a6b7;border-radius:6px;background:#fffffff2;color:#24455b;font-size:12px;pointer-events:auto';
 const select=document.createElement('select'),close=document.createElement('button'),text=document.createElement('p'),title=document.createElement('strong');title.textContent='ヒンジ軸';select.id='enclosure-hinge-pair';close.type='button';close.textContent='×';close.setAttribute('aria-label','ヒンジ軸表示を閉じる');close.style.cssText='float:right;min-height:22px;padding:1px 6px;font-size:14px;background:#fff;color:#24455b;border:1px solid #b7cbd5';text.style.margin='5px 0 0';text.setAttribute('role','status');panel.append(title,select,close,text);host.append(panel);
 function clearLines(){for(const child of [...group.children]){group.remove(child);child.geometry.dispose();child.material.dispose();}delete host.dataset.enclosureHingeInspection;}
 function draw(info){clearLines();for(const [entry,color,dashed] of [[info.body,0x078ec0,false],[info.lid,0xe98224,true]]){const axis=new THREE.Vector3(...entry.direction),a=new THREE.Vector3(...entry.a).addScaledVector(axis,-3),b=new THREE.Vector3(...entry.b).addScaledVector(axis,3),line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,b]),dashed?new THREE.LineDashedMaterial({color,depthTest:false,depthWrite:false,dashSize:1,gapSize:.7}):new THREE.LineBasicMaterial({color,depthTest:false,depthWrite:false}));line.renderOrder=100;line.computeLineDistances();group.add(line);}
  if(!info.aligned){const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...info.body.point),new THREE.Vector3(...info.lid.point)]),new THREE.LineBasicMaterial({color:0xe13333,depthTest:false}));line.renderOrder=101;group.add(line);}host.dataset.enclosureHingeInspection=JSON.stringify(info);
 }
 function hide(){opened=false;preview=null;previous=null;++revision;worker.reset();panel.hidden=true;clearLines();button.setAttribute('aria-pressed','false');}
 button.onclick=()=>{if(opened)hide();else{opened=true;previous=null;button.setAttribute('aria-pressed','true');sync();}};close.onclick=hide;
 select.onchange=()=>{pairId=select.value;previous=null;sync();};
 function sync(){const state=read(),pairs=enclosureHingePairs(state.features,new Set(state.meshes.keys())),key=pairs.map(p=>p.id).join('|');button.hidden=!pairs.length;
  if(key!==pairKey){pairKey=key;select.replaceChildren(...pairs.map(p=>new Option(p.name,p.id)));if(!pairs.some(p=>p.id===pairId))pairId=pairs.at(-1)?.id||'';select.value=pairId;previous=null;}
  if(preview){panel.hidden=false;select.hidden=true;return;}
  if(!opened||!pairs.length){panel.hidden=true;clearLines();return;}panel.hidden=false;select.hidden=pairs.length<2;
  if(state.busy){if(previous!==null){previous=null;++revision;worker.reset();clearLines();}text.textContent='操作の確定後にヒンジ軸を確認します';return;}
  const pair=pairs.find(p=>p.id===pairId);if(!pair||previous===state.features)return;previous=state.features;const token=++revision;clearLines();text.textContent='CAD形状からヒンジ軸を確認しています…';worker.reset();
  worker.run(state.features,{type:'encloseHingeInspect',pair}).then(info=>{if(token!==revision||!opened||preview||read().features!==state.features)return;draw(info);text.style.color=info.aligned?'#18774f':'#bb3427';text.textContent=(info.aligned?'同軸・位置ずれなし':'ヒンジ位置にずれがあります')+' ／ 軸の離れ '+info.radialShift.toFixed(3)+' mm ／ 軸方向 '+info.axialShift.toFixed(3)+' mm ／ 傾き '+info.angle.toFixed(3)+'°（青：本体の芯／橙：蓋の穴）';}).catch(error=>{if(token!==revision||preview)return;clearLines();text.style.color='#a65018';text.textContent='軸を確認できません：'+error.message;});
 }
 return {sync,hide,setPreview(frame,light=false){if(!frame){if(preview){preview=null;clearLines();previous=null;}return;}preview=frame;++revision;worker.reset();panel.hidden=false;select.hidden=true;text.style.color='#24455b';text.textContent=light?'開閉中の簡易表示：共通のヒンジ軸。離すと精密計算します':'共通のヒンジ軸（青：本体／橙：蓋）。確定前の囲みを表示中';const direction=[0,0,0];direction[frame.axisIndex]=1;const entry={a:frame.a,b:frame.b,point:frame.point,direction};draw({body:entry,lid:entry,aligned:true,radialShift:0,axialShift:0,angle:0,preview:true,light});},clearPreview(){if(preview){preview=null;previous=null;++revision;clearLines();panel.hidden=true;}}};
}
