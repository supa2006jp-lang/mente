import * as THREE from 'three';
import {constraintControlPoints,solveSketchConstraints} from './sketch-constraints.js';
import {basisFor} from './frames.js';
import {pipeWorldPoints} from './pipe-path.js';
import {sketchEndpoints} from './sketch-endpoint.js';
import {sketchPlaneTransform,transformSketchFeature} from './sketch-plane-transform.js';

const EPS=1e-6;
export function sketchMoveComponents(features,reference){
 const source=features.find(f=>f.id===reference?.featureId&&f.kind==='sketch'&&!f.groupHidden&&f.profile!=='point');
 if(!source)throw Error('移動するスケッチの線を選択してください');
 const normal=basisFor(source).n,origin=new THREE.Vector3(source.x,source.y,source.z);
 const candidates=features.filter(f=>f.kind==='sketch'&&!f.groupHidden&&f.profile!=='point'&&f.groupId===source.groupId&&Math.abs(basisFor(f).n.dot(normal))>1-1e-8&&Math.abs(new THREE.Vector3(f.x,f.y,f.z).sub(origin).dot(normal))<EPS);
 const entries=candidates.map(f=>({feature:f,points:sketchEndpoints(f)})),buckets=new Map(),cell=p=>p.toArray().map(v=>Math.floor(v/EPS));
 for(const item of entries)for(const point of item.points){const key=cell(point).join(',');if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push({item,point});}
 const seen=new Set(),components=[];
 for(const first of entries){
  if(seen.has(first))continue;
  const pending=[first],members=new Set([first.feature.id]);seen.add(first);
  while(pending.length){
   for(const p of pending.pop().points){
    const [x,y,z]=cell(p);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
     for(const {item,point} of buckets.get([x+i,y+j,z+k].join(','))||[]){
      if(seen.has(item)||point.distanceToSquared(p)>EPS*EPS)continue;
      seen.add(item);members.add(item.feature.id);pending.push(item);
     }
    }
   }
  }
  const group=candidates.filter(f=>members.has(f.id));
  if(members.has(source.id))components.unshift(group);else components.push(group);
 }
 return components;
}

export function connectedMoveSources(features,reference){return sketchMoveComponents(features,reference)[0];}

export function sketchMoveReferences(sources){
 const refs=[];const add=(point,name)=>{if(!refs.some(r=>r.point.distanceToSquared(point)<EPS*EPS))refs.push({point,name,key:'p'+refs.length});};
 for(const f of sources){sketchEndpoints(f).forEach((p,i)=>add(p,(f.name||'線')+' 端点'+(i+1)));if(f.profile==='circle')add(new THREE.Vector3(f.x,f.y,f.z),(f.name||'円')+' 中心');}
 if(!refs.length&&sources.length){const points=pipeWorldPoints(sources[0]);if(points.length)add(new THREE.Vector3(...points[0]),'基準点');}
 return refs;
}

export function sketchMoveCenter(sources,basis,offset){
 const bounds=new THREE.Box2(),point=new THREE.Vector3();
 for(const source of sources)for(const coords of pipeWorldPoints(source)){
  point.fromArray(coords);
  bounds.expandByPoint(new THREE.Vector2(point.dot(basis.u),point.dot(basis.v)));
 }
 if(bounds.isEmpty())return null;
 const center=bounds.getCenter(new THREE.Vector2());
 return basis.u.clone().multiplyScalar(center.x).addScaledVector(basis.v,center.y).addScaledVector(basis.n,offset);
}

export function translateConnectedSketch(features,sources,delta){
 return transformConnectedSketch(features,sources,sketchPlaneTransform(delta));
}

export function transformConnectedSketch(features,sources,transform){
 const ids=new Set(sources.map(f=>f.id));
 const next=features.map(f=>ids.has(f.id)?transformSketchFeature(f,transform):f);
 // A vertex exactly on the pivot is also a driver. The solver must not move it to
 // satisfy an incompatible horizontal/vertical constraint by bending the sketch.
 const pins=transform.angle&&features.some(f=>f.sketchConstraints?.length)
  ?sources.flatMap(f=>Array.from({length:constraintControlPoints(f)?.length||1},(_,index)=>({featureId:f.id,index})))
  :[];
 return solveSketchConstraints(next,{before:features,pins});
}

export function snapSketchMove({point,basis,offset,step,enabled,targets=[],project,tolerance=9}){
 if(!enabled)return {point:point.clone(),kind:null};
 const screen=project(point);let best=null,distance=tolerance;
 for(const target of targets){if(Math.abs(target.point.dot(basis.n)-offset)>EPS)continue;const p=project(target.point),d=Math.hypot(screen.x-p.x,screen.y-p.y);if(p.z>=-1&&p.z<=1&&d<distance){distance=d;best=target;}}
 if(best)return {point:best.point.clone(),kind:'point',name:best.name};
 if(!(step>0&&Number.isFinite(step)))return {point:point.clone(),kind:null};
 const snapped=basis.u.clone().multiplyScalar(Math.round(point.dot(basis.u)/step)*step).addScaledVector(basis.v,Math.round(point.dot(basis.v)/step)*step).addScaledVector(basis.n,offset),p=project(snapped);
 if(Math.hypot(screen.x-p.x,screen.y-p.y)<=tolerance)return {point:snapped,kind:'grid',name:'グリッド交点'};
 return {point:point.clone(),kind:null};
}
