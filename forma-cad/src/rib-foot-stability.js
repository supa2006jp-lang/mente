import * as R from 'replicad';
import {supportAssessment} from './rib-support-polygon.js';
export function bedContactPoints(shape){const result=[],faces=shape.faces;try{for(const face of faces){const box=face.boundingBox;let bounds;try{bounds=box.bounds;}finally{box.delete();}if(Math.abs(bounds[0][2])>1e-5||Math.abs(bounds[1][2])>1e-5)continue;const mesh=face.mesh({tolerance:.12,angularTolerance:.3});for(let i=0;i<mesh.vertices.length;i+=3)result.push([mesh.vertices[i],mesh.vertices[i+1]]);}}finally{faces.forEach(f=>f.delete());}return result;}
export function footStability(aid,sources,p){
 if(!sources?.length)return {known:false,note:'支持する部品の重心を取得できないため、接地幅から判断します。'};
 try{const shapes=[aid,...sources],points=shapes.flatMap(bedContactPoints),sum=[0,0,0];let mass=0;
  for(const shape of shapes){const properties=R.measureShapeVolumeProperties(shape);try{const v=Math.abs(properties.volume),c=properties.centerOfMass;if(!Number.isFinite(v)||!c.every(Number.isFinite))throw Error('重心未確認');mass+=v;for(let i=0;i<3;i++)sum[i]+=c[i]*v;}finally{properties.delete();}}
  if(mass<1e-6)throw Error('重心未確認');const center=sum.map(v=>v/mass),desired=Math.min(p.footExtensionLength,Math.max(p.rib.footWidth,center[2]*.15));return {...supportAssessment(points,center,desired),points,method:'planar-contact-hull-volume-centroid',note:'本体とリブを均一密度と仮定した目安です。インフィル、接着力、印刷中の揺れは含みません。'};
 }catch{return {known:false,note:'重心・接地形状を取得できないため、接地幅から判断します。'};}
}
