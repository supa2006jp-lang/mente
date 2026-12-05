import {colorChoiceRgb,isClearColor} from './color-choice.js';

// Use printable surface area so splitting a large face into more triangles does not change its weight.
export function colorSurfaceAreas(parts){
 const areas=new Map();
 for(const {vertices:v,triangles:t,color,colors} of parts){
  for(let i=0;i<t.length;i+=3){
   const a=3*t[i],b=3*t[i+1],c=3*t[i+2];
   const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u=v[c]-v[a],q=v[c+1]-v[a+1],w=v[c+2]-v[a+2];
   const shade=(colors?.[i/3]??color).toLowerCase();
   areas.set(shade,(areas.get(shade)??0)+Math.hypot(y*w-z*q,z*u-x*w,x*q-y*u));
  }
 }
 return areas;
}

function sample(color){
 const rgb=colorChoiceRgb(color),[r,g,b]=[1,3,5].map(i=>parseInt(rgb.slice(i,i+2),16));
 return {color,r,g,b,l:.21*r+.72*g+.07*b,clear:isClearColor(color)};
}
const distance=(a,b)=>.30*(a.r-b.r)**2+.55*(a.g-b.g)**2+.15*(a.b-b.b)**2+(a.clear===b.clear?0:16**2);
export function matchFilamentSlots(colors,filaments,locked){
 const options=filaments.map((color,slot)=>({...sample(color),slot}));
 const reserved=new Set(locked.values()),free=options.filter(p=>!reserved.has(p.slot));
 const candidates=free.length?free:options,assignments=new Map();
 for(const color of colors){
  const p=sample(color);
  assignments.set(color,locked.get(color)??candidates.reduce((a,b)=>distance(p,b)<distance(p,a)?b:a).slot);
 }
 return assignments;
}
export function filamentPalette(areas,limit=4,preserved=[]){
 const options=Array.from(areas,([color,weight])=>({...sample(color),weight})).sort((a,b)=>b.weight-a.weight||a.color.localeCompare(b.color));
 if(options.length<=limit)return new Map(options.map(p=>[p.color,p.color]));
 const locked=new Set([...preserved].filter(color=>areas.has(color)).slice(0,limit));
 const remaining=options.filter(p=>!locked.has(p.color));
 const free=limit-locked.size;
 // Reserved colours reproduce those exact surfaces. Other surfaces share the free filaments.
 const selected=free?[remaining[0]]:options.filter(p=>locked.has(p.color));
 // Keep small contrasting details, such as pupils, as well as the dominant finish.
 const byLight=remaining.slice().sort((a,b)=>a.l-b.l);
 for(const extreme of [byLight[0],byLight.at(-1)])if(selected.length<free&&!selected.includes(extreme))selected.push(extreme);
 while(selected.length<free){
  let best,score=-1;
  for(const p of remaining)if(!selected.includes(p)){
   const nearest=Math.min(...selected.map(q=>distance(p,q)));
   const value=nearest*Math.sqrt(remaining[0].weight?p.weight/remaining[0].weight:1);
   if(value>score){score=value;best=p;}
  }
  selected.push(best);
 }
 return new Map(options.map(p=>[p.color,locked.has(p.color)?p.color:selected.reduce((near,q)=>distance(p,q)<distance(p,near)?q:near).color]));
}

export const mappedColor=(color,palette)=>typeof color==='string'?(palette.get(color.toLowerCase())??color):color;

export function remapPartColors(part,palette,bodyColors){
 const mapped=c=>mappedColor(c,palette);
 const override=bodyColors?.get(part.group?.id??part.id);
 if(!part.sourceRanges&&override!==undefined)return {...part,color:override,colors:null};
 let paints=part.colors?.map(mapped);
 const ranges=part.sourceRanges?.map(range=>{
  const color=bodyColors?.get(range.id);
  if(color!==undefined){
   paints??=Array(part.triangles.length/3).fill(mapped(part.color));
   paints.fill(color,range.start,range.start+range.count);
  }
  return {...range,color:color??mapped(range.color)};
 });
 const uniform=paints?.every(color=>color===paints[0]);
 const result={...part,color:uniform?paints[0]:mapped(part.color),colors:uniform?null:paints??null};
 if(ranges)result.sourceRanges=ranges;
 return result;
}

function applyRegionRuns(part,runs,value){
 if(!runs?.length)return part;
 const colors=part.colors?.slice()??Array(part.triangles.length/3).fill(part.color);
 for(const {start,count,slot} of runs)colors.fill(value(slot),start,start+count);
 return colors.every(c=>c===colors[0])?{...part,color:colors[0],colors:null}:{...part,colors};
}

export function fourColorPrintPart(part,paint,index){
 const refined=paint.refinedSources?.get(index);
 if(refined){
  const {normals,...old}=part;
  part={...old,vertices:refined.vertices,triangles:refined.triangles,colors:refined.colors,
   ...(part.sourceRanges?{sourceRanges:refined.ranges}:{})};
 }
 const runs=paint.partPaint?.get(index);
 const result=applyRegionRuns(remapPartColors(part,paint.palette,paint.bodyColors),runs,slot=>paint.filaments[slot]);
 if(!paint.filamentOrder)return result;
 // Distinct spools can have identical RGB. Keep the physical slot on repaired ranges and painted triangles.
 const slots=applyRegionRuns(remapPartColors(part,paint.sourceSlots,paint.bodySlots),runs,slot=>slot);
 return {...result,filamentSlot:slots.colors?.[0]??slots.color,faceFilamentSlots:slots.colors};
}
