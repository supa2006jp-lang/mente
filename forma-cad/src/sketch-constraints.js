import {constraintDiagnosticError} from './constraint-diagnostics.js';
import {sameValue} from './document-values.js';
import {resolveSketchMirrorLinks,reconcileSketchMirrorLinks,sameSketchMirrorShape} from './sketch-mirror-links.js';
import * as THREE from 'three';
import {contactShape,contactNative,contactCurves,nearestCurveContact} from './sketch-contact-curves.js';
import {sketchPoints,planeCoordinates} from './regions.js';
import {basisFor,worldPoint} from './frames.js';
export const constraintNames={coincident:'端点一致',horizontal:'水平',vertical:'垂直',equal:'同じ長さ',parallel:'平行',perpendicular:'直角',contact:'接触',midpoint:'中点',center:'中央配置',pointOnEdge:'線へ接続',symmetric:'左右対称',slider:'スライダー',length:'長さ固定',fixed:'位置固定'};
const vertexConstraint=type=>type==='coincident'||type==='fixed'||type==='pointOnEdge'||type==='symmetric'||type==='slider';
const EPS=1e-7,key=r=>JSON.stringify([r.featureId,r.index]),copy=x=>structuredClone(x);
export const constraintCircle=f=>f?.kind==='sketch'&&f.profile==='circle'&&!f.arc&&!f.textOutline;
const solverVertices=f=>contactNative(f)?[[planeCoordinates(f).u,planeCoordinates(f).v]]:constraintVertices(f);
export const constraintRefs=c=>[c.first,...(c.second?[c.second]:[]),...(c.axis?[c.axis]:[])];
// Circles and standalone points expose a center; other native curves have no editable endpoint here.
export const constraintControlPoints=f=>constraintVertices(f)||((constraintCircle(f)||f?.kind==='sketch'&&f.profile==='point')?[[planeCoordinates(f).u,planeCoordinates(f).v]]:null);
export function constraintEntities(f){return contactNative(f)?[{featureId:f.id,index:0,circle:constraintCircle(f),shape:true,whole:true,vertices:[]}]:constraintEdges(f);}
export function selectedConstraintEntities(features,selection){const byId=new Map(features.map(f=>[f.id,f]));return [...selection].flatMap(([id,indices])=>{const f=byId.get(id);return !f||f.groupHidden||!indices.size?[]:contactNative(f)?constraintEntities(f):(f.profile==='rect'||f.closed)&&indices.size===constraintEdges(f).length&&indices.size>2?[{featureId:f.id,index:0,shape:true,whole:true,vertices:constraintVertices(f).map((_,i)=>i)}]:[...indices].map(index=>constraintEdges(f)[index]).filter(Boolean);});}
function validateContact(c){
 const fields=['contactKind','lineParameter','contactAngle','contactDirection','firstParameter','secondParameter','firstCurve','secondCurve'];if(c.type!=='contact'){if(fields.some(k=>c[k]!==undefined))throw Error('接触位置のデータが不正です');return;}
 if(c.contactKind==='curves'){if(['firstCurve','secondCurve'].some(k=>!c[k]||!Number.isInteger(c[k].path)||c[k].path<0||c[k].path>255||!Number.isFinite(c[k].parameter)||c[k].parameter<0||c[k].parameter>1)||['lineParameter','contactAngle','contactDirection','firstParameter','secondParameter'].some(k=>c[k]!==undefined))throw Error('図形の接触位置が不正です');return;}if(c.firstCurve!==undefined||c.secondCurve!==undefined)throw Error('図形の接触位置が不正です');
 if(c.contactKind===undefined){if(['firstParameter','secondParameter'].some(k=>!Number.isFinite(c[k])||c[k]<0||c[k]>1)||fields.slice(1,4).some(k=>c[k]!==undefined))throw Error('接触位置は両方の線分の範囲内にしてください');return;}
 if(c.firstParameter!==undefined||c.secondParameter!==undefined)throw Error('円の接触位置のデータが不正です');
 if(c.contactKind==='circle-line'){if(!Number.isFinite(c.lineParameter)||c.lineParameter<0||c.lineParameter>1||!Number.isFinite(c.contactAngle)||Math.abs(c.contactAngle)>Math.PI+1e-12||c.contactDirection!==undefined)throw Error('円と線分の接触位置が不正です');}
 else if(c.contactKind==='circle-circle'){if(!Array.isArray(c.contactDirection)||c.contactDirection.length!==2||c.contactDirection.some(v=>!Number.isFinite(v))||Math.abs(Math.hypot(...c.contactDirection)-1)>1e-8||c.lineParameter!==undefined||c.contactAngle!==undefined)throw Error('円同士の接触方向が不正です');}
 else throw Error('接触の種類が不正です');
}
export function constraintVertices(f){
 if(f?.kind!=='sketch'||f.arc||f.textOutline||!['line','rect','polyline'].includes(f.profile))return null;
 const points=sketchPoints(f).map(p=>[...p]);if(points.length>2&&Math.hypot(points[0][0]-points.at(-1)[0],points[0][1]-points.at(-1)[1])<1e-8)points.pop();
 return points;
}
export function constraintEdges(f){const ps=constraintVertices(f);if(!ps)return [];const closed=f.profile==='rect'||f.closed||f.profile==='polyline'&&f.points.length>ps.length;return Array.from({length:ps.length-(closed?0:1)},(_,index)=>({featureId:f.id,index,vertices:[index,(index+1)%ps.length]}));}
function checkShape(f){
 if(contactNative(f)&&!constraintCircle(f)){if([f.x,f.y,f.z].some(v=>!Number.isFinite(v)||Math.abs(v)>100000))throw Error('接触後の図形の位置が不正です');return;}
 if(constraintCircle(f)){if(!Number.isFinite(f.diameter)||f.diameter<.1||f.diameter>10000||[f.x,f.y,f.z].some(v=>!Number.isFinite(v)||Math.abs(v)>100000))throw Error('接触後の円の位置・直径が不正です');return;}
 if(['line','rect'].includes(f.profile)&&(f.width<.1||f.width>10000||f.profile==='rect'&&(f.height<.1||f.height>10000)))throw Error('拘束後の長さ・寸法は0.1〜10000 mmにしてください');
 const ps=constraintVertices(f),edges=constraintEdges(f);for(const e of edges)if(Math.hypot(...ps[e.vertices[1]].map((v,i)=>v-ps[e.vertices[0]][i]))<.0001)throw Error('拘束によって線がつぶれます。関係する拘束を解除してください');
 if(edges.length!==ps.length)return;const area=ps.reduce((n,p,i)=>n+p[0]*ps[(i+1)%ps.length][1]-p[1]*ps[(i+1)%ps.length][0],0);if(Math.abs(area)<1e-7)throw Error('拘束によって閉じた枠がつぶれます');
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),on=(p,a,b)=>Math.abs(cross(a,b,p))<1e-9&&p[0]>=Math.min(a[0],b[0])-1e-9&&p[0]<=Math.max(a[0],b[0])+1e-9&&p[1]>=Math.min(a[1],b[1])-1e-9&&p[1]<=Math.max(a[1],b[1])+1e-9;
 for(let i=0;i<ps.length;i++)for(let j=i+2;j<ps.length;j++){if(i===0&&j===ps.length-1)continue;const a=ps[i],b=ps[(i+1)%ps.length],c=ps[j],d=ps[(j+1)%ps.length];if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0||on(c,a,b)||on(d,a,b)||on(a,c,d)||on(b,c,d))throw Error('拘束によって閉じた枠が交差・接触します');}
}
export function validateConstraintData(f){
 if(f?.sketchConstraintsEnabled!==undefined&&(f.kind!=='sketch'||typeof f.sketchConstraintsEnabled!=='boolean'))throw Error('拘束機能のON/OFFが不正です');if(!f||f.sketchConstraints===undefined)return;if(f.kind!=='sketch'||!Array.isArray(f.sketchConstraints)||f.sketchConstraints.length>200)throw Error('スケッチ拘束のデータが不正です');
 for(const c of f.sketchConstraints){if(!c||typeof c.id!=='string'||!c.id||c.id.length>100||!Object.hasOwn(constraintNames,c.type))throw Error('スケッチ拘束の種類が不正です');const refs=[c.first,...(['equal','coincident','parallel','perpendicular','pointOnEdge','contact','midpoint','center','symmetric','slider'].includes(c.type)?[c.second]:[]),...(c.type==='symmetric'?[c.axis]:[])];if(refs.some(r=>!r||typeof r.featureId!=='string'||!r.featureId||r.featureId.length>100||!Number.isInteger(r.index)||r.index<0||r.index>255||r.whole!==undefined&&typeof r.whole!=='boolean')||c.first.featureId!==f.id)throw Error('スケッチ拘束の参照が不正です');if(refs.length===1&&c.second!==undefined)throw Error('スケッチ拘束の参照が不正です');if(c.type!=='symmetric'&&c.axis!==undefined)throw Error('対称軸の参照が不正です');if(c.enabled!==undefined&&typeof c.enabled!=='boolean')throw Error('拘束のON/OFFは真偽値で指定してください');if(c.type==='pointOnEdge'&&(!Number.isFinite(c.parameter)||c.parameter<0||c.parameter>1)||c.type!=='pointOnEdge'&&c.parameter!==undefined)throw Error('接続位置は基準線の範囲内にしてください');validateContact(c);if(c.type==='length'&&(!Number.isFinite(c.value)||c.value<.1||c.value>10000)||c.type!=='length'&&c.value!==undefined)throw Error('固定する長さは0.1〜10000 mmで指定してください');if(c.type==='fixed'&&(!Array.isArray(c.position)||c.position.length!==3||c.position.some(v=>!Number.isFinite(v)||Math.abs(v)>100000))||c.type!=='fixed'&&c.position!==undefined)throw Error('固定位置のデータが不正です');}
}
export function sketchConstraints(features){return features.flatMap(f=>(f.sketchConstraints||[]).map(c=>({...c,owner:f.id})));}
export function sketchConstraintsEnabled(features){return features.filter(f=>f.kind==='sketch').every(f=>f.sketchConstraintsEnabled!==false);}
export function constraintIsEnabled(features,c){return c.enabled!==false&&sketchConstraintsEnabled(features);}
function references(features,{activeOnly=false}={}){
 const active=sketchConstraintsEnabled(features);
 const byId=new Map(features.map(f=>[f.id,f])),records=sketchConstraints(features),ids=new Set();if(records.length>200)throw Error('スケッチ拘束は合計200個以内にしてください');
 for(const f of features)validateConstraintData(f);for(const c of records){if(ids.has(c.id))throw Error('スケッチ拘束のIDが重複しています');ids.add(c.id);const refs=constraintRefs(c),fs=refs.map(r=>byId.get(r.featureId));for(const [i,r]of refs.entries()){const circle=contactNative(fs[i]),points=solverVertices(fs[i]),pointRef=i===0?vertexConstraint(c.type):i===1&&['coincident','symmetric'].includes(c.type),count=circle?(['midpoint','center'].includes(c.type)||c.type==='contact'&&c.contactKind||pointRef&&constraintControlPoints(fs[i])?1:0):pointRef?points?.length:constraintEdges(fs[i]).length;if(!points||r.index>=count)throw Error('拘束対象の直線・端点がありません。該当する拘束を解除してください');}if(active&&c.enabled!==false&&c.type==='fixed'&&Math.abs(new THREE.Vector3(...c.position).dot(basisFor(fs[0]).n)-planeCoordinates(fs[0]).offset)>EPS)throw Error('固定した頂点の作図平面を変更できません。位置固定を解除してください');
  if(['symmetric','slider'].includes(c.type)){const axis=c.type==='symmetric'?c.axis:c.second,axisFeature=byId.get(axis.featureId),indices=constraintEdges(axisFeature)[axis.index]?.vertices;if(axis.whole||!indices||indices.some(index=>[c.first,...(c.type==='symmetric'?[c.second]:[])].some(p=>p.featureId===axis.featureId&&p.index===index)))throw Error('対象の点とは別の直線を軸・レールに選んでください');}
  if(c.type==='contact'){if(c.contactKind==='circle-line'){const lineIndex=constraintCircle(fs[0])?1:0;if(!constraintEdges(fs[lineIndex]).length||refs[lineIndex].whole)throw Error('円と直線の接触には直線の辺を指定してください');}const circles=fs.filter(constraintCircle).length;if(c.contactKind==='curves'?fs.some((f,i)=>!contactShape(f)||!contactCurves(f,refs[i])[c[i===0?'firstCurve':'secondCurve'].path]):c.contactKind==='circle-line'?circles!==1:c.contactKind==='circle-circle'?circles!==2:circles!==0)throw Error('接触の参照と円の種類が一致しません');}
  for(const other of fs.slice(1)){const a=basisFor(fs[0]),b=basisFor(other);if(fs[0].groupId!==other.groupId||Math.abs(a.n.dot(b.n))<1-1e-8||Math.abs(new THREE.Vector3(other.x-fs[0].x,other.y-fs[0].y,other.z-fs[0].z).dot(a.n))>EPS)throw Error('拘束には同じスケッチ番号・同じ平面の線を選択してください');if(!['pointOnEdge','slider'].includes(c.type)&&key(c.first)===key(c.second))throw Error('異なる2つの線・端点を選択してください');}
 }
 const involved=new Set(records.flatMap(c=>constraintRefs(c).map(r=>r.featureId)));if([...involved].reduce((n,id)=>n+solverVertices(byId.get(id)).length,0)>256)throw Error('拘束対象の頂点は合計256個以内にしてください');return {byId,records:activeOnly?records.filter(c=>active&&c.enabled!==false):records};
}
function midpointLocation(ref,byId,nodes){
 const f=byId.get(ref.featureId),node=index=>nodes.get(key({featureId:f.id,index})),unit=axis=>new THREE.Vector3().setComponent(axis,1);
 if(contactNative(f)){const center=node(0);let offset=new THREE.Vector3();if(!constraintCircle(f)&&f.profile!=='point'){const cache=byId.midpointBounds||(byId.midpointBounds=new Map());if(!cache.has(f.id)){const b=basisFor(f),points=contactCurves(f,{whole:true}).flatMap(curve=>Array.from({length:Math.max(64,curve.steps*4)+1},(_,i)=>curve.point(i/Math.max(64,curve.steps*4)))),us=points.map(p=>p.dot(b.u)),vs=points.map(p=>p.dot(b.v)),p=b.u.multiplyScalar((Math.min(...us)+Math.max(...us))/2).addScaledVector(b.v,(Math.min(...vs)+Math.max(...vs))/2).addScaledVector(b.n,planeCoordinates(f).offset);cache.set(f.id,p.sub(new THREE.Vector3(f.x,f.y,f.z)));}offset=cache.get(f.id);}return {p:center.p.clone().add(offset),terms:axis=>[[center,unit(axis)]]};}
 if(!ref.whole){const indices=constraintEdges(f)[ref.index].vertices,a=node(indices[0]),b=node(indices[1]);return {p:a.p.clone().add(b.p).multiplyScalar(.5),terms:axis=>[[a,unit(axis).multiplyScalar(.5)],[b,unit(axis).multiplyScalar(.5)]]};}
 const points=solverVertices(f).map((_,i)=>node(i)),basis=basisFor(f),extremes=axis=>[points.reduce((a,b)=>a.p.dot(axis)<b.p.dot(axis)?a:b),points.reduce((a,b)=>a.p.dot(axis)>b.p.dot(axis)?a:b)],u=extremes(basis.u),v=extremes(basis.v),p=basis.u.clone().multiplyScalar((u[0].p.dot(basis.u)+u[1].p.dot(basis.u))/2).addScaledVector(basis.v,(v[0].p.dot(basis.v)+v[1].p.dot(basis.v))/2).addScaledVector(basis.n,points.reduce((sum,node)=>sum+node.p.dot(basis.n),0)/points.length);return {p,terms:axis=>[...u.map(node=>[node,basis.u.clone().multiplyScalar(basis.u.getComponent(axis)/2)]),...v.map(node=>[node,basis.v.clone().multiplyScalar(basis.v.getComponent(axis)/2)]),...points.map(node=>[node,basis.n.clone().multiplyScalar(basis.n.getComponent(axis)/points.length)])]};
}
// The viewport uses the same locations as the solver, including native curves.
export function constraintPlacementPoints(features,c){
 const byId=new Map(features.map(f=>[f.id,f])),nodes=new Map();for(const ref of [c.first,c.second]){const f=byId.get(ref.featureId);for(const [index,p]of solverVertices(f).entries())nodes.set(key({featureId:f.id,index}),{p:worldPoint({...f,offset:planeCoordinates(f).offset},p)});}
 if(c.type!=='contact')return [c.first,c.second].map(ref=>midpointLocation(ref,byId,nodes).p);
 const fs=[c.first,c.second].map(ref=>byId.get(ref.featureId)),center=f=>new THREE.Vector3(f.x,f.y,f.z),linePoint=(ref,t)=>{const f=byId.get(ref.featureId),indices=constraintEdges(f)[ref.index].vertices;return nodes.get(key({featureId:f.id,index:indices[0]})).p.clone().lerp(nodes.get(key({featureId:f.id,index:indices[1]})).p,t);};
 if(c.contactKind==='curves')return [c.first,c.second].map((ref,i)=>{const spec=i?c.secondCurve:c.firstCurve;return contactCurves(fs[i],ref)[spec.path].point(spec.parameter);});
 if(c.contactKind==='circle-circle'){const direction=center(fs[1]).sub(center(fs[0]));if(direction.length()<EPS){const b=basisFor(fs[0]);direction.copy(b.u.multiplyScalar(c.contactDirection[0]).addScaledVector(b.v,c.contactDirection[1]));}direction.normalize();return [center(fs[0]).addScaledVector(direction,fs[0].diameter/2),center(fs[1]).addScaledVector(direction,-fs[1].diameter/2)];}
 if(c.contactKind==='circle-line'){const circleIndex=constraintCircle(fs[0])?0:1,lineIndex=1-circleIndex,ref=lineIndex?c.second:c.first,p=linePoint(ref,c.lineParameter),f=fs[circleIndex],u=linePoint(ref,1).sub(linePoint(ref,0)).normalize().applyAxisAngle(basisFor(fs[lineIndex]).n,c.contactAngle);const result=[];result[lineIndex]=p;result[circleIndex]=center(f).addScaledVector(u,-f.diameter/2);return result;}
 return [linePoint(c.first,c.firstParameter),linePoint(c.second,c.secondParameter)];
}
export function placementMidpointRefs(features,first,second,type='midpoint'){
 const byId=new Map(features.map(f=>[f.id,f]));return [first,second].map((ref,i)=>{const f=byId.get(ref?.featureId),whole=type==='center'||ref?.whole||contactNative(f)||i===1&&(f?.profile==='rect'||f?.closed);return {featureId:ref?.featureId,index:whole?0:ref?.index,...(whole?{whole:true}:{})};});
}
export {equations as constraintEquations,solverVertices};
function equations(c,byId,nodes){
 const cache=byId.constraintEdges||(byId.constraintEdges=new Map()),vertex=r=>nodes.get(key(r)),edge=r=>{if(!cache.has(r.featureId))cache.set(r.featureId,constraintEdges(byId.get(r.featureId)));return cache.get(r.featureId)[r.index].vertices.map(index=>({ref:{featureId:r.featureId,index},p:vertex({featureId:r.featureId,index})}));};
 if(['midpoint','center'].includes(c.type)){const a=midpointLocation(c.first,byId,nodes),b=midpointLocation(c.second,byId,nodes);return [0,1,2].map(axis=>({value:b.p.getComponent(axis)-a.p.getComponent(axis),terms:[...a.terms(axis).map(([node,g])=>[node,g.clone().negate()]),...b.terms(axis)]}));}
 if(c.type==='symmetric'||c.type==='slider'){
  const axis=c.type==='symmetric'?c.axis:c.second,[a,b]=edge(axis),u=b.p.p.clone().sub(a.p.p),lengthSq=u.lengthSq();if(lengthSq<1e-12)throw Error('軸・レールが短すぎます');u.normalize();const p=vertex(c.first),relative=p.p.clone().sub(a.p.p),t=relative.dot(u),target=a.p.p.clone().addScaledVector(u,c.type==='slider'?Math.max(0,Math.min(Math.sqrt(lengthSq),t)):2*t);
  if(c.type==='symmetric')target.sub(relative);const q=c.type==='symmetric'?vertex(c.second):p;
  return [0,1,2].map(i=>{const unit=new THREE.Vector3().setComponent(i,1);return {value:q.p.getComponent(i)-target.getComponent(i),terms:c.type==='slider'?[[p,unit]]:[[q,unit],[p,unit.clone().addScaledVector(u,-2*u.getComponent(i))]]};});
 }
 if(c.type==='fixed'){const node=vertex(c.first);return [0,1,2].map(axis=>({value:node.p.getComponent(axis)-c.position[axis],terms:[[node,new THREE.Vector3().setComponent(axis,1)]]}));}
 if(c.type==='pointOnEdge'){const point=vertex(c.first),[a,b]=edge(c.second),t=c.parameter;return [0,1,2].map(axis=>({value:point.p.getComponent(axis)-(1-t)*a.p.p.getComponent(axis)-t*b.p.p.getComponent(axis),terms:[[point,new THREE.Vector3().setComponent(axis,1)],[a.p,new THREE.Vector3().setComponent(axis,t-1)],[b.p,new THREE.Vector3().setComponent(axis,-t)]]}));}
 if(c.type==='coincident'){const a=vertex(c.first),b=vertex(c.second);return [0,1,2].map(axis=>({value:b.p.getComponent(axis)-a.p.getComponent(axis),terms:[[a,new THREE.Vector3().setComponent(axis,-1)],[b,new THREE.Vector3().setComponent(axis,1)]]}));}
 if(c.type==='contact'&&c.contactKind==='curves'){const evaluate=(ref,spec)=>{const cache=byId.contactPaths||(byId.contactPaths=new Map()),id=JSON.stringify(ref);if(!cache.has(id))cache.set(id,contactCurves(byId.get(ref.featureId),ref));const f=byId.get(ref.featureId),path=cache.get(id)[spec.path];if(path.weights){const terms=path.weights(spec.parameter).map(([index,weight])=>[vertex({featureId:f.id,index}),weight]),p=terms.reduce((sum,[node,w])=>sum.addScaledVector(node.p,w),new THREE.Vector3());return {p,terms};}const center=vertex({featureId:f.id,index:0}),offset=path.point(spec.parameter).sub(new THREE.Vector3(f.x,f.y,f.z));return {p:center.p.clone().add(offset),terms:[[center,1]]};},a=evaluate(c.first,c.firstCurve),b=evaluate(c.second,c.secondCurve);return [0,1,2].map(axis=>({value:b.p.getComponent(axis)-a.p.getComponent(axis),terms:[...a.terms.map(([node,w])=>[node,new THREE.Vector3().setComponent(axis,-w)]),...b.terms.map(([node,w])=>[node,new THREE.Vector3().setComponent(axis,w)])]}));}
 if(c.type==='contact'&&c.contactKind==='circle-circle'){const first=byId.get(c.first.featureId),second=byId.get(c.second.featureId),a=vertex(c.first),b=vertex(c.second),u=b.p.clone().sub(a.p),length=u.length(),basis=basisFor(first);if(length<EPS)u.copy(basis.u.multiplyScalar(c.contactDirection[0]).addScaledVector(basis.v,c.contactDirection[1]));else u.divideScalar(length);return [{value:length-(first.diameter+second.diameter)/2,terms:[[a,u.clone().negate()],[b,u]]}];}
 if(c.type==='contact'&&c.contactKind==='circle-line'){const first=byId.get(c.first.featureId),circle=constraintCircle(first)?first:byId.get(c.second.featureId),lineRef=constraintCircle(first)?c.second:c.first,center=vertex({featureId:circle.id,index:0}),[a,b]=edge(lineRef),u=b.p.p.clone().sub(a.p.p),length=u.length();u.normalize();const n=basisFor(byId.get(lineRef.featureId)).n,r=circle.diameter/2,t=c.lineParameter,offset=u.clone().applyAxisAngle(n,c.contactAngle).multiplyScalar(r),target=a.p.p.clone().lerp(b.p.p,t).add(offset);return [0,1,2].map(axis=>{const unit=new THREE.Vector3().setComponent(axis,1),d=unit.clone().applyAxisAngle(n,-c.contactAngle);d.addScaledVector(u,-d.dot(u)).multiplyScalar(r/(length||1));return {value:center.p.getComponent(axis)-target.getComponent(axis),terms:[[center,unit],[a.p,unit.clone().multiplyScalar(t-1).add(d)],[b.p,unit.clone().multiplyScalar(-t).sub(d)]]};});}
 const [a,b]=edge(c.first);
 if(c.type==='contact'){const [d,e]=edge(c.second),s=c.firstParameter,t=c.secondParameter;return [0,1,2].map(axis=>({value:(1-t)*d.p.p.getComponent(axis)+t*e.p.p.getComponent(axis)-(1-s)*a.p.p.getComponent(axis)-s*b.p.p.getComponent(axis),terms:[[a.p,new THREE.Vector3().setComponent(axis,s-1)],[b.p,new THREE.Vector3().setComponent(axis,-s)],[d.p,new THREE.Vector3().setComponent(axis,1-t)],[e.p,new THREE.Vector3().setComponent(axis,t)]]}));}
 if(c.type==='horizontal'||c.type==='vertical'){const axis=basisFor(byId.get(c.first.featureId))[c.type==='horizontal'?'v':'u'];return [{value:b.p.p.clone().sub(a.p.p).dot(axis),terms:[[a.p,axis.clone().negate()],[b.p,axis]]}];}
 if(c.type==='length'){const u=b.p.p.clone().sub(a.p.p),value=u.length()-c.value;u.normalize();return [{value,terms:[[a.p,u.clone().negate()],[b.p,u]]}];}
 if(c.type==='parallel'||c.type==='perpendicular'){
  const [d,e]=edge(c.second),u=b.p.p.clone().sub(a.p.p),v=e.p.p.clone().sub(d.p.p),n=basisFor(byId.get(c.first.featureId)).n,lu=u.length(),lv=v.length(),angle=Math.atan2(new THREE.Vector3().crossVectors(u,v).dot(n),u.dot(v)),target=c.type==='parallel'?0:Math.PI/2,delta=((angle-target+Math.PI/2)%Math.PI+Math.PI)%Math.PI-Math.PI/2,scale=Math.min(lu,lv),gu=new THREE.Vector3().crossVectors(n,u).multiplyScalar(-scale/(lu*lu||1)),gv=new THREE.Vector3().crossVectors(n,v).multiplyScalar(scale/(lv*lv||1));
  return [{value:delta*scale,terms:[[a.p,gu.clone().negate()],[b.p,gu],[d.p,gv.clone().negate()],[e.p,gv]]}];
 }
 const [d,e]=edge(c.second),u=b.p.p.clone().sub(a.p.p),v=e.p.p.clone().sub(d.p.p),value=u.length()-v.length();u.normalize();v.normalize();return [{value,terms:[[a.p,u.clone().negate()],[b.p,u],[d.p,v],[e.p,v.clone().negate()]]}];
}
function writeVertices(f,world){
 if(contactNative(f)){const [center]=world,delta=center.clone().sub(new THREE.Vector3(f.x,f.y,f.z));if(delta.length()<1e-9)return f;const next=copy(f),b=basisFor(f),u=delta.dot(b.u),v=delta.dot(b.v);Object.assign(next,{x:center.x,y:center.y,z:center.z});if(next.points)next.points=next.points.map(p=>[p[0]+u,p[1]+v]);if(next.region){next.region.outer=next.region.outer.map(p=>[p[0]+u,p[1]+v]);next.region.holes=next.region.holes.map(r=>r.map(p=>[p[0]+u,p[1]+v]));next.region.offset+=delta.dot(b.n);}return next;}
 const b=basisFor(f),points=world.map(p=>[p.dot(b.u),p.dot(b.v)]),old=constraintVertices(f);if(points.every((p,i)=>Math.hypot(p[0]-old[i][0],p[1]-old[i][1])<1e-9))return f;
 const next=copy(f);if(f.profile==='line'){const d=world[1].clone().sub(world[0]),center=world[0].clone().add(world[1]).multiplyScalar(.5);return {...next,x:center.x,y:center.y,z:center.z,width:d.length(),angle:Math.atan2(d.dot(b.v),d.dot(b.u))*180/Math.PI};}
 if(f.profile==='rect'){const u=world[1].clone().sub(world[0]),v=world[2].clone().sub(world[1]);if(Math.abs(u.dot(v))<1e-7*u.length()*v.length()&&world[0].clone().add(u).add(v).distanceTo(world[2])<EPS&&world[0].clone().add(v).distanceTo(world[3])<EPS){const center=world.reduce((sum,p)=>sum.add(p),new THREE.Vector3()).multiplyScalar(.25);return {...next,x:center.x,y:center.y,z:center.z,width:u.length(),height:v.length(),angle:Math.atan2(u.dot(b.v),u.dot(b.u))*180/Math.PI};}next.profile='polyline';next.closed=true;}
 next.points=points;if(f.profile==='polyline'&&f.points.length>old.length)next.points.push([...points[0]]);return next;
}
export function solveSketchConstraints(features,options={}){try{return solveSketchConstraintsImpl(features,options);}catch(error){throw constraintDiagnosticError(error,features);}}
function solveSketchConstraintsImpl(features,options={}){
 const before=options.before||features,old=new Map(before.map(f=>[f.id,f]));let next=resolveSketchMirrorLinks(features);if(!features.some(f=>f.sketchMirrorLink?.enabled))return solveSketchConstraintsBase(next,options);
 const raw=new Map(features.map(f=>[f.id,f])),resolved=new Map(next.map(f=>[f.id,f]));for(const f of features){const l=f.sketchMirrorLink,prior=old.get(f.id);if(l?.enabled&&prior?.sketchMirrorLink?.enabled&&JSON.stringify(l.source)===JSON.stringify(prior.sketchMirrorLink.source)&&JSON.stringify(l.axis)===JSON.stringify(prior.sketchMirrorLink.axis)&&!sameSketchMirrorShape(f,prior)&&!sameSketchMirrorShape(f,resolved.get(f.id))&&sameSketchMirrorShape(raw.get(l.source.featureId),old.get(l.source.featureId))&&sameSketchMirrorShape(raw.get(l.axis.featureId),old.get(l.axis.featureId)))throw Error('ミラー追従がONのコピーは直接変更できません。追従をOFFにしてください');}
 const forced=new Set((options.freeDrivers||[]).map(key)),free=[];for(const f of features){const ps=solverVertices(f),prior=old.get(f.id),previous=solverVertices(prior);for(const [index,p]of (ps||[]).entries()){const ref={featureId:f.id,index},world=worldPoint({...f,offset:planeCoordinates(f).offset},p),oldPoint=previous?.[index]&&worldPoint({...prior,offset:planeCoordinates(prior).offset},previous[index]);if(forced.has(key(ref))||!oldPoint||world.distanceTo(oldPoint)<=1e-8)free.push(ref);}}
 for(let pass=0;pass<8;pass++){const solved=solveSketchConstraintsBase(next,{...options,before,freeDrivers:free}),followed=resolveSketchMirrorLinks(solved);if(followed===solved)return solved;next=followed;}throw Error('ミラー追従と拘束が矛盾しています。関係する追従か拘束をOFFにしてください');
}
// A rigid feature couples all of its vertices. Follow references in both
// directions, including symmetry axes, rails and associative mirrors.
export function affectedConstraints(features,records,{before=features,pins=[]}={}){
 if(!records.length||before===features&&!pins.length||!sketchConstraintsEnabled(before))return records;
 const old=new Map(before.map(f=>[f.id,f])),links=new Map(),dirty=new Set(pins.map(p=>p.featureId));
 function connect(ids){
  for(const id of ids){
   if(!links.has(id))links.set(id,new Set());
   for(const other of ids)links.get(id).add(other);
  }
 }
 for(const f of features){
  if(f.kind!=='sketch')continue;
  if(!sameValue(old.get(f.id),f))dirty.add(f.id);
  const link=f.sketchMirrorLink;
  if(link?.enabled)connect([f.id,link.source.featureId,link.axis.featureId]);
 }
 for(const c of records){
  const refs=constraintRefs(c).map(r=>r.featureId);
  connect(refs);
  if(dirty.has(c.owner))for(const id of refs)dirty.add(id);
 }
 for(const id of dirty)for(const other of links.get(id)||[])dirty.add(other);
 return records.filter(c=>dirty.has(c.first.featureId));
}
function solveSketchConstraintsBase(features,options={}){
 const {byId,records}=references(features,{activeOnly:true});
 if(!records.length)return features;
 const active=affectedConstraints(features,records,options);
 if(active.length<records.length){
  try{
   if(!active.length){assertSketchConstraints(features);return features;}
   return solveSet(features,byId,active,options);
  }catch{
   // A loaded document may contain an unsolved remote group. Retain the
   // original full solve and its diagnostics whenever verification fails.
  }
 }
 return solveSet(features,byId,records,options);
}
function solveSet(features,byId,records,{before=features,pins=[],freeDrivers=[]}){
 const involved=new Set(records.flatMap(c=>constraintRefs(c).map(r=>r.featureId))),old=new Map(before.map(f=>[f.id,f])),nodes=new Map(),pinSet=new Set(pins.map(key)),free=new Set(freeDrivers.map(key));
 for(const id of involved){const f=byId.get(id),ps=solverVertices(f),prior=old.get(id),oldPoints=solverVertices(prior);for(const [index,p]of ps.entries()){const world=worldPoint({...f,offset:planeCoordinates(f).offset},p),previous=oldPoints?.[index]&&worldPoint({...prior,offset:planeCoordinates(prior).offset},oldPoints[index]),ref={featureId:id,index};nodes.set(key(ref),{ref,p:world,fixed:!!f.sketchMirrorLink?.enabled||pinSet.has(key(ref))||!free.has(key(ref))&&!!previous&&world.distanceTo(previous)>1e-8});}}
 // Reference axes are drivers: solving a follower must never bend its rail.
 for(const c of records.filter(c=>['symmetric','slider'].includes(c.type))){const ref=c.axis||c.second;for(const index of constraintEdges(byId.get(ref.featureId))[ref.index].vertices)nodes.get(key({featureId:ref.featureId,index})).fixed=true;}
 for(const c of records.filter(c=>c.type==='fixed')){const node=nodes.get(key(c.first));if(node.p.distanceTo(new THREE.Vector3(...c.position))>EPS)throw Error('位置固定された頂点は移動できません。位置固定を解除してください');node.fixed=true;}
 if(nodes.size>256)throw Error('拘束対象の頂点は合計256個以内にしてください');
 const groups=new Map();for(const node of nodes.values()){if(!groups.has(node.ref.featureId))groups.set(node.ref.featureId,[]);groups.get(node.ref.featureId).push(node);}
 let residual=Infinity;for(let iteration=0;iteration<1200;iteration++){residual=0;for(const c of records)for(const equation of equations(c,byId,nodes)){residual=Math.max(residual,Math.abs(equation.value));const gradients=new Map();let terms=equation.terms;if(['contact','midpoint','center'].includes(c.type)){const totals=new Map();for(const [node,g]of terms){const id=node.ref.featureId;if(!totals.has(id))totals.set(id,new THREE.Vector3());totals.get(id).add(g);}terms=[];for(const [id,g]of totals){const group=groups.get(id);if(group.some(node=>node.fixed))continue;for(const node of group)terms.push([node,g.clone().divideScalar(group.length)]);}}for(const [node,g]of terms){if(!gradients.has(node))gradients.set(node,new THREE.Vector3());gradients.get(node).add(g);}let den=0;for(const [node,g]of gradients)if(!node.fixed)den+=g.lengthSq();if(den<=1e-20&&Math.abs(equation.value)>EPS)throw Object.assign(Error('拘束が矛盾するため変更できません：'+constraintNames[c.type]+'。関係する拘束を解除するか、動かす端点を変更してください'),{constraintIds:[c.id]});if(den>1e-20)for(const [node,g]of gradients)if(!node.fixed)node.p.addScaledVector(g,-equation.value/den);}if(residual<1e-9)break;}
 const failed=records.filter(c=>equations(c,byId,nodes).some(e=>Math.abs(e.value)>EPS));if(failed.length)throw Object.assign(Error('拘束が矛盾するため変更できません：'+[...new Set(failed.map(c=>constraintNames[c.type]))].join('・')+'。関係する拘束を解除するか、動かす端点を変更してください'),{constraintIds:failed.map(c=>c.id)});
 // Use one shared position, rather than leaving a sub-micron gap at a solved joint.
 const parents=new Map(),root=k=>{let r=k;while(parents.has(r))r=parents.get(r);return r;};for(const c of records.filter(c=>c.type==='coincident')){const a=root(key(c.first)),b=root(key(c.second));if(a!==b)parents.set(b,a);}const joints=new Map();for(const [k,node]of nodes){const r=root(k);if(!joints.has(r))joints.set(r,[]);joints.get(r).push(node);}for(const joint of joints.values()){if(joint.length<2)continue;const target=(joint.find(n=>n.fixed)||joint[0]).p.clone();for(const node of joint)node.p.copy(target);}
 const output=features.map(f=>{if(!involved.has(f.id))return f;const ps=solverVertices(f),world=ps.map((_,index)=>nodes.get(key({featureId:f.id,index})).p);for(const edge of constraintEdges(f))if(world[edge.vertices[0]].distanceTo(world[edge.vertices[1]])<.0001)throw Error('拘束によって線がつぶれます。関係する拘束を解除してください');return writeVertices(f,world);});
 for(const f of output)if(involved.has(f.id))checkShape(f);assertSketchConstraints(output);return output;
}
export function assertSketchConstraints(features){
 const {byId,records}=references(features,{activeOnly:true});if(!records.length)return;const nodes=new Map();for(const c of records)for(const ref of constraintRefs(c)){const f=byId.get(ref.featureId);for(const [index,p]of solverVertices(f).entries())nodes.set(key({featureId:f.id,index}),{p:worldPoint({...f,offset:planeCoordinates(f).offset},p)});}
 for(const c of records)if(equations(c,byId,nodes).some(e=>Math.abs(e.value)>EPS))throw Error('保存されたスケッチが「'+constraintNames[c.type]+'」拘束を満たしていません');
 for(const id of new Set(records.flatMap(c=>constraintRefs(c).map(r=>r.featureId))))checkShape(byId.get(id));
}
export function addSketchConstraint(features,type,first,second,options={}){
 if(['symmetric','slider'].includes(type))return addSketchMotionConstraint(features,type,first,second,options.axis);
 if(['midpoint','center'].includes(type))return applySketchMidpoint(features,first,second,type);
 if(type==='contact')return applySketchContact(features,first,second);
 const {byId,records}=references(features),f=byId.get(first?.featureId);if(!f||!constraintNames[type])throw Error('拘束する線・頂点を選択してください');const c={id:crypto.randomUUID(),type,first:copy(first),...(['equal','coincident','parallel','perpendicular','pointOnEdge','contact','midpoint','center'].includes(type)?{second:copy(second)}:{}),...(type==='pointOnEdge'?{parameter:options.parameter}:{}),...(type==='length'?{value:options.value}:{}),...(type==='fixed'?{position:worldPoint({...f,offset:planeCoordinates(f).offset},constraintControlPoints(f)?.[first.index]||[]).toArray()}:{})};validateConstraintData({...f,sketchConstraints:[c]});
 const existing=records.find(r=>r.type===type&&(key(r.first)===key(first)&&(!c.second||key(r.second)===key(c.second))||['equal','coincident','parallel','perpendicular','pointOnEdge','contact','midpoint','center'].includes(type)&&key(r.second)===key(first)&&key(r.first)===key(c.second)));if(existing&&existing.enabled!==false&&type!=='length')throw Error('同じ拘束は既に設定されています');if(existing){c.id=existing.id;if(existing.enabled===false&&type==='length')c.enabled=false;}
 let next=features.map(item=>item.id===first.featureId?{...item,sketchConstraints:existing?item.sketchConstraints.map(r=>r.id===existing.id?c:r):[...(item.sketchConstraints||[]),c]}:item),edgeVertices=constraintEdges(f)[first.index]?.vertices,locked=lockedConstraintVertices(features),anchor=edgeVertices?.find(index=>locked.has(key({featureId:f.id,index})))??edgeVertices?.[0],pins=vertexConstraint(type)?[first]:['equal','parallel','perpendicular'].includes(type)?edgeVertices?.map(index=>({featureId:f.id,index})):anchor===undefined?null:[{featureId:f.id,index:anchor}];if(!pins)throw Error('拘束する線を選択してください');if(['parallel','perpendicular'].includes(type)&&constraintIsEnabled(next,c))next=alignConstraintEdges(next,c);return solveSketchConstraints(next,{pins});
}
function alignConstraintEdges(features,c){
 const {byId}=references(features),f=byId.get(c.first.featureId),g=byId.get(c.second.featureId),a=constraintEdges(f)[c.first.index].vertices,b=constraintEdges(g)[c.second.index].vertices,world=(feature,index)=>worldPoint({...feature,offset:planeCoordinates(feature).offset},constraintVertices(feature)[index]),first=a.map(i=>world(f,i)),second=b.map(i=>world(g,i)),u=first[1].clone().sub(first[0]),v=second[1].clone().sub(second[0]),n=basisFor(f).n,angle=Math.atan2(new THREE.Vector3().crossVectors(u,v).dot(n),u.dot(v)),target=c.type==='parallel'?0:Math.PI/2,delta=((angle-target+Math.PI/2)%Math.PI+Math.PI)%Math.PI-Math.PI/2,locked=lockedConstraintVertices(features),fixed=b.findIndex(i=>locked.has(key({featureId:g.id,index:i}))),shared=second.findIndex(p=>first.some(q=>q.distanceTo(p)<EPS)),pivot=fixed>=0?second[fixed]:shared>=0?second[shared]:second[0].clone().add(second[1]).multiplyScalar(.5),q=new THREE.Quaternion().setFromAxisAngle(n,-delta),points=constraintVertices(g).map((_,i)=>world(g,i));
 for(const i of b)points[i].sub(pivot).applyQuaternion(q).add(pivot);return features.map(item=>item.id===g.id?writeVertices(g,points):item);
}
export function selectedConstraintEdges(features,selection){
 const byId=new Map(features.map(f=>[f.id,f]));return [...selection].flatMap(([id,indices])=>{const f=byId.get(id);return f&&!f.groupHidden?[...indices].map(index=>constraintEdges(f)[index]).filter(Boolean):[];});
}
export function applyDirectSketchConstraint(features,type,selection,options={}){
 if(!sketchConstraintsEnabled(features))throw Error('拘束をONにしてください');const entities=selectedConstraintEntities(features,selection),edges=['contact','midpoint','center'].includes(type)?entities:selectedConstraintEdges(features,selection),pair=['parallel','perpendicular','equal','contact','midpoint','center'].includes(type);if(!['horizontal','vertical','parallel','perpendicular','equal','contact','midpoint','center'].includes(type)||edges.length!==(pair?2:1))throw Error(pair?'直線の辺を2本選択してください':'直線の辺を1本選択してください');if(!['contact','midpoint','center'].includes(type)&&entities.some(e=>e.shape))throw Error('曲線・図形全体には接触を選択してください');const first={featureId:edges[0].featureId,index:edges[0].index,...(edges[0].whole?{whole:true}:{})},second=pair?{featureId:edges[1].featureId,index:edges[1].index,...(edges[1].whole?{whole:true}:{})}:undefined,existing=sketchConstraints(features).find(c=>c.enabled!==false&&c.type===type&&(sameContactRef(c.first,first)&&(!second||sameContactRef(c.second,second))||second&&sameContactRef(c.first,second)&&sameContactRef(c.second,first)));if(['midpoint','center'].includes(type))return applySketchMidpoint(features,first,second,type);if(type==='perpendicular'&&options.attachToReference)return applyAttachedRightAngle(features,first,second,existing);if(existing)return features;return addSketchConstraint(features,type,first,second);
}
const sameContactRef=(a,b)=>!!a&&!!b&&key(a)===key(b)&&!!a.whole===!!b.whole;
function upsertPointConnection(features,type,first,second,extra={}){
 const records=sketchConstraints(features),existing=records.find(c=>c.type===type&&(sameContactRef(c.first,first)&&sameContactRef(c.second,second)||type==='coincident'&&key(c.first)===key(second)&&key(c.second)===key(first))),c={id:existing?.id||crypto.randomUUID(),type,first:copy(existing&&type==='coincident'?existing.first:first),second:copy(existing&&type==='coincident'?existing.second:second),...extra};if(existing&&existing.enabled!==false&&Object.entries(extra).every(([key,value])=>existing[key]===value))return features;return features.map(f=>f.id===c.first.featureId?{...f,sketchConstraints:existing?f.sketchConstraints.map(item=>item.id===existing.id?c:item):[...(f.sketchConstraints||[]),c]}:f);
}
export function applyDirectSketchPointCoincidence(features,selection){
 if(!sketchConstraintsEnabled(features))throw Error('拘束をONにしてください');if(!Array.isArray(selection))throw Error('端点を2個以上選択してください');const refs=[...new Map(selection.map(ref=>[key(ref),ref])).values()];if(refs.length<2||refs.length>201)throw Error('端点を2〜201個選択してください');
 const [first,...others]=refs;let next=features;for(const second of others)next=upsertPointConnection(next,'coincident',first,second);references(next);const selected=new Set(refs.map(key)),pins=next.filter(f=>refs.some(ref=>ref.featureId===f.id)).flatMap(f=>constraintControlPoints(f).flatMap((_,index)=>selected.has(key({featureId:f.id,index}))?[]:[{featureId:f.id,index}]));pins.push(first);let output;try{output=solveSketchConstraints(next,{pins});}catch{output=solveSketchConstraints(next,{pins:[first]});}return JSON.stringify(output)===JSON.stringify(features)?features:output;
}
function applyAttachedRightAngle(features,first,second,existing){
 const f=features.find(f=>f.id===first.featureId),g=features.find(f=>f.id===second.featureId),refVertices=constraintEdges(f)[first.index].vertices,vertices=constraintEdges(g)[second.index].vertices,world=(feature,index)=>worldPoint({...feature,offset:planeCoordinates(feature).offset},constraintVertices(feature)[index]),a=world(f,refVertices[0]),u=world(f,refVertices[1]).sub(a),lengthSq=u.lengthSq();if(lengthSq<1e-12)throw Error('基準線が短すぎます');
 const candidates=vertices.map(index=>{const p=world(g,index),parameter=Math.max(0,Math.min(1,p.clone().sub(a).dot(u)/lengthSq)),point=a.clone().addScaledVector(u,parameter);return {index,parameter,point,distance:p.distanceTo(point)};}).sort((a,b)=>a.distance-b.distance),contact=candidates[0];let next=existing?features:addSketchConstraint(features,'perpendicular',first,second),moved=next.find(item=>item.id===g.id),points=constraintVertices(moved).map((_,i)=>world(moved,i)),delta=contact.point.clone().sub(points[contact.index]);for(const index of vertices)points[index].add(delta);next=next.map(item=>item.id===g.id?writeVertices(moved,points):item);next=upsertPointConnection(next,'pointOnEdge',{featureId:g.id,index:contact.index},first,{parameter:contact.parameter});const result=solveSketchConstraints(next,{pins:refVertices.map(index=>({featureId:f.id,index}))});return JSON.stringify(result)===JSON.stringify(features)?features:result;
}
// Translate edge 2 only along the in-plane normal of edge 1. Clip the
// projected interval first, so extensions of finite edges never count as contact.
function applySketchMidpoint(features,first,second,type='midpoint'){
 if(!sketchConstraintsEnabled(features))throw Error('拘束をONにしてください');const byId=new Map(features.map(f=>[f.id,f]));[first,second]=placementMidpointRefs(features,first,second,type);const existing=sketchConstraints(features).find(c=>c.type===type&&c.enabled!==false&&sameContactRef(c.first,first)&&sameContactRef(c.second,second));if(existing)return features;
 let next=upsertPointConnection(features,type,first,second);references(next);const f=byId.get(first.featureId),g=byId.get(second.featureId),nodes=new Map();for(const feature of [f,g])for(const [index,p]of solverVertices(feature).entries())nodes.set(key({featureId:feature.id,index}),{p:worldPoint({...feature,offset:planeCoordinates(feature).offset},p)});const delta=midpointLocation(first,byId,nodes).p.sub(midpointLocation(second,byId,nodes).p);if(f.id===g.id&&delta.length()>EPS)throw Error('同じ図形を自分自身の中点へ移動することはできません');const points=solverVertices(g).map((_,index)=>nodes.get(key({featureId:g.id,index})).p.clone().add(delta));next=next.map(item=>item.id===g.id?writeVertices(item,points):item);const pins=[...solverVertices(f).map((_,index)=>({featureId:f.id,index})),...solverVertices(g).map((_,index)=>({featureId:g.id,index}))];return solveSketchConstraints(next,{pins});
}
function applySketchContact(features,first,second){
 const objects=[first,second].map(ref=>features.find(f=>f.id===ref?.featureId));if(objects.some((f,i)=>contactNative(f)&&!constraintCircle(f)||!constraintCircle(f)&&[first,second][i]?.whole))return applyCurveContact(features,first,second);
 if([first,second].some(ref=>constraintCircle(features.find(f=>f.id===ref?.featureId))))return applyCircleContact(features,first,second);
 if(!sketchConstraintsEnabled(features))throw Error('拘束をONにしてください');
 let next=upsertPointConnection(features,'contact',first,second,{firstParameter:0,secondParameter:0});const {byId}=references(next),f=byId.get(first.featureId),g=byId.get(second.featureId),aIndices=constraintEdges(f)[first.index].vertices,bIndices=constraintEdges(g)[second.index].vertices,world=(feature,index)=>worldPoint({...feature,offset:planeCoordinates(feature).offset},constraintVertices(feature)[index]),a=world(f,aIndices[0]),u=world(f,aIndices[1]).sub(a),length=u.length();if(length<EPS)throw Error('基準線が短すぎます');u.divideScalar(length);const normal=new THREE.Vector3().crossVectors(basisFor(f).n,u).normalize(),p=world(g,bIndices[0]).sub(a),q=world(g,bIndices[1]).sub(a),x=p.dot(u),dx=q.dot(u)-x,y=p.dot(normal),dy=q.dot(normal)-y;
 let lo=0,hi=1;if(Math.abs(dx)<EPS){if(x< -EPS||x>length+EPS)throw Error('①に垂直な移動では線分同士が接触しません。②の位置を調整してください');}else{const t0=-x/dx,t1=(length-x)/dx;lo=Math.max(0,Math.min(t0,t1));hi=Math.min(1,Math.max(t0,t1));if(lo>hi+1e-12)throw Error('①に垂直な移動では線分同士が接触しません。②の位置を調整してください');lo=Math.min(lo,hi);}
 const t=Math.abs(dy)<EPS?(lo+hi)/2:Math.max(lo,Math.min(hi,-y/dy)),distance=y+dy*t,s=Math.max(0,Math.min(1,(x+dx*t)/length)),delta=normal.multiplyScalar(-distance);
 if(f.id===g.id&&Math.abs(distance)>EPS)throw Error('①を固定したまま②を移動できません');
 next=upsertPointConnection(features,'contact',first,second,{firstParameter:s,secondParameter:t});references(next);const points=constraintVertices(g).map((_,index)=>world(g,index));for(const point of points)point.add(delta);next=next.map(item=>item.id===g.id?writeVertices(item,points):item);
 // Contact is a rigid translation of the selected figure, even when only one
 // edge was clicked. Pin the complete reference and moved figures during placement.
 const pins=[...solverVertices(f).map((_,index)=>({featureId:f.id,index})),...solverVertices(g).map((_,index)=>({featureId:g.id,index}))],output=solveSketchConstraints(next,{pins});return JSON.stringify(output)===JSON.stringify(features)?features:output;
}
function applyCurveContact(features,first,second){
 if(!sketchConstraintsEnabled(features))throw Error('拘束をONにしてください');const initial={contactKind:'curves',firstCurve:{path:0,parameter:0},secondCurve:{path:0,parameter:0}},candidate=upsertPointConnection(features,'contact',first,second,initial),{byId}=references(candidate),f=byId.get(first.featureId),g=byId.get(second.featureId),a=contactCurves(f,first),b=contactCurves(g,second),straight=(object,ref)=>!contactNative(object)&&!ref.whole;
 let normalLine=null;if(straight(f,first)||straight(g,second)){const reverse=!straight(f,first),object=reverse?g:f,curve=(reverse?b:a)[0],start=curve.point(0),end=curve.point(1),n=new THREE.Vector3().crossVectors(basisFor(object).n,end.clone().sub(start).normalize());normalLine={a:start,b:end,n,reverse};}
 const placement=nearestCurveContact(a,b,{normalLine}),data={contactKind:'curves',firstCurve:placement.first,secondCurve:placement.second};let next=upsertPointConnection(features,'contact',first,second,data);const points=solverVertices(g).map(p=>worldPoint({...g,offset:planeCoordinates(g).offset},p)),moving=points.map((_,i)=>i);for(const index of moving)points[index].add(placement.delta);if(f.id===g.id&&placement.delta.length()>EPS)throw Error('同じ図形全体を自分自身へ接触させることはできません');next=next.map(item=>item.id===g.id?writeVertices(item,points):item);const fixed=solverVertices(f).map((_,i)=>i),pins=[...fixed.map(index=>({featureId:f.id,index})),...moving.map(index=>({featureId:g.id,index}))];return solveSketchConstraints(next,{pins});
}
function applyCircleContact(features,first,second){
 if(!sketchConstraintsEnabled(features))throw Error('拘束をONにしてください');const existing=sketchConstraints(features).find(c=>c.type==='contact'&&c.enabled!==false&&(key(c.first)===key(first)&&key(c.second)===key(second)||key(c.first)===key(second)&&key(c.second)===key(first)));if(existing)return features;
 const f=features.find(f=>f.id===first?.featureId),g=features.find(f=>f.id===second?.featureId),both=constraintCircle(f)&&constraintCircle(g),initial=both?{contactKind:'circle-circle',contactDirection:[1,0]}:{contactKind:'circle-line',lineParameter:0,contactAngle:0};references(upsertPointConnection(features,'contact',first,second,initial));
 const center=f=>new THREE.Vector3(f.x,f.y,f.z),world=(f,index)=>worldPoint({...f,offset:planeCoordinates(f).offset},solverVertices(f)[index]);let data,delta;
 if(both){const direction=center(g).sub(center(f)),length=direction.length();if(length<EPS)direction.copy(basisFor(f).u);else direction.divideScalar(length);const basis=basisFor(f);data={contactKind:'circle-circle',contactDirection:[direction.dot(basis.u),direction.dot(basis.v)]};delta=center(f).addScaledVector(direction,(f.diameter+g.diameter)/2).sub(center(g));}
 else{const circle=constraintCircle(f)?f:g,line=constraintCircle(f)?g:f,lineRef=constraintCircle(f)?second:first,indices=constraintEdges(line)[lineRef.index].vertices,a=world(line,indices[0]),u=world(line,indices[1]).sub(a),length=u.length();if(length<EPS)throw Error('基準線が短すぎます');u.divideScalar(length);const n=new THREE.Vector3().crossVectors(basisFor(line).n,u).normalize(),relative=center(circle).sub(a),x=relative.dot(u),y=relative.dot(n),radius=circle.diameter/2,along=Math.max(0,Math.min(length,x)),outside=x-along;
 if(Math.abs(outside)>radius+EPS)throw Error('線に垂直な移動では円と線分が接触しません。位置を調整してください');const height=Math.sqrt(Math.max(0,radius*radius-outside*outside)),targetY=y<0?-height:height;data={contactKind:'circle-line',lineParameter:along/length,contactAngle:Math.atan2(targetY,outside)};delta=n.multiplyScalar((targetY-y)*(constraintCircle(g)?1:-1));}
 let next=upsertPointConnection(features,'contact',first,second,data);const points=solverVertices(g).map((_,index)=>world(g,index)),moving=points.map((_,i)=>i);for(const index of moving)points[index].add(delta);next=next.map(item=>item.id===g.id?writeVertices(item,points):item);const fixed=solverVertices(f).map((_,i)=>i),pins=[...fixed.map(index=>({featureId:f.id,index})),...moving.map(index=>({featureId:g.id,index}))];return solveSketchConstraints(next,{pins});
}
function resumeSketchConstraints(before,next){
 const previous=new Map(sketchConstraints(before).map(c=>[c.id,c])),fixed=sketchConstraints(next).filter(c=>c.type==='fixed'&&constraintIsEnabled(next,c)&&!constraintIsEnabled(before,previous.get(c.id)||c));
 const restored=next.map(f=>{const locked=fixed.filter(c=>c.first.featureId===f.id);if(!locked.length)return f;const world=solverVertices(f).map(p=>worldPoint({...f,offset:planeCoordinates(f).offset},p));for(const c of locked)world[c.first.index]=new THREE.Vector3(...c.position);return writeVertices(f,world);});return solveSketchConstraints(restored);
}
export function setSketchConstraintsEnabled(features,enabled){
 if(typeof enabled!=='boolean')throw Error('拘束機能のON/OFFが不正です');references(features);return resumeSketchConstraints(features,features.map(f=>f.kind==='sketch'?{...f,sketchConstraintsEnabled:enabled}:f));
}
export function inheritSketchConstraintSwitch(next,before){
 if(!before.some(f=>f.kind==='sketch'))return next;const enabled=sketchConstraintsEnabled(before),previous=new Set(before.map(f=>f.id));return next.map(f=>f.kind==='sketch'&&(!previous.has(f.id)||!enabled&&f.sketchConstraintsEnabled===undefined)?{...f,sketchConstraintsEnabled:enabled}:f);
}
export function setSketchConstraintEnabled(features,ids,enabled){
 if(typeof enabled!=='boolean'||!Array.isArray(ids)||ids.some(id=>typeof id!=='string'))throw Error('拘束のON/OFFの指定が不正です');
 const {records}=references(features),targets=new Set(ids);if(ids.some(id=>!records.some(c=>c.id===id)))throw Error('切り替える拘束がありません');
 if(!records.some(c=>targets.has(c.id)&&(c.enabled!==false)!==enabled))return features;
 return resumeSketchConstraints(features,features.map(f=>f.sketchConstraints?.some(c=>targets.has(c.id))?{...f,sketchConstraints:f.sketchConstraints.map(c=>targets.has(c.id)?{...c,enabled}:c)}:f));
}
export function removeSketchConstraint(features,id){return features.map(f=>f.sketchConstraints?.some(c=>c.id===id)?{...f,sketchConstraints:f.sketchConstraints.filter(c=>c.id!==id)}:f);}
export function moveConstraintVertex(features,ref,uv,{relax=false}={}){
 const f=features.find(f=>f.id===ref.featureId),ps=constraintControlPoints(f);if(f?.sketchMirrorLink?.enabled)throw Error('ミラー追従がONのコピーです。追従をOFFにすると直接移動できます');if(!ps?.[ref.index]||!uv.every(n=>Number.isFinite(n)&&Math.abs(n)<=10000))throw Error('端点の座標は−10000〜10000 mmで入力してください');if(lockedConstraintVertices(features).has(key(ref))&&Math.hypot(...uv.map((v,i)=>v-ps[ref.index][i]))>EPS)throw Error('位置固定された頂点は移動できません。位置固定を解除してください');let point=worldPoint({...f,offset:planeCoordinates(f).offset},uv);for(const c of sketchConstraints(features).filter(c=>c.type==='slider'&&constraintIsEnabled(features,c)&&key(c.first)===key(ref))){const rail=features.find(f=>f.id===c.second.featureId),ends=constraintEdges(rail)[c.second.index].vertices.map(i=>worldPoint({...rail,offset:planeCoordinates(rail).offset},constraintVertices(rail)[i])),u=ends[1].clone().sub(ends[0]);point=ends[0].clone().addScaledVector(u,Math.max(0,Math.min(1,point.clone().sub(ends[0]).dot(u)/u.lengthSq())));}
 const world=ps.map(p=>worldPoint({...f,offset:planeCoordinates(f).offset},p));world[ref.index]=point;const next=features.map(item=>item===f?writeVertices(f,world):item);try{return solveSketchConstraints(next,{before:features,pins:ps.map((_,index)=>({featureId:f.id,index}))});}catch(error){try{return solveSketchConstraints(next,{before:features,pins:[ref]});}catch(strictError){if(!relax)throw strictError;const projected=solveSketchConstraints(next,{before:features,freeDrivers:[ref]}),point=constraintControlPoints(projected.find(item=>item.id===ref.featureId))[ref.index];for(const candidate of [[point[0],uv[1]],[uv[0],point[1]]]){try{return moveConstraintVertex(features,ref,candidate);}catch{}}return projected;}}
}
export function lockedConstraintVertices(features){const records=sketchConstraints(features).filter(c=>constraintIsEnabled(features,c)),locked=new Set(records.filter(c=>c.type==='fixed').map(c=>key(c.first)));for(let i=0;i<=records.length;i++){let changed=false;for(const c of records.filter(c=>c.type==='coincident')){const a=key(c.first),b=key(c.second);if(locked.has(a)&&!locked.has(b)){locked.add(b);changed=true;}if(locked.has(b)&&!locked.has(a)){locked.add(a);changed=true;}}if(!changed)break;}return locked;}
export function earliestSketchChange(before,next){let first=next.length;const prior=new Map(before.map(f=>[f.id,f]));for(const [i,f]of next.entries()){if(f.kind!=='sketch')continue;const old=prior.get(f.id);if(!old||JSON.stringify(sketchPoints(f))!==JSON.stringify(sketchPoints(old))||JSON.stringify([f.plane,f.frame,planeCoordinates(f).offset])!==JSON.stringify([old.plane,old.frame,planeCoordinates(old).offset]))first=Math.min(first,i);}return first;}
export function reconcileSketchConstraints(next,before,{topology=false}={}){
 const previous=new Map(before.map(f=>[f.id,f])),ids=new Set(next.map(f=>f.id)),changed=new Set(before.filter(f=>solverVertices(f)&&(!ids.has(f.id)||topology&&solverVertices(next.find(n=>n.id===f.id))?.length!==solverVertices(f).length)).map(f=>f.id));
 const result=next.map(f=>{if(!f.sketchConstraints)return f;const constraints=f.sketchConstraints.filter(c=>{if(c.first?.featureId!==f.id&&!previous.has(f.id))return false;return constraintRefs(c).every(r=>!changed.has(r.featureId));});return constraints.length===f.sketchConstraints.length?f:{...f,sketchConstraints:constraints};});return reconcileSketchMirrorLinks(result,before);
}

// first/second are point references for symmetry. For a slider, first is the
// moving point (or circle center), and second is the finite rail edge.
export function addSketchMotionConstraint(features,type,first,second,axis){
 if(!['symmetric','slider'].includes(type))throw Error('拘束の種類が不正です');if(!sketchConstraintsEnabled(features))throw Error('拘束をONにしてください');
 const clean=r=>r&&({featureId:r.featureId,index:r.index}),c={id:crypto.randomUUID(),type,first:clean(first),second:clean(second),...(type==='symmetric'?{axis:clean(axis)}:{})},existing=sketchConstraints(features).find(r=>r.type===type&&key(r.first)===key(c.first)&&key(r.second)===key(c.second)&&(type!=='symmetric'||key(r.axis)===key(c.axis)));
 if(existing?.enabled!==false&&existing)return features;if(existing)c.id=existing.id;
 const next=features.map(f=>f.id===c.first?.featureId?{...f,sketchConstraints:existing?f.sketchConstraints.map(r=>r.id===existing.id?c:r):[...(f.sketchConstraints||[]),c]}:f);
 if(!next.some(f=>f.sketchConstraints?.some(r=>r.id===c.id)))throw Error('対象の点を選択してください');references(next);
 const rail=type==='symmetric'?c.axis:c.second,pins=constraintEdges(next.find(f=>f.id===rail.featureId))[rail.index].vertices.map(index=>({featureId:rail.featureId,index}));if(type==='symmetric')pins.push(c.first);
 return solveSketchConstraints(next,{pins});
}
