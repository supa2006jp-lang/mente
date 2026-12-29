import {exposedBedNotches} from './rib-bed-pattern.js';
import {firstLayerLinks} from './rib-first-layer.js';
import {branchRib} from './reinforcement-rib-branches.js';
import {makeRemovalMeshes} from './reinforcement-rib-production.js';
import {ribRootChecks,ribBedFootprint} from './reinforcement-rib-surface-check.js';
import {contactParameters,contactOverride} from './reinforcement-rib-safety-settings.js';
import {ribReviewKey,ribHash} from './reinforcement-rib-report.js';
import {segmentRibPanel} from './reinforcement-rib-segments.js';
import {contourProfiles,contourAt,contourPanel} from './reinforcement-rib-contour.js';
import {preferredRibContacts} from './reinforcement-rib-contacts.js';
import {ribPrintStages} from './reinforcement-rib-stages.js';
import * as R from 'replicad';
import {ribShapeLevels} from './reinforcement-rib-layout.js';
import {checkRibRemoval} from './reinforcement-rib-removal.js';
import {fuseSolids} from './solid-fuse.js';
import {resolveRibProtectedFaces,touchesProtected,resolveRibRegions,touchesRibRegion} from './reinforcement-rib-protection.js';
import {reinforcementRibCheck,downwardRegions} from './reinforcement-rib-check.js';
import {reinforcementRibSettings,ribHeightWindows,latestRibHeights,ribHeightCandidates} from './reinforcement-rib-settings.js';

const Z = [0,0,1], origin = [0,0,0], penetration = 0.4;
const bounds = shape => {
  const box = shape.boundingBox;
  try { return box.bounds; } finally { box.delete(); }
};
function singleSolid(shape) {
  const solids = shape.solids;
  try { return solids.length === 1; } finally { solids.forEach(s => s.delete()); }
}
function overlapVolume(a,b) {
  const hit = a.intersect(b);
  try { return Math.abs(R.measureVolume(hit)); } finally { hit.delete(); }
}
function web(points, width) {
  const plane = new R.Plane([0,width/2,0],[1,0,0],[0,-1,0]);
  try {
    const outline = R.draw(points[0]);
    for (const point of points.slice(1)) outline.lineTo(point);
    return outline.close().sketchOnPlane(plane).extrude(width);
  } finally { plane.delete(); }
}
function neckProfile(points,z,height){const outline=R.draw(points[0]);for(const point of points.slice(1))outline.lineTo(point);return outline.close().sketchOnPlane('XY',z).extrude(height);}
function heightPlan(p, height) {
  const manual = p.levels?.length > 0;
  const count = manual ? p.levels.length : Math.max(1, Math.round(height / p.pitch));
  if (count > 60) throw Error('段数が60を超えます。段の間隔を広げてください。');
  const levels = manual ? p.levels : Array.from({length:count}, (_,i) => height*(i+1)/(count+1));
  const rawStagger=Math.max(1.28,p.tabHeight+.48),stagger=p.sizing==='print'?Math.ceil(rawStagger/p.layerHeight)*p.layerHeight:rawStagger;
  if (levels[0] < 2 || levels.at(-1) + (p.supportMode==='independent'?0:stagger*(p.sides-1)) + p.tabHeight + 0.8 >= height)
    throw Error('縦置きにした部品を選ぶか、段の高さを部品の底面と上端の間に指定してください。');
  return {levels, manual, stagger};
}

// Probe the actual outside surface at the width and height of the breakaway neck.
// Its bounding box alone cannot distinguish a rod from a hole or an end flange.
function findContact(body, axis, inner, z, p, protectedFaces=[],tangent=0,regions=[]) {
  const individual=contactOverride(p,axis,z,tangent);p=contactParameters(p,individual);const freeNeck=p.freeNeck;if(z+p.tabHeight+.8>=bounds(body)[1][2])return null;
  const orient = shape => axis ? shape.rotate(90*axis,origin,Z) : shape;
  const box = (a,b,y0,y1,z0,z1) => orient(R.makeBox([a,y0,z0],[b,y1,z1]));
  const half = p.tabWidth / 2,contactWidth=p.removal==='plain'?p.tabWidth:p.neckWidth,contactHalf=contactWidth/2;
  const bb=bounds(body),probeStart=axis<2?bb[0][axis]-1:-bb[1][axis-2]-1;
  const probe = box(probeStart,inner,tangent-contactHalf,tangent+contactHalf,z,z+p.tabHeight);
  let hit, neck, shoulder;
  try {
    hit = body.intersect(probe);
    if (Math.abs(R.measureVolume(hit)) < 1e-6) return null;
    const surface = axis<2?bounds(hit)[1][axis]:-bounds(hit)[0][axis-2];
    const reach = inner + 0.48 - surface - freeNeck;
    if (reach <= 0 || z - reach < 0.86) return null;
    if(p.removal==='plain')neck = box(surface-penetration, surface+freeNeck+0.65, tangent-half,tangent+half,z,z+p.tabHeight);
    else{const a=surface-penetration,b=surface+freeNeck+.65,c=surface+p.cutOffset,w=p.neckWidth/2,r=p.removal==='snap'?.3:.42,points=p.removal==='snap'?[[a,-w],[c,-w],[c+r,-half],[b,-half],[b,half],[c+r,half],[c,w],[a,w]]:[[a,-w],[c+r,-w],[c+r,-half],[b,-half],[b,half],[c+r,half],[c+r,w],[a,w]];neck=orient(neckProfile(points.map(([x,y])=>[x,y+tangent]),z,p.tabHeight));}
    if(touchesProtected(neck,protectedFaces)||touchesRibRegion(neck,axis,regions))return null;
    const overlap = overlapVolume(body,neck);
    if (overlap < penetration*contactWidth*p.tabHeight*0.68) return null;
    const root = surface+freeNeck, back = inner+0.48;
    shoulder = orient(web([[root,z],[root,z+p.tabHeight],[back,z+p.tabHeight],[back,z-reach]],Math.max(1.54,p.tabWidth+0.45)).translate([0,tangent,0]));
    if (overlapVolume(body,shoulder) > 1e-5) return null;
    const contact = {neck,shoulder,overlap,surface,tangent,z,side:axis,inner,settings:p,individual};
    neck = shoulder = null;
    return contact;
  } finally { probe.delete(); hit?.delete(); neck?.delete(); shoulder?.delete(); }
}

export function makeReinforcementRib(source, spec, bodies = new Map(), onProgress) {
  const p = reinforcementRibSettings(spec),wall=p.wallThickness;
  if (!source || !singleSolid(source)) throw Error('補強する縦長のソリッドを1つ選択してください。');
  const [lo,hi] = bounds(source);
  const anchor = [(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]];
  const height=hi[2]-lo[2],independent=p.supportMode==='independent',shapePlan=p.heightMode==='shape'&&(independent||!p.levels?.length)?ribShapeLevels(source,p):null,{levels,stagger}=heightPlan({...p,...(independent?{levels:undefined}:{}),...(shapePlan?{levels:shapePlan.levels}:{})},height),manual=!independent&&!!p.levels?.length;
  // Preserve protected height bands when rebuilding a saved support.
  // Only opt into window-based placement when the file specifies bands.
  const bands=p.excludedRanges?.length?p.excludedRanges:null;
  const windows=bands?ribHeightWindows(bands,height,p.tabHeight,stagger,p.exclusionLayerHeight,independent?1:p.sides):null;
  const inWindow=z=>windows.some(([a,b])=>z>=a-1e-8&&z<=b+1e-8);
  const latest=windows&&!manual&&!p.manualContacts?latestRibHeights(windows,levels.length):null;
  if(windows&&manual&&levels.some(z=>!inWindow(z)))throw Error('指定した段が接合禁止範囲またはその前後1層分の余裕に重なります。');
  const owned = [], keep = shape => { owned.push(shape); return shape; };
  const local = keep(source.clone().translate(anchor.map(v => -v)).rotate(-p.direction,origin,Z));
  let joined;
  try {
    const protectedFaces=resolveRibProtectedFaces(source,p.protectedFaces).map(f=>keep(f.translate(anchor.map(v=>-v)).rotate(-p.direction,origin,Z)));
    const protectedRegions=resolveRibRegions(source,p.protectedRegions,anchor,p.direction);protectedRegions.forEach(r=>keep(r.vertex));
    const preferred=p.manualContacts?[]:preferredRibContacts(source,p,anchor),profiles=p.wallMode==='contour'?contourProfiles(local,p):null,builtContacts=[];
    const contactRegions=[],contactDetails=[],removalGroups=[],legContacts=Array.from({length:p.sides},()=>[]);let removedVolume=0,windowCount=0;
    const [lower,upper] = bounds(local);
    const inside = [upper[0]+p.gap,upper[1]+p.gap,-lower[0]+p.gap,-lower[1]+p.gap];
    const pieces = [], contacts = [],fullPanels=new Map(),sections=[],sectionCuts=[],legacyL=p.sides===2&&!p.preferredContacts.length&&!p.segmented&&p.wallStyle!=='branches';
    // A hollow prism resting on its edge may present an open end to a
    // wall. Keep the centre/preferred contact first, then try its rim.
    function autoContact(side,z,referenceZ){
      const ref=preferred.filter(r=>r.side===side).sort((a,b)=>Math.abs(a.z-referenceZ)-Math.abs(b.z-referenceZ))[0];
      const tangents=[0,...(ref?[ref.tangent]:[])];
      if(p.firstLayerLink){
        const i=1-side%2,r=(upper[i]-lower[i])/2-Math.max(1,p.tabWidth/2);
        if(r>0){
          const near=side%2?-r:r;
          tangents.push(near);
          if(!legacyL||profiles)tangents.push(-near);
        }
      }
      const inner=profiles?contourAt(profiles[side],z):inside[side];
      for(const tangent of new Set(tangents)){
        const c=findContact(local,side,inner,z,p,protectedFaces,tangent,protectedRegions);
        if(c)return c;
      }
      return null;
    }
    const autoShifts=[0,-1.6,1.6,-3.2,3.2,-p.pitch*.3,p.pitch*.3,-p.pitch*.45,p.pitch*.45];
    if(p.firstLayerLink)for(const fraction of [.6,.8,1])autoShifts.push(-p.pitch*fraction,p.pitch*fraction);
    let expectedOverlap = 0;
    if(p.manualContacts){
      for(const row of p.manualContacts){if(row.side>=p.sides)throw Error('個別配置した横つなぎの支持側を維持してください。');const c=findContact(local,row.side,profiles?contourAt(profiles[row.side],row.height):inside[row.side],row.height,p,protectedFaces,row.tangent,protectedRegions);if(!c)throw Error('等間隔の横つなぎを支持側 '+(row.side+1)+'・高さ '+row.height.toFixed(2)+' mm に接続できません。元の配置を保持します。');if(row.surface!==undefined&&Math.abs(c.surface-row.surface)>.8){c.neck.delete();c.shoulder.delete();throw Error('選んだ面まで接続できません。外側の側面を選び直してください。');}keep(c.neck);keep(c.shoulder);c.fixed=true;pieces.push(c.neck,c.shoulder);legContacts[c.side].push(c.neck,c.shoulder);builtContacts.push(c);if(c.side===0)contacts.push([c.z]);}
    }else if(p.supportMode==='independent'){
      for(let side=0;side<p.sides;side++){
        const explicit=p.sideLevels[side]?.length>0,desired=explicit?p.sideLevels[side]:levels.map(z=>z+stagger*side);let last=-Infinity;
        for(const [index,wanted] of desired.entries()){
          let found=null;
          const candidates=explicit||manual?[wanted]:windows?ribHeightCandidates(windows,wanted,last+3.5,latest[index]):autoShifts.map(shift=>wanted+shift);
          for(const raw of candidates){
            const z=p.sizing==='print'?Math.round((raw+anchor[2])/p.layerHeight)*p.layerHeight-anchor[2]:raw;
            if(windows&&!inWindow(z)){
              if(explicit)throw Error('指定した高さが接合禁止範囲またはその前後1層分の余裕に重なります。');
              continue;
            }
            if(z<=2||z+p.tabHeight+.8>=height||z-last<3.5)continue;
            found=autoContact(side,z,z);if(found)break;
          }
          if(!found)throw Error('支持側 '+(side+1)+'・高さ '+wanted.toFixed(1)+' mm に接続できません。この側の高さを変更するか部分保護を確認してください。');
          keep(found.neck);keep(found.shoulder);pieces.push(found.neck,found.shoulder);legContacts[side].push(found.neck,found.shoulder);builtContacts.push(found);last=found.z;if(side===0)contacts.push([found.z]);
        }
      }
    }else{
      function linkedRows(heights){
        const rows=[];
        for(const [i,target] of heights.entries()){
          onProgress?.({stage:'横つなぎの接合面を確認しています',current:i+1,total:heights.length});
          const candidates=manual?[target]:windows?ribHeightCandidates(windows,target,i?rows.at(-1)[0].z+3.5:2,latest[i]):autoShifts.map(shift=>target+shift);
          for(const raw of candidates){
            const z=p.sizing==='print'?Math.round((raw+anchor[2])/p.layerHeight)*p.layerHeight-anchor[2]:raw;
            if(windows&&!inWindow(z))continue;
            if(z<=2||z+stagger*(p.sides-1)+p.tabHeight+.8>=height||(i&&z-rows.at(-1)[0].z<3.5))continue;
            const row=[];
            for(let side=0;side<p.sides;side++){
              const c=autoContact(side,z+stagger*side,z);
              if(!c)break;
              keep(c.neck);keep(c.shoulder);row.push(c);
            }
            if(row.length===p.sides){rows.push(row);break;}
          }
          if(rows.length!==i+1)break;
        }
        return rows;
      }
      let rows=linkedRows(levels);
      // Both ends of an upright hexagon taper away. If the last row
      // cannot fit, retry the same count in the middle of the side wall.
      if(rows.length<levels.length&&p.firstLayerLink&&!manual&&!shapePlan&&!p.heightLocks.length){
        const middle=(height-stagger*(p.sides-1)-p.tabHeight)/2;
        const pitch=.44*height/Math.max(1,levels.length-1);
        const retry=linkedRows(levels.map((_,i)=>middle+pitch*(i-(levels.length-1)/2)));
        if(retry.length===levels.length)rows=retry;
      }
      if(rows.length!==levels.length)throw Error('底面から '+Number(levels[rows.length].toFixed(2))+' mm の段を側面に接合できません。穴・段差・接触禁止面を避けた高さ、または別の方向を指定してください。');
      for(const row of rows){
        for(const c of row){pieces.push(c.neck,c.shoulder);legContacts[c.side].push(c.neck,c.shoulder);builtContacts.push(c);}
        contacts.push(row.map(c=>c.z));
      }
    }
    for(const ref of preferred){if(ref.z<=2||ref.z+p.tabHeight+.8>=height)throw Error('接続指定 '+(ref.index+1)+'：底面・上端に近すぎます。');
      for(let i=builtContacts.length-1;i>=0;i--){const old=builtContacts[i];if(old.side!==ref.side||Math.abs(old.z-ref.z)>=3.5)continue;if(old.preferred){if(Math.abs(old.tangent-ref.tangent)<p.tabWidth+.5)throw Error('接続指定同士が近すぎます。高さを3.5 mm以上離すか横方向に離してください。');continue;}for(const shape of [old.neck,old.shoulder]){pieces.splice(pieces.indexOf(shape),1);legContacts[old.side].splice(legContacts[old.side].indexOf(shape),1);}builtContacts.splice(i,1);}
      const c=findContact(local,ref.side,profiles?contourAt(profiles[ref.side],ref.z):inside[ref.side],ref.z,p,protectedFaces,ref.tangent,protectedRegions);
      if(!c||Math.abs(c.surface-ref.radial)>.8){c?.neck.delete();c?.shoulder.delete();throw Error('接続指定 '+(ref.index+1)+'：禁止面・穴・段差、または内側の面のため接続できません。外側の側面を選び直してください。');}
      keep(c.neck);keep(c.shoulder);c.preferred=true;c.preferredIndex=ref.index;pieces.push(c.neck,c.shoulder);legContacts[c.side].push(c.neck,c.shoulder);builtContacts.push(c);
    }
    if(bands)for(const c of builtContacts){
      if(bands.some(([lo,hi])=>c.z+c.settings.tabHeight>=lo-p.exclusionLayerHeight&&c.z<=hi+p.exclusionLayerHeight))
        throw Error('横つなぎが接合禁止範囲に重なります。高さまたは厚さを変更してください。');
    }
    expectedOverlap=builtContacts.reduce((sum,c)=>sum+c.overlap,0);
    const stumpPreviews=[],stumpInfo=[];
    for(const c of builtContacts){const p=c.settings;const placedNeck=c.neck.clone().rotate(p.direction,origin,Z).translate(anchor);let region;try{region={bounds:bounds(placedNeck)};}finally{placedNeck.delete();}contactRegions.push(region);
     const angle=p.direction+90*c.side,rad=angle*Math.PI/180,point=[anchor[0]+(c.surface+p.cutOffset)*Math.cos(rad)-c.tangent*Math.sin(rad),anchor[1]+(c.surface+p.cutOffset)*Math.sin(rad)+c.tangent*Math.cos(rad),anchor[2]+c.z+p.tabHeight/2];
     const cutBox=keep(R.makeBox([c.surface+p.cutOffset-.08,c.tangent-p.neckWidth/2,c.z],[c.surface+p.cutOffset+.08,c.tangent+p.neckWidth/2,c.z+p.tabHeight]).rotate(c.side*90,origin,Z).rotate(p.direction,origin,Z).translate(anchor));
     contactDetails.push({...region,dimensions:{width:p.tabWidth,contactWidth:p.removal==='plain'?p.tabWidth:p.neckWidth,height:p.tabHeight,neckWidth:p.neckWidth,layers:p.tabHeight/p.layerHeight,removal:p.removal,cutOffset:p.cutOffset},individual:!!c.individual,side:c.side,angle,anchor,localHeight:c.z,surface:c.surface,tangent:c.tangent,span:c.inner-c.surface,bridge:{origin:[anchor[0]+c.surface*Math.cos(rad)-c.tangent*Math.sin(rad),anchor[1]+c.surface*Math.sin(rad)+c.tangent*Math.cos(rad),anchor[2]+c.z],direction:[Math.cos(rad),Math.sin(rad)],start:-.25,end:c.inner-c.surface+Math.min(.25,wall/2),halfWidth:Math.max(1.54,p.tabWidth+.45)/2,height:p.tabHeight},point,cutBounds:bounds(cutBox),fixed:!!c.fixed,preferred:!!c.preferred,...(c.preferred?{preferredIndex:c.preferredIndex}:{})});
     if(spec.previewStumps){const clip=keep(R.makeBox([c.surface-penetration-.01,c.tangent-p.tabWidth/2-.01,c.z-.01],[c.surface+p.cutOffset,c.tangent+p.tabWidth/2+.01,c.z+p.tabHeight+.01]).rotate(c.side*90,origin,Z)),part=keep(c.neck.intersect(clip)),outside=keep(part.cut(local)),placed=keep(outside.clone().rotate(p.direction,origin,Z).translate(anchor));if(Math.abs(R.measureVolume(placed))>1e-7){stumpPreviews.push(placed.mesh({tolerance:.05,angularTolerance:.15}));stumpInfo.push({point,bounds:bounds(placed),volume:Math.abs(R.measureVolume(placed))});}}
    }
    for(const lock of p.heightLocks||[])if(lock.direction!==p.direction||!contactDetails.some(c=>c.side===lock.side&&Math.abs(c.localHeight-lock.height)<.025&&Math.abs(c.tangent-lock.tangent)<.025))throw Error('固定した横つなぎの位置を保てません。固定を解除してから条件を変更してください。');
    const baseLinks=p.firstLayerLink?firstLayerLinks(local,p,protectedFaces,protectedRegions,keep,web):null;
    const branchInfo=[];
    const top = Math.max(...builtContacts.map(c=>c.z+c.settings.tabHeight))+.8;
    for (let axis=0;axis<p.sides;axis++) {
      if(p.manualContacts&&!builtContacts.some(c=>c.side===axis))continue;
      const pieceStart=pieces.length;
      if(profiles){const across=(axis%2===0?upper[1]-lower[1]:upper[0]-lower[0])/2+1,part=contourPanel(profiles[axis],axis,across,top,p,builtContacts.filter(c=>c.side===axis&&(c.preferred||c.fixed)));for(const shape of part.parts)keep(shape);keep(part.fullPanel);if(baseLinks)legContacts[axis].push(...baseLinks.attach(axis,part.parts[1]));if(p.segmented){const split=segmentRibPanel(part.panel,{p,side:axis,top,across,profile:profiles[axis],contacts:builtContacts.filter(c=>c.side===axis),anchor});keep(split.panel);part.panel=split.panel;part.parts[0]=split.panel;sections.push(...split.sections);sectionCuts.push(...split.cuts.map(c=>({...c,side:axis})));}for(const s of part.parts)pieces.push(s);for(const contact of builtContacts.filter(c=>c.side===axis))if(overlapVolume(contact.shoulder,part.panel)<1e-5)throw Error('輪郭に沿う壁まで横つなぎが届きません。窓をオフにするか輪郭の高さ間隔を小さくしてください。');fullPanels.set(part.panel,part.fullPanel);windowCount+=part.windowCount;
       if(p.toolCheck||spec.previewRemoval){const leg=keep(fuseSolids([...part.parts,...legContacts[axis]],{onProgress}));removalGroups.push({shape:keep(leg.clone().rotate(p.direction,origin,Z).translate(anchor)),side:axis,direction:[Math.cos((p.direction+90*axis)*Math.PI/180),Math.sin((p.direction+90*axis)*Math.PI/180),0]});}continue;}
      const inner = inside[axis], end = inner+wall, across = legacyL?inside[1-axis]+wall:(axis%2===0?upper[1]-lower[1]:upper[0]-lower[0])/2+1;
      // The Y flange is reflected across x=y to form the other leg of the L.
      const box=(x0,x1,y0,y1,z0,z1)=>keep(legacyL?(axis?R.makeBox([y0,x0,z0],[y1,x1,z1]):R.makeBox([x0,y0,z0],[x1,y1,z1])):R.makeBox([x0,y0,z0],[x1,y1,z1]).rotate(90*axis,origin,Z));
      if(p.wallStyle==='branches'){const part=branchRib(p,builtContacts.filter(c=>c.side===axis),inner,axis);const branch=keep(part.shape);pieces.push(branch);fullPanels.set(branch,box(inner,inner+p.branchRootDiameter,-across,across,0,top));branchInfo.push({side:axis,nodes:part.nodes,diameter:part.diameter,rootDiameter:part.rootDiameter});}
      else{let panel=box(inner,end,legacyL?-4.4:-across,across,0,top);
      if(p.rootExtra>0){let root=web([[end-.05,0],[end+p.rootExtra,0],[end,top]],legacyL?across+4.4:2*across);root=root.translate([0,legacyL?(across-4.4)/2:0,0]);root=legacyL?(axis?root.mirror('YZ').rotate(-90,origin,Z):root):root.rotate(90*axis,origin,Z);panel=keep(panel.fuse(keep(root)));}
      const fullPanel=panel;
      if(p.wallStyle==='windows'){
        const frame=Math.max(2.4,p.lineWidth*3),windowStart=legacyL?0:-across,span=(legacyL?across:2*across)-2*frame,columns=Math.max(1,Math.ceil(span/12)),width=span/columns-frame*.5;
        if(width>=3){const step=width+frame,rows=Math.floor((top-2*frame)/step);if(rows*columns*2>200)throw Error('軽量窓が多すぎます。段数または部品の横幅を減らしてください。');
          for(let col=0;col<columns;col++)for(let row=0;row<rows;row++){const center=windowStart+frame+col*(span/columns)+width/2,z=frame+row*step+width/2,half=width/2,nearPreferred=builtContacts.some(c=>(c.preferred||c.fixed)&&c.side===axis&&Math.abs(c.tangent-center)<half+c.settings.tabWidth&&Math.abs(c.z-z)<half+c.settings.tabHeight+1),points=[[center-half,z],[center,z-half],[center+half,z],[center,z+half]];if(nearPreferred)continue;let cutter=web(points,wall+p.rootExtra+2);cutter=legacyL?(axis?cutter.translate([0,inner+(wall+p.rootExtra)/2,0]):cutter.rotate(90,origin,Z).translate([inner+(wall+p.rootExtra)/2,0,0])):cutter.rotate(90,origin,Z).translate([inner+(wall+p.rootExtra)/2,0,0]).rotate(90*axis,origin,Z);keep(cutter);const previous=panel;panel=keep(previous.cut(cutter));removedVolume+=Math.abs(R.measureVolume(previous))-Math.abs(R.measureVolume(panel));windowCount++;}
        }
      }
      if(p.segmented){const split=segmentRibPanel(panel,{p,side:axis,top,across,inner,contacts:builtContacts.filter(c=>c.side===axis),anchor});panel=keep(split.panel);sections.push(...split.sections);sectionCuts.push(...split.cuts.map(c=>({...c,side:axis})));}
      for(const contact of builtContacts.filter(c=>c.side===axis&&c.preferred))if(overlapVolume(contact.shoulder,panel)<1e-5)throw Error('接続指定の横つなぎが壁に届きません。位置または壁の形状を変更してください。');
      pieces.push(panel);fullPanels.set(panel,fullPanel);
      if(legacyL)pieces.push(box(inner,end+2.55,-4.4,-2.75,0,top));

      }
      const x0=inner-Math.min(p.footWidth,p.gap-.75),x1=end+p.rootExtra+p.footWidth,y0=legacyL?-7.15:-across-1.5,y1=legacyL?across+4.1:across+1.5;
      const length=x1-x0,width=y1-y0,cx=(x0+x1)/2,cy=(y0+y1)/2;
      let foot=R.drawRoundedRectangle(length,width,Math.min(1.65,width/3,length/3)).translate(cx,cy).sketchOnPlane('XY').extrude(p.footThickness);
      if(legacyL&&axis)foot=foot.mirror('YZ').rotate(-90,origin,Z);else if((!legacyL))foot=foot.rotate(90*axis,origin,Z);pieces.push(keep(foot));
      if(baseLinks)legContacts[axis].push(...baseLinks.attach(axis,foot));
      let heel=web([[end-.5,p.footThickness/2],[end+p.rootExtra+p.footWidth+.9,p.footThickness/2],[end-.5,Math.min(16.3,top)]],p.braceThickness);
      if(axis)heel=heel.rotate(90*axis,origin,Z);pieces.push(keep(heel));
      if((!legacyL)&&(p.toolCheck||spec.previewRemoval)){const leg=keep(fuseSolids([...pieces.slice(pieceStart),...legContacts[axis]],{onProgress}));removalGroups.push({shape:keep(leg.clone().rotate(p.direction,origin,Z).translate(anchor)),side:axis,direction:[Math.cos((p.direction+90*axis)*Math.PI/180),Math.sin((p.direction+90*axis)*Math.PI/180),0]});}
    }
    const base=baseLinks?.finish(onProgress);
    if(base){pieces.push(base.shape);expectedOverlap+=base.overlap;}
    const aid = keep(fuseSolids(pieces,{onProgress}));
    if(windowCount||p.segmented||p.wallStyle==='branches'){const fullAid=keep(fuseSolids(pieces.map(s=>fullPanels.get(s)||s),{onProgress}));removedVolume=Math.max(0,Math.abs(R.measureVolume(fullAid))-Math.abs(R.measureVolume(aid)));}
    if (legacyL&&!profiles&&!singleSolid(aid) || Math.abs(overlapVolume(local,aid)-expectedOverlap) > Math.max(0.001,expectedOverlap*0.001))
      throw Error('横つなぎ以外でもリブが部品に触れます。リブの方向または間隔を変更してください。');
    const placed = keep(aid.clone().rotate(p.direction,origin,Z).translate(anchor));
    const a=bounds(placed);
    for (const [id,other] of bodies) {
      if (id === p.target) continue;
      const b=bounds(other);
      if (a[0].some((v,i) => v>b[1][i]+0.01 || a[1][i]<b[0][i]-0.01)) continue;
      if (R.measureDistanceBetween(placed,other) < 0.01 || overlapVolume(placed,other) > 1e-6)
        throw Error('リブが別のボディに接触します。方向を変えるか、部品を離してください。');
    }
    joined=fuseSolids([source,placed],{onProgress});
    if (!singleSolid(joined)) throw Error('横つなぎと部品を一体化できませんでした。段の高さを調整してください。');
    const combinedBounds=bounds(joined),materialVolume=Math.max(0,Math.abs(R.measureVolume(aid))-expectedOverlap),overhangs=p.disableAutoSupport?downwardRegions(keep(R.deserializeShape(source.serialize()).asShape3D()).mesh({tolerance:.12,angularTolerance:.3}),lo[2],p.layerHeight):[];
    const checks=reinforcementRibCheck(p,{bounds:combinedBounds,contacts:contactRegions,overhangs});checks.issues=checks.issues.filter(i=>!['thin-neck','few-layers','layer-rounding'].includes(i.code));for(const c of builtContacts){const row=reinforcementRibCheck(c.settings,{bounds:combinedBounds,contacts:[contactRegions[builtContacts.indexOf(c)]],overhangs:[]});checks.issues.push(...row.issues.filter(i=>['thin-neck','few-layers','layer-rounding'].includes(i.code)));}
    const rootCheck=ribRootChecks(source,contactDetails,p),footprint={source:ribBedFootprint(source,p.minBedArea,'source'),rib:ribBedFootprint(placed,p.minBedArea,'rib')};checks.issues.push(...rootCheck.issues,...footprint.source.issues,...footprint.rib.issues);
    if(base){
      Object.assign(base.info,{target:p.target,anchor,bounds:combinedBounds,direction:p.direction,bedArea:ribBedFootprint(joined,0,'rib').area});
      if(base.info.notches.length)base.info.notches=exposedBedNotches(joined,base.info);
      if(p.mouseEars&&!base.info.ears.length)checks.issues.push({code:'first-layer-ears',severity:'warning',message:'マウスイヤーを置ける接地辺の端がありません。底面が平らな場合は追加されません。'});
      if(p.diagonalBraces&&base.info.braces.length<base.info.count)checks.issues.push({code:'first-layer-braces',severity:'warning',message:'斜め補強は '+base.info.braces.length+' / '+base.info.count+' 本です。すき間が狭い箇所や本体に接続できない箇所を除きました。'});
      if(base.info.skipped.length)checks.issues.push({code:'first-layer-skipped',severity:'warning',message:'支持側 '+base.info.skipped.map(i=>i+1).join('・')+' は第1層を接続できません。帯幅や禁止面を確認してください。'});
    }
    const unusedOverrides=p.contactOverrides.filter(o=>!builtContacts.some(c=>c.individual===o));if(unusedOverrides.length)checks.issues.push({code:'unmatched-contact-settings',severity:'warning',message:unusedOverrides.length+'件の個別設定が現在の接続位置と一致しません。個別設定を開き、位置を確認して解除・設定し直してください。'});
    const printStages=ribPrintStages([lo,hi],contactDetails,p,top,base?.info);checks.issues.push(...printStages.issues);
    if(legacyL&&!profiles&&(p.toolCheck||spec.previewRemoval))removalGroups.push({shape:placed,allSides:true,side:0,direction:[Math.cos((p.direction+45)*Math.PI/180),Math.sin((p.direction+45)*Math.PI/180),0]});
    const removalCheck=p.toolCheck?checkRibRemoval(source,placed,removalGroups,contactDetails,p,bodies):null;if(removalCheck)checks.issues.push(...removalCheck.issues);
    if(p.segmented&&!sectionCuts.length)checks.issues.push({code:'segment-no-space',severity:'warning',message:'接続部・足・上端を避けた分割溝の空間がありません。分割高さを調整してください。'});
    if(p.wallStyle==='windows'&&!windowCount)checks.issues.push({code:'no-windows',severity:'warning',message:'窓を入れる空間がないため、この寸法では壁を残しました。'});
    checks.errors=checks.issues.filter(x=>x.severity==='error').length;checks.warnings=checks.issues.filter(x=>x.severity==='warning').length;
    const ribPreview = spec.previewRib === true ? placed.mesh({tolerance:0.06,angularTolerance:0.2}) : undefined;
    const result={shape:joined,...(spec.previewRemoval?{removalMeshes:makeRemovalMeshes(removalGroups,contactDetails,sections,keep)}:{}),ribPreview,stumpPreviews,aidBounds:a,...(spec.cacheAid?{aidBrep:placed.serialize()}:{}),analysis:{...(bands?{excludedRanges:bands,exclusionLayerHeight:p.exclusionLayerHeight}:{}),...(base?{firstLayer:base.info}:{}),branchInfo,referenceFollow:p.referenceFollow||null,sourceKey:ribHash(source.serialize()),levels:contacts.map(pair=>pair.map(z=>Number(z.toFixed(3)))),contacts:builtContacts.length,contactDetails,printStages,rootCheck,footprint,unusedOverrides,reviewKey:ribReviewKey(source.serialize(),p),supportMode:p.supportMode,sections,sectionCuts,observations:p.observations,aidBounds:a,wallMode:p.wallMode,contourProfiles:profiles,finish:{cutOffset:p.cutOffset,calculated:!!spec.previewStumps,stumps:stumpInfo},sides:p.sides,sourceBounds:[lo,hi],shapePlan,removalCheck,structure:{wallThickness:wall,footThickness:p.footThickness,footWidth:p.footWidth,braceThickness:p.braceThickness,rootExtra:p.rootExtra},
      tabWidth:p.tabWidth,tabHeight:p.tabHeight,neckWidth:p.neckWidth,gap:p.gap,direction:p.direction,disableAutoSupport:p.disableAutoSupport,removal:p.removal,wallStyle:p.wallStyle,windowCount,materialVolume,solidWallVolume:materialVolume+removedVolume,savedPercent:removedVolume>0?100*removedVolume/(materialVolume+removedVolume):0,contactRegions,checks,printSettings:{material:p.material,nozzleDiameter:p.nozzleDiameter,lineWidth:p.lineWidth,layerHeight:p.layerHeight,lines:p.lines,layers:p.layers}}};
    joined=null;
    return result;
  } finally { joined?.delete(); owned.reverse().forEach(s=>s.delete()); }
}


export function suggestReinforcementRibs(source,spec,bodies,onProgress){const candidates=[];for(const [i,direction]of [0,90,180,270].entries()){onProgress?.({stage:'配置候補を比較しています',current:i+1,total:4});let result;try{result=makeReinforcementRib(source,{...spec,direction,previewRib:false},bodies);const a=result.analysis;candidates.push({direction,ok:true,levels:a.levels.map(x=>x[0]),contacts:a.contacts,volume:a.materialVolume,errors:a.checks.errors,warnings:a.checks.warnings,score:a.checks.errors*1e9+a.checks.warnings*1e5+a.materialVolume});}catch(e){candidates.push({direction,ok:false,error:e.message});}finally{result?.shape.delete();}}return candidates.sort((a,b)=>Number(b.ok)-Number(a.ok)||(a.errors??Infinity)-(b.errors??Infinity)||(a.warnings??Infinity)-(b.warnings??Infinity)||(a.volume??Infinity)-(b.volume??Infinity));}
