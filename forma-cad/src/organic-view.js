import {partSwatches} from './organic-figure-groups.js';
import {poster} from './organic-poster.js';
import {guardWeight,readGuards} from './organic-brush.js';
import {printReview,jointFrame} from './organic-analysis.js';
import {tintGeometry} from './organic-region-view.js';
import {finishedRegions,inks} from './organic-regions.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const colors=partSwatches.map(c=>parseInt(c.slice(1),16));
export function organicView(host,{inspect=false}={}){
 const edges=new T.Group();
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 const canvas=renderer.domElement;
 host.prepend(canvas);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,1000);
 camera.up.set(0,0,1);
 const controls=new OrbitControls(camera,canvas);
 controls.zoomToCursor=true;
 const props=new T.Group();scene.add(props);
 function payloadMarks(items=[]){
  if(props.children.length!==items.length*2){
   clear(props);
   for(const item of items){
    const mark=add(props,new T.SphereGeometry(range*.012,16,12),0x9035cc);
    mark.material.depthTest=false;mark.material.transparent=true;mark.renderOrder=9;
    const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,0,0],3));
    const line=new T.Line(geo,new T.LineBasicMaterial({color:0x8137ad,depthTest:false,transparent:true}));
    line.frustumCulled=false;line.renderOrder=8;props.add(line);
   }
  }
  items.forEach(({point,from},i)=>{
   props.children[i*2].position.fromArray(point);
   const pos=props.children[i*2+1].geometry.attributes.position;
   pos.array.set(from);pos.array.set(point,3);pos.needsUpdate=true;
  });
 }
 const platform=new T.Group();scene.add(platform,edges);
 const stroke=new T.Group();
 scene.add(stroke);
 const solids=new T.Group(),ghost=new T.Group(),overlay=new T.Group();
 const guides=new T.Group();
 scene.add(solids,overlay,ghost,guides,new T.HemisphereLight(0xffffff,0xb0bcc9,1.8));
 for(const [pos,power] of [[[4,-5,9],2.25],[[-5,2,1],1.1]]){
  const light=new T.DirectionalLight(0xfff8f1,power);light.position.set(...pos);scene.add(light);
 }
 let onRedraw,afterDraw;
 const views=[...host.querySelectorAll('[data-frame]')];
 const orientation=()=>{
  const v=camera.position.clone().sub(controls.target).normalize();
  return v.z>.999999?'top':v.y<-.999999?'front':v.x>.999999?'side':'iso';
 };
 let displayed;
 const draw=()=>{
  const side=orientation();
  if(side!==displayed){displayed=side;for(const b of views)b.setAttribute('aria-pressed',String(b.dataset.frame===side));}
  renderer.render(scene,camera);onRedraw?.();afterDraw?.();
 };
 controls.addEventListener('change',draw);
 let range=90,direction=[.78,-1.45,1.3],first=true;
 function resize(){
  const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1),r=range/2*(h<340&&platform.children.length?1.18:1);
  renderer.setSize(w,h,false);
  camera.top=r*Math.max(1,h/w);camera.bottom=-camera.top;
  camera.right=r*Math.max(1,w/h);camera.left=-camera.right;
  camera.updateProjectionMatrix();draw();
 }
 const observer=new ResizeObserver(resize);observer.observe(host);
 function frame(orient=null){
  const box=new T.Box3().setFromObject(solids);
  if(platform.children.length)box.expandByObject(platform);
  if(box.isEmpty())box.set(new T.Vector3(-32,-24,0),new T.Vector3(32,24,16));
  const mid=box.getCenter(new T.Vector3());
  range=Math.max(.1,box.getSize(new T.Vector3()).length())*(host.clientHeight<330?1.5:orient==='portrait'||orient==='quadruped'?1.1:1.24);
  const dir=orient==='top'?[0,-.00001,1]:orient==='bottom'?[0,-.00001,-1]:orient==='front'?[0,-1,0]:orient==='back'?[0,1,0]:orient==='side'?[1,0,0]:orient==='quadruped'?[1.55,-1,.63]:orient==='portrait'?[.45,-1.55,.4]:orient==='exploded'?[.17,-1.55,.48]:direction;
  controls.target.copy(mid);
  camera.position.copy(mid).addScaledVector(new T.Vector3(...dir).normalize(),range*3);
  camera.zoom=1;camera.near=range/1000;camera.far=range*30;
  controls.update();resize();
  if(inspect){
   // Fit the projected corners, especially on a flat, wide plate.
   camera.updateMatrixWorld();
   let peak=.01;
   for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
    const p=new T.Vector3(x,y,z).project(camera);
    peak=Math.max(peak,Math.abs(p.x),Math.abs(p.y));
   }
   camera.zoom=Math.min(5,.86/peak);camera.updateProjectionMatrix();draw();
  }
  first=false;
 }
 function saveCamera(){
  return {position:camera.position.clone(),target:controls.target.clone(),zoom:camera.zoom,range,
   near:camera.near,far:camera.far};
 }
 function restoreCamera(v){
  if(!v)return;
  camera.position.copy(v.position);controls.target.copy(v.target);
  camera.zoom=v.zoom;camera.near=v.near;camera.far=v.far;range=v.range;
  controls.update();resize();
 }
 function focusPoint(center,span,face=false){
  if(!Number.isFinite(span)||span<=0)return;
  const to=new T.Vector3(...center);
  const direction=camera.position.clone().sub(controls.target).normalize();
  if(face&&direction.y>-.35)direction.set(0,-1,0);
  camera.position.copy(to).addScaledVector(direction,range*3);
  controls.target.copy(to);
  camera.zoom=Math.min(18,Math.max(1,range/(span*1.58)));
  controls.update();resize();
 }
 function clear(group){
  for(const item of group.children){item.userData.indexed?.dispose();item.geometry.dispose();item.material.dispose();}
  group.clear();
 }
 function add(group,geo,color,opacity=1){
  const mat=new T.MeshStandardMaterial({color,roughness:.65,metalness:.06,transparent:opacity<1,opacity,side:T.DoubleSide});
  const mesh=new T.Mesh(geo,mat);group.add(mesh);return mesh;
 }
 function mark(point,r,color){
  const dot=add(overlay,new T.SphereGeometry(r,16,12),color);
  dot.material.depthTest=false;dot.renderOrder=5;dot.material.transparent=true;
  dot.position.fromArray(point);
 }
 function pedestal(plan){
  clear(platform);if(!plan)return;
  const {x,y,rx,ry,pins,pinR,pinH,offset,z,floor,thickness}=plan;
  function cylinder(x,y,z,rx,ry,h,color){
   const o=add(platform,new T.CylinderGeometry(1,1,h,80).rotateX(Math.PI/2),color);
   o.position.set(x+offset[0],y+offset[1],z+h/2+offset[2]);o.scale.set(rx,ry,1);
  }
  cylinder(x,y,z,rx,ry,thickness,0x688492);
  for(const [a,b] of pins)cylinder(a,b,floor,pinR,pinR,pinH,0xcb953d);
  if(plan.writing){
   const w=plan.writing,points=loop=>loop.map(p=>new T.Vector2(...p));
   const contours=w.shapes.map(({loop,holes})=>{
    const shape=new T.Shape(points(loop));
    shape.holes=holes.map(h=>new T.Path(points(h)));return shape;
   });
   const o=add(platform,new T.ShapeGeometry(contours),0x1b394b);
   o.position.set(w.x+offset[0],w.y+offset[1],z+thickness+offset[2]+.015);
  }
 }
 function fittings(plan){
  if(plan?.loop){
   const {x,y,z,r,outer,thick}=plan.loop;
   if(plan.loop.stem){
    const {radius,bottom,height}=plan.loop.stem;
    add(platform,new T.CylinderGeometry(radius,radius,height,32).rotateX(Math.PI/2),0xd1923d).position.set(x,y,bottom+height/2);
   }
   const shape=new T.Shape();shape.absarc(0,0,outer,0,Math.PI*2,false);
   const inner=new T.Path();inner.absarc(0,0,r,0,Math.PI*2,true);shape.holes.push(inner);
   const ring=new T.ExtrudeGeometry(shape,{depth:thick,curveSegments:36,bevelEnabled:false});
   add(platform,ring.translate(0,0,-thick/2).rotateX(Math.PI/2),0xd1923d).position.set(x,y,z);
  }
  if(plan?.magnet){
   const {x,y,z,r,reach}=plan.magnet;
   const bore=new T.CylinderGeometry(r,r,reach,64);
   add(platform,bore,0x355667,.62).position.set(x,y+reach/2,z);
   add(platform,new T.RingGeometry(r*.9,r,64).rotateX(Math.PI/2),0xe09528).position.set(x,y+reach+.01,z);
  }
 }
 function show(outputs,reset=false,orient=null,plan=null,additions=null,grasp=null,source=null){
  pedestal(plan);fittings(additions);
  if(grasp){
   const geom=source?.clone()||new T.ExtrudeGeometry(new T.Shape(grasp.outline.map(p=>new T.Vector2(...p))),{depth:grasp.height,bevelEnabled:false});
   const part=add(platform,geom,0x34788b,.42);
   part.position.fromArray(source?grasp.delta.map(x=>-x):grasp.center);
   part.material.depthWrite=false;
  }
  clear(edges);clear(solids);clear(overlay);
  for(const [i,o] of outputs.entries()){
   const geometry=o.geometry?.clone()||new T.BufferGeometry();
   if(!o.geometry){
    geometry.setAttribute('position',new T.Float32BufferAttribute(o.vertices,3));
    geometry.setIndex(Array.from(o.triangles));
    geometry.computeVertexNormals();
   }
   const mesh=add(solids,geometry,o.materialColor?.color||colors[i%colors.length]);
   if(o.colors?.length&&o.colors.length===geometry.index?.count/3){
    // Flat face pigment with smooth normals. Keep the shared-position
    // geometry for live brush displacements and normal reconstruction.
    const expanded=geometry.toNonIndexed();
    const rgb=new Float32Array(expanded.attributes.position.count*3),cache=new Map();
    for(const [j,c] of o.colors.entries()){
     if(!cache.has(c))cache.set(c,new T.Color(c));
     for(let i=0;i<3;i++)cache.get(c).toArray(rgb,9*j+i*3);
    }
    mesh.userData.indexed=geometry;
    mesh.userData.originalRGB=new T.BufferAttribute(rgb,3);
    mesh.geometry=expanded;
    expanded.setAttribute('color',mesh.userData.originalRGB);
    mesh.material.color.set(0xffffff);mesh.material.vertexColors=true;
   }
   if(inspect){
    // A sparse imported box has only corner normals. Smooth shading here
    // would suggest a bevel or a dent that is not present in the file.
    if(o.kind&&o.triangles?.length<=384)mesh.material.flatShading=true;
    mesh.material.polygonOffset=true;mesh.material.polygonOffsetFactor=1;mesh.material.polygonOffsetUnits=1;
    const ink=mesh.material.color.getHSL({}).l<.11?0xb6d5d9:0x233747;
    const outline=new T.LineSegments(new T.EdgesGeometry(geometry,49),new T.LineBasicMaterial({color:ink,transparent:true,opacity:.78}));
    edges.add(outline);
   }
  }
  if(first||reset)frame(orient);
  draw();
 }
 // Reuse geometry and edge buffers while sliding the cut parts along
 // their mounting axes. Frame only on demand so orbit and zoom are kept.
 function moveParts(shifts,active=-1,danger=[],orient=null){
  for(const [i,o] of solids.children.entries()){
   o.position.fromArray(shifts[i]);
   o.material.emissive.setHex(danger.includes(i)?0xb61313:i===active?0x143f3b:0);
   const edge=edges.children[i];
   if(edge){
    edge.position.copy(o.position);
    edge.material.color.setHex(danger.includes(i)?0xd01b1b:i===active?0x008e81:0x233747);
    edge.material.opacity=i===active||danger.includes(i)?1:.53;
   }
  }
  if(orient)frame(orient);else draw();
 }
 function probe(s,row){
  clear(overlay);
  if(row&&!row.miss){
   const k=s.square?Math.SQRT2/2:.5;
   const geo=new T.CylinderGeometry(row.diameter*k,(s.tipDiameter||row.diameter)*k,s.length,s.square?4:56,1,false,s.square?Math.PI/4:0);
   const rod=add(overlay,geo,0xe88030,.65);
   if(s.axis==='X'){rod.rotation.z=-Math.PI/2;rod.position.set(s.center,s.offset,row.height);}
   else rod.position.set(s.offset,s.center,row.height);
   for(const p of row.sides)if(p&&p.gap<.01)mark(p.point,range*.011,0xffb437);
  }
  draw();
 }
 function highlight(row){
  clear(overlay);
  for(const p of row?.points||[])if(Array.isArray(p))mark(p,range*.012,0xff5035);
  draw();
 }
 function boundary(points,color=0xff9300){wire(points,color);draw();}
 function indicate(points){
  for(const p of points)mark(p,Math.min(.55,range*.0055),0xff8527);
  draw();
 }
 function previous(mesh){
  clear(ghost);
  if(mesh){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(mesh.vertices,3));
   g.setIndex(Array.from(mesh.triangles));g.computeVertexNormals();
   const o=add(ghost,g,0x955bae,.28);
   o.material.depthWrite=false;o.material.depthTest=false;o.material.side=T.FrontSide;o.renderOrder=2;
  }
  draw();
 }
 function strokeSurface(vertices,selected){
  clear(stroke);
  if(vertices&&selected.length){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(selected);
   const material=new T.MeshBasicMaterial({color:0xff982e,transparent:true,opacity:.46,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide});
   const detail=new T.Mesh(g,material);detail.renderOrder=5;stroke.add(detail);
  }
  draw();
 }
 function captureSurface(){
  // Raycast the unmodified surface throughout a gesture. The displayed mesh
  // can then change without pulling the pointer towards the previous stamp.
  const picked=solids.children.map(item=>{
   const target=new T.Mesh(item.geometry.clone(),item.material);
   target.updateMatrixWorld();return target;
  });
  return {hit:p=>hit(p,picked),dispose(){picked.forEach(o=>o.geometry.dispose());}};
 }
 function live(vertices){
  const item=solids.children[0],shared=item?.userData.indexed,geometry=shared||item?.geometry;
  const positions=geometry?.attributes.position;
  if(!positions||positions.array.length!==vertices.length)return;
  positions.array.set(vertices);positions.needsUpdate=true;
  geometry.computeVertexNormals();
  if(shared){
   const indices=shared.index.array;
   for(const k of ['position','normal']){
    const src=shared.attributes[k],dst=item.geometry.attributes[k];
    for(let i=0;i<indices.length;i++)dst.copyAt(i,src,indices[i]);
    dst.needsUpdate=true;
   }
  }
  item.geometry.computeBoundingSphere();draw();
 }
 function tint(entries,paint=null){
  const mesh=solids.children[0];if(!mesh)return;
  const guards=readGuards(entries),geo=mesh.geometry,attr=geo.attributes.position;
  if(paint)guards.push(paint);
  const ink=mesh.userData.originalRGB;
  if(!guards.length&&ink&&geo.attributes.color===ink&&mesh.material.vertexColors)return;
  if(!guards.length&&!mesh.material.vertexColors&&mesh.material.color.equals(new T.Color(colors[0])))return;
  if(guards.length){
   const rgb=new Float32Array(attr.count*3),shade=new T.Color(),base=new T.Color(colors[0]),mask=new T.Color(0x8064cb);
   for(let i=0;i<attr.count;i++)(ink?shade.fromBufferAttribute(ink,i):shade.copy(base)).lerp(mask,guardWeight(guards,attr.getX(i),attr.getY(i),attr.getZ(i))).toArray(rgb,3*i);
   geo.setAttribute('color',new T.BufferAttribute(rgb,3));
  }else if(ink)geo.setAttribute('color',ink);
  else geo.deleteAttribute('color');
  mesh.material.color.set(ink||guards.length?0xffffff:colors[0]);
  mesh.material.vertexColors=!!(guards.length||ink);mesh.material.needsUpdate=true;draw();
 }
 function painted(s,motion,replace=false){
  if(replace)clear(overlay);
  const mesh=solids.children[0];if(!mesh)return;
  const regions=s.monochrome?[]:finishedRegions(s,true,motion);
  if(!regions.length)return tint([]);
  tint([]);
  mesh.material.color.set((s.inks??inks)[0]);
  for(const [i,r] of regions.entries())for(const tool of r.tools){
   const geo=tintGeometry(mesh.geometry,tool,r.through?Infinity:r.depth);
   if(!geo)continue;
   const patch=add(overlay,geo,r.color);patch.renderOrder=i+1;
   Object.assign(patch.material,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,depthWrite:false});
  }
  draw();
 }
 function showGuard(guard){
  if(!guard)return;
  const g=readGuards([guard])[0],n=new T.Vector3(...g.normal),p=new T.Vector3(...g.center);
  const u=n.clone().cross(Math.abs(n.z)<.9?new T.Vector3(0,0,1):new T.Vector3(0,1,0)).normalize();
  const v=n.clone().cross(u),r=g.radius,color=0x6846bd;
  const ring=(a,b,offset=0,radius=r)=>wire(Array.from({length:65},(_,i)=>{
   const angle=i*Math.PI/32;
   return p.clone().addScaledVector(a,radius*Math.cos(angle)).addScaledVector(b,radius*Math.sin(angle)).addScaledVector(n,offset).toArray();
  }),color);
  mark(g.center,range*.008,color);
  if(g.kind==='ball'){ring(u,v);ring(n,u);ring(n,v);}
  else if(g.kind==='bore'){
   ring(u,v);
   wire([-1,1].map(i=>p.clone().addScaledVector(n,i*range*.43).toArray()),color);
  }else for(const side of [-1,1])ring(u,v,r*side,range*.21);
  draw();
 }
 function hit(p,objects=solids.children){
  const ray=new T.Raycaster();
  ray.setFromCamera(new T.Vector2(p[0]*2/canvas.clientWidth-1,1-p[1]*2/canvas.clientHeight),camera);
  const h=ray.intersectObjects(objects,false)[0];if(!h)return;
  const n=h.face.normal.clone().transformDirection(h.object.matrixWorld);
  if(n.dot(ray.ray.direction)>0)n.negate();
  return {point:h.point.toArray(),normal:n.toArray(),faceIndex:h.faceIndex,index:objects.indexOf(h.object)};
 }
 function wire(pts,color){
  const g=new T.BufferGeometry().setFromPoints(pts.map(v=>new T.Vector3(...v)));
  const line=new T.Line(g,new T.LineBasicMaterial({color,depthTest:false,transparent:true,depthWrite:false}));
  line.renderOrder=4;overlay.add(line);
 }
 function review(mesh,mode,tool,joint){
  clear(overlay);let label='';
  if(mesh&&mode!=='none'){
   const result=printReview(mesh,mode,tool);
   label=result.summary;
   if(mode==='balance'){
    const {center,hull,z,edge}=result,foot=[center[0],center[1],z];
    mark(center,range*.016,0xffad2c);mark(foot,range*.011,0xff5333);wire([center,foot],0xf27311);
    if(hull.length>1)wire([...hull,hull[0]],0x4045d5);
    if(edge){wire(edge,0xf34d32);for(const p of edge)mark(p,range*.006,0xff4221);}
   }else if(result.faces.length){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(mesh.vertices,3));
    g.setIndex(result.faces.flatMap(i=>[mesh.triangles[i],mesh.triangles[i+1],mesh.triangles[i+2]]));
    const m=new T.MeshBasicMaterial({color:mode==='wall'?0xef4058:0xff9e25,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    overlay.add(new T.Mesh(g,m));
   }
  }
  if(joint&&mesh)for(const [index,key] of [joint,...joint.more||[]].entries()){
   const {center,n,u,v}=jointFrame(key);
   const active=index===(tool.jointIndex||0);
   if(!active){wire([-8.43,8.43].map(k=>center.clone().addScaledVector(n,k).toArray()),0x547891);mark(center.toArray(),range*.009,0x547891);continue;}
   const p=(x,y,z)=>center.clone().addScaledVector(u,x).addScaledVector(v,y).addScaledVector(n,z).toArray();
   const loop=[[-3.6,-2.24],[3.6,-2.24],[3.6,2.24],[-3.6,2.24],[-3.6,-2.24]];
   for(const z of [-8.43,0,8.43])wire(loop.map(([x,y])=>p(x,y,z)),0x9a4dde);
   for(const [x,y] of loop.slice(0,4))wire([p(x,y,-8.43),p(x,y,8.43)],0x9a4dde);
   mark(center.toArray(),range*.009,0xc359fc);
   const r=range*.32;
   wire([p(-r,-r,0),p(r,-r,0),p(r,r,0),p(-r,r,0),p(-r,-r,0)],0xb774df);
   const plate=add(overlay,new T.PlaneGeometry(2*r,2*r),0xa868d9,.09);
   plate.position.copy(center);plate.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(u,v,n));plate.material.depthWrite=false;
  }
  draw();return label;
 }
 function contact(points=[]){
  clear(overlay);
  for(const p of points){
   const r=Math.max(.25,Math.min(2,range*.006));
   const dot=add(overlay,new T.SphereGeometry(r,16,12),0xff152d);
   dot.material.emissive.setHex(0xcd0022);dot.material.depthTest=false;dot.material.depthWrite=false;
   dot.renderOrder=12;dot.material.transparent=true;dot.position.fromArray(p);
  }
  draw();
 }
 function shade(palette){
  for(const [i,mesh]of solids.children.entries())if(palette[i])mesh.material.color.set(palette[i]);
  draw();
 }
 function posed(transforms,reframe){
  clear(overlay);
  for(const [i,mesh] of solids.children.entries()){
   mesh.matrixAutoUpdate=false;mesh.matrix.copy(transforms[i]);mesh.matrixWorldNeedsUpdate=true;
   const edge=edges.children[i];
   if(inspect&&edge){edge.matrixAutoUpdate=false;edge.matrix.copy(transforms[i]);edge.matrixWorldNeedsUpdate=true;}
  }
  if(reframe)frame();draw();
 }
 function thumbnail(){
  const target=document.createElement('canvas'),size=Math.min(canvas.width,canvas.height);
  target.width=target.height=448;
  const box=new T.Box3().setFromObject(solids).expandByObject(platform),mid=box.getCenter(new T.Vector3());
  const angle=camera.position.clone().sub(controls.target).normalize(),snap=camera.clone();
  const extent=Math.max(.1,box.getSize(new T.Vector3()).length()),r=extent*.54;
  snap.position.copy(mid).addScaledVector(angle,extent*3);snap.lookAt(mid);snap.zoom=1;snap.far=extent*20;
  snap.right=r*canvas.width/size;snap.left=-snap.right;snap.top=r*canvas.height/size;snap.bottom=-snap.top;snap.updateProjectionMatrix();
  const showGhost=ghost.visible;
  try{
   guides.visible=ghost.visible=false;renderer.render(scene,snap);
   target.getContext('2d').drawImage(canvas,(canvas.width-size)/2,(canvas.height-size)/2,size,size,0,0,448,448);
   return target.toDataURL('image/png');
  }finally{guides.visible=true;ghost.visible=showGhost;draw();}
 }
 function dispose(){
  clear(edges);clear(props);clear(platform);clear(stroke);clear(ghost);
  observer.disconnect();controls.dispose();clear(solids);clear(overlay);
  renderer.dispose();renderer.forceContextLoss();canvas.remove();
 }
 function picture(...args){
  try{guides.visible=false;return poster(renderer,scene,...args);}finally{guides.visible=true;draw();}
 }
 return {attachGuide:object=>guides.add(object),payloadMarks,draw,picture,show,shade,moveParts,strokeSurface,saveCamera,restoreCamera,focusPoint,thumbnail,posed,contact,frame,orientation,indicate,boundary,previous,hit,captureSurface,live,tint,painted,showGuard,review,probe,highlight,dispose,canvas,camera,controls,watch:fn=>{onRedraw=fn;},after:fn=>{afterDraw=fn;}};
}
