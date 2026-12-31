import {kitCore} from './organic-mounts.js';
import {keyTrials} from './organic-key-trial.js';
import {kitPlan} from './organic-kit-plan.js';
import {splitKit,flatBack} from './organic-kit-cad.js';
import {productPlan,cutBox} from './organic-products.js';
import {hardware,samplePiece,orientedProof} from './organic-product-cad.js';
import {pedestalPlan} from './organic-pedestal.js';
import {mountBase} from './organic-pedestal-cad.js';
import {jointTrials} from './organic-articulation.js';
import {gapPlan} from './organic-clearance.js';
import {gapPreview,cutGaps} from './organic-gap-cut.js';
import {articulationPlan} from './organic-articulation-plan.js';
import {arrangePrint,packingOptions} from './organic-packing.js';
import {splitRegions} from './organic-split.js';
import {finishedRegions,inks} from './organic-regions.js';
import {detectMachining} from './organic-recognize.js';
import {preserveMachining} from './organic-preserve.js';
import {splitKeyed} from './organic-surface-tools.js';
import {jointPlan} from './organic-joints.js';
import {splitFigure} from './organic-assembly.js';
import * as R from 'replicad';
import {validCadShape} from './cad-shape-check.js';
import {organicSurface} from './organic-field.js';
import {finishHold} from './organic-grasp-cad.js';
import {organicProfile,numberIn,series} from './organic-profile.js';
import {cadMesh} from './cad-mesh.js';

function solidFromSurface(mesh){
 const faces=[];let solid;
 try{
  for(let i=0;i<mesh.triangles.length;i+=3)
   faces.push(R.makePolygon(mesh.triangles.slice(i,i+3).map(v=>mesh.vertices.slice(v*3,v*3+3))));
  solid=R.makeSolid(faces);
  if(!validCadShape(solid)||!(R.measureVolume(solid)>1e-5))throw Error('閉じた立体になりません。中心線と直径を見直してください。');
  const result=solid;solid=null;return result;
 }finally{solid?.delete();for(const f of faces)f.delete();}
}
function bounds(shape){
 const b=shape.boundingBox;
 try{return b.bounds;}finally{b.delete();}
}
function requireBody(bodies,id){
 const shape=bodies.get(id);
 if(!shape)throw Error('対象の部品を選び直してください。');
 return shape;
}
function copies(bodies,s,emit){
 const shape=requireBody(bodies,s.target),[lo,hi]=bounds(shape);
 const gap=numberIn(s.gap,0,1000,'間隔'),sizes=series(s.sizes,1,1000,12,'倍率（%）');
 let left=hi[0]+gap;
 const rows=sizes.map((size,i)=>{
  const k=size/100,width=(hi[0]-lo[0])*k;
  if(Math.max(...hi.map((v,j)=>(v-lo[j])*k))>10000||left+width>50000)throw Error('倍率または間隔を小さくしてください。');
  const copy=shape.clone().scale(k,lo).translate([left-lo[0],0,0]);
  left+=width+gap;
  const id=s.id+'-copy-'+i;
  try{emit(id,copy,s.target);}finally{copy.delete();}
  return {id,label:size+'%',size:hi.map((v,j)=>(v-lo[j])*k)};
 });
 return {rows};
}
function fits(s,emit){
 const diameter=numberIn(s.diameter,1,100,'ピン寸法'),depth=numberIn(s.depth,1,150,'差し込み長さ');
 if(!Array.isArray(s.origin)||s.origin.length!==3)throw Error('原点を指定してください。');
 const [ox,oy,z]=s.origin.map(v=>numberIn(v,-10000,10000,'原点'));
 const play=series(s.clearances,-.25,3,8,'片側すきま');
 const width=diameter+2*Math.max(0,...play)+6,r=diameter/2;
 const rows=play.map((gap,i)=>{
  const x=ox+i*(width+4),y=oy+width+4,d=width/2;
  const shaft=(a,b,c,h)=>s.square?R.makeBox([x-a,b-a,c],[x+a,b+a,c+h]):R.makeCylinder(a,h,[x,b,c]);
  const flange=R.makeCylinder(d,2,[x,oy,z]);
  const post=shaft(r,oy,z+1.8,depth+.2);
  const blank=R.makeBox([x-d,y-d,z],[x+d,y+d,z+depth+2.35]);
  const tool=shaft(r+gap,y,z+2,depth+.7);
  const pin=s.id+'-pin-'+i,hole=s.id+'-hole-'+i;
  let plug,socket;
  try{
   plug=flange.fuse(post);socket=blank.cut(tool);
   emit(pin,plug);emit(hole,socket);
  }finally{for(const obj of [plug,socket,flange,post,blank,tool])obj?.delete();}
  return {id:hole,pin,label:'片側 '+gap+' mm',gap,hole:diameter+2*gap};
 });
 return {rows};
}
// A reprint starts from the already checked B-reps, not a second sampled
// figure. Arrange just those sources, keeping mesh precision until STL export.
function reprintKit(bodies,s,emit){
 const {pieces}=s;
 if(!Array.isArray(pieces)||!pieces.length||pieces.length>100||new Set(pieces.map(p=>p.source)).size!==pieces.length)
  throw Error('再印刷する部品を選び直してください。');
 const info={partNames:[],sectionTitles:{}};
 arrangePrint({kit:{layout:'color'}},info,emit,send=>{
  for(const [i,p] of pieces.entries()){
   const {normal:n,color,name,source}=p;
   if(typeof name!=='string'||!name||typeof color!=='string'||!/^#[0-9a-f]{6}$/i.test(color)||
     n&&(!Array.isArray(n)||n.length!==3||!n.every(Number.isFinite)||Math.abs(Math.hypot(...n)-1)>1e-5))
    throw Error('印刷する部品の色と向きを確認してください。');
   const id=s.id+'-print-'+i,section='replacement-'+i;
   info.partNames.push({id,name,section,source});info.sectionTitles[section]=name;
   let shape=requireBody(bodies,source).clone();
   try{
    if(n)shape=flatBack(shape,n);
    send(id,shape,undefined,color);
   }finally{shape.delete();}
  }
 });
 return info;
}
export function makeOrganic(bodies,s,emit,progress,preview=false){
 if(s.mode==='kitPrint')return reprintKit(bodies,s,emit);
 if(s.mode==='fit')return s.keyTrial?keyTrials(s,emit):s.ballTrial?jointTrials(s,emit,progress):fits(s,emit);
 if(s.mode==='sizes')return copies(bodies,s,emit);
 if(!['merge','shape'].includes(s.mode))throw Error('有機造形の操作を選んでください。');
 const mesh=organicSurface(preview?s:kitCore(s),id=>cadMesh(requireBody(bodies,id),{tolerance:.04,angularTolerance:.14}),progress);
 const gaps=gapPlan(s);
 const colorCells=s.monochrome?[]:finishedRegions(s,preview,mesh.inkMotion);
 const info={...(mesh.relief?{relief:mesh.relief}:{}),...(preview&&mesh.inkMotion?{inkMotion:mesh.inkMotion}:{}),pitch:mesh.pitch,faces:mesh.triangles.length/3,...(mesh.direct?{direct:true}:{}),...(mesh.finish?{finish:mesh.finish}:{})};
 if(s.tailStand)info.tripod=organicProfile(s).tripod;
 if(s.kit)info.kit=kitPlan(s,mesh.inkMotion,mesh);
 if(s.grasp)info.grasp=organicProfile(s).grasp;
 if(s.joint){
  const plan=jointPlan(s,mesh),failure=plan.find(p=>p.error);
  info.keyFits=!failure;
  if(failure){
   info.keyError='B4 '+failure.order+'　'+failure.error;
   if(!preview)throw Error(info.keyError);
  }
 }
 if(s.articulations!=null){
  try{info.articulations=articulationPlan(s,mesh);}
  catch(e){if(!preview)throw e;info.jointError=e.message;}
 }
 if(s.printPack)packingOptions(s);
 if(s.pedestal)info.pedestal=pedestalPlan(s,mesh);
 if(s.fittings)info.fittings=productPlan(s,mesh,info.pedestal);
 if(s.proofPiece){
  info.proof=cutBox(s,mesh,info.pedestal);
  if(s.proofPiece==='feet'){
   const a=info.pedestal;
   info.proof.bottom=a.mode==='fused'?a.z:a.floor;
   info.proof.lo[2]=Math.min(a.z-1,info.proof.lo[2]);
   if(s.fullProofBase){
    info.proof.lo[0]=Math.min(a.x-a.rx-1,info.proof.lo[0]);info.proof.hi[0]=Math.max(a.x+a.rx+1,info.proof.hi[0]);
    info.proof.lo[1]=Math.min(a.y-a.ry-1,info.proof.lo[1]);info.proof.hi[1]=Math.max(a.y+a.ry+1,info.proof.hi[1]);
   }else{
    delete a.writing;
    if(a.mode==='removable'){
     const [dx,dy,dz]=a.offset;
     info.proof.base={kind:'feet',lo:[info.proof.lo[0]+dx,info.proof.lo[1]+dy,a.z+dz-1],
      hi:[info.proof.hi[0]+dx,info.proof.hi[1]+dy,a.floor+a.pinH+dz+1]};
    }
   }
  }
 }
 if(preview)return {...info,mesh:gapPreview(mesh,gaps)};
 if(mesh.colors&&!colorCells.length&&!s.kit&&!s.printPack)info.paintedMesh=mesh;
 progress?.({stage:'接続と面の向きを検査してソリッドに変換しています'});
 const source=s.targets?.length===1&&requireBody(bodies,s.targets[0]);
 const original=mesh.direct&&!mesh.relief&&!s.surface?.some(layer=>!layer.hidden);
 const base=original?source.clone():solidFromSurface(mesh);
 let protectedBody,separated,mounted,decorated,held,proof,proofPlan;
 try{
  if(source&&!original&&s.guards?.length){
   progress?.({stage:'保護した元の加工面を復元しています'});
   protectedBody=preserveMachining(source,base,s.guards);
   info.protected=s.guards.length;
  }
  if(gaps.length){
   progress?.({stage:'指定幅ですき間を作り、根元の接続を検査しています'});
   separated=cutGaps(protectedBody||base,gaps);
  }
  let originalBody=separated||protectedBody||base;
  if(info.fittings){
   progress?.({stage:'リングと磁石穴を加工しています'});
   decorated=hardware(originalBody,info.fittings);originalBody=decorated;
  }
  if(info.pedestal){
   progress?.({stage:'台座と足裏の接続を作っています'});
   mounted=mountBase(originalBody,info.pedestal);
  }
  let body=mounted?.body||originalBody;
  if(info.grasp){
   progress?.({stage:'抱える部品を避けて両手の内側を仕上げています'});
   held=finishHold(body,info.grasp);body=held;
  }
  if(info.proof){
   proofPlan={...info.proof};
   proof=samplePiece(body,proofPlan);body=proof;
  }
  function produce(send){
   if(info.proof){
    const take=(id,part,...args)=>{
     const oriented=orientedProof(part,proofPlan);
     try{send(id,oriented,...args);}finally{oriented.delete();}
    };
    // Single-colour STL uses the unpartitioned proof. Preserve the user's
    // relief setting; forcing monochrome here would also emboss the eyes.
    if(!s.proofSingle&&colorCells.length)Object.assign(info,splitRegions(body,s,colorCells,take,progress,true));
    else take(s.id,body);
   }else if(info.kit)Object.assign(info,splitKit(body,s,info.kit,send,progress));
   else if(s.articulations?.length||s.joint&&(s.printPack||s.joint.more?.length||colorCells.length))Object.assign(info,splitFigure(body,s,colorCells,send,progress));
   else if(s.joint)Object.assign(info,splitKeyed(body,s,send,progress));
   else if(colorCells.length)Object.assign(info,splitRegions(body,s,colorCells,send,progress));
   else send(s.id,body);
   if(mounted?.base&&!s.kit?.faceSet){
    const id=s.id+'-stand';
    if(info.proof?.base){
     const crop=samplePiece(mounted.base,info.proof.base);
     try{send(id,crop);}finally{crop.delete();}
    }else send(id,mounted.base,undefined,s.kit?(s.inks||inks)[0]:undefined);
    if(s.kit)(info.sectionTitles??={})['kit-base']='着脱式台座';
    (info.partNames??=[{id:s.id,name:'本体'}]).push({id,name:'着脱式台座',...(s.kit?{section:'kit-base'}:{})});
   }
  }
  const place=info.grasp&&!info.proof?(id,shape,...args)=>{
   const moved=shape.clone().translate(info.grasp.delta);
   try{emit(id,moved,...args);}finally{moved.delete();}
  }:emit;
  if(s.printPack||s.kit&&s.kit.layout!=='assembled')arrangePrint(s,info,emit,produce);else produce(place);
 }finally{proof?.delete();held?.delete();decorated?.delete();mounted?.base?.delete();mounted?.body?.delete();separated?.delete();protectedBody?.delete();base.delete();}
 return info;
}
export function previewOrganic(bodies,s,progress,features=[]){
 if(s.guardHit){
  const target=s.targets?.length===1&&s.targets[0];
  if(!target)throw Error('自動認識は元の部品1個を選んでから使います。');
  const hints=features.filter(f=>!f.suppressed&&f.spec?.type==='thread'&&f.spec.target===target).map(f=>f.spec);
  return {outputs:[],info:{guard:detectMachining(requireBody(bodies,target),s.guardHit,s.guardMargin,hints)}};
 }
 const outputs=[];
 const {mesh,...info}=makeOrganic(bodies,s,(id,shape)=>outputs.push({id,...cadMesh(shape)}),progress,true);
 if(mesh)outputs.push({id:s.id,...mesh});
 return {outputs,info};
}
