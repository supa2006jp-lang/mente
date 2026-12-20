import {extraFitting,checkExtraFitting,otherBore,matingWarning} from './hole-fittings.js';
import {Box3} from 'three';
import {basisFor} from './frames.js';
import {axisHits,entryDiameter,mm,seatDepth} from './hole-layout.js';
import {capBoltSize} from './cap-bolt.js';
import {countersinkSize,countersinkSizes} from './countersink.js';
import {allThreadPullSpec} from './thread-pull-spec.js';

// Metric coarse pitch and reference socket head diameter in mm.
// https://www.khkgears.co.jp/gear_technology/gear_reference/khk493/
// https://jp.misumi-ec.com/media/tech/2524/
export const boltSizes={
 'M1.6':[.35,3],M2:[.4,3.8],'M2.5':[.45,4.5],M3:[.5,5.5],'M3.5':[.6,6],
 M4:[.7,7],M5:[.8,8.5],M6:[1,10],M8:[1.25,13],M10:[1.5,16],M12:[1.75,18],
 M14:[2,21],M16:[2,24],M18:[2.5,27],M20:[2.5,30],M22:[2.5,33],
 M24:[3,36],M27:[3,40],M30:[3.5,45]
};

export const matchedBolt=f=>capBoltSize(f)||countersinkSize(f);
export function applyAllowances(f,shaft,seat){
 if(![shaft,seat].every(n=>Number.isFinite(n)&&Math.abs(n)<=5))throw Error('印刷補正は直径で±5 mm以内にしてください');
 const size=matchedBolt(f),actual={...f};
 if(!f.countersink&&!f.counterbore)seat=0;
 if(!shaft&&!seat)return actual;
 actual.diameter=Number((f.diameter+shaft).toFixed(9));
 if(f.countersink)actual.countersinkDiameter=Number((f.countersinkDiameter+seat).toFixed(9));
 if(f.counterbore)actual.counterboreDiameter=Number((f.counterboreDiameter+seat).toFixed(9));
 actual.holeAllowance={shaft,seat,...(size?{size}:{})};
 return actual;
}

export function insertDimensions({outer,length,fit,extra}){
 if(![outer,length,fit,extra].every(Number.isFinite)||outer<.1||length<.1||extra<0||outer-fit<.1||length+extra>10000)
  throw Error('インサートの外径・長さ・しめしろ・底の余裕を確認してください');
 return {diameter:mm(outer-fit),depth:mm(length+extra)};
}

function rangeFor(mesh,point,n){
 const hits=axisHits(mesh.geometry,point,n);
 const i=hits.findIndex(hit=>hit.facing>0);
 if(i<0)return;
 const end=hits.slice(i+1).find(hit=>hit.facing<0);
 if(!end)return;
 return {start:hits[i].depth,end:end.depth,parallel:hits[i].facing>.999999};
}
export function findPartner(placement,meshes,selected=''){
 const {point,bodyId,face}=placement,{n}=basisFor(face);
 const candidates=[];
 for(const [id,mesh] of meshes){
  if(id===bodyId||mesh.visible===false)continue;
  const range=rangeFor(mesh,point,n);
  if(range)candidates.push({...range,id});
 }
 candidates.sort((a,b)=>a.start-b.start);
 const mate=selected?candidates.find(m=>m.id===selected):candidates[0];
 if(!mate)throw Error('穴の延長上に相手部品がありません。重なる位置と部品の表示を確認してください');
 if(mate.start>candidates[0].start+.001)throw Error('手前に別の部品があります。最初に当たる相手部品を選んでください');
 if(!selected&&candidates.length>1&&Math.abs(candidates[1].start-mate.start)<.001)
  throw Error('相手部品が重なっています。加工する部品を指定してください');
 if(!mate.parallel)throw Error('相手部品の入口には穴の軸に垂直な平面が必要です');
 return {...mate,thickness:mate.end-mate.start,point:point.clone().addScaledVector(n,-mate.start)};
}

export function boltDimensions(f,size){
 if(!Object.hasOwn(boltSizes,size))throw Error('ボルトの呼び径を選んでください');
 const d=Number(size.slice(1)),[pitch,cap]=boltSizes[size];
 const flat=!!f.countersink;
 // Countersunk preview uses the reference seat envelope, at 90 degrees.
 const head=flat?(countersinkSizes[size]?.[1]??2*d):cap;
 const height=flat?(head-d)/2:d;
 const seat=seatDepth(f);
 const recess=flat?(entryDiameter(f)-head)/(2*Math.tan(f.countersinkAngle*Math.PI/360)):
  (f.counterbore&&entryDiameter(f)>=head?seat:0)-height;
 return {size,d,pitch,head,height,flat,recess,base:recess+height};
}

export function planPartner(placement,f,meshes,bolt,opts){
 if(f.holeInsert||f.holeSlot||f.holePrint?.type==='tear')throw Error('相手ねじは丸い通し穴に使用してください');
 if(!f.throughAll)throw Error('相手部品も加工するには軸穴を貫通させてください');
 const mate=findPartner(placement,meshes,opts.body);
 const exits=axisHits(meshes.get(placement.bodyId)?.geometry,placement.point,basisFor(f).n).filter(h=>h.facing<0);
 if(!exits.length||mate.start<exits.at(-1).depth-.015)throw Error('2つの部品が重なっています。位置を確認してください');
 const {size,d,pitch}=bolt;
 if(f.diameter<d-1e-6)throw Error(size+'のボルトが通りません。軸穴径を広げてください');
 if(opts.kind&&opts.kind!=='thread'){
  const parts=extraFitting(f,bolt,opts,mate,insertDimensions);
  checkExtraFitting(placement,meshes.get(mate.id),mate,parts);
  return {...mate,...parts};
 }
 const clearance=opts.clearance??Math.min(.1,mm(pitch*.14));
 if(!Number.isFinite(clearance)||clearance<.001||clearance>pitch*.4)
  throw Error('自動プルの逃がし量を0.001〜'+mm(pitch*.4)+' mmで指定してください');
 const h=mate.thickness;
 const length=opts.depth??Math.min(1.5*d,h);
 if(!Number.isFinite(length)||length<pitch||length>h+.0005||length/pitch>100)
  throw Error('相手のねじ深さは'+pitch+'〜'+mm(Math.min(h,pitch*100))+' mmの範囲で指定してください');
 const through=length>=h-.0005;
 const {u,v,n}=basisFor(f),mesh=meshes.get(mate.id);
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,r=d/2+clearance+.05;
  const p=placement.point.clone().addScaledVector(u,r*Math.cos(a)).addScaledVector(v,r*Math.sin(a));
  const span=rangeFor(mesh,p,n);
  if(!span||Math.abs(span.start-mate.start)>.001||span.end<mate.start+length-.001)
   throw Error('相手部品にねじを囲む材料が足りません。中心位置やねじ深さを変えてください');
 }
 const under=bolt.flat?bolt.recess:bolt.base;
 const grip=mate.start-under;
 const suggested=mm(grip+length-Math.min(pitch,length*.2));
 return {...mate,kind:'thread',radius:d/2+clearance,clearance,length:through?h:length,through,grip,suggested};
}

// Use the same two native operations as drilling and then applying "ねじ".
// The intermediate bore and thread can be inspected and replayed individually.
export function partnerOperations(f,bolt,mate,uuid=()=>crypto.randomUUID()){
 if(mate.kind&&mate.kind!=='thread')return {bore:otherBore(f,bolt,mate,uuid())};
 const {d,pitch,size}=bolt,{u,n}=basisFor(f);
 const p=mate.point,designation=size+' × '+pitch;
 const bore={id:uuid(),kind:'extrusion',hole:true,name:'相手穴 '+size,operation:'cut',target:mate.id,
  mode:'solid',profile:'circle',plane:f.plane,frame:f.frame,x:p.x,y:p.y,z:p.z,
  diameter:d,depth:-mate.length-(mate.through ? .01 : 0),taperAngle:0};
 // A through thread stops at the first exit even in a hollow part.
 const surfacePoint=p.clone().addScaledVector(n,-mate.length/2).addScaledVector(u,d/2).toArray();
 const spec=allThreadPullSpec({type:'thread',id:uuid(),target:mate.id,surfacePoint,pitch,
  fullLength:true,length:mate.length,offset:0,leftHand:false,modeled:true,
  profile:'metric60',threadVersion:2,designation},-mate.clearance);
 return {bore,spec,name:'相手めねじ '+designation+' 自動プル'};
}

// Probe the axis and concentric rings. A near miss on the axis can
// still jam a cap against a neighbouring wall. This is a clearance
// warning for the visible bolt envelope, not a full solid intersection.
function obstruction(placement,meshes,mate,bolt,end){
 const {point,bodyId,face}=placement,{n,u,v}=basisFor(face);
 const {recess,base,head,d,flat}=bolt;
 const from=point.clone().addScaledVector(n,-recess),to=point.clone().addScaledVector(n,-end);
 const bounds=new Box3().setFromPoints([from,to]).expandByScalar(Math.max(head,d)/2);
 for(const [id,mesh] of meshes){
  if(mesh.visible===false||id===bodyId||id===mate?.id)continue;
  const geometry=mesh.geometry;
  if(!geometry?.attributes?.position)continue;
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  if(!bounds.intersectsBox(geometry.boundingBox))continue;
  for(const radius of [0,d*.49,(head+d)*.25,head*.49]){
   const limit=radius<=d/2?end:flat?recess+head/2-radius:base;
   if(limit<=recess)continue;
   const count=radius===0?1:12;
   for(let i=0;i<count;i++){
    const a=2*Math.PI*i/count;
    const probe=from.clone().addScaledVector(u,radius*Math.cos(a)).addScaledVector(v,radius*Math.sin(a));
    const hit=axisHits(geometry,probe,n).find(h=>h.depth>.0001||h.facing>0);
    if(!hit)continue;
    const depth=hit.facing<0?recess:recess+hit.depth;
    if(depth<limit-.001)return depth<base-.001?'頭が別の部品に当たります':'軸の延長上に別の部品があります';
   }
  }
 }
}

export function boltFit(f,bolt,length,analysis,mate,placement,meshes){
 if(!Number.isFinite(length)||length<.1||length>10000)throw Error('ボルトの長さを0.1〜10000 mmで指定してください');
 const {recess,base,d,head,flat}=bolt,end=length+(flat?recess:base);
 const warnings=[];
 if(f.diameter<d-.0001)warnings.push('軸が穴より太い');
 if(f.counterbore&&head>entryDiameter(f)+.0001)warnings.push('頭が座ぐりに入りません');
 if(flat&&Math.abs(f.countersinkAngle-90)>.001)warnings.push('皿角度が参考の90°と異なります');
 if(head<=f.diameter)warnings.push('頭が穴を通り抜けます');
 if(recess<-.0001&&seatDepth(f)>0)warnings.push('頭が '+mm(-recess)+' mm 出ます');
 const through=f.throughAll||f.holeThrough;
 if(!through&&end>Math.abs(f.depth)+.001)warnings.push('穴の底に当たります');
 if(through&&!mate&&Number.isFinite(analysis.thickness)){
  const protrusion=end-analysis.thickness;
  if(protrusion<-.001)warnings.push('部品の裏面まで届きません');
  if(protrusion>.001)warnings.push('裏面から '+mm(protrusion)+' mm 出ます');
 }
 if(mate){
  const warning=matingWarning(mate,end);
  if(warning)warnings.push(warning);
 }
 if(end<base+.001)warnings.push('頭より全長が短くなっています');
 if(placement&&meshes){
  const clash=obstruction(placement,meshes,mate,bolt,end);
  if(clash)warnings.push(clash);
 }
 if(analysis.wall<(head-entryDiameter(f))/2-.001)warnings.push('頭が面の端から出ます');
 return {end,length,warnings};
}
