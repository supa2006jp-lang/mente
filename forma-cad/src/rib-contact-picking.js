import * as THREE from 'three';
export function visibleRibHit(hit){if(!hit.object.isMesh)return false;for(let o=hit.object;o;o=o.parent)if(!o.visible||o.userData.ribContextMark||o.userData.ribHeightGhost||o.userData.footLabels)return false;return true;}
export function contactAtPoint(contacts,point){
 return contacts.map(c=>{const b=c.bridge;if(!b)return null;const d=point.map((v,i)=>v-b.origin[i]),u=d[0]*b.direction[0]+d[1]*b.direction[1],v=-d[0]*b.direction[1]+d[1]*b.direction[0],z=d[2];
  return u>.05&&u<b.end-.05&&Math.abs(v)<=b.halfWidth+.12&&z>=-Math.max(0,u-1.4)-.12&&z<=b.height+.12?{c,score:Math.abs(v)+Math.abs(z-b.height/2)*.05}:null;
 }).filter(Boolean).sort((a,b)=>a.score-b.score)[0]?.c||null;
}
export function pickRibContact({contacts,objects,camera,rect,x,y,tolerance=6}){
 camera.updateMatrixWorld(true);const ray=new THREE.Raycaster(),cast=(px,py)=>{ray.setFromCamera(new THREE.Vector2((px-rect.left)/rect.width*2-1,1-(py-rect.top)/rect.height*2),camera);return ray.intersectObjects(objects,true).find(visibleRibHit);},hit=cast(x,y),exact=hit&&contactAtPoint(contacts,hit.point.toArray());if(exact)return exact;
 if(tolerance<=0)return null;const project=p=>{const v=new THREE.Vector3(...p).project(camera);return {x:rect.left+(v.x+1)*rect.width/2,y:rect.top+(1-v.y)*rect.height/2,z:v.z};},candidates=[];
 for(const c of contacts){const b=c.bridge;if(!b)continue;const at=t=>b.origin.map((v,i)=>v+(i<2?b.direction[i]*t:b.height*.65)),start=Math.max(.12,b.start+.12),end=b.end-.12;if(end<=start)continue;const a=project(at(start)),z=project(at(end));if(a.z<-1||a.z>1||z.z<-1||z.z>1)continue;const dx=z.x-a.x,dy=z.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1))),px=a.x+dx*t,py=a.y+dy*t,point=at(start+(end-start)*t),edge=project([point[0]-b.direction[1]*b.halfWidth,point[1]+b.direction[0]*b.halfWidth,point[2]]),distance=Math.max(0,Math.hypot(x-px,y-py)-Math.hypot(edge.x-px,edge.y-py));if(distance<=tolerance)candidates.push({c,px,py,distance});
 }
 candidates.sort((a,b)=>a.distance-b.distance);
 // A tolerant screen pick must still see an actual surface on that bridge.
 // A hidden bridge never wins through a body, another support or a hidden group.
 for(const r of candidates.slice(0,12)){const visible=cast(r.px,r.py);if(visible&&contactAtPoint([r.c],visible.point.toArray()))return r.c;}
 return null;
}
export function pickRibHeightContact({contacts,objects,camera,rect,x,y}){
 camera.updateMatrixWorld(true);const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2),camera);
 const hit=ray.intersectObjects(objects,true).find(visibleRibHit);if(!hit?.object.userData.ribHeightPreview)return null;
 const {ribHeightTarget:target,plate}=hit.object.userData,rows=contacts.filter(c=>(!target||c.target===target)&&(plate===undefined||c.plate===plate));
 return rows.reduce((best,c)=>{const distance=hit.point.distanceToSquared(new THREE.Vector3(...c.point));return !best||distance<best.distance?{c,distance}:best;},null)?.c||null;
}
