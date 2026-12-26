import * as THREE from 'three';
import {defaults,makeGeometry,rebuild} from './geometry.js';
import {basisFor,worldPoint} from './frames.js';
import {displayedHole,changedSurface} from './solid-source.js';
import {dimensionId} from './solid-quick-edit.js';
import {entryDiameter} from './hole-layout.js';

const vec=p=>p?.isVector3?p.clone():new THREE.Vector3(...p);
function bar(a,b,radius,segments=32){
 const v=b.clone().sub(a);
 if(!v.lengthSq())return null;
 const g=new THREE.CylinderGeometry(radius,radius,v.length(),segments);
 g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));
 return g.translate(...a.clone().lerp(b,.5).toArray());
}
// Outline the material a rounded or flat corner would remove. Find the
// actual two adjacent planes even when a long CAD edge was tessellated.
export function cornerGeometry(edge,radius,chamfer,mesh){
 if(!mesh||edge.arc||edge.curve||edge.circle||!edge.a||!edge.b)return null;
 const a=vec(edge.a),b=vec(edge.b),z=b.clone().sub(a),length=z.length();
 if(length<1e-5)return null;
 z.normalize();
 const g=mesh.geometry,pos=g.attributes.position,ix=g.index,count=ix?.count??pos.count;
 if(count>90000)return null;
 const local=new THREE.Vector3(),inward=[];
 const tri=new THREE.Triangle(),point=edge.point?vec(edge.point):a.clone().lerp(b,.5);
 for(let i=0;i<count&&inward.length<2;i+=3){
  tri.setFromAttributeAndIndices(pos,ix?ix.getX(i):i,ix?ix.getX(i+1):i+1,ix?ix.getX(i+2):i+2);
  for(const v of [tri.a,tri.b,tri.c])v.applyMatrix4(mesh.matrixWorld);
  if(tri.closestPointToPoint(point,local).distanceToSquared(point)>1e-6)continue;
  if(Math.abs(tri.getNormal(local).dot(z))>.0001)continue;
  tri.getMidpoint(local).sub(a);local.addScaledVector(z,-local.dot(z)).normalize();
  if(local.lengthSq()>.99&&inward.every(d=>Math.abs(d.dot(local))<.999))inward.push(local.clone());
 }
 if(inward.length!==2)return null;
 const [x,v]=inward,y=new THREE.Vector3().crossVectors(z,x);
 if(v.dot(y)<0)y.negate();
 const angle=x.angleTo(v),half=angle/2;
 const d=chamfer?radius:radius/Math.tan(half);
 if(!(d>0&&d<length*4))return null;
 const shape=new THREE.Shape();
 shape.moveTo(0,0);shape.lineTo(d,0);
 if(chamfer)shape.lineTo(d*Math.cos(angle),d*Math.sin(angle));
 else{
  // The centre lies on the angle bisector, normal to both tangencies.
  for(let j=1;j<=16;j++){
   const theta=-Math.PI/2-(Math.PI-angle)*j/16;
   shape.lineTo(d+radius*Math.cos(theta),radius+radius*Math.sin(theta));
  }
 }
 shape.closePath();
 return new THREE.ExtrudeGeometry(shape,{depth:length,bevelEnabled:false,steps:1})
  .applyMatrix4(new THREE.Matrix4().makeBasis(x,y,z).setPosition(a));
}
function cylinderExample(ctx,thread,step){
 const g=ctx.surfaceGeometry;
 if(!g||!ctx.surface?.radius)return [];
 const pos=g.attributes.position,ix=g.index,count=ix?.count??pos.count;
 if(count<6||count>150000)return [g.clone()];
 const tri=new THREE.Triangle(),normal=new THREE.Vector3(),axis=new THREE.Vector3(),sample=new THREE.Vector3();
 let radial;
 for(let i=0;i<count;i+=3){
  tri.setFromAttributeAndIndices(pos,ix?ix.getX(i):i,ix?ix.getX(i+1):i+1,ix?ix.getX(i+2):i+2);
  tri.getNormal(normal);
  if(!normal.lengthSq())continue;
  if(!radial){
   radial=normal.clone();tri.getMidpoint(sample);continue;
  }
  axis.crossVectors(radial,normal);
  if(axis.lengthSq()>.03)break;
 }
 if(axis.lengthSq()<=.03)return [g.clone()];
 axis.normalize();
 const r=ctx.surface.radius,center=sample.addScaledVector(radial,ctx.surface.internal?r:-r);
 let lo=Infinity,hi=-Infinity;
 const p=new THREE.Vector3();
 for(let i=0;i<pos.count;i++){
  const t=p.fromBufferAttribute(pos,i).sub(center).dot(axis);
  lo=Math.min(lo,t);hi=Math.max(hi,t);
 }
 if(hi-lo<.05)return [g.clone()];
 if(!thread)return [bar(center.clone().addScaledVector(axis,lo),center.clone().addScaledVector(axis,hi),r+Math.min(step*.16,r*.18))];
 const y=new THREE.Vector3().crossVectors(axis,radial),pts=[];
 const turns=Math.max(1,Math.min(14,(hi-lo)/Math.max(.7,r*.3)));
 const slices=Math.ceil(turns*32);
 for(let j=0;j<=slices;j++){
  const t=j/slices,theta=t*Math.PI*2*turns;
  pts.push(center.clone().addScaledVector(axis,lo+t*(hi-lo))
   .addScaledVector(radial,r*Math.cos(theta)).addScaledVector(y,r*Math.sin(theta)));
 }
 return [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),slices,Math.min(r*.06,(hi-lo)/turns*.23),6,false)];
}
function edgeShape(edge,radius,chamfer,mesh){
 const patch=cornerGeometry(edge,radius,chamfer,mesh);
 if(patch)return patch;
 const points=(edge.arc||edge.curve||edge.circle)?.points;
 if(!points?.length)return bar(vec(edge.a),vec(edge.b),radius,chamfer?4:24);
 const path=new THREE.CurvePath();
 for(let i=1;i<points.length;i++)path.add(new THREE.LineCurve3(vec(points[i-1]),vec(points[i])));
 return new THREE.TubeGeometry(path,Math.min(128,points.length*2),radius,chamfer?4:10,false);
}
function stock(mesh){
 const g=mesh.geometry;
 if(!g.boundingBox)g.computeBoundingBox();
 const box=g.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
 return {box,center:box.getCenter(new THREE.Vector3()),size:box.getSize(new THREE.Vector3())};
}
const cube=(size,c)=>new THREE.BoxGeometry(...size.toArray()).translate(...c.toArray());
const kinds={hole:'cut-tool',fillet:'direct-fillet',chamfer:'direct-chamfer',shell:'shell-tool',pull:'direct-pull',boss:'boss-joint-tool'};

// Examples use only the selected surfaces and low cost primitives. No
// speculative operations or entries in the undo stack on mouse movement.
export function exampleGeometry(ctx,item){
 const id=kinds[item.id]||item.id,mesh=ctx.meshes.get(ctx.ids[0]);
 if(!mesh)return [];
 const {box,center:c,size:s}=stock(mesh),step=Math.max(.25,Math.min(10,s.length()*.09));
 const point=ctx.point?vec(ctx.point):new THREE.Vector3(c.x,c.y,box.max.z);
 const n=ctx.face?basisFor(ctx.face).n:ctx.normal?vec(ctx.normal).normalize():new THREE.Vector3(0,0,1);
 const at=(t)=>point.clone().addScaledVector(n,t);
 if(id==='thread-selected-surface'||id==='direct-pull'&&ctx.surface?.radius)
  return cylinderExample(ctx,id==='thread-selected-surface',step);
 if(['cut-tool','point-hole','boss-joint-tool'].includes(id)){
  if(id==='boss-joint-tool')return [bar(at(0),at(step),step*.65)];
  return [bar(at(.06*step),at(-step*2),step*.42)];
 }
 if(['extrude','direct-pull','offset-plane-tool','sketch-on-face-grid'].includes(id)&&ctx.face?.outer){
  const plane=id==='offset-plane-tool';
  const g=makeGeometry({...defaults,kind:'extrusion',profile:'region',region:ctx.face,plane:ctx.face.plane,
   frame:ctx.face.frame,depth:plane||id==='sketch-on-face-grid'?.1:step});
  if(plane)g.translate(...n.multiplyScalar(step).toArray());
  return [g];
 }
 if(id==='direct-fillet'||id==='direct-chamfer'){
  const edges=ctx.edges?.length?ctx.edges:[{a:[box.min.x,box.min.y,box.max.z],b:[box.max.x,box.min.y,box.max.z]}];
  return edges.slice(0,24).map(edge=>edgeShape(edge,step*.28,id==='direct-chamfer',ctx.meshes.get(edge.bodyId)||mesh)).filter(Boolean);
 }
 if(id==='shell-tool'){
  const wall=Math.min(step*.3,Math.min(s.x,s.y,s.z)*.25);
  if(ctx.face?.outer&&ctx.face.outer.length<256){
   const points=ctx.face.outer.map(p=>worldPoint(ctx.face,p)),mid=points.reduce((a,p)=>a.add(p),new THREE.Vector3()).multiplyScalar(1/points.length);
   const depth=Math.abs(n.x)*s.x+Math.abs(n.y)*s.y+Math.abs(n.z)*s.z;
   const matrix=new THREE.Matrix4().makeScale(.87,.87,.87).setPosition(mid.multiplyScalar(.13));
   return [makeGeometry({...defaults,kind:'extrusion',profile:'region',region:ctx.face,plane:ctx.face.plane,
    frame:ctx.face.frame,depth:-Math.max(.1,depth-wall)}).applyMatrix4(matrix)];
  }
  return [cube(s.sub(new THREE.Vector3(2*wall,2*wall,wall)),c.add(new THREE.Vector3(0,0,wall/2)))];
 }
 if(id==='split-tool'||id==='section-toggle')return [cube(new THREE.Vector3(1.26*s.x,1.26*s.y,.08),c)];
 if(id==='offsetHinge-tool'||id==='cylinder-hinge-tool'){
  const a=new THREE.Vector3(box.min.x,box.min.y,box.max.z);
  return [bar(a,a.clone().add(new THREE.Vector3(s.x,0,0)),step*.42)];
 }
 if(id==='snap-lid-tool'&&item.pair)return [ctx.meshes.get(item.pair[1]).geometry.clone()];
 if(['body-quick-move','body-quick-copy','direct-mirror','model-resize-tool','direct-rectangular'].includes(id)){
  return ctx.ids.slice(0,8).map(key=>{
   const body=ctx.meshes.get(key),{size,center}=stock(body);
   const g=body.geometry.attributes.position.count<100000?body.geometry.clone().applyMatrix4(body.matrixWorld):cube(size,center);
   if(id==='model-resize-tool')return g.scale(1.18,1.18,1.18).translate(...c.clone().multiplyScalar(-.18).toArray());
   if(id==='direct-mirror')return g.scale(-1,1,1).translate(box.max.x*2+step,0,0);
   return g.translate(id==='body-quick-move'?step*2:s.x+step,0,0);
  });
 }
 if(['body-quick-dimensions','print-layout-tool','dimension-measure-open'].includes(id))return [cube(s,c)];
 return [];
}

export function historyGeometry(ctx,feature){
 if(!feature)return [];
 if(feature.hole)return [makeGeometry(displayedHole(ctx.history,feature))];
 return ctx.ids.map(id=>changedSurface(ctx.history,feature,id)).filter(Boolean);
}

export function createSolidPreview({scene,host,render,selectionLayers=()=>[]}){
 const caption=host.ownerDocument.createElement('div');
 caption.className='solid-preview-caption';caption.hidden=true;host.append(caption);
 const group=new THREE.Group();group.name='solid-action-hint';
 let timer=null,comparison=null;
 function clear(){
  clearTimeout(timer);timer=null;
  if(comparison){
   for(const [obj,mask] of comparison.masks)obj.layers.mask=mask;
   comparison=null;group.visible=true;
  }
  if(!group.parent)return;
  group.removeFromParent();
  for(const child of group.children){child.material.dispose();child.geometry.dispose();}
  group.clear();caption.hidden=true;delete host.dataset.solidPreview;delete host.dataset.solidPattern;render();
 }
 // Render the actual rebuilt stock for comparison. Leave model visibility,
 // selection and the undo history untouched while switching render layers.
 function result(ctx,next,ids){
  clear();
  const bodies=rebuild(next),masks=new Map(),originals=new Set();
  const cover=(object,original)=>object?.traverse(obj=>{
   if(!masks.has(obj))masks.set(obj,obj.layers.mask);
   if(original)originals.add(obj);
  });
  try{
   for(const id of new Set(ids)){
    const current=ctx.meshes.get(id),body=bodies.get(id);
    if(!current?.visible||!body)continue;
    const geometry=body.geometry;
    const material=new THREE.MeshStandardMaterial({color:current.material?.color||0xaac6cc,roughness:.77,
     metalness:.09,side:THREE.DoubleSide});
    const shape=new THREE.Mesh(geometry,material);
    shape.raycast=()=>{};group.add(shape);bodies.delete(id);
    if(current.children[0]?.visible&&(geometry.index?.count??geometry.attributes.position.count)<160000){
     const lines=new THREE.LineSegments(new THREE.EdgesGeometry(geometry,28),
      new THREE.LineBasicMaterial({color:0x25464c,transparent:true,opacity:.78}));
     lines.raycast=()=>{};group.add(lines);
    }
    cover(current,true);
   }
   if(!group.children.length)throw Error('変更後の部品を表示できません。');
   for(const object of selectionLayers())cover(object,false);
   comparison={masks,originals};scene.add(group);caption.hidden=false;hold(false);
  }catch(error){
   for(const child of group.children){child.material.dispose();child.geometry.dispose();}
   group.clear();throw error;
  }finally{for(const body of bodies.values())body.geometry.dispose();}
 }
 function hold(before){
  if(!comparison)return;
  for(const [obj,mask] of comparison.masks)obj.layers.mask=before&&comparison.originals.has(obj)?mask:0;
  group.visible=!before;
  caption.textContent=before?'変更前　離すと変更後に戻ります':'変更後　まだ適用していません';
  host.dataset.solidPreview=before?'before':'result';render();
 }
 function show(geometries,kind,label){
  if(!geometries.length)return;
  const color=kind==='source'?0xf49918:kind==='result'?0x008e78:0x0d98ca;
  for(const geometry of geometries){
   const shape=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color,transparent:true,opacity:kind==='source'?.39:.24,
    depthWrite:false,depthTest:false,side:THREE.DoubleSide,forceSinglePass:true}));
   shape.renderOrder=1300;shape.raycast=()=>{};group.add(shape);
   if((geometry.index?.count??geometry.attributes.position.count)>48000)continue;
   const edges=new THREE.LineSegments(new THREE.EdgesGeometry(geometry,24),new THREE.LineBasicMaterial({
    color:kind==='source'?0xb95700:0x006b81,transparent:true,opacity:.94,depthWrite:false,depthTest:false}));
   edges.renderOrder=1301;edges.raycast=()=>{};group.add(edges);
  }
  scene.add(group);caption.textContent=label;caption.hidden=false;host.dataset.solidPreview=kind;render();
 }
 function features(ctx,records,result=false){
  clear();
  const geometries=[];
  for(const f of records.slice(0,36)){
   try{geometries.push(...historyGeometry(ctx,f));}catch{ /* A legacy step may not contain an output mesh. */ }
  }
  const label=result?'変更後の加工範囲（重ね表示）':'対象の加工位置';
  show(geometries,result?'result':'source',label+(records.length>36?'　先頭36件':''));
 }
 function impact(ctx,rows){
  clear();
  const selected=[],later=[];
  for(const row of rows){
   const ids=row.bodies.filter(id=>ctx.available.includes(id));
   if(!ids.length)continue;
   try{
    const f=row.feature;
    const shapes=historyGeometry({...ctx,ids},f);
    if(!shapes.length)continue;
    (row.kind==='direct'?selected:later).push(...shapes);
   }catch{ /* A suppressed or superseded body can lack its own render mesh. */ }
  }
  const label=selected.length+later.length?'橙　選択した加工　／　青　連動・後続の確認箇所':'表示中の部品に、この工程の形状は残っていません。';
  show(later,'example',label);show(selected,'source',label);
  if(!group.parent){scene.add(group);caption.textContent=label;caption.hidden=false;}
  host.dataset.solidPreview='impact';render();
 }
 function hover(ctx,item,holes){
  clear();
  timer=setTimeout(()=>{
   const id=dimensionId(item);
   if(item.holeId){
    const mouths=holes.find(h=>h.id===item.holeId)?.mouths||[];
    const geos=[];
    for(const f of mouths)try{geos.push(makeGeometry(f));}catch{}
    show(geos,'source','対象の穴　'+item.label.replace(/^\d+．/,''));
   }else if(id)features(ctx,[ctx.history.find(f=>f.id===id)]);
   else try{show(exampleGeometry(ctx,item),'example','簡易プレビュー　'+item.label+'（寸法は例）');}catch{clear();}
  },125);
 }
 function pattern(source,entries,mode,params,pose){
  clear();
  const {face,point}=source,{u,v,n}=basisFor(face);
  function line(a,b,color){
   const g=new THREE.BufferGeometry().setFromPoints([a,b]);
   const obj=new THREE.Line(g,new THREE.LineBasicMaterial({color,depthTest:false,depthWrite:false,transparent:true}));
   obj.raycast=()=>{};obj.renderOrder=1310;group.add(obj);
  }
  function cross(p,size,color){
   for(const axis of [u,v])line(p.clone().addScaledVector(axis,-size),p.clone().addScaledVector(axis,size),color);
  }
  cross(point,Math.max(1,source.hole.diameter*.36),0xff941a);
  const coords=face.outer;
  if(['mirrorU','corners'].includes(mode)){
   const ys=coords.map(q=>q[1]);
   line(worldPoint(face,[params.cu,Math.min(...ys)]),worldPoint(face,[params.cu,Math.max(...ys)]),0xff9d19);
  }
  if(['mirrorV','corners'].includes(mode)){
   const xs=coords.map(q=>q[0]);
   line(worldPoint(face,[Math.min(...xs),params.cv]),worldPoint(face,[Math.max(...xs),params.cv]),0xff9d19);
  }
  if(mode==='circle'){
   const center=worldPoint(face,[params.cu,params.cv]);
   cross(center,Math.max(1,point.distanceTo(center)*.08),0xff9d19);
   line(center,point,0xff9d19);
  }
  for(const entry of entries){
   const f=entry.feature,r=entryDiameter(f)/2,err=!!entry.error;
   const color=err?0xeb2632:0x009fc5;
   let geometry;
   if(entry.plan)try{geometry=makeGeometry(f);}catch{ /* show the footprint for a legacy shape */ }
   if(!geometry)geometry=bar(entry.point,entry.point.clone().addScaledVector(n,-.18),r);
   if(!geometry)continue;
   const shape=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color,transparent:true,opacity:err?.63:.31,
    depthWrite:false,depthTest:false,side:THREE.DoubleSide,forceSinglePass:true}));
   shape.renderOrder=1300;shape.raycast=()=>{};group.add(shape);
   const edges=new THREE.LineSegments(new THREE.EdgesGeometry(geometry,28),new THREE.LineBasicMaterial({
    color:err?0xb70013:0x00596d,transparent:true,opacity:.95,depthWrite:false,depthTest:false}));
   edges.renderOrder=1301;edges.raycast=()=>{};group.add(edges);
   if(err){
    for(const sign of [-1,1]){
     const d=u.clone().addScaledVector(v,sign).multiplyScalar(r*.94);
     line(entry.point.clone().sub(d),entry.point.clone().add(d),0xec0014);
    }
   }
  }
  if(pose)for(const child of group.children)child.applyMatrix4(pose);
  host.dataset.solidPreview='pattern';
  host.dataset.solidPattern=JSON.stringify(entries.map(e=>({uv:e.uv,invalid:!!e.error})));
  scene.add(group);render();
 }
 function loop({hits,label,group:isGroup=false},margin){
  clear();
  const points=[];
  for(const h of hits){
   const path=(h.curve||h.arc||h.circle)?.points?.map(vec)||[h.a,h.b];
   for(let i=1;i<path.length;i++)points.push(path[i-1],path[i]);
  }
  const r=Math.max(.025,Math.min(.42,(margin||.3)*.57));
  const material=()=>new THREE.MeshBasicMaterial({color:0xff8515,depthWrite:false,depthTest:false,transparent:true,opacity:.92});
  if(points.length<=480){
   for(let i=0;i<points.length;i+=2){
    const g=bar(points[i],points[i+1],r,8);
    if(!g)continue;
    const stroke=new THREE.Mesh(g,material());stroke.renderOrder=1301;stroke.raycast=()=>{};group.add(stroke);
   }
  }else{
   const lines=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({
    color:0xff8515,depthWrite:false,depthTest:false,transparent:true}));
   lines.raycast=()=>{};lines.renderOrder=1301;group.add(lines);
  }
  caption.textContent=label+(isGroup?'':'を一周')+'　'+hits.length+' 本';caption.hidden=false;
  host.dataset.solidPreview='loop';scene.add(group);render();
 }
 function target(settings,t){
  clear();
  if(!t)return;
  if(settings.type==='pair'){
   const mesh=t.mesh;
   if(mesh)show([mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)],'source','次に選ぶ部品');
  }else if(settings.type==='thread'){
   const g=new THREE.SphereGeometry(Math.max(.15,t.radius*.16),16,10).translate(...t.point.toArray());
   show([g],'example',(t.internal?'めねじ':'おねじ')+'のコピー先　'+settings.spec.designation);
  }else if(settings.type==='hole'){
   if(t.kind==='blocked'){
    caption.textContent=t.snapLabel;
    caption.hidden=false;host.dataset.solidPreview='blocked';scene.add(group);render();return;
   }
   const v=basisFor(t.face).n,p=t.point;
   show([bar(p,p.clone().addScaledVector(v,-Math.max(1,settings.options.depth||5)),settings.options.diameter/2)],'example',t.snapLabel||'穴の中心・向き');
  }else if(t.edge)show([edgeShape(t.edge,settings.value,settings.type==='chamfer',t.meshes.get(t.bodyId))].filter(Boolean),'example','加工する辺');
 }
 return {clear,features,hover,target,result,hold,pattern,impact,loop};
}
