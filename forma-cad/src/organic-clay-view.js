import * as T from 'three';
import {movementMap} from './organic-clay-influence.js';
import {sculptTree} from './sculpt-surface.js';
import {finishedRegions,inks} from './organic-regions.js';
import {tintGeometry,followTint} from './organic-region-view.js';

const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const vector=()=>new T.Vector3();
const axis=(camera,i)=>vector().setFromMatrixColumn(camera.matrixWorld,i);
export function onScreen(camera,dx,dy,mm){
 return axis(camera,0).multiplyScalar(mm*dx).addScaledVector(axis(camera,1),-mm*dy);
}

// Pick a true silhouette (an edge between front and back facing triangles).
// Ignore hidden folds. This also accepts points just *outside* the drawing.
export function clayHit(mesh,camera,x,y,width,height,margin=8){
 const screen=(u,w)=>new T.Vector2(2*u/width-1,1-2*w/height);
 const ray=new T.Raycaster(),tree=sculptTree(mesh);
 const hit=ndc=>{ray.setFromCamera(ndc,camera);return tree.raycastFirst(ray.ray,T.DoubleSide);};
 const at=hit(screen(x,y)),{vertices:v}=mesh;
 if(margin>0){
  const points=new Map(),edges=new Map(),candidates=[];
  const proj=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements;
  const halfW=width/2,halfH=height/2;
  function project(i){
   if(points.has(i))return points.get(i);
   const p=vector().fromArray(v,3*i).project(camera);
   const q=[(1+p.x)*halfW-x,(1-p.y)*halfH-y,p.z];
   points.set(i,q);return q;
  }
  // MeshBVH may reorder its index. Look up edges in its own array,
  // projecting only leaves which overlap this small orthographic pick.
  const t=tree.geometry.index.array;
  function nearby(box){
   const {min:a,max:b}=box;
   const dx=(b.x-a.x)*.5,dy=(b.y-a.y)*.5,dz=(b.z-a.z)*.5;
   const u=a.x+dx,w=a.y+dy,h=a.z+dz,pad=margin+.002;
   const cx=(proj[0]*u+proj[4]*w+proj[8]*h+proj[12]+1)*halfW-x;
   if(Math.abs(cx)>pad+halfW*(Math.abs(proj[0])*dx+Math.abs(proj[4])*dy+Math.abs(proj[8])*dz))return false;
   const cy=(1-proj[1]*u-proj[5]*w-proj[9]*h-proj[13])*halfH-y;
   return Math.abs(cy)<=pad+halfH*(Math.abs(proj[1])*dx+Math.abs(proj[5])*dy+Math.abs(proj[9])*dz);
  }
  function inspect(i){
   const a=project(t[i]),b=project(t[i+1]),c=project(t[i+2]);
   const front=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0;
   for(let j=0;j<3;j++){
    const f=t[i+j],g=t[i+(j+1)%3],p=points.get(f),q=points.get(g);
    if(Math.min(p[0],q[0])>margin||Math.max(p[0],q[0])<-margin||Math.min(p[1],q[1])>margin||Math.max(p[1],q[1])<-margin)continue;
    const key=Math.min(f,g)*(v.length/3)+Math.max(f,g);
    if(!edges.has(key)){edges.set(key,front);continue;}
    if(edges.get(key)===front)continue;
    const dx=q[0]-p[0],dy=q[1]-p[1],u=clamp(-(p[0]*dx+p[1]*dy)/(dx*dx+dy*dy||1),0,1);
    const a=p[0]+dx*u,b=p[1]+dy*u,d=Math.hypot(a,b);
    if(d<=margin)candidates.push({a,b,d,f,g,u,z:p[2]+u*(q[2]-p[2])});
   }
  }
  tree.shapecast({intersectsBounds:nearby,intersectsRange:(offset,count)=>{
   for(let i=offset*3;i<(offset+count)*3;i+=3)inspect(i);
   return false;
  }});
  for(const c of candidates.sort((a,b)=>a.d-b.d||a.z-b.z)){
   const point=vector().fromArray(v,c.f*3).lerp(vector().fromArray(v,c.g*3),c.u);
   const front=hit(screen(x+c.a,y+c.b));
   if(front&&front.distance<point.distanceTo(ray.ray.origin)-Math.max(1e-4,camera.far*.000001))continue;
   const edge=vector().fromArray(v,c.g*3).sub(vector().fromArray(v,c.f*3));
   const normal=axis(camera,2).cross(edge).normalize();
   if(normal.lengthSq()>.99)return {point,normal,outline:true};
  }
 }
 return at?{point:at.point,normal:at.face.normal.clone().normalize(),outline:false}:null;
}

// One context, one vertex buffer, four cameras. Moving a vertex updates all
// projections in the same animation frame, including the orbit view.
export function clayView(host){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true}),canvas=renderer.domElement;
 renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.autoClear=false;
 host.prepend(canvas);
 const scene=new T.Scene(),geo=new T.BufferGeometry(),paint=new T.Group();
 const skin=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xd19c63,roughness:.82,side:T.DoubleSide}));
 skin.frustumCulled=false;
 // Separate, depth-tested pass. Never replace the model's material, even
 // temporarily, and do not draw a hidden cheek over the visible one.
 const tint=new T.Mesh(geo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
  vertexShader:`attribute float amount;
   varying float a;
   void main(){a=amount;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying float a;
   void main(){
    vec3 color=mix(vec3(1.,.86,.09),vec3(.99,.16,.06),smoothstep(.14,.84,a));
    gl_FragColor=vec4(color,smoothstep(.0,.10,a)*.84);
   }`
 }));
 tint.renderOrder=200;tint.frustumCulled=false;tint.visible=false;scene.add(tint);
 function highlight(before,after){
  let peak=0;
  if(before&&after){
   const field=geo.attributes.amount;
   peak=movementMap(before,after,field.array);field.needsUpdate=true;
  }
  if(tint.visible||peak)draw();
  tint.visible=peak>0;return peak;
 }
 scene.add(skin,paint,new T.HemisphereLight(0xfffcf9,0xd0dce0,1.85));
 for(const [x,y,z,power] of [[2,-3,5,2],[-3,1,3,1.15],[1,3,2,.6]]){
  const key=new T.DirectionalLight(0xfffaf2,power);key.position.set(x,y,z);scene.add(key);
 }
 const labels=['正面','右側面','上面','立体'];
 const panes=labels.map((name,i)=>{
  const camera=new T.OrthographicCamera();
  camera.up.set(0,i===2?1:0,i===2?0:1);
  const box=document.createElement('div');box.dataset.pane=i;
  box.innerHTML='<button type="button" title="この画面を拡大">'+name+' <span>⤢</span></button><i hidden></i>';
  host.append(box);
  box.firstElementChild.onclick=()=>{
   if(canvas.hasPointerCapture(pointer))return;
   focus=focus===i?-1:i;
   for(const [j,p] of panes.entries()){
    p.box.hidden=focus>=0&&focus!==j;
    p.box.firstElementChild.title=focus>=0?'4画面に戻る':'この画面を拡大';
    p.box.querySelector('span').textContent=focus>=0?'・4画面へ':'⤢';
   }
   resize();
  };
  return {camera,box,marker:box.lastElementChild,index:i,center:vector(),direction:vector(),zoom:1};
 });
 let watch,location,span=1,mesh,focus=-1,pointer=-1,az=.67,el=.38,frame=0,disposed=false;
 function orient(){
  panes[3].direction.set(Math.sin(az)*Math.cos(el),-Math.cos(az)*Math.cos(el),Math.sin(el));
 }
 function update(p){
  const {camera:c,center,width:w,height:h}=p;
  if(!w||!h)return;
  p.mm=span/(Math.min(w,h)*p.zoom);
  c.position.copy(center).addScaledVector(p.direction,span*4);
  c.near=span*.001;c.far=span*12;
  c.lookAt(center);
  c.right=w*p.mm/2;c.left=-c.right;c.top=h*p.mm/2;c.bottom=-c.top;
  c.updateProjectionMatrix();c.updateMatrixWorld();
 }
 function render(){
  frame=0;
  if(!mesh||disposed)return;
  renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);
  for(const p of panes){
   if(p.box.hidden||!p.width||!p.height)continue;
   const y=host.clientHeight-p.top-p.height;
   renderer.setViewport(p.left,y,p.width,p.height);
   renderer.setScissor(p.left,y,p.width,p.height);
   renderer.render(scene,p.camera);
  }
 }
 function draw(){if(!frame&&!disposed)frame=requestAnimationFrame(render);}
 function resize(){
  const w=host.clientWidth,h=host.clientHeight;
  if(!w||!h)return;
  renderer.setSize(w,h,false);
  for(const [i,p] of panes.entries()){
   const x=focus===-1?Math.floor(i%2*w/2):0,y=focus===-1?Math.floor(i/2)*Math.floor(h/2):0;
   const width=focus===-1&&i%2===0?Math.floor(w/2):w-x,height=focus===-1&&i<2?Math.floor(h/2):h-y;
   Object.assign(p,{left:x,top:y,width,height});
   Object.assign(p.box.style,{left:x+'px',top:y+'px',width:width+'px',height:height+'px'});
   update(p);
  }
  changed();draw();
 }
 function changed(){
  if(location)cursor(location.point,location.r);
  watch?.();
 }
 const observer=new ResizeObserver(resize);observer.observe(host);
 function fit(){
  geo.computeBoundingBox();
  const center=geo.boundingBox.getCenter(vector()),size=geo.boundingBox.getSize(vector());
  span=Math.max(.1,size.x,size.y,size.z)*1.42;
  az=.67;el=.38;
  panes.forEach((p,i)=>{
   p.direction.fromArray([[0,-1,0],[1,0,0],[0,0,1],[0,-1,0]][i]);
   p.center.copy(center);p.zoom=1;
  });
  orient();resize();
 }
 function clearInk(){for(const p of paint.children){p.geometry.dispose();p.material.dispose();}paint.clear();}
 function live(vertices){
  geo.attributes.position.array.set(vertices);geo.attributes.position.needsUpdate=true;
  geo.computeVertexNormals();
  for(const p of paint.children)followTint(geo,p.geometry);
  draw();
 }
 function show(next,s,motion){
  clearInk();tint.visible=false;
  if(!mesh||mesh.vertices.length!==next.vertices.length){
   geo.dispose();geo.setAttribute('position',new T.Float32BufferAttribute(next.vertices,3));geo.deleteAttribute('normal');
   geo.setAttribute('amount',new T.BufferAttribute(new Float32Array(next.vertices.length/3),1));
  }
  if(!mesh||!geo.index||geo.index.count!==next.triangles.length)geo.setIndex(Array.from(next.triangles));
  else{geo.index.array.set(next.triangles);geo.index.needsUpdate=true;}
  mesh=next;live(mesh.vertices);
  const colors=s.monochrome?[]:finishedRegions(s,true,motion);
  skin.material.color.set(colors.length?(s.inks||inks)[0]:0xd19c63);
  for(const [i,r] of colors.entries())for(const t of r.tools){
   const shape=tintGeometry(geo,t,r.through?Infinity:r.depth,true);
   if(!shape)continue;
   const p=new T.Mesh(shape,new T.MeshStandardMaterial({color:r.color,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,depthWrite:false}));
   p.renderOrder=i+1;p.frustumCulled=false;paint.add(p);
  }
 }
 function locate(e,chosen){
  const b=host.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  const p=chosen??panes[focus>=0?focus:(x<panes[0].width?0:1)+(y<panes[0].height?0:2)];
  return {p,x:x-p.left,y:y-p.top};
 }
 function cursor(point,r){
  location=point?{point:point.clone(),r}:null;
  for(const p of panes){
   const m=p.marker;m.hidden=!point;
   if(!point)continue;
   const q=point.clone().project(p.camera);m.hidden=Math.abs(q.x)>1||Math.abs(q.y)>1;
   m.style.left=(1+q.x)*p.width/2+'px';m.style.top=(1-q.y)*p.height/2+'px';
   m.style.width=m.style.height=Math.max(0,(r||0)*2/p.mm-4)+'px';
   m.dataset.ring=String(!!r);
  }
 }
 function orbit(dx,dy){az-=dx*.012;el=clamp(el+dy*.012,-1.54,1.54);orient();update(panes[3]);changed();draw();}
 function pan(p,dx,dy){p.center.sub(onScreen(p.camera,dx,dy,p.mm));update(p);changed();draw();}
 function zoom(p,x,y,k){
  const before=p.mm;
  p.zoom=clamp(p.zoom*k,.33,18);update(p);
  p.center.add(onScreen(p.camera,x-p.width/2,y-p.height/2,before-p.mm));update(p);changed();draw();
 }
 return {canvas,panes,highlight,fit,show,live,pan,locate,zoom,orbit,cursor,watch:fn=>{watch=fn;},lock:id=>{pointer=id;},dispose(){
  disposed=true;cancelAnimationFrame(frame);observer.disconnect();clearInk();
  tint.material.dispose();skin.material.dispose();geo.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();
 }};
}
