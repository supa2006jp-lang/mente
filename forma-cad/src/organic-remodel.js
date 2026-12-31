import {paintSeams} from './organic-paint-seams.js';
import {fitStamps} from './organic-fit-stamps.js';
import {proxyImprints} from './organic-imprint.js';
import {Box3,DoubleSide,Ray,Triangle,Vector3} from 'three';
import {distanceSource,sampleOrganic} from './organic-volume.js';
import {mirroredForm,pairedField} from './organic-clay-forms.js';
import {planeOf} from './organic-shapes.js';
import {sculptTree} from './sculpt-surface.js';

// A new volume can change topology. Carry the deformation of the old skin
// onto nearby new samples, without pulling a new appendage back into the body.
function carryRest(mesh,base,rest){
 if(rest===base.vertices)return mesh.vertices;
 const tree=sculptTree(base),index=tree.geometry.index.array,v=base.vertices;
 const t=new Triangle(),p=new Vector3(),w=new Vector3(),result=[...mesh.vertices],hit={};
 for(let i=0;i<result.length;i+=3){
  p.fromArray(result,i);
  if(!tree.closestPointToPoint(p,hit,0,mesh.pitch*1.25))continue;
  const j=hit.faceIndex*3,a=3*index[j],b=3*index[j+1],c=3*index[j+2];
  t.a.fromArray(v,a);t.b.fromArray(v,b);t.c.fromArray(v,c);
  if(!t.getBarycoord(hit.point,w))continue;
  const f=Math.min(1,1.25-hit.distance/mesh.pitch);
  for(let k=0;k<3;k++)result[i+k]+=f*(w.x*(rest[a+k]-v[a+k])+w.y*(rest[b+k]-v[b+k])+w.z*(rest[c+k]-v[c+k]));
 }
 return result;
}

// A narrow through tool can fall between two grid samples. An apparently
// successful solid with a closed bore is more misleading than a rejected
// stamp. Check just the final bore (a later operation may deliberately plug it).
function checkBore(mesh,tool,guarded){
 const p=new Vector3().fromArray(tool.path[0]),axis=new Vector3().fromArray(tool.path[0],3).normalize();
 const ray=new Ray(p,axis),tree=sculptTree(mesh);
 const box=tree.getBoundingBox(new Box3());
 const distance=box.getSize(new Vector3()).length()+box.getCenter(new Vector3()).distanceTo(p)+1;
 p.addScaledVector(axis,-distance);
 if(tree.raycastFirst(ray,DoubleSide))throw Error(guarded?
  '穴が裏まで抜けません。保護範囲や穴の大きさを確認してください。':
  '穴が裏まで抜けません。穴を広げるか、細かさを上げてください。');
}

export function addClayForms(base,rest,s,run,guards,progress,colors){
 const source=distanceSource(base);
 try{
  const forms=run.map(f=>pairedField(s,f,source.bounds));
  const info={forms,guards,
   rounded:!guards.length&&run.every(f=>f.blend>0&&['sphere','line','pillow'].includes(f.form)),
   mirrorPlane:run.some(f=>f.mirror)?planeOf(s):null,path:[],ellipsoids:[],tracks:[],blend:0,sourceBlend:0,
   floor:s.floorZ??null,flatFeet:s.flatFeet,quality:s.detail||'normal'};
  let mesh=proxyImprints(base,run,guards,s)||sampleOrganic(info,[source],{},progress);
  if(mesh.pitch&&!guards.length&&run.some(f=>['ellipsoid','capsule','roundBox','cone','hemisphere'].includes(f.form)||f.widths))
   mesh=fitStamps(mesh,base,source.tree,forms,run,s);
  const last=run.at(-1);
  if(last.through){
   checkBore(mesh,last,guards.length);
   if(last.mirror)checkBore(mesh,mirroredForm(s,last),guards.length);
  }
  const painted=mesh.pitch&&paintSeams(mesh,colors?{...base,colors}:base,source.tree,forms,run,guards);
  if(painted)mesh=painted.mesh;
  return {mesh,rest:carryRest(mesh,base,rest),inks:painted?.inks};
 }finally{source.dispose();}
}
