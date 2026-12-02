import * as THREE from 'three';import {basisFor,worldPoint} from './frames.js';import {findRegions} from './regions.js';import {sketchEndpoints} from './sketch-endpoint.js';import {assertSketchConstraints} from './sketch-constraints.js';
import {sketchPlaneTransform,transformSketchFeature} from './sketch-plane-transform.js';
const EPS=1e-5;
export function sketchRotationCenter(selection){
 const points=selection?.region?.outer;if(!points?.length)throw Error('回転する枠がありません');
 const min=[Infinity,Infinity],max=[-Infinity,-Infinity];for(const p of points)for(let i=0;i<2;i++){min[i]=Math.min(min[i],p[i]);max[i]=Math.max(max[i],p[i]);}
 return worldPoint(selection.region,min.map((v,i)=>(v+max[i])/2));
}
export function sketchVertexRotationCandidates(features){
 const visible=features.filter(f=>f.kind==='sketch'&&!f.groupHidden),regions=findRegions(visible),candidates=[];
 for(const f of visible){if(f.textOutline||f.profile==='circle')continue;for(const point of sketchEndpoints(f)){
  const matches=regions.filter(r=>r.sourceIds.includes(f.id)&&[r.outer,...r.holes].some(ring=>ring.some(p=>worldPoint(r,p).distanceTo(point)<EPS))).sort((a,b)=>a.area-b.area);if(!matches.length)continue;
  const region=matches[0],sources=visible.filter(s=>region.sourceIds.includes(s.id));if(!sources.length||sources.some(s=>s.textOutline))continue;
  if(candidates.some(c=>c.point.distanceTo(point)<EPS&&c.region.id===region.id))continue;candidates.push({point:point.clone(),normal:basisFor(f).n,region,sources});
 }}return candidates;
}
export function rotateSketchAtVertex(features,selection,degrees){
 if(!selection?.sources?.length||!selection.point?.isVector3||!selection.normal?.isVector3||!Number.isFinite(degrees)||Math.abs(degrees)>360)throw Error('回転角度は−360〜360°で入力してください');
 const ids=new Set(selection.sources.map(f=>f.id));
 const transform=sketchPlaneTransform(new THREE.Vector3(),selection.point,selection.normal,degrees);
 const result=features.map(f=>ids.has(f.id)?transformSketchFeature(f,transform):f);
 assertSketchConstraints(result);return result;
}
