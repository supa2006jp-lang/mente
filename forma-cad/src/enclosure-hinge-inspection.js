import * as R from 'replicad';
import * as THREE from 'three';
const v=a=>new THREE.Vector3(...a);
function cylinder(face){const owned=[],keep=o=>(owned.push(o),o);try{const s=keep(face.surface),c=keep(s.wrapped.Cylinder()),p=keep(c.Location()),a=keep(c.Axis()),d=keep(a.Direction()),axis=[d.X(),d.Y(),d.Z()],origin=[p.X(),p.Y(),p.Z()],bounds=face.UVBounds;return {radius:c.Radius(),origin,axis,a:v(origin).addScaledVector(v(axis),bounds.vMin).toArray(),b:v(origin).addScaledVector(v(axis),bounds.vMax).toArray(),sweep:bounds.uMax-bounds.uMin};}finally{owned.reverse().forEach(o=>o.delete());}}
function currentAxis(shape,radius){
 if(!shape)throw Error('本体と蓋の両方が必要です');const faces=shape.faces;let candidates;
 try{candidates=faces.filter(face=>face.geomType==='CYLINDRE').map(cylinder).filter(c=>Math.abs(c.radius-radius)<1e-6&&c.sweep>Math.PI*2-1e-5).sort((a,b)=>v(b.b).distanceTo(v(b.a))-v(a.b).distanceTo(v(a.a)));}finally{faces.forEach(f=>f.delete());}
 const first=candidates[0];if(!first)throw Error('ヒンジの芯・穴を検出できません。加工で消えた場合は確認できません');
 const axis=v(first.axis).normalize(),origin=v(first.origin),distance=p=>{const delta=v(p).sub(origin);return delta.addScaledVector(axis,-delta.dot(axis)).length();};
 if(candidates.some(c=>Math.abs(v(c.axis).dot(axis))<.999999||distance(c.origin)>1e-5))throw Error('候補となる円筒が複数の軸にあります。軸を一意に確認できません');
 const levels=candidates.flatMap(c=>[c.a,c.b].map(p=>v(p).sub(origin).dot(axis))),a=origin.clone().addScaledVector(axis,Math.min(...levels)),b=origin.clone().addScaledVector(axis,Math.max(...levels));return {a:a.toArray(),b:b.toArray(),point:a.clone().add(b).multiplyScalar(.5).toArray(),direction:axis.toArray(),radius};
}
export function inspectEnclosureHinge(bodies,pair){
 if(!Array.isArray(pair.targets)||pair.targets.length!==2||pair.targets[0]===pair.targets[1]||!Number.isFinite(pair.thickness)||pair.thickness<=0||!Number.isFinite(pair.hardwareScale)||pair.hardwareScale<1||pair.hardwareScale>2||!Number.isFinite(pair.radialGap)||pair.radialGap<.2||pair.radialGap>3)throw Error('囲みBOXのヒンジ設定を確認してください');
 const radius=Math.max(1,pair.thickness*.55)*pair.hardwareScale,body=currentAxis(bodies.get(pair.targets[0]),radius),lid=currentAxis(bodies.get(pair.targets[1]),radius+pair.radialGap),axis=v(body.direction),delta=v(lid.point).sub(v(body.point)),axialShift=Math.abs(delta.dot(axis)),radialShift=delta.clone().addScaledVector(axis,-delta.dot(axis)).length(),angle=Math.acos(Math.min(1,Math.abs(axis.dot(v(lid.direction)))))*180/Math.PI;
 return {body,lid,radialShift,axialShift,angle,aligned:radialShift<1e-5&&axialShift<1e-5&&angle<1e-4};
}
