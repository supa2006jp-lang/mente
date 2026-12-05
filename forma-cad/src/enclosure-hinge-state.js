import * as THREE from 'three';
export function enclosureHingePairs(features,available){
 return features.filter(f=>f.kind==='cadop'&&f.spec?.type==='enclose'&&f.spec.hinge).flatMap(f=>{
  const targets=f.outputs?.slice(0,2).map(o=>o.id)||[];
  return targets.length===2&&targets.every(id=>available.has(id))?[{id:f.id,name:f.name||'囲みBOX',targets,thickness:f.spec.thickness,hardwareScale:f.spec.hardwareScale??1,radialGap:f.spec.hingeRadialGap}]:[];
 });
}
export function enclosureGroupGrounding(placement,geometries){
 const rotation=new THREE.Quaternion().setFromEuler(new THREE.Euler(...placement.rotation.map(x=>x*Math.PI/180),'ZYX')),pivot=new THREE.Vector3(...placement.pivot);let bottom=Infinity;
 for(const geometry of geometries){const position=geometry.attributes.position;for(let i=0;i<position.count;i++)bottom=Math.min(bottom,new THREE.Vector3().fromBufferAttribute(position,i).sub(pivot).applyQuaternion(rotation).add(pivot).z);}
 if(!Number.isFinite(bottom))throw Error('本体と蓋の形状を確認してください');
 return {...placement,z:-bottom};
}
export function enclosureAngleValue(value,free=false){if(!Number.isFinite(value))throw Error('蓋の角度を確認してください');value=Math.max(0,Math.min(180,value));const nearest=[0,90,180].find(angle=>Math.abs(angle-value)<=3);return !free&&nearest!==undefined?nearest:value;}
export function enclosureAngleMatrix(frame,from,to){
 const axis=new THREE.Vector3().setComponent(frame.axisIndex,1),side=new THREE.Vector3().setComponent(frame.sideAxis,frame.side),handed=axis.clone().cross(side).getComponent(frame.normal);
 if(Math.abs(handed)!==1||!frame.point?.every(Number.isFinite))throw Error('ヒンジ軸を確認してください');
 return new THREE.Matrix4().makeTranslation(...frame.point).multiply(new THREE.Matrix4().makeRotationAxis(axis,-(to-from)*handed*Math.PI/180)).multiply(new THREE.Matrix4().makeTranslation(...frame.point.map(x=>-x)));
}
// Track the generated hinge frame through saved rigid moves. Shape edits keep
// its coordinate frame; unknown placement operations must not reuse old axes.
export function enclosureHingePose(features,feature){
 const frame=feature.analysis?.hingeFrame;if(!frame)return null;const ids=feature.outputs.slice(0,2).map(o=>o.id),matrices=ids.map(()=>new THREE.Matrix4()),start=features.indexOf(feature);
 if(start<0)return null;
 for(const operation of features.slice(start+1)){const result=operation.cadResult||(operation.kind==='cadop'?operation:null),spec=operation.spec;for(const [index,id] of ids.entries()){
  if(!result?.outputs?.some(o=>o.id===id))continue;
  if(spec?.type==='move'){
   if(spec.reverseCopy)return null;
   const rotation=spec.rotation??(spec.axis==='X'?[spec.angle,0,0]:spec.axis==='Y'?[0,spec.angle,0]:[0,0,spec.angle]),translation=[spec.x??0,spec.y??0,spec.z??0],pivot=spec.pivot??[0,0,0];
   if(rotation.length!==3||![...rotation,...translation,...pivot].every(Number.isFinite))return null;
   const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation.map(x=>x*Math.PI/180),'ZYX')),matrix=new THREE.Matrix4().makeTranslation(...translation).multiply(new THREE.Matrix4().makeTranslation(...pivot)).multiply(new THREE.Matrix4().makeRotationFromQuaternion(q)).multiply(new THREE.Matrix4().makeTranslation(...pivot.map(x=>-x)));
   matrices[index].premultiply(matrix);
  }else if(!['extrusion','fillet','chamfer','shell','pull','join','trimSurface','printSupport','honeycomb','thread','imageRelief','svgWrap'].includes(spec?.type??(operation.kind==='extrusion'?'extrusion':null)))return null;
 }}
 const direction=new THREE.Vector3().setComponent(frame.axisIndex,1),normal=new THREE.Vector3().setComponent(frame.normal,1),side=new THREE.Vector3().setComponent(frame.sideAxis,frame.side),handed=direction.clone().cross(side).dot(normal),lidNormal=normal.clone().applyAxisAngle(direction,-feature.spec.hingeAngle*handed*Math.PI/180);
 const frames=matrices.map(matrix=>({point:new THREE.Vector3(...frame.point).applyMatrix4(matrix).toArray(),a:new THREE.Vector3(...frame.a).applyMatrix4(matrix).toArray(),b:new THREE.Vector3(...frame.b).applyMatrix4(matrix).toArray(),direction:direction.clone().transformDirection(matrix).toArray()}));
 return {frames,matrices,normalVector:normal.transformDirection(matrices[0]).toArray(),sideVector:side.transformDirection(matrices[0]).toArray(),lidNormal:lidNormal.transformDirection(matrices[1]).toArray()};
}
