import {drawingCurves} from './drawing-curves.js';
import {drawingStraightEdges} from './drawing-production-details.js';
import {drawingProjectionNames} from './drawing-view-preferences.js';
import {dimensionLabel,dimensionValue} from './drawing-dimensions.js';
import {drawingDimensionVisible} from './drawing-break.js';

const comparable=name=>drawingProjectionNames.includes(name)||/^section-[\w-]{1,65}$/.test(name);
const rounded=n=>Number(n.toFixed(4));
const text=(s,max)=>typeof s==='string'&&s.length<=max;
const limit=6000;
const cache=new WeakMap();
const byPoint=(a,b)=>a[0]-b[0]||a[1]-b[1];

// Store geometry, not an SVG or a screenshot. Scale, paper positions and
// typography have no effect on the geometry diff.
function strokes(shape){
 if(cache.has(shape))return cache.get(shape);
 const segments=new Map();
 function add(values,style){
  const row=[style,...values.map(rounded)];
  if(row.every(n=>Number.isFinite(n)&&Math.abs(n)<=1e7))segments.set(row.join(','),row);
 }
 for(const [style,paths] of [[0,shape.visible??[]],[1,shape.hidden??[]]]){
  const {lines,arcs}=drawingCurves(paths);
  for(const {a,b} of drawingStraightEdges(lines)){
   add(byPoint(a,b)>0?[...b,...a]:[...a,...b],style);
   if(segments.size>limit)break;
  }
  for(const arc of arcs){
   const {a,b,radius,large,sweep}=arc,flip=byPoint(a,b)>0;
   add([...(flip?b:a),radius,+large,+(sweep!==flip),...(flip?a:b)],style);
   if(segments.size>limit)break;
  }
  for(const d of paths){
   if(!/[QC]/.test(d))continue;
   let prev;
   for(const [cmd] of d.matchAll(/[MLACQZ][^MLACQZ]*/g)){
    const v=cmd.slice(1).trim().split(/[\s,]+/).map(Number);
    if(prev&&(/[QC]/.test(cmd[0]))){
     const pt=v.slice(-2);
     const curve=byPoint(prev,pt)>0?[...pt,...(v.length===6?v.slice(2,4):[]),...v.slice(0,2),...prev]:[...prev,...v];
     add(curve,style);
    }
    prev=v.slice(-2);if(segments.size>limit)break;
   }
   if(segments.size>limit)break;
  }
 }
 const result=[...segments.values()];cache.set(shape,result);
 return result;
}
function dimensionRows(dimensions,sheet){
 const list=[];
 for(const [index,d] of dimensions.entries()){
  const view=sheet.layout[d.view];
  if(!view||!comparable(d.view)||!drawingDimensionVisible(d,view))continue;
  const geom=d.center?[...d.center,d.radius]:[...d.a,...d.b,...d.vertex??[]];
  list.push({view:d.view,index,kind:d.kind,anchor:geom.map(rounded).join(',').slice(0,200),
   label:dimensionLabel(d).slice(0,220),value:rounded(dimensionValue(d))});
 }
 return list;
}

export function drawingChangeSnapshot(data,sheet,{dimensions=[],frontFrame,sections=[],revision='',name=''}={}){
 const views={},limited=[];
 let count=0;
 for(const key of Object.keys(sheet.layout)){
  const shape=data.views[key];
  if(!comparable(key)||!shape)continue;
  const lines=strokes(shape);
  if(count+lines.length>limit){limited.push(key);continue;}
  const section=sections.find(s=>s.id===key);
  count+=lines.length;
  views[key]={lines,...(section?{cut:JSON.stringify(section)}:{})};
 }
 return {version:1,frame:JSON.stringify(frontFrame??null),views,limited,
  name:[name,revision].filter(Boolean).join(' / ').slice(0,120),dimensions:dimensionRows(dimensions,sheet)};
}
export function validDrawingChangeSnapshot(s){
 if(!s||s.version!==1||!text(s.name,120)||!text(s.frame,1600)||!s.views||Array.isArray(s.views)||
    typeof s.views!=='object'||Object.keys(s.views).length>14||!Array.isArray(s.limited)||s.limited.length>14||
    !s.limited.every(key=>typeof key==='string'&&comparable(key))||!Array.isArray(s.dimensions)||s.dimensions.length>500)return false;
 let count=0;
 for(const [key,v] of Object.entries(s.views)){
  if(!comparable(key)||!v||!Array.isArray(v.lines)||v.cut!==undefined&&!text(v.cut,2500))return false;
  count+=v.lines.length;
  if(count>limit||!v.lines.every(row=>Array.isArray(row)&&[5,7,8,9].includes(row.length)&&[0,1].includes(row[0])&&
    row.every(n=>Number.isFinite(n)&&Math.abs(n)<=1e7)))return false;
 }
 return s.dimensions.every(d=>d&&text(d.view,75)&&comparable(d.view)&&Number.isInteger(d.index)&&d.index>=0&&d.index<500&&
  text(d.kind,20)&&text(d.anchor,200)&&text(d.label,220)&&Number.isFinite(d.value));
}
export function drawingChanges(before,after){
 const changes={views:[],dimensions:[],skipped:[...new Set([...before.limited,...after.limited])]};
 if(before.frame!==after.frame)return {...changes,incompatible:true};
 for(const [view,current] of Object.entries(after.views)){
  const old=before.views[view];if(!old)continue;
  if(old.cut!==current.cut){changes.skipped.push(view);continue;}
  const difference=(a,b)=>{
   const ids=new Set(b.lines.map(l=>l.join(',')));
   return a.lines.filter(l=>!ids.has(l.join(',')));
  };
  const added=difference(current,old),removed=difference(old,current);
  if(added.length||removed.length)changes.views.push({view,added,removed});
 }
 const used=new Set(),rows=before.dimensions;
 const shared=d=>!!(before.views[d.view]&&after.views[d.view]&&!changes.skipped.includes(d.view));
 const current=after.dimensions.filter(shared);
 const matches=new Map();
 // First match unchanged anchors, then pair edited dimensions in place.
 for(const exact of [true,false])for(const d of current){
  if(matches.has(d))continue;
  const old=rows.find(o=>!used.has(o)&&o.view===d.view&&o.kind===d.kind&&
   (exact?o.anchor===d.anchor:o.index===d.index));
  if(old){matches.set(d,old);used.add(old);}
 }
 for(const d of current){
  const old=matches.get(d);
  if(!old||old.label!==d.label||old.value!==d.value)changes.dimensions.push({view:d.view,index:d.index,
   before:old?.label,after:d.label,oldValue:old?.value,newValue:d.value});
 }
 for(const old of rows)if(!used.has(old)&&shared(old))changes.dimensions.push({view:old.view,before:old.label});
 return changes;
}

function path(row){
 const [,x,y,...cmd]=row;
 const tail=row.length===8?'A '+cmd[0]+' '+cmd[0]+' 0 '+cmd.slice(1).join(' '):
  (row.length===5?'L ':row.length===7?'Q ':'C ')+cmd.join(' ');
 return 'M '+x+' '+y+' '+tail;
}
export function overlayDrawingChanges(svg,sheet,changes){
 const group=document.createElementNS(svg.namespaceURI,'g');
 group.setAttribute('data-change-overlay','');group.setAttribute('pointer-events','none');
 for(const {view,added,removed} of changes.views){
  const f=sheet.layout[view];
  if(!f||f.break){if(!changes.skipped.includes(view))changes.skipped.push(view);continue;}
  for(const [rows,color] of [[removed,'#d04443'],[added,'#0075ca']]){
   if(!rows.length)continue;
   const p=document.createElementNS(svg.namespaceURI,'path');
   p.setAttribute('d',rows.map(path).join(' '));p.setAttribute('fill','none');p.setAttribute('stroke',color);
   p.setAttribute('stroke-width',.62/f.scale);
   if(rows===removed)p.setAttribute('stroke-dasharray',2/f.scale+' '+1.2/f.scale);
   p.setAttribute('transform','translate('+(f.x-f.bx*f.scale)+' '+(f.y-f.by*f.scale)+') scale('+f.scale+')');
   group.append(p);
  }
 }
 for(const {index} of changes.dimensions)if(index!==undefined){
  const g=svg.querySelector('[data-dimension="'+index+'"]');
  if(!g)continue;
  const copy=g.cloneNode(true);copy.removeAttribute('data-dimension');
  copy.setAttribute('stroke','#0075ca');copy.setAttribute('stroke-width','.38');
  for(const node of copy.querySelectorAll('text'))node.setAttribute('fill','#0075ca');
  group.append(copy);
 }
 svg.append(group);
}
