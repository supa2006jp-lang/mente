import * as THREE from 'three';

const vector=xyz=>new THREE.Vector3(...xyz);
const z=new THREE.Vector3(0,0,1);
const radians=n=>n*Math.PI/180;
const accent=0xff6900;

// Spatial selection is made on the *finished* preview triangles in their
// native coordinates, including their print pose. No change to the B-rep,
// preview material, pick list or exportable model.
function tube(origin,axis,radius,length=Infinity){
 const p=vector(origin),n=vector(axis).normalize(),delta=new THREE.Vector3();
 return v=>{
  delta.copy(v).sub(p);
  const t=delta.dot(n);
  return Math.abs(t)<=length/2+.025 && delta.lengthSq()-t*t<=(radius+.035)**2;
 };
}
function hingeArea(h,key){
 const pin=key==='pinDiameter',gap=/clearance|gap/i.test(key);
 const r=pin?h.pinDiameter/2:gap?h.pinDiameter/2+h.clearance+.18:h.outerDiameter/2;
 const check=tube(h.pivot,h.axis,r,h.totalLength);
 return {parts:pin?[0]:key==='wall'||key==='hingeWall'?[1]:[0,1],check,
  vertices:pin||gap,name:pin?'ヒンジ軸':gap?'軸と軸受けの間':/wall/i.test(key)?'軸受け':'ヒンジ'};
}
function cylinderArea(info,s,key){
 // The cylinder tool rotates the pair together onto its side before
 // optional plate rotation. Translation along the axis is immaterial.
 const p=vector(info.hinge),axis=new THREE.Vector3(1,0,0);
 if(info.pose==='print'){
  p.applyAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2);
  if(info.layout)p.applyAxisAngle(z,radians(info.layout.angle)).add(vector(info.layout.translation));
  axis.set(0,0,-1);
 }else{
  const q=new THREE.Quaternion().setFromUnitVectors(z,vector(info.axis).normalize());
  if(info.axis[2]<-.99999999)q.setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI);
  p.applyAxisAngle(z,radians(s.azimuth||0)).applyQuaternion(q).add(vector(info.origin));
  axis.applyAxisAngle(z,radians(s.azimuth||0)).applyQuaternion(q);
 }
 return hingeArea({pivot:p.toArray(),axis:axis.toArray(),pinDiameter:info.pinDiameter,
  outerDiameter:info.pinDiameter+2*(info.radialGap+s.hingeWall),clearance:info.radialGap,totalLength:Infinity},key);
}
function snapArea(a,s,key){
 const seam=a.seam-(a.lidPose?a.lowerMin:0);
 const band=/ridge|groove|clearance|insertion|retention|angle|entry|pad/i.test(key);
 if(key==='floor')return {parts:[0,1],name:'底と天井',check:(p,i)=>i?
  a.lidPose?p.z<=s.floor+.01:p.z>=a.upperMax-s.floor-.01:p.z<=(a.lidPose?0:a.lowerMin)+s.floor+.01};
 if(band){
  // The lid is inverted on the print bed. Work back to the same seam
  // rather than highlighting its ceiling in the separated pose.
  const lid=/groove|clearance|insertion|entry|pad/i.test(key);
  return {parts:lid?[0,1]:[0],name:lid?'差し込み部と蓋の内側':'本体の固定山',check:(p,i)=>{
   const height=i?(a.lidPose?a.upperMax-p.z:p.z)-a.seam:p.z-seam;
   return height>.005&&height<s.insertion+s.clearance+.08;
  },slope:!lid&&/ridge|angle|retention/i.test(key)};
 }
 return /lidWall|opening/i.test(key)?{parts:[1],name:'蓋の壁',sides:true}:
  key==='bodyWall'?{parts:[0],name:'本体の壁',sides:true,check:p=>p.z<seam+.02}:
  {parts:/divider/i.test(key)?[0]:[0,1],name:'対象部品'};
}
function ballArea(a,key){
 if(/nut|thread|cone|clamp/i.test(key))return {parts:[1,2],name:'受けとナット'};
 if(/ballDiameter|clearance|socketInset/i.test(key)&&a.placements?.length){
  const centres=a.placements.slice(0,2).map(m=>new THREE.Vector3(0,0,a.splitPosition).applyMatrix4(new THREE.Matrix4().fromArray(m)));
  const radius=a.ballDiameter/2;
  return {parts:key==='ballDiameter'?[0]:[0,1],name:key==='ballDiameter'?'球面':'球と受けの内面',
   check:(p,i)=>Math.abs(p.distanceTo(centres[i])-radius-(i?a.effectiveBallClearance:0))<.1,vertices:true};
 }
 return /neck|fixBall/i.test(key)?{parts:[0],name:'球と首の部品'}:{parts:[1],name:'受け側'};
}
function bossArea(a,key){
 if(!a.positions?.length||!a.frame?.n)return {name:'接合部品'};
 const near=[0,1].map(i=>a.positions.map(pos=>{
  const centre=vector(pos.point),axis=vector(a.frame.n),pose=a.placements?.[i];
  if(pose){
   const n=vector(pose.axis),angle=radians(pose.angle);
   centre.applyAxisAngle(n,angle).add(vector(pose.translation));
   axis.applyAxisAngle(n,angle);
  }
  return tube(centre.toArray(),axis.toArray(),a.outerDiameter/2+.1,
   2*Math.max(pos.bossHeight,a.length+(a.clearance??0),Math.abs(pos.pinRoot-a.offset)));
 }));
 return {parts:key==='bossWall'&&!a.b4?[0]:[0,1],name:a.b4?'角穴と別体ピン':'棒と受け穴',check:(p,i)=>near[i]?.some(test=>test(p))};
}
function area(command,key,data,values){
 const a=data?.analysis,s=data?.settings;
 if(command==='offsetHinge'&&a){
  if(key==='bodyWall'||key==='coverBodyWall')return {parts:[0],name:'本体の壁',sides:true};
  if(/^latch/.test(key)&&a.latch?.point){
   const centres=(a.latch.points||[a.latch.point]).map(vector);
   const r=Math.hypot(a.latch.width/2,6);
   return {parts:[a.latch.hookIndex??0],name:'ロック爪',check:p=>centres.some(c=>c.distanceTo(p)<r)};
  }
  if(/^cover|^guide/.test(key))return {parts:[0,1],name:'本体と蓋'};
  return hingeArea(a,key);
 }
 if(command==='cylinder-hinge-dialog'&&a?.hinge&&/pin|hinge|axial|radial|azimuth|angle/i.test(key))return cylinderArea(a,s,key);
 if(command==='snap-lid-dialog'&&a)return snapArea(a,s,key);
 if(command==='ball-joint-dialog'&&a)return ballArea(a,key);
 if(command==='boss-joint-dialog'&&a)return bossArea(a,key);
 if(command==='simple-boss-dialog'&&a?.point){
  const male=a.role==='male';
  return {name:male?'差し込み棒':'受け穴',vertices:true,
   check:tube(a.point,a.normal,(male?a.diameter:a.holeDiameter)/2,2*(male?a.length:a.holeDepth))};
 }
 if(command==='nut-pocket-dialog'&&a?.opening){
  return {name:'ナットの入る部分',vertices:true,check:tube(a.opening.center,a.opening.normal,a.across/Math.sqrt(3),a.depth*2)};
 }
 if(command==='slide-lid-dialog'&&a){
  const bottom=a.printTranslation?0:a.center[2];
  if(key==='floor')return {name:'底面',parts:[0],check:p=>p.z<=bottom+a.floor+.01};
  if(/clearance|rail|cover/i.test(key)){
   return {name:'溝と蓋の縁',parts:[0,1],check:(p,i)=>{
    const height=!i?p.z-bottom:a.printTranslation?
     (p.z-a.printTranslation[2]-a.center[2])*(a.printFlipped?-1:1):p.z-bottom;
    const side=Math.abs((p.x-a.center[0]-(i?a.printTranslation?.[0]||0:0))*a.axis[1]-(p.y-a.center[1])*a.axis[0]);
    return height>=a.grooveLower-.05&&height<=a.grooveUpper+.05&&side>=a.cavityWidth/2-a.railDepth-1;
   }};
  }
 }
 if(command==='slide-lid-dialog'||command==='cylinder-hinge-dialog'){
  if(/clearance|seam/i.test(key))return {parts:[0,1],name:'本体と蓋'};
  if(/lid|grip|tab|openAmount|clickFit/i.test(key))return {parts:[1],name:'蓋'};
  return {parts:[0],name:'本体',sides:key==='wall'};
 }
 if(command==='ratchet'&&a){
  const inside=a.pawlSide==='inside';
  if(key==='shaftDiameter')return {parts:[1],vertices:true,check:tube([0,0,0],[0,0,1],values.shaftDiameter/2),name:'支軸'};
  if(/cap|post/i.test(key))return {parts:[(key.startsWith('cap')?a.capSide:a.postSide)===(inside?'pawl':'teeth')?0:1],name:'取付部品'};
  if(key==='clearance')return {parts:[0,1],name:'爪と歯の部品'};
  const pawl=/spring|preload/.test(key);
  return {parts:[inside===pawl?0:1],name:pawl?'ばね爪の部品':'歯の部品'};
 }
 if(command==='free-screw-dialog')return key.startsWith('nut-')?{parts:[1],name:'ナット'}:{parts:[0],name:'ねじ'};
 if(command==='qr-code-dialog')return {parts:[0],name:'コードの外形'};
 if(command==='storageTray')return {parts:[0],name:'トレー',sides:key==='wall'};
 if(command==='sphere')return {name:'球面'};
 return {name:'対象部品'};
}

// Build an independent index of just the matching faces. Sharing the read-only
// position buffer avoids duplicating a complete precision preview.
function selectedFaces(source,index,zone){
 const geom=source.geometry,position=geom.attributes.position,indices=geom.index,selected=[];
 const point=(out,i)=>out.fromBufferAttribute(position,indices?indices.getX(i):i);
 const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),mid=new THREE.Vector3(),normal=new THREE.Vector3();
 const size=indices?.count??position.count;
 for(let j=0;j+2<size;j+=3){
  point(a,j);point(b,j+1);point(c,j+2);
  if(zone.check){
   if(zone.vertices){
    if(!zone.check(a,index)||!zone.check(b,index)||!zone.check(c,index))continue;
   }else if(!zone.check(mid.copy(a).add(b).add(c).multiplyScalar(1/3),index))continue;
  }
  if(zone.sides||zone.slope){
   const nz=Math.abs(THREE.Triangle.getNormal(a,b,c,normal).z);
   if(zone.sides?nz>.35:nz<.04||nz>.995)continue;
  }
  if(indices)selected.push(indices.getX(j),indices.getX(j+1),indices.getX(j+2));
  else selected.push(j,j+1,j+2);
 }
 if(!selected.length)return null;
 return new THREE.BufferGeometry().setAttribute('position',position).setIndex(selected);
}

// A free sphere and a free coil have no machining preview. Draw the
// dimension at the entered 3D coordinates and remove it with the selection.
function primitive(command,v){
 const {radius,x,y,z:height,pitch,turns,wire}=v;
 if(!(radius>0)||![radius,x,y,height].every(Number.isFinite))return;
 const group=new THREE.Group();
 function add(geometry,opacity){
  const m=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:accent,transparent:true,depthTest:false,depthWrite:false,opacity}));
  m.renderOrder=990;m.raycast=()=>{};group.add(m);
 }
 if(command==='sphere'){
  add(new THREE.SphereGeometry(radius,40,24),.23);
  add(new THREE.TorusGeometry(radius,radius*.018,8,64),.92);
  const length=new THREE.CylinderGeometry(radius*.018,radius*.018,radius,10);
  add(length.rotateZ(Math.PI/2).translate(radius/2,0,0),1);
 }else{
  if(![pitch,turns,wire].every(n=>Number.isFinite(n)&&n>0)||turns>1000)return;
  const curve=new THREE.Curve();
  curve.getPoint=(t,out=new THREE.Vector3())=>{
   const a=t*turns*2*Math.PI;
   return out.set(radius*Math.cos(a),radius*Math.sin(a),pitch*t*turns);
  };
  add(new THREE.TubeGeometry(curve,Math.min(2800,Math.ceil(turns*32)),wire/2,10),.74);
 }
 group.position.set(x,y,height);
 return group;
}

export function highlightDimensions(view){
 let active,group,source,description,draft,links=[];
 function clear(){
  group?.removeFromParent();
  if(draft)draft.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
  draft=null;
  for(const [item,model] of links){
   if(item.geometry!==model?.geometry)item.geometry.dispose();
   item.material.dispose();
  }
  group=null;links=[];source=null;description='';
 }
 function show(model,geometry,partial){
  const line=model.isLine;
  const opts={color:accent,transparent:true,depthWrite:false,depthTest:false,opacity:line ? .98 : partial ? .76 : .30};
  const Line=model.isLineSegments?THREE.LineSegments:model.isLineLoop?THREE.LineLoop:THREE.Line;
  const item=line?new Line(geometry,new THREE.LineBasicMaterial(opts)):
   new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({...opts,side:THREE.DoubleSide,forceSinglePass:true}));
  item.raycast=()=>{};item.renderOrder=990;item.matrixAutoUpdate=false;
  group.add(item);links.push([item,model]);
 }
 function update(command,key,values,root){
  if(!view)return '';
  const {scene}=view;
  const tagged=scene.children.find(o=>o.visible&&o.userData.commandAid?.command===command);
  const tool=root.id==='tools-dialog',local=view.getPreview(root.id);
  const target=tool?root.querySelector('#cad-target')?.value:null;
  const rib=command==='print-support-dialog'?o=>o.userData.supportOutputId:
   /^(rib-auto-layout|reinforcement-rib)-dialog$/.test(command)?o=>o.userData.ribHeightPreview&&!o.userData.ribHeightTarget:null;
  const supports=rib&&scene.children.find(o=>o.visible&&o.children.some(rib));
  const model=tagged||local||supports||(target&&view.getBody(target));
  if(!model&&(command==='sphere'||command==='coil'&&!view.getRim())){
   const signature=[command,key,values.x,values.y,values.z,values.radius,values.turns,values.wire,values.pitch].join(':');
   if(active!==signature){
    clear();active=signature;
    group=draft=primitive(command,values);
    if(group){scene.add(group);description=command==='sphere'?'球の寸法図':'コイルの寸法図';}
   }
   return description;
  }
  if(model!==source||active!==key){
   clear();source=model;active=key;
   if(!model)return '';
   group=new THREE.Group();group.name='command-dimension-highlight';
   const zone=area(command,key,model.userData.commandAid,values);
   let models=(model.isMesh||model.isLine)?[model]:model.children.filter(o=>o.isMesh||o.isLine);
   if(!models.length)model.traverseVisible(o=>{if(o.isMesh)models.push(o);});
   if(rib){models=models.filter(rib);zone.name='リブサポート';}
   if(command==='assembly-dialog'){
    models=[];model.children[0]?.traverseVisible(o=>{if(o.isMesh)models.push(o);});zone.name='移動する部品';
   }
   const changes=tool&&models.filter(o=>o.isMesh&&o.material?.isMeshBasicMaterial);
   const detailed=zone.check||zone.slope||zone.sides;
   if(changes?.length){models=changes;zone.name='加工箇所';}
   for(const [i,m] of models.entries()){
    if(!m.geometry?.attributes.position||zone.parts&&!zone.parts.includes(i))continue;
    const g=detailed&&m.isMesh?selectedFaces(m,i,zone):m.geometry;
    if(g)show(m,g,detailed||changes?.length);
   }
   if(!links.length&&detailed){
    // Do not invent a pin when a section/pose has removed its faces.
    for(const [i,m]of models.entries())if(m.visible&&m.isMesh&&(!zone.parts||zone.parts.includes(i)))show(m,m.geometry,false);
    zone.name='対象部品';
   }
   if(links.length){scene.add(group);description=zone.name;}
  }
  for(const [item,m] of links){
   m.updateWorldMatrix(true,false);
   item.visible=m.visible&&m.material?.visible!==false;
   for(let parent=m.parent;item.visible&&parent;parent=parent.parent)item.visible=parent.visible;
   item.matrix.copy(m.matrixWorld);item.matrixWorldNeedsUpdate=true;
  }
  return links.some(([item])=>item.visible)?description:'';
 }
 return {update,clear};
}
