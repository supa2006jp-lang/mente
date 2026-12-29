import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {el,row,button,stack} from './design-controls.js';

const colors={added:0x119663,removed:0xdf4148,appearance:0x8057bf,current:0x207eb2,retained:0xc69b52,unknown:0xd88918,context:0x7094a4};
const series=[0x207f98,0xd69833,0x4b70ab,0x639b83,0xa36755,0x7971ad,0x349da0,0xad727f];
export const diagramColor=i=>series[i%series.length];
export function bufferOf(data){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(data.vertices),3));
 g.setIndex(new T.BufferAttribute(new Uint32Array(data.triangles),1));
 g.computeVertexNormals();g.computeBoundingBox();return g;
}
export function destroyTree(root){
 const geometries=new Set(),materials=new Set();
 root.traverse(o=>{
  if(o.geometry)geometries.add(o.geometry);
  if(o.material)for(const m of [].concat(o.material))materials.add(m);
 });
 geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());root.clear();
}
function linesOf(box,color,transparent=false){
 const outline=new T.EdgesGeometry(box);box.dispose();
 return new T.LineSegments(outline,new T.LineBasicMaterial({color,transparent,opacity:transparent?.8:1,depthTest:!transparent}));
}
function buildBed(size){
 const [w,d]=size,group=new T.Group();
 const bed=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:0xdae9ed,side:T.DoubleSide}));
 group.add(bed);group.position.z=-.08;
 const vertices=[];
 for(let x=-w/2;x<=w/2;x+=10)vertices.push(x,-d/2,.02,x,d/2,.02);
 for(let y=-d/2;y<=d/2;y+=10)vertices.push(-w/2,y,.02,w/2,y,.02);
 const grid=new T.BufferGeometry();grid.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 group.add(new T.LineSegments(grid,new T.LineBasicMaterial({color:0xb3cdd5})),linesOf(new T.PlaneGeometry(w,d),0x6f9aa9));return group;
}
const direction={iso:[1,-1.55,1.1],front:[0,-1,0],right:[1,0,0],top:[0,0,1],bottom:[0,0,-1]};
export function orbitStage(scope,{onPick,height=295,fitProjection=false,label='部品の3Dプレビュー'}={}){
 const canvas=el('canvas'),holder=el('div',null,'dd-orbit');
 holder.style.height=height+'px';holder.append(canvas);canvas.setAttribute('aria-label',label);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setClearColor(0xf2f7fa);
 const scene=new T.Scene(),objects=new T.Group(),markers=new T.Group(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,10000);
 const light=new T.DirectionalLight(0xffffff,2.05);light.position.set(-2,4,5);camera.add(light);
 scene.add(objects,markers,camera,new T.HemisphereLight(0xffffff,0xb8cbdc,1.65));
 camera.up.set(0,0,1);camera.position.set(...direction.iso);
 const controls=new OrbitControls(camera,canvas);controls.screenSpacePanning=true;controls.zoomSpeed=.95;
 const bounds=new T.Box3(),center=new T.Vector3();
 let range=70,stopped=false,start,index=0,seen=[],width=0,depth=0,box=null;
 const ray=new T.Raycaster();
 const tags=[];
 function render(){
  if(stopped||!holder.isConnected)return;
  renderer.render(scene,camera);
  for(const {anchor,tag} of tags){
   const p=anchor.clone().project(camera);
   tag.hidden=Math.abs(p.z)>1;
   tag.style.left=((p.x+1)*50)+'%';tag.style.top=((1-p.y)*50)+'%';
  }
 }
 function resize(){
  if(stopped||!holder.clientWidth||!holder.clientHeight)return;
  const w=holder.clientWidth,h=holder.clientHeight;
  if(width!==w||depth!==h){width=w;depth=h;renderer.setSize(w,h,false);}
  const aspect=w/h;
  camera.top=range/2/Math.min(1,aspect);camera.bottom=-camera.top;
  camera.left=camera.bottom*aspect;camera.right=-camera.left;
  camera.updateProjectionMatrix();render();
 }
 function frame(view='iso'){
  if(bounds.isEmpty())return;
  range=Math.max(.1,bounds.getSize(new T.Vector3()).length()*1.12);
  bounds.getCenter(center);controls.target.copy(center);
  camera.position.fromArray(direction[view]).normalize().multiplyScalar(range*2).add(center);
  camera.near=range/1000;camera.far=range*20;camera.zoom=1;
  const vertical=['top','bottom'].includes(view);camera.up.set(0,vertical?1:0,vertical?0:1);camera.lookAt(center);
  resize();controls.update();
  if(fitProjection&&width&&depth){
   // The diagonal of a flat plate leaves large margins. Measure the
   // projected box in this view once, retaining user zoom on later edits.
   camera.updateMatrixWorld();
   const p=new T.Vector3();let extent=0;
   for(let i=0;i<8;i++){
    p.set(i&1?bounds.min.x:bounds.max.x,i&2?bounds.min.y:bounds.max.y,i&4?bounds.min.z:bounds.max.z).project(camera);
    extent=Math.max(extent,Math.abs(p.x),Math.abs(p.y));
   }
   camera.zoom=Math.min(1.8,Math.max(1,.79/extent));camera.updateProjectionMatrix();
  }
  render();
 }
 function setBox(region){
  if(box){markers.remove(box);box.geometry.dispose();box.material.dispose();box=null;}
  if(region){
   box=linesOf(new T.BoxGeometry(...region.size),0xc95f00,true);box.position.fromArray(region.center);
   box.renderOrder=20;markers.add(box);
  }
  render();
 }
 function show(parts,{bed,fit=true,fade=.14}={}){
  for(const item of tags)item.tag.remove();tags.length=0;
  destroyTree(objects);seen=[];index=0;bounds.makeEmpty();setBox(null);
  if(bed)objects.add(buildBed(bed));
  for(const part of parts){
   const g=bufferOf(part);
   const opacity=part.opacity??(part.layer==='context'?fade:1);
   const material=part.flatColor?new T.MeshBasicMaterial({color:part.tint,side:T.DoubleSide}):new T.MeshStandardMaterial({color:part.tint??colors[part.layer]??diagramColor(index++),
    metalness:0,roughness:.82,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide,flatShading:true});
   const m=new T.Mesh(g,material);m.userData.id=part.id;m.userData.context=part.layer==='context';m.userData.pickable=part.pickable!==false;
   if(part.layer==='removed'){material.polygonOffset=true;material.polygonOffsetUnits=-2;material.polygonOffsetFactor=-1;}
   if(part.outline&&g.index.count<=300000){
    const edges=new T.LineSegments(new T.EdgesGeometry(g,22),
     new T.LineBasicMaterial({color:0x163d4b,transparent:true,opacity:.74,depthWrite:false}));
    edges.renderOrder=1;m.add(edges);
   }
   if(bed&&part.code&&/^[A-E]$/.test(part.code)){
    const tag=el('b',part.code,'dd-sample-tag'),bounds=new T.Box3().setFromObject(m);
    const anchor=bounds.getCenter(new T.Vector3());anchor.z=bounds.max.z;
    tag.title=part.name;holder.append(tag);tags.push({anchor,tag});
   }
   objects.add(m);if(opacity>.01&&m.userData.pickable)seen.push(m);
  }
  bounds.setFromObject(objects);
  if(fit&&!bounds.isEmpty())frame();else render();
 }
 function poseMany(matrices,limits){
  for(const m of objects.children){
   if(!m.isMesh)continue;
   m.matrixAutoUpdate=false;
   const matrix=matrices.get(m.userData.id);
   if(matrix)m.matrix.copy(matrix);else m.matrix.identity();
   m.matrixWorldNeedsUpdate=true;
  }
  if(limits){bounds.copy(limits);frame();}else render();
 }
 function pose(id,matrix){
  const m=objects.children.find(x=>x.isMesh&&x.userData.id===id);
  if(!m)return;
  m.matrixAutoUpdate=false;
  if(matrix)m.matrix.copy(matrix);else m.matrix.identity();
  m.matrixWorldNeedsUpdate=true;bounds.setFromObject(objects);
  render();
 }
 function fadeContext(fade){
  seen=[];
  for(const item of objects.children){
   if(!item.isMesh||!item.userData.id)continue;
   if(item.userData.context){
    const material=item.material,transparent=fade<1;
    if(material.transparent!==transparent)material.needsUpdate=true;
    material.transparent=transparent;material.depthWrite=!transparent;material.opacity=fade;
   }
   if(item.material.opacity>.01&&item.userData.pickable)seen.push(item);
  }
  render();
 }
 function pick(e){
  if(!start||!onPick||e.button!==0||Math.hypot(e.clientX-start.x,e.clientY-start.y)>4)return;
  const r=canvas.getBoundingClientRect();
  ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
  const hit=ray.intersectObjects(seen,false)[0];
  if(hit)onPick(hit.object.userData.id,hit.point.toArray(),hit.face.normal.toArray(),hit.faceIndex);
 }
 if(onPick){
  canvas.style.cursor='crosshair';
  canvas.addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY};});
  canvas.addEventListener('pointerup',pick);
 }
 controls.addEventListener('change',render);
 const observer=new ResizeObserver(resize);observer.observe(holder);
 function dispose(){
  if(stopped)return;stopped=true;release?.();observer.disconnect();controls.dispose();
  destroyTree(scene);renderer.dispose();renderer.forceContextLoss();
 }
 const release=scope.onLeave(dispose);
 scope.onResume?.(resize);
 const pane=stack(holder,row(button('全体',()=>frame()),button('上',()=>frame('top')),button('下',()=>frame('bottom')),button('正面',()=>frame('front')),button('右',()=>frame('right')),el('small','ドラッグで回転・ホイールで拡大')));
 let highlights=null;
 function highlightSegments(points){
  if(highlights){markers.remove(highlights);highlights.geometry.dispose();highlights.material.dispose();highlights=null;}
  if(points?.length){
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.BufferAttribute(points,3));
   highlights=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xe11620,depthTest:false,depthWrite:false,transparent:true}));
   highlights.renderOrder=100;markers.add(highlights);
  }
  render();
 }
 return {pane,show,dispose,setBox,canvas,frame,render,fadeContext,pose,poseMany,highlightSegments};
}
