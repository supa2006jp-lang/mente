import * as THREE from 'three';
import {bodyMeshMaterialOptions} from './body-appearance.js';
import {volumeDisplayMeshes} from './volume-color-view.js';
import {syncBodyPaintRender} from './body-paint-render.js';

// Use committed geometry and a separate render target: tool previews, hidden bodies,
// selection colors and display clipping must not change the saved model's image.
export function captureProjectPreview({renderer,camera,meshes,sketches,width=640,height=480,asyncRead=false,idleSignal},prepared){
 const scene=new THREE.Scene(),group=new THREE.Group(),materials=[];
 scene.background=new THREE.Color('#ffffff');scene.add(group);
 const solids=new Map(),edge=new THREE.LineBasicMaterial({color:0x33332f});materials.push(edge);
 let i=0;
 for(const mesh of meshes){const options=prepared?.[i++]??bodyMeshMaterialOptions(mesh.geometry,mesh.userData.bodyAppearance),key=[options.color,options.opacity,options.vertexColors,options.transparent].join('|');let solid=solids.get(key);if(!solid){solid=new THREE.MeshStandardMaterial(options);solids.set(key,solid);materials.push(solid);}const copy=new THREE.Mesh(mesh.geometry,solid),parts=volumeDisplayMeshes(mesh);if(parts.length){copy.material=solid.clone();copy.material.visible=false;materials.push(copy.material);for(const part of parts){const style=part.material.clone();style.clippingPlanes=null;style.visible=true;style.side=THREE.FrontSide;materials.push(style);const display=new THREE.Mesh(part.geometry,style);copy.add(display);const opaquePart=syncBodyPaintRender(display);if(opaquePart)materials.push(opaquePart);}}else{const opaquePass=syncBodyPaintRender(copy);if(opaquePass)materials.push(opaquePass);}copy.matrixAutoUpdate=false;if(!prepared)mesh.updateMatrixWorld(true);copy.matrix.copy(mesh.matrixWorld);group.add(copy);for(const child of mesh.children.filter(c=>c.isLineSegments)){const line=new THREE.LineSegments(child.geometry,edge);line.matrixAutoUpdate=false;line.matrix.copy(child.matrixWorld);group.add(line);}}
 // Sketches are useful when no solid has been made; keep finished solids unobscured.
 if(!group.children.length)for(const item of sketches){const material=item.material.clone();material.color?.set(0x416b9c);material.clippingPlanes=null;materials.push(material);const copy=item.clone(false);copy.material=material;copy.visible=true;copy.matrixAutoUpdate=false;if(!prepared)item.updateMatrixWorld(true);copy.matrix.copy(item.matrixWorld);group.add(copy);}
 group.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(group);
 if(box.isEmpty()){for(const m of materials)m.dispose();return null;}
 const center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3()),radius=Math.max(size.length()/2,1),view=camera.clone(),direction=new THREE.Vector3(0,0,1).applyQuaternion(camera.quaternion).normalize();
 view.position.copy(center).addScaledVector(direction,radius*3+1);view.zoom=1;view.near=.01;view.far=radius*8+10;view.lookAt(center);view.updateMatrixWorld(true);
 let halfX=0,halfY=0;for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const p=new THREE.Vector3(x,y,z).applyMatrix4(view.matrixWorldInverse);halfX=Math.max(halfX,Math.abs(p.x));halfY=Math.max(halfY,Math.abs(p.y));}
 const half=Math.max(halfY,halfX/(width/height),.5)*1.15;view.left=-half*width/height;view.right=half*width/height;view.top=half;view.bottom=-half;view.updateProjectionMatrix();
 scene.add(new THREE.HemisphereLight(0xffffff,0x77756e,1.2));const key=new THREE.DirectionalLight(0xffffff,2);key.position.set(-100,-180,240);scene.add(key);const fill=new THREE.DirectionalLight(0xffffff,.3);fill.position.set(-100,40,60);scene.add(fill);
 const target=new THREE.WebGLRenderTarget(width,height,{depthBuffer:true});target.texture.colorSpace=THREE.SRGBColorSpace;
 function dispose(){target.dispose();for(const m of materials)m.dispose();}
 function draw(){
  const previous=renderer.getRenderTarget(),viewport=renderer.getViewport(new THREE.Vector4()),scissor=renderer.getScissor(new THREE.Vector4()),scissorTest=renderer.getScissorTest();
  try{
   renderer.setRenderTarget(target);renderer.setScissorTest(false);renderer.render(scene,view);
   const pixels=new Uint8Array(width*height*4);
   if(asyncRead&&renderer.readRenderTargetPixelsAsync){
    // Queue a copy to a separate GPU buffer, then restore the viewport now.
    // The renderer must not point at this thumbnail while the user is editing.
    return renderer.readRenderTargetPixelsAsync(target,0,0,width,height,pixels)
     .then(()=>previewFromPixels(pixels,width,height));
   }
   renderer.readRenderTargetPixels(target,0,0,width,height,pixels);
   return previewFromPixels(pixels,width,height);
  }
  finally{renderer.setRenderTarget(previous);renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(scissorTest);dispose();}
 }
 if(!idleSignal||!renderer.compileAsync)return draw();
 // Only speculative thumbnails may wait for shader compilation. Never
 // retain a bound thumbnail framebuffer across an await or paint a stale
 // view after another file or edit supersedes this request.
 return (async()=>{
  try{
   idleSignal.throwIfAborted();
   let compiling;
   const previous=renderer.getRenderTarget();
   try{
    renderer.setRenderTarget(target);
    compiling=renderer.compileAsync(scene,view);
   }finally{renderer.setRenderTarget(previous);}
   await compiling;
   idleSignal.throwIfAborted();
  }catch(error){dispose();throw error;}
  return draw();
 })();
}

// The save worker gets a JPEG, never a renderer object. Keep just the most
// recent shot and weak identities, so replacing a document releases its meshes.
export function createProjectPreviewCache(capture=captureProjectPreview){
 const ids=new WeakMap();let next=1,last;
 const id=o=>{if(!o)return 0;if(!ids.has(o))ids.set(o,next++);return ids.get(o);};
 function signature({renderer,camera,meshes,sketches=[],width=640,height=480},surfaces){
  // Orbit controls round-trip the same view through spherical coordinates
  // every frame. Ignore only floating point noise in these camera values.
  const view=[...camera.quaternion.toArray(),...camera.up.toArray(),...camera.position.toArray(),camera.zoom];
  const values=[width,height,renderer.outputColorSpace,renderer.toneMapping,renderer.toneMappingExposure,
   camera.type,camera.fov,camera.aspect];
  function attr(a){
   if(!a){values.push(null);return;}
   const source=a.isInterleavedBufferAttribute?a.data:a;
   values.push(id(a),id(source.array),source.version,a.itemSize,a.count,a.normalized);
  }
  function geometry(g){
   values.push(g.uuid,g.drawRange.start,g.drawRange.count);
   attr(g.index);
   for(const name in g.attributes){values.push(name);attr(g.attributes[name]);}
   values.push(null);
  }
  function location(item){
   item.updateMatrixWorld(true);
   values.push(...item.matrixWorld.elements);
  }
  function style(m){
   values.push(id(m),m.version,m.color?.r,m.color?.g,m.color?.b,m.opacity,m.transparent,m.vertexColors,m.linewidth,
    m.size,m.sizeAttenuation,m.roughness,m.metalness,m.depthTest,m.depthWrite);
  }
  for(const mesh of meshes){
   values.push('body');location(mesh);geometry(mesh.geometry);
   // Same source as captureProjectPreview. Temporary highlights, clipping
   // and isolation are intentionally absent from a saved preview.
   const surface=bodyMeshMaterialOptions(mesh.geometry,mesh.userData.bodyAppearance);
   surfaces.push(surface);
   values.push(surface.color,surface.vertexColors,surface.roughness,surface.opacity,surface.transparent,surface.depthWrite);
   for(const part of volumeDisplayMeshes(mesh)){values.push('volume');geometry(part.geometry);style(part.material);}
   for(const child of mesh.children)if(child.isLineSegments){values.push('edge');geometry(child.geometry);values.push(...child.matrixWorld.elements);}
  }
  if(!meshes.length)for(const sketch of sketches){
   values.push('sketch');location(sketch);geometry(sketch.geometry);style(sketch.material);
  }
  return {view,values};
 }
 function same(a,b){
  if(!a||a.values.length!==b.values.length)return false;
  if(!a.view.every((v,i)=>Math.abs(v-b.view[i])<=1e-11*Math.max(1,Math.abs(v))))return false;
  for(let i=0;i<a.values.length;i++)if(a.values[i]!==b.values[i])return false;
  return true;
 }
 return {
  clear(){last=undefined;},
  async get(options){
   const input={...options,meshes:Array.from(options.meshes)};
   // Computing the key also prepares the matrices and appearance used by
   // the renderer. No second scene walk or material lookup on the first save.
   const surfaces=[],key=signature(input,surfaces);
   if(!last?.signal?.aborted&&same(last?.key,key))return last.image;
   const entry={key,signal:input.idleSignal,image:Promise.resolve(capture(input,surfaces))};
   last=entry;
   try{
    const image=await entry.image;
    if((!image||entry.signal?.aborted)&&last===entry)last=undefined;
    entry.signal=undefined;
    return image;
   }catch(error){if(last===entry)last=undefined;throw error;}
  }
 };
}

function previewFromPixels(pixels,width,height){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('画像を作成できません');
 const image=ctx.createImageData(width,height);
 for(let y=0;y<height;y++)image.data.set(pixels.subarray((height-1-y)*width*4,(height-y)*width*4),y*width*4);
 ctx.putImageData(image,0,0);
 return {version:1,dataUrl:canvas.toDataURL('image/jpeg',.85),width,height};
}

export function previewImageSource(preview){
 if(!preview||preview.version!==1||typeof preview.dataUrl!=='string'||preview.dataUrl.length>2_000_000)return null;
 if(!Number.isInteger(preview.width)||!Number.isInteger(preview.height)||preview.width<1||preview.height<1||preview.width>2048||preview.height>2048)return null;
 return /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(preview.dataUrl)?preview.dataUrl:null;
}

export function createProjectLoadPreview({onOpen,onChoose}){
 const dialog=document.createElement('dialog');dialog.id='project-load-preview';dialog.setAttribute('aria-labelledby','project-preview-title');
 dialog.innerHTML='<div class="dialog-heading"><h2 id="project-preview-title">ファイルを確認</h2><button type="button" id="project-preview-close" aria-label="キャンセル">×</button></div><p id="project-preview-name"></p><div class="project-preview-image"><img id="project-preview-image" alt="保存したモデルのプレビュー" hidden><p id="project-preview-empty">このファイルにはプレビュー画像がありません。新しい版で保存すると画像が付きます。</p></div><p id="project-preview-details"></p><p id="project-preview-warning" hidden>現在の未保存の変更は、ファイルを開くと置き換わります。</p><div class="project-preview-actions"><button type="button" id="project-preview-choose">別のファイルを選ぶ</button><button type="button" id="project-preview-cancel">キャンセル</button><button type="button" id="project-preview-open" class="primary">このファイルを開く</button></div>';
 const recovery=document.createElement('div');recovery.innerHTML='<label id="project-preview-support-row" hidden><input type="checkbox" id="project-preview-support-restore">失敗時のサポート設定も復元する</label><p id="project-preview-support-note" hidden>復元後も計算・確定・出力は自動実行しません。</p><p id="project-preview-support-error" hidden></p>';dialog.querySelector('#project-preview-details').after(recovery);
 document.body.append(dialog);const q=id=>dialog.querySelector('#'+id),image=q('project-preview-image'),empty=q('project-preview-empty');let pending=null;
 const status=document.createElement('p'),open=q('project-preview-open');
 const tab=document.createElement('button');
 tab.id='project-preview-tab';tab.type='button';tab.textContent='新しいタブで開く';
 tab.title='現在の設計と元に戻す履歴を残します';open.before(tab);
 tab.onclick=()=>{if(!pending||open.disabled)return;pending.item.newTab=true;open.click();};
 status.id='project-preview-status';status.setAttribute('role','status');status.hidden=true;
 q('project-preview-details').after(status);
 function clear(committing=false){
  const previous=pending;pending=null;
  if(committing!==true)previous?.item.openingBodies?.dispose();
  previous?.controller?.abort();
  image.hidden=true;image.onerror=null;image.removeAttribute('src');
  status.hidden=true;status.textContent='';tab.disabled=open.disabled=false;
 }
 function cancel(){clear();if(dialog.open)dialog.close();}
 function commit(){
  if(!pending?.ready||!dialog.open)return;
  const {item}=pending,restoreSupport=!!item.supportFailure&&q('project-preview-support-restore').checked;
  clear(true);dialog.close();onOpen({...item,restoreSupport});
 }
 async function prepare(entry,prepareDisplay){
  const controller=entry.controller=new AbortController();
  status.textContent='形状を確認しています。先に「このファイルを開く」を押せます。';status.hidden=false;
  try{
   const data=await prepareDisplay(controller.signal);
   if(pending!==entry||!dialog.open){data.openingBodies?.dispose();return;}
   entry.controller=null;
   Object.assign(entry.item,data);entry.ready=true;
   status.hidden=true;
   if(data.displayRepair?.count){
    image.hidden=true;empty.hidden=false;
    empty.textContent='面の表示を修復したため、保存時の画像は表示していません。';
   }
   if(entry.opening)commit();
  }catch(error){
   if(pending!==entry||!dialog.open)return;
   entry.controller=null;tab.disabled=open.disabled=true;
   status.textContent='読み込みできません。'+error.message;
  }
 }
 dialog.addEventListener('close',()=>{if(!dialog.open)clear();});
 dialog.addEventListener('cancel',clear);
 q('project-preview-close').onclick=q('project-preview-cancel').onclick=cancel;
 q('project-preview-choose').onclick=()=>{cancel();onChoose();};
 open.onclick=()=>{
  if(!pending||open.disabled)return;
  if(pending.ready){commit();return;}
  pending.opening=true;tab.disabled=open.disabled=true;
  status.textContent='確認が終わり次第開きます。キャンセルすると現在の作業を続けられます。';
 };
 function show({prepareDisplay,...item}){
  clear();
  const entry=pending={item,ready:!prepareDisplay};
  q('project-preview-support-row').hidden=q('project-preview-support-note').hidden=!item.supportFailure;
  q('project-preview-support-restore').checked=!!item.supportFailure;
  q('project-preview-support-error').hidden=!item.supportFailureWarning;
  q('project-preview-support-error').textContent=item.supportFailureWarning?'失敗時の設定は復元できません。モデルだけ読み込めます。'+item.supportFailureWarning:'';
  q('project-preview-name').textContent=item.file.name;
  const mb=item.file.size/1024/1024;
  q('project-preview-details').textContent='工程 '+item.next.length+' 件 · '+(mb<1?Math.ceil(item.file.size/1024)+' KB':mb.toFixed(1)+' MB');
  q('project-preview-warning').hidden=!item.modified;
  empty.textContent='このファイルにはプレビュー画像がありません。新しい版で保存すると画像が付きます。';
  const src=previewImageSource(item.preview);
  empty.hidden=!!src;
  if(src){
   image.onerror=()=>{
    if(pending!==entry)return;
    image.hidden=true;empty.hidden=false;empty.textContent='プレビュー画像を表示できません。作業データは読み込めます。';
   };
   image.src=src;image.hidden=false;
  }
  if(!dialog.open)dialog.showModal();
  if(prepareDisplay)void prepare(entry,prepareDisplay);
 }
 return {show,cancel};
}
