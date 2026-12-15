import {layoutRidge} from './snap-lid-layout.js';
import {entrySettings} from './snap-lid-entry.js';
import {addPlayPads,keepFrontRidge} from './snap-lid-pads.js';
import {checkRidgeFit,resolveRidge} from './snap-lid-ridge.js';
import {snapLidOpeningSettings,cutSnapLidOpenings,snapLidSides} from './snap-lid-opening.js';
import {snapLidFilletSettings,roundSnapProfile,filletSnapEnd,filletSnapOutside} from './snap-lid-fillet.js';
import * as R from 'replicad';
import {snapLidDividerSettings,makeSnapLidDivider,roundSnapCompartmentProfiles} from './snap-lid-divider.js';
const fail='上下が同じ輪郭で、XY平面で接する2つのボディを選択してください';
const tuple=v=>{try{return v.toTuple();}finally{v.delete();}};
export function snapBounds(shape){const box=shape.boundingBox;try{return box.bounds;}finally{box.delete();}}
function cap(shape,z){const faces=shape.faces;try{const found=faces.filter(f=>f.geomType==='PLANE'&&Math.abs(tuple(f.center)[2]-z)<1e-5&&Math.abs(tuple(f.normalAt())[2])>.999999).sort((a,b)=>R.measureArea(b)-R.measureArea(a))[0];if(!found)throw Error(fail);return R.makeFace(found.clone().outerWire());}finally{faces.forEach(f=>f.delete());}}
function extrude(face,height){const v=new R.Vector([0,0,height]);try{return R.basicFaceExtrusion(face,v);}finally{v.delete();}}
export function validateSnapSolid(shape,label){const check=new (R.getOC().BRepCheck_Analyzer)(shape.wrapped,true,false),solids=shape.solids;try{if(!check.IsValid()||solids.length!==1||!(R.measureVolume(shape)>1e-7))throw Error(label+'を有効なソリッドにできません。壁厚や差し込み寸法を変更してください');}finally{check.delete();solids.forEach(s=>s.delete());}}
function roundBead(ring,peak,tip,hold){
 if(!tip)return ring;
 const edges=ring.edges;
 try{
  // Select the perimeter before clipping into separate face/corner patches.
  // The two root edges and the groove in the lid must stay sharp.
  const crest=edges.filter(e=>[0,.5,1].every(t=>Math.abs(tuple(e.pointAt(t))[2]-peak)<1e-5));
  if(!crest.length)throw Error();
  return hold(ring.fillet(tip.radius,f=>f.inList(crest)));
 }catch(e){
  if(e instanceof WebAssembly.RuntimeError)throw e;
  throw Error('この輪郭の山先を丸められません。山先のRを小さくしてください。');
 }finally{edges.forEach(e=>e.delete());}
}
export function snapLidInfo(lower,upper){if(!lower||!upper||lower===upper)throw Error(fail);const a=snapBounds(lower),b=snapBounds(upper),seam=a[1][2];if(Math.abs(seam-b[0][2])>1e-5||a[1][2]<=a[0][2]||b[1][2]<=b[0][2])throw Error(fail);let bottom,top,tool,other,common;try{bottom=cap(lower,seam);top=cap(upper,seam);tool=extrude(bottom,.1);other=extrude(top,.1);common=tool.intersect(other);const volume=R.measureVolume(common);if(Math.abs(volume-R.measureVolume(tool))>1e-5||Math.abs(volume-R.measureVolume(other))>1e-5)throw Error(fail);return {seam,lowerMin:a[0][2],upperMax:b[1][2],bodyHeight:seam-a[0][2],lidHeight:b[1][2]-seam,bounds:a};}finally{bottom?.delete();top?.delete();tool?.delete();other?.delete();common?.delete();}}

// Both lid commands use the same shoulder, neck, retaining bead and groove.
// In the hinge frame the mating faces have already been separated. Bridge
// that gap with the neck and measure insertion from the actual lid mouth.
export function snapLidTools(lower,upper,p,hold,gap=0,bedLimit=null){
  p=resolveRidge(p);
  let info;
  try{info=snapLidInfo(lower,upper);}catch(error){
   if(gap&&error.message===fail)throw Error('被せ蓋には、平らな接触面の輪郭が一致する本体とふたを選んでください。');
   throw error;
  }
  const {seam,bodyHeight,lidHeight}=info;
  for(const key of ['bodyWall','lidWall','floor','insertion','clearance','ridge'])if(!Number.isFinite(p[key])||p[key]<=0)throw Error('壁厚・差し込み・すき間・山高さは0より大きい数値で指定してください');
  if(p.bodyWall<1.2||p.lidWall<1.2||p.floor<1.2||p.insertion<2||p.clearance>1)throw Error('0.6 mmノズル用に壁厚と底厚は1.2 mm以上、差し込みは2 mm以上、すき間は1 mm以下にしてください');
  const fit=checkRidgeFit(p);
  const neckOffset=p.lidWall+p.clearance,neckWall=p.bodyWall-neckOffset;
  if(neckWall<1.2-1e-6)throw Error('差し込み部分の肉厚が不足します。本体壁厚を「蓋壁厚＋すき間＋1.2 mm」以上にしてください');
  if(bodyHeight<=p.floor+1||lidHeight<=p.floor+p.insertion+p.clearance)throw Error('本体や蓋の高さが足りません。底厚・差し込み高さを小さくしてください');
  const entry=entrySettings(p,fit,gap>0);
  const face=hold(cap(lower,seam)),area=R.measureArea(face),fillet=snapLidFilletSettings(p,info,face);
  const opening=snapLidOpeningSettings(face,p,fillet,info),divider=snapLidDividerSettings(face,p,info);
  if(divider&&fillet.innerRadius){fillet.innerRadius=Math.min(fillet.innerRadius,divider.compartmentWidth/4,divider.span/4);fillet.innerEndRadius=Math.min(fillet.innerEndRadius,fillet.innerRadius);}
  if(divider){divider.filletRadius=fillet.innerRadius;divider.bottomFilletRadius=fillet.innerEndRadius;}
  const dividerTool=divider?hold(makeSnapLidDivider(divider)):null;
  function sharpInset(distance){if(Math.abs(distance)<1e-9)return face.clone();for(const sign of [-1,1]){let w,f;try{w=face.clone().outerWire().offset2D(sign*distance,'intersection');f=R.makeFace(w);const a=R.measureArea(f);if(a>1e-6&&a<area){w.delete();return f;}}catch{}w?.delete();f?.delete();}throw Error('この輪郭では内側の空間を作れません。壁厚を小さくしてください');}
  const inset=sharpInset;
  function prism(offset,z,height,endZ=null,bodyInner=false,partition=false){
   let f=hold(inset(offset)),profiles;
   if(partition&&dividerTool&&fillet.innerRadius)profiles=roundSnapCompartmentProfiles(f,dividerTool,fillet.innerRadius,divider.compartments).map(hold);
   else{if(bodyInner&&fillet.innerRadius)f=hold(roundSnapProfile(f,fillet.innerRadius));profiles=[f];}
   const parts=profiles.map(profile=>{
    const positioned=hold(hold(extrude(profile,height)).translate([0,0,z-seam]));
    if(!bodyInner||endZ===null||!fillet.innerEndRadius)return positioned;
    const rounded=filletSnapEnd(positioned,endZ,fillet.innerEndRadius);fillet.innerEdges+=rounded.edges;return hold(rounded.shape);
   });
   return parts.length===1?parts[0]:hold(R.makeCompound(parts.map(part=>part.clone())).asShape3D());
  }
  function taper(sections){const wires=sections.map(([z,offset])=>hold(hold(hold(inset(offset)).translate([0,0,z-seam])).outerWire()));return hold(R.loft(wires,{ruled:true}));}
  const cavity=prism(p.bodyWall,info.lowerMin+p.floor,bodyHeight-p.floor+p.insertion+1,info.lowerMin+p.floor,true,true);
  const hollowTool=dividerTool?hold(cavity.cut(dividerTool)):cavity;
  const mouth=seam+gap;
  const tip=mouth+p.insertion;
  const neckOuter=entry.body?taper([[seam-.02,neckOffset],[tip-entry.body,neckOffset],[tip,neckOffset+entry.body]]):
   prism(neckOffset,seam-.02,p.insertion+gap+.02);
  const neckInner=prism(p.bodyWall,seam-.1,p.insertion+gap+.2,null,true,true),neckHollowTool=dividerTool?hold(neckInner.cut(dividerTool)):neckInner,neck=hold(neckOuter.cut(neckHollowTool));
  const peak=mouth+p.insertion*.5,half=Math.max(fit.top,fit.bottom),ridgeOuter=taper([[peak-fit.bottom,neckOffset],[peak,neckOffset-p.ridge],[peak+fit.top,neckOffset]]),ridgeInner=prism(p.bodyWall,peak-fit.bottom-.1,fit.width+.2,null,true,true),ridge=roundBead(hold(ridgeOuter.cut(ridgeInner)),peak,fit.tip,hold);
  const contour=hold(inset(neckOffset));
  const placed=layoutRidge(ridge,contour,p,peak,fit,hold);
  if(placed.layout)entry.layout=placed.layout;
  const pads=entry.pad?addPlayPads(neck,contour,neckOffset,seam-.02,mouth,entry.pad,bedLimit,taper,hold):neck;
  const front=p.frontRidge?keepFrontRidge(ridge,neckOuter,peak,half,hold):null;
  if(front)entry.ridgeEnd=front.until;
  const neckRidge=hold(pads.fuse(front?.trimmed??placed.shape));
  const lidCavity=entry.lid?taper([[mouth-.1,p.lidWall-entry.lid-.1],[mouth+entry.lid,p.lidWall],[mouth+lidHeight-p.floor,p.lidWall]]):
   prism(p.lidWall,mouth-.1,lidHeight-p.floor+.1);
  const grooveOuter=taper([[peak-fit.grooveBottom,p.lidWall],[peak,p.lidWall-fit.grooveDepth],[peak+fit.grooveTop,p.lidWall]]);
  // An optional hinge relief must follow the actual mouth contour,
  // including polygon corners and any recess already cut in the rim.
  const mouthTool=depth=>prism(p.lidWall-depth,mouth-.1,p.insertion+.1);
  // Local hinge corrections reuse the exact neck and lid profiles.
  function bevel(index,c){
   if(index)return taper([[mouth-.05,p.lidWall-c-.05],[mouth+c,p.lidWall]]);
   const outer=prism(neckOffset-.06,tip-c,c+.05);
   const inside=taper([[tip-c,neckOffset],[tip+.05,neckOffset+c+.05]]);
   return hold(outer.cut(inside));
  }
  return {info,face,fillet,opening,divider,neckWall,fit,entry,hollowTool,neckRidge,lidCavity,grooveOuter,mouthTool,bevel};
}

export function makeSnapLid(lower,upper,p){
 if(!['print','assembled'].includes(p.pose))throw Error('配置を選択してください');
 const objects=[],hold=o=>(objects.push(o),o);
 try{
  const {info,face,fillet,opening,divider,neckWall,fit,entry,hollowTool,neckRidge,lidCavity,grooveOuter}=snapLidTools(lower,upper,p,hold);
  const {seam}=info;
  const roundedLower=filletSnapOutside(lower,info.lowerMin,fillet.outerRadius),roundedUpper=filletSnapOutside(upper,info.upperMax,fillet.outerRadius);hold(roundedLower.shape);hold(roundedUpper.shape);fillet.outerEdges=roundedLower.edges+roundedUpper.edges;
  const bodyHollow=hold(roundedLower.shape.cut(hollowTool)),body=hold(bodyHollow.fuse(neckRidge));
  const lidHollow=hold(roundedUpper.shape.cut(lidCavity)),lidRetained=hold(lidHollow.cut(grooveOuter)),lid=hold(cutSnapLidOpenings(lidRetained,seam,opening));
  validateSnapSolid(body,'本体');validateSnapSolid(lid,'蓋');const common=hold(body.intersect(lid)),overlap=R.measureVolume(common);if(overlap>1e-5)throw Error('本体と蓋が干渉します。すき間を増やしてください');
  let bodyOut=body.clone(),lidOut=lid.clone(),lidPose=null;
  let sectionSides;try{sectionSides=snapLidSides(face).map(({center,normal,length})=>({center,normal,length}));}catch{sectionSides=[{center:[info.bounds[1][0],(info.bounds[0][1]+info.bounds[1][1])/2],normal:[1,0,0]}];}
  if(p.pose==='print'){bodyOut=bodyOut.translate([0,0,-info.lowerMin]);lidOut=lidOut.rotate(180,[0,0,info.upperMax],[1,0,0]);const lb=snapBounds(lidOut),bb=snapBounds(bodyOut);lidPose={pivot:[0,0,info.upperMax],translation:[bb[1][0]-lb[0][0]+10,0,-lb[0][2]]};lidOut=lidOut.translate(lidPose.translation);}
  return {body:bodyOut,lid:lidOut,analysis:{...info,neckWall,overlap,fillet,opening,divider,sectionSides,lidPose,retention:fit.retention,ridgeFit:fit,entry}};
 }finally{for(const object of objects.reverse())object.delete();}
}
