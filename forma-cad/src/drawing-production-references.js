import {productionDetails} from './drawing-production-details.js';
import {sectionMeasurements} from './drawing-production-cuts.js';
import {dimensionValue} from './drawing-dimensions.js';
import {drawingProjections} from './drawing-view-preferences.js';

const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const mid=d=>d.a.map((n,i)=>(n+d.b[i])/2);
const move=(p,a,b)=>p.map((n,i)=>n+(b[i]-a[i]));
function uniqueNeighbor(rows,cost,limit){
 const sorted=rows.map(row=>({row,cost:cost(row)})).sort((a,b)=>a.cost-b.cost);
 return sorted.length&&sorted[0].cost<=limit&&(!sorted[1]||sorted[1].cost-sorted[0].cost>.001)?sorted[0].row:null;
}

// Section wall midpoints and thread limits are measurements of a material
// interval. They are not necessarily endpoints of a projected model edge.
export function followProductionDimensions(data,dimensions,sections,frontFrame,changedSection,references={}){
 const cuts=new Map();
 const rowsFor=section=>{
  if(!cuts.has(section.id))cuts.set(section.id,sectionMeasurements(data,section,frontFrame));
  return cuts.get(section.id);
 };
 return dimensions.map(d=>{
  if(d.unplaced||d.manualEndpoints||changedSection&&d.view!==changedSection)return d;
  const flat=d.feature==='production-flat',cut=d.feature==='production-section'&&d.measurement;
  if((!flat&&!cut)||!d.a||!d.b)return d;
  const shape=data.views[d.view];
  if(!shape)return {...d,review:true};
  let rows;
  if(flat)rows=productionDetails(shape).flats;
  else if(d.view.startsWith('section-')){
   const section=sections.find(s=>s.id===d.view);
   rows=section?rowsFor(section).filter(m=>m.title===d.measurement):[];
  }else{
   // Shoulder measurements are displayed on the matching elevation.
   // A fillet can leave their true endpoints off the drawn outline.
   const elevation=drawingProjections[d.view];
   if(!elevation)return d;
   const candidates=new Map();
   for(const section of sections){
    const plane=data.views[section.id]?.plane;
    if(!plane||!['horizontal','vertical'].every(k=>plane[k].every((n,i)=>Math.abs(n-elevation[k][i])<.001)))continue;
    for(const m of rowsFor(section))if(m.shoulder&&m.title===d.measurement)candidates.set(m.key,m);
   }
   if(!candidates.size)return d;
   rows=[...candidates.values()];
  }
  const old=mid(d),limit=Math.max(.25,Math.hypot(...shape.viewBox.slice(2))*.35);
  const match=uniqueNeighbor(rows.filter(r=>r.kind===d.kind),r=>
   dist(old,mid(r))+Math.abs(dimensionValue(r)-dimensionValue(d))*.25,limit);
  if(!match)return {...d,review:true};
  const {review,...kept}=d,next=mid(match);
  const adjust=p=>{
   const at=move(p,old,next),prev=references[d.view]?.box,box=shape.viewBox;
   const side=d.kind==='horizontal'?1:0;
   if(prev&&d.kind!=='aligned'&&(p[side]<prev[side]||p[side]>prev[side]+prev[side+2])){
    // The kernel's bounding tolerance can differ slightly between the
    // projection and a saved extent. Do not accumulate it on every refresh.
    const shift=box[side]-prev[side]+(p[side]>prev[side]?box[side+2]-prev[side+2]:0);
    at[side]=p[side]+(Math.abs(shift)<1e-5?0:shift);
   }
   return at;
  };
  const out={...kept,a:match.a,b:match.b,at:adjust(d.at)};
  if(d.pdfPlacement)out.pdfPlacement={...d.pdfPlacement,at:adjust(d.pdfPlacement.at)};
  return out;
 });
}

export function followProductionLeaders(data,leaders){
 return leaders.map(note=>{
  if(!note.autoChamfer||note.review)return note;
  const shape=data.views[note.view];
  if(!shape)return {...note,review:true};
  const match=uniqueNeighbor(productionDetails(shape).finish.filter(f=>!f.radius),
   r=>dist(r.anchor,note.anchor),Math.max(1,Math.hypot(...shape.viewBox.slice(2))*.15));
  if(!match)return {...note,review:true};
  return {...note,anchor:match.anchor,at:move(note.at,note.anchor,match.anchor),
   text:note.text===note.autoChamfer?match.text:note.text,autoChamfer:match.text};
 });
}
