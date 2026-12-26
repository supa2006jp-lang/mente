import {Matrix3,Raycaster,Vector2,Vector3} from 'three';
import {surfaceTable} from './selection-surfaces.js';
import {surfaceLinks} from './selection-neighbors.js';
import {accelerateMeshPicking} from './mesh-picking.js';

const project=(p,mesh,camera,w,h)=>{
 const q=p.clone().applyMatrix4(mesh.matrixWorld).project(camera);
 return {x:(q.x+1)*w/2,y:(1-q.y)*h/2,z:q.z};
};
const area=(a,b,c)=>Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x))/2;
const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y);
const onScreen=(p,w,h)=>p.z>=-1&&p.z<=1&&p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h;

// Twice projected area divided by perimeter is close to the width of a
// long strip or a thin rim. Sampling inside real triangles avoids giving
// a marker to the empty centre of an annular face.
export function findThinFaces(meshes,camera,w,h,allowed,limit=12){
 const candidates=[],front=meshes.filter(m=>m.visible);
 const ray=new Raycaster(),ndc=new Vector2(),eye=new Vector3(),normal=new Vector3();
 ray.firstHitOnly=true;camera.updateMatrixWorld(true);
 for(const mesh of front){
  mesh.updateWorldMatrix(true,false);
  accelerateMeshPicking(mesh);
  if(!allowed(mesh.userData.bodyId))continue;
  const table=surfaceTable(mesh),mat=new Matrix3().getNormalMatrix(mesh.matrixWorld);
  const xy=p=>project(p,mesh,camera,w,h);
  const origin=xy(mesh.geometry.boundingSphere?.center||new Vector3());
  for(const face of table.faces){
   if(face.curved)continue;
   if(camera.isOrthographicCamera)camera.getWorldDirection(eye).negate();
   else eye.subVectors(camera.position,face.point.clone().applyMatrix4(mesh.matrixWorld)).normalize();
   if(normal.copy(face.normal).applyNormalMatrix(mat).dot(eye)<1e-5)continue;
   let surface=0;
   for(const i of face.indices){
    const t=table.triangle(i);
    surface+=area(xy(t.a),xy(t.b),xy(t.c));
   }
   if(surface<.02)continue;
   const segments=surfaceLinks(mesh).outline.get(face);
   let perimeter=0;
   for(const s of segments)perimeter+=dist(xy(s.a),xy(s.b));
   if(perimeter<18)continue;
   const width=2*surface/perimeter;
   if(width>12||width*7>perimeter)continue;
   const center=xy(new Vector3(...face.shape.points[1]));
   candidates.push({mesh,table,face,width,origin,center,xy});
  }
 }
 const result=[];
 candidates.sort((a,b)=>a.width-b.width||dist(a.center,{x:w/2,y:h/2})-dist(b.center,{x:w/2,y:h/2}));
 for(const {mesh,table,face,width,origin,center,xy} of candidates){
  const samples=[center,xy(face.point)];
  const stride=Math.max(1,Math.floor(face.indices.length/18));
  for(let i=0;i<face.indices.length;i+=stride)samples.push(xy(table.triangle(face.indices[i]).getMidpoint(new Vector3())));
  for(const p of samples){
   if(!onScreen(p,w,h))continue;
   ray.setFromCamera(ndc.set(2*p.x/w-1,1-2*p.y/h),camera);
   const hit=ray.intersectObjects(front,false)[0];
   if(hit?.object!==mesh||table.faceByTriangle[hit.faceIndex]!==face)continue;
   result.push({kind:'face',bodyId:mesh.userData.bodyId,hit,p,width,origin});break;
  }
  if(result.length>=limit)break;
 }
 return result;
}
function place({p,origin},w,h,places){
 const start=Math.atan2(p.y-origin.y,p.x-origin.x);
 for(const radius of [36,62,90]){
  for(const turn of [0,1,-1,2,-2,3,-3,4]){
   const angle=start+turn*Math.PI/4;
   const pos={x:p.x+radius*Math.cos(angle),y:p.y+radius*Math.sin(angle)};
   if(pos.x<20||pos.x>w-20||pos.y<20||pos.y>h-20||places.some(q=>dist(q,pos)<32))continue;
   places.push(pos);return pos;
  }
 }
}
export function thinMarkers(api,overlay,commit){
 const {host,canvas,camera,meshes}=api,layer=document.createElement('div');
 layer.id='selection-thin-marks';host.append(layer);
 let token=null,active=false,timeout;
 function clearFocus(){
  if(active)overlay.clear();
  active=false;
 }
 function clear(){
  clearTimeout(timeout);clearFocus();layer.replaceChildren();token=null;
 }
 function draw(w,h){
  if(!token||!api.ready())return;
  const spots=findThinFaces([...meshes.values()],camera,w,h,api.allowed);
  const places=[],svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('width',w);svg.setAttribute('height',h);layer.append(svg);
  for(const spot of spots){
   const pos=place(spot,w,h,places);if(!pos)continue;
   const line=document.createElementNS(svg.namespaceURI,'path'),p=spot.p;
   line.setAttribute('d','M'+p.x+','+p.y+' L'+pos.x+','+pos.y);
   svg.append(line);
   const b=document.createElement('button');
   b.type='button';b.textContent=String(places.length);
   b.title='細い面 '+places.length+'　'+api.bodyName(spot.bodyId)+'（Ctrl で追加）';
   b.setAttribute('aria-label',b.title);
   Object.assign(b.style,{left:pos.x+'px',top:pos.y+'px'});
   const valid=()=>api.ready()&&api.allowed(spot.bodyId)&&meshes.get(spot.bodyId)===spot.hit.object;
   b.onpointerenter=b.onfocus=()=>{if(valid()){active=true;overlay.show('face',[spot.hit],false,true);}};
   b.onpointerleave=b.onblur=clearFocus;
   b.onclick=e=>{e.stopPropagation();clearFocus();if(valid())commit(spot,e);};
   layer.append(b);
  }
 }
 function sync(show){
  if(!show){if(token)clear();return;}
  const {width,height}=canvas.getBoundingClientRect();
  const next=[width,height,api.getFeatures(),...camera.matrixWorld.elements,...camera.projectionMatrix.elements];
  for(const [id,m] of meshes)next.push(m,m.geometry,m.visible,api.allowed(id));
  if(token&&next.length===token.length&&token.every((n,i)=>next[i]===n))return;
  clear();token=next;
  // Wait for orbiting to settle. The markers never track a moving model.
  timeout=setTimeout(()=>draw(width,height),90);
 }
 return {sync,clear};
}
