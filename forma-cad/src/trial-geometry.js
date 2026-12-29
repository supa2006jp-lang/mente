// Run on the CAD worker. The output describes a review, never a history edit.
import * as R from 'replicad';
import {cadMesh} from './cad-mesh.js';
import {serializeCadShape} from './cad-serialization.js';

const volumeEpsilon=1e-7;
export function solidBounds(s){
 const b=s.boundingBox;
 try{return b.bounds;}finally{b.delete();}
}
function volume(s){
 const value=Math.abs(R.measureVolume(s));
 if(!Number.isFinite(value))throw Error('体積を確認できません。');
 return value;
}
function visiblePiece(shape,id,layer,precise=false){
 const {vertices,triangles}=cadMesh(shape,precise?{tolerance:.012,angularTolerance:.09}:undefined);
 if(!vertices.length||!triangles.length)throw Error('表示できる面がありません。');
 return {id,layer,vertices:new Float64Array(vertices),triangles:new Uint32Array(triangles)};
}
function separate([a,b],[c,d],gap=0){
 return a.some((x,i)=>x>d[i]+gap||c[i]>b[i]+gap);
}
function sub(a,b,id,layer){
 const d=a.cut(b);
 try{
  const v=volume(d);
  return v>volumeEpsilon?{v,mesh:visiblePiece(d,id,layer)}:{v:0};
 }finally{d.delete();}
}
export function modelReview(before,after,progress,sameSource=()=>false){
 const rows=[],parts=[];
 const ids=[...new Set([...after.keys(),...before.keys()])];
 for(const [i,id] of ids.entries()){
  progress?.({stage:'新旧の形状を比較しています',current:i+1,total:ids.length});
  const a=before.get(id),b=after.get(id);
  const row={id,state:'same',gain:0,loss:0};rows.push(row);
  if(!a||!b){
   row.state=a?'removed':'added';
   row[a?'loss':'gain']=volume(a||b);
   parts.push(visiblePiece(a||b,id,row.state));continue;
  }
  const reference=visiblePiece(b,id,'context');parts.push(reference);
  if(sameSource(a,b))continue;
  try{
   // Equal bounding boxes or equal volumes do not prove that two holes
   // have the same center. Compare the two independent solid differences.
   const beforeVol=volume(a),afterVol=volume(b);
   if(separate(solidBounds(a),solidBounds(b))){
    row.state='changed';row.gain=afterVol;row.loss=beforeVol;
    reference.layer='added';parts.push(visiblePiece(a,id,'removed'));continue;
   }
   const gain=sub(b,a,id,'added'),loss=sub(a,b,id,'removed');
   if(Math.abs(beforeVol-loss.v+gain.v-afterVol)>Math.max(.00001,afterVol*1e-7))throw Error('差分の体積を検証できません。');
   row.gain=gain.v;row.loss=loss.v;
   if(gain.v||loss.v)row.state='changed';
   if(gain.mesh)parts.push(gain.mesh);
   if(loss.mesh)parts.push(loss.mesh);
  }catch(error){
   row.state='unknown';row.reason=String(error.message||error).slice(0,200);
   reference.layer='unknown';
  }
 }
 return {rows,parts};
}

function mating(a,b){
 const distance=R.measureDistanceBetween(a,b);
 if(!Number.isFinite(distance))throw Error('すき間を計測できません。');
 if(distance>1e-5)return {distance,overlap:0};
 const common=a.intersect(b);
 try{return {distance,overlap:volume(common)};}finally{common.delete();}
}
// Compare the selected new parts against retained physical parts, in the
// assembly coordinate system. Never infer a fit from a missing neighbour.
export function mixedFit(before,after,{targets,partners,matches=[],gapMin=0,gapMax=1},progress){
 if(!Array.isArray(targets)||!Array.isArray(partners)||!targets.length||!partners.length||
   targets.some(id=>!after.has(id))||partners.some(id=>!before.has(id))||
   ![gapMin,gapMax].every(v=>Number.isFinite(v)&&v>=0&&v<=1000)||gapMin>gapMax)
  throw Error('交換する部品・残す旧部品・許容するすき間を確認してください。');
 const replaced=new Map(matches);
 for(const id of targets)if(!replaced.has(id)&&before.has(id))replaced.set(id,id);
 if(partners.some(id=>[...replaced.values()].includes(id)))throw Error('交換する部品の旧版は相手から外してください。');
 const rows=[],parts=[],newBoxes=new Map(),oldBoxes=new Map();
 const colors=['current','retained'];
 for(const [j,[ids,model,boxes]] of [[targets,after,newBoxes],[partners,before,oldBoxes]].entries()){
  for(const id of ids){
   const s=model.get(id);boxes.set(id,solidBounds(s));parts.push(visiblePiece(s,id,colors[j]));
  }
 }
 let far=0;
 for(const id of targets){
  const a=after.get(id),old=before.get(replaced.get(id));
  let count=0;
  for(const other of partners){
   const b=before.get(other);
   if(partners.length>1&&separate(newBoxes.get(id),oldBoxes.get(other),Math.max(gapMax,2))&&
      (!old||separate(solidBounds(old),oldBoxes.get(other),Math.max(gapMax,2)))){
    far++;continue;
   }
   progress?.({stage:'旧部品との干渉とすき間を確認中',current:rows.length+1,total:targets.length*partners.length});
   const row={id,other,state:'unknown'};rows.push(row);count++;
   try{
    const result=mating(a,b);
    Object.assign(row,result);
    row.state=row.overlap>volumeEpsilon?'collision':row.distance<gapMin-1e-6?'tight':row.distance>gapMax+1e-6?'loose':'within';
    if(row.state==='collision'){
     const overlap=a.intersect(b);
     try{parts.push(visiblePiece(overlap,id,'removed'));}finally{overlap.delete();}
    }
   }catch(e){row.state='unknown';row.reason=String(e.message||e).slice(0,170);}
   if(old)try{row.before=mating(old,b);}catch{row.previousUnknown=true;}
  }
  if(!count)rows.push({id,state:'far'});
 }
 return {rows,parts,far};
}

export function cutSamples(bodies,{targets,center,size},progress){
 const valid=a=>Array.isArray(a)&&a.length===3&&a.every(n=>Number.isFinite(n)&&Math.abs(n)<=100000);
 if(!valid(center)||!valid(size)||size.some(n=>n<.1||n>10000)||
    !Array.isArray(targets)||!targets.length||targets.some(id=>!bodies.has(id))||new Set(targets).size!==targets.length)
  throw Error('対象と切り出す箱の中心・幅・奥行・高さを確認してください。');
 const limits=[-1,1].map(sign=>center.map((x,k)=>x+sign*size[k]/2));
 const tool=R.makeBox(...limits);
 const parts=[],skipped=[];
 try{
  for(const [i,id] of targets.entries()){
   progress?.({stage:'元の部品から試験片を切り出しています',current:i+1,total:targets.length});
   const original=bodies.get(id);
   if(separate(solidBounds(original),limits)){skipped.push(id);continue;}
   const cut=original.intersect(tool);
   try{
    if(!(volume(cut)>volumeEpsilon)){skipped.push(id);continue;}
    const solids=cut.solids;
    try{
     if(!solids.length)throw Error('切り出した形状が立体になっていません。');
     for(const [j,shape] of solids.entries()){
      if(volume(shape)<=volumeEpsilon)continue;
      const part=visiblePiece(shape,id+'-sample-'+j,'sample',true);
      parts.push({...part,source:id,index:j,brep:serializeCadShape(shape)});
     }
    }finally{solids.forEach(s=>s.delete());}
   }finally{cut.delete();}
  }
 }finally{tool.delete();}
 if(!parts.length)throw Error('箱の中に部品がありません。モデル上で切り出す場所をクリックしてください。');
 return {parts,skipped,limits};
}

export function trialOperation(features,spec,onProgress,{build,sameSource}){
 const current=build(features);
 let before;
 try{
  if(spec.type==='trialSample')return cutSamples(current,spec,onProgress);
  if(spec.type==='trialParts')return {parts:[...current].filter(([id])=>!spec.targets||spec.targets.includes(id)).map(([id,shape])=>visiblePiece(shape,id,'part',!!spec.precise))};
  if(!Array.isArray(spec.previous))throw Error('比較する版がありません。');
  before=build(spec.previous);
  return spec.type==='trialReview'?modelReview(before,current,onProgress,sameSource):mixedFit(before,current,spec,onProgress);
 }finally{
  current.forEach(s=>s.delete());
  before?.forEach(s=>s.delete());
 }
}
