import {canWalk,walk} from './organic-quadruped.js';
import {fourPoses} from './organic-posture.js';
import {massProperties} from './organic-analysis.js';
import {canDress,canRemodel,setOption} from './organic-wardrobe.js';
import {poseAvailable,quickPose} from './organic-quick-pose.js';
import {fitPreview} from './organic-size-lock.js';
import {organicSurface} from './organic-field.js';

export function supportMetric(mesh,angle=45){
 if(!(angle>=25&&angle<=75))throw Error('傾斜角度は25〜75°にしてください。');
 const mass=massProperties(mesh),v=mesh.vertices,t=mesh.triangles;
 const limit=-Math.sin(angle*Math.PI/180);
 let area=0;const warning=[];
 // Count the horizontal projection of overhanging triangles, excluding
 // the bed. This is a direction-sensitive indicator, not slicer volume.
 for(let j=0;j<t.length;j+=3){
  const a=t[j]*3,b=t[j+1]*3,c=t[j+2]*3;
  if(Math.max(v[a+2],v[b+2],v[c+2])<=mass.z+.025)continue;
  const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],p=v[c+1]-v[a+1],q=v[c+2]-v[a+2];
  const nz=x*p-y*u;
  if(nz<limit*Math.hypot(y*q-z*p,z*u-x*q,nz)){
   area-=nz/2;warning.push(j);
  }
 }
 return {area,margin:mass.margin,warning};
}
export function poseChoices(s){
 if(!canRemodel(s)||!canDress(s)&&s.figureGuide!=='stance')return [];
 const list=[['current','今の姿勢']];
 if(s.quad){
  if(canWalk(s))for(const [id,[name]] of Object.entries(fourPoses))if(id!==s.quad.name&&id!=='upright')list.push(['walk-'+id,name]);
  return list;
 }
 if(canDress(s)){
  const a=s.outfit||{};
  if(a.rest!=='lower')list.push(['lower','腕を下げる']);
  if(a.rest!=='tuck')list.push(['tuck','体に寄せる']);
  if(a.rest&&a.rest!=='keep')list.push(['keep','腕・尾を戻す']);
  if(a.rest!=='sweep'&&(a.tail&&a.tail!=='bob'||!a.tail&&s.animal==='cat'))list.push(['sweep','尾を下げる']);
 }
 if(poseAvailable(s)){
  if(s.quickPose?.name!=='sit')list.push(['sit','座る']);
  if(s.quickPose)list.push(['stand','元の姿勢']);
  if(!canDress(s))list.push(['walk','歩く']);
 }
 return list;
}
export function choosePose(s,k){
 if(!poseChoices(s).some(r=>r[0]===k))throw Error('今の形で姿勢を比較し直してください。');
 if(k==='current')return;
 if(k.startsWith('walk-'))return walk(s,k.slice(5));
 if(['stand','sit','walk'].includes(k)){
  if(s.outfit?.rest)setOption(s,'rest','keep');
  quickPose(s,k);
 }else setOption(s,'rest',k);
}
export async function comparePoses(spec,mesh,angle=45,active=()=>true,report=()=>{},calculate){
 const list=poseChoices(spec),out=[];
 const preview=calculate||(async s=>({outputs:[organicSurface(s)]}));
 for(const [id,name] of list){
  if(!active())return [];
  try{
   const s=structuredClone(spec);
   let m=mesh;
   if(id!=='current'){
    choosePose(s,id);
    const result=await fitPreview(s,await preview(s),preview,active);
    if(!active())return [];
    if(result.error>.05)throw Error('指定した仕上がり寸法を保てません。');
    m=result.data.outputs[0];
   }
   out.push({id,name,mesh:m,...supportMetric(m,angle)});
  }catch(e){out.push({id,name,error:e.message});}
  if(!active())return [];
  report(out.length,list.length);
  await new Promise(done=>setTimeout(done,0));
 }
 const best=out.filter(r=>!r.error&&r.margin!=null&&r.margin>=0).sort((a,b)=>a.area-b.area)[0];
 if(best)best.best=true;
 return out;
}
