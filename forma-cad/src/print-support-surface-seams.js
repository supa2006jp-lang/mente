import * as R from 'replicad';
import {supportShapeBounds as bounds,supportBoxesTouch} from './print-support-solid-groups.js';
import {supportOverlapVolume as overlap} from './print-support-boolean.js';

const volume=s=>Math.abs(R.measureVolume(s));

// Section cuts run across the actual skin, regardless of its Z profile.
// Reject an entire cut if any resulting island has lost its supporting rib.
export function splitFollowingSkin(original,upper,axis,p,context){
 const {hold,anchored,part,limits}=context;
 const [low,high]=bounds(original),along=1-axis;
 const spacing=upper?p.roofSectionLength:p.bottomSectionLength;
 const width=upper?p.roofSeamWidth:p.bottomSeamWidth;
 const enabled=upper?p.roofSeams:p.bottomSeams&&p.wallBottomSkin;
 const seams={count:0,skipped:0,sections:1,ranges:[]};
 let skin=original;
 const n=enabled?Math.ceil((high[along]-low[along])/spacing-1e-6):1;
 if(n-1>(upper?limits.seams:128))throw Error('薄皮の分割線が多すぎます。分割の間隔を広げてください。');
 const edges=[low[along]];
 for(let i=1;i<n;i++){
  const at=low[along]+(high[along]-low[along])*i/n;
  const a=low.map(v=>v-1),b=high.map(v=>v+1);
  a[along]=at-width/2;b[along]=at+width/2;
  const next=hold(skin.cut(hold(R.makeBox(a,b))));
  const pieces=next.solids.map(hold);
  if(!pieces.length||volume(skin)-volume(next)<.001||pieces.some(s=>volume(s)<.01||!anchored(s))){
   seams.skipped++;continue;
  }
  skin=next;seams.ranges.push([at-width/2,at+width/2]);seams.count++;seams.sections++;edges.push(at);
 }
 if(!upper){
  part.bottomHeights=[low[2]];part.bottomSeams=seams;
  return skin;
 }
 const tabInfo={skipped:0};
 part.roofInfo={seams,tabInfo,preview:[],placements:[],matched:[],manualInvalid:0};
 if(!p.surfaceTabs)return skin;
 edges.push(high[along]);
 for(let i=1;i<edges.length;i++){
  const near=edges[i-1],far=edges[i];
  if(part.tabs.length>=limits.tabs||far-near<5){tabInfo.skipped++;continue;}
  let tab;
  for(const side of [1,-1]){
   const record=side===1?part.wallRecords.at(-1):part.wallRecords[0];
   tab=makeTab(record,side,axis,(near+far)/2,p,context);
   if(tab)break;
  }
  if(tab)part.tabs.push(tab);
  else tabInfo.skipped++;
 }
 return skin;
}

// A ramp anchored in a real outer fin. The thin grip is kept below the
// local roof and a candidate intersecting the part or a protected area is skipped.
function makeTab(record,side,axis,center,p,{hold,bodies,protectionTools}){
 const along=1-axis,wall=record.shape,[lo,hi]=bounds(wall);
 const strip=(s,t)=>{
  const a=lo.map(v=>v-.1),b=hi.map(v=>v+.1);
  a[along]=s;b[along]=t;
  return hold(wall.intersect(hold(R.makeBox(a,b))));
 };
 const width=4,L=p.roofTabLength,start=center-width/2;
 const portion=strip(start,start+width);
 if(volume(portion)<.1)return null;
 const [a,b]=bounds(portion);
 if(b[along]-a[along]<width-.05)return null;
 let top=Infinity;
 for(const d of [-1.9,0,1.9]){
  const sample=strip(center+d-.05,center+d+.05);
  if(volume(sample)<.005)return null;
  top=Math.min(top,bounds(sample)[1][2]);
 }
 top-=Math.max(1.8,p.layerHeight*p.roofLayers+.4);
 const depth=Math.max(.9,3*p.layerHeight);
 if(top-depth-L<a[2]+.1)return null;
 const edge=side>0?b[axis]:a[axis],outer=edge+side*L;
 const root=edge-side*Math.min(.65,b[axis]-a[axis]);
 const tab=hold(R.draw([root,top]).lineTo([outer,top]).lineTo([outer,top-depth])
  .lineTo([edge,top-depth-L]).lineTo([root,top-depth-L]).close()
  .sketchOnPlane(axis?'YZ':'XZ',axis?start:-start).extrude(axis?width:-width));
 if(overlap(tab,wall)<.1)return null;
 const box=bounds(tab);
 if(protectionTools.some(zone=>supportBoxesTouch(box,zone.bounds)&&overlap(tab,zone.shape)>.00001))return null;
 if((p.noSupport||[]).some(([x,y,u,v])=>x<box[1][0]&&y<box[1][1]&&u>box[0][0]&&v>box[0][1]))return null;
 const margin=Math.max(.2,p.sideGap);
 const guard=hold(R.makeBox(box[0].map(v=>v-margin),box[1].map(v=>v+margin)));
 for(const model of bodies.values())if(supportBoxesTouch(bounds(guard),bounds(model))&&overlap(guard,model)>.00001)return null;
 return tab;
}
