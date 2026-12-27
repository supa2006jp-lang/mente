import {bodyColorHex,bodyColorValue,faceColorsByBody} from './body-appearance.js';
import {bodyPaint,facePaintReference} from './body-face-paint.js';
import {colorMeshSnapshot} from './color-3mf-parts.js';
import {mappedColor} from './filament-palette.js';
import {currentBodyMeshRecords} from './mesh-quality.js';
import {bodyOutputIds} from './project-display-data.js';
import {qrTriangleColors} from './qr-code-display.js';
import {sectionBodyStyles} from './section-split.js';
import {volumeParts} from './volume-colors.js';
import {volumeSurfaceParts} from './volume-color-view.js';
import {newBrushLevel,nativeBrushLevel} from './brush-native-surface.js';

export function modelColorSources(features,meshes,ids,bodyName){
 const records=currentBodyMeshRecords(features),styles=sectionBodyStyles(features),parts=[],bodies=[];
 for(const id of ids){
  const mesh=meshes.get(id);
  if(!mesh)throw Error('変換する部品が見つかりません。');
  const name=bodyName(id),split=styles.get(id)?.color,record=records.get(id);
  const base=bodyColorHex(bodyColorValue(mesh.userData.bodyAppearance,split));
  const volumes=volumeParts(record,id),start=parts.length;
  const plate=record?.ribPlate?{ribPlate:record.ribPlate}:{};
  if(volumes?.length){
   for(const v of volumeSurfaceParts(mesh,volumes))parts.push({...v,id,name,group:{id,name},...plate});
  }else parts.push({...colorMeshSnapshot(mesh,name,split),id,...plate});
  bodies.push({id,base,record,volumes,start,surfaces:volumes?.length?parts.slice(start):null,geometry:mesh.geometry});
 }
 return {parts,bodies};
}

// QR black and white are generated at display time. Store overrides on the actual triangles
// so reopening a document or editing a face afterwards uses normal FORMA face paint.
function qrPaintOverrides(geometry,recolor){
 const qr=qrTriangleColors(geometry);
 if(!qr||!['#000000','#ffffff'].some(c=>recolor(c)!==c))return [];
 const covered=new Uint8Array(qr.length);
 for(const layer of bodyPaint(geometry)?.layers??[])for(const {start,count} of layer.ranges)covered.fill(1,start/3,(start+count)/3);
 const result=[];
 for(const [slot,color] of [[1,'#000000'],[2,'#ffffff']]){
  const target=recolor(color);if(target===color)continue;
  const ranges=[];
  for(let i=0;i<qr.length;i++){
   if(qr[i]!==slot||covered[i])continue;
   const prev=ranges.at(-1);if(prev&&prev.start+prev.count===3*i)prev.count+=3;else ranges.push({start:3*i,count:3});
  }
  if(ranges.length)result.push({...facePaintReference(geometry,ranges),color:target});
 }
 return result;
}

function regionReferences(geometry,runs,filaments){
 const groups=new Map();
 for(const {start,count,slot} of runs){
  const color=filaments[slot];if(!groups.has(color))groups.set(color,[]);
  groups.get(color).push({start:3*start,count:3*count});
 }
 return Array.from(groups,([color,ranges])=>({...facePaintReference(geometry,ranges.sort((a,b)=>a.start-b.start)),color}));
}

export function applyModelPalette(features,bodies,palette,bodyColors=new Map(),partPaint=new Map(),filaments=[],refinedSources=new Map(),brushBases=new Map()){
 if(!partPaint.size&&!bodyColors.size&&![...palette].some(([a,b])=>a!==b))return features;
 const next=features.slice(),latest=new Map(),faceColors=faceColorsByBody(features);
 features.forEach((f,i)=>{for(const id of bodyOutputIds(f))latest.set(id,i);});
 let changed=false;
 for(const {id,base,record,volumes,surfaces,start,geometry} of bodies){
  const override=bodyColors.get(id),recolor=color=>override??mappedColor(color,palette);
  const i=latest.get(id);
  if(i===undefined)throw Error('部品の色を保存する工程が見つかりません。');
  let feature=next[i];
  const bakeSurfaces=volumes?.some((_,j)=>partPaint.has(start+j));
  if(volumes?.length){
   const parts=volumes.map((p,j)=>{
    const color=recolor(p.color),source=bakeSurfaces?surfaces[j]:p,runs=partPaint.get(start+j);
    const refined=refinedSources.get(start+j);
    if(refined&&runs?.length){
     const colors=refined.colors.map(recolor);for(const r of runs)colors.fill(filaments[r.slot],r.start,r.start+r.count);
     const {normals,...rest}=p;return {...rest,color,vertices:refined.vertices,triangles:refined.triangles,colors,brushBaseColors:brushBases.get(start+j)??[]};
    }
    if(!source.colors&&!runs)return color===p.color?p:{...p,color};
    const colors=source.colors?.map(recolor)??Array(p.triangles.length/3).fill(color);
    for(const {start,count,slot} of runs??[])colors.fill(filaments[slot],start,start+count);
    if(color===p.color&&p.colors&&colors.every((c,i)=>c===p.colors[i]))return p;
    if(colors.every(c=>c===colors[0])){const {colors:old,...rest}=p;return {...rest,color:colors[0]};}
    return {...p,color,colors};
   });
   for(let j=0;j<parts.length;j++)if(brushBases.has(start+j)&&!refinedSources.has(start+j))parts[j]={...parts[j],brushBaseColors:brushBases.get(start+j)};
   if(parts.some((p,j)=>p!==volumes[j])){
    const index=record.index,owner=next[index],result=owner.cadResult??owner;
    const outputs=result.outputs.map(o=>o.id===id?{...o,materialParts:parts}:o);
    next[index]=owner.cadResult?{...owner,cadResult:{...result,outputs}}:{...owner,outputs};changed=true;
    feature=next[i];
   }
  }else{
   const color=recolor(base);
   if(color!==base)feature={...feature,bodyColors:{...feature.bodyColors,[id]:color}};
  }
  const old=faceColors.get(id)??[];
  const refined=!volumes?.length&&refinedSources.get(start),runs=partPaint.get(start);
  if(refined&&runs?.length){
   const level=newBrushLevel(geometry,refined.pieces[0].brushSteps),{geometry:surface,order}=nativeBrushLevel(geometry,level);
   const colors=refined.colors.map(recolor);for(const r of runs)colors.fill(filaments[r.slot],r.start,r.start+r.count);
   const groups=new Map(),baseShade=recolor(base);
   for(let f=0;f<order.length;f++){
    const shade=colors[order[f]];if(shade===baseShade)continue;
    if(!groups.has(shade))groups.set(shade,[]);const ranges=groups.get(shade),last=ranges.at(-1);
    if(last&&last.start+last.count===3*f)last.count+=3;else ranges.push({start:3*f,count:3});
   }
   const beneath=Array(order.length);for(const r of brushBases.get(start)??[])beneath.fill(r.color,r.start,r.start+r.count);
   const brushBaseColors=[];
   for(const [i,f] of order.entries())if(beneath[f]){
    const last=brushBaseColors.at(-1);if(last?.color===beneath[f]&&last.start+last.count===i)last.count++;
    else brushBaseColors.push({start:i,count:1,color:beneath[f]});
   }
   const entries=[{brushSubdivision:[...(old[0]?.brushSubdivision??[]),level],brushBaseColors}];
   for(const [color,ranges] of groups)entries.push({...facePaintReference(surface,ranges),color});
   surface.dispose();next[i]={...feature,bodyFaceColors:{...feature.bodyFaceColors,[id]:entries}};changed=true;continue;
  }
  const faces=bakeSurfaces?[]:old.map(face=>{
   if(face.brushSubdivision)return brushBases.has(start)?{...face,brushBaseColors:brushBases.get(start)}:face;
   const color=recolor(face.color);return color===face.color?face:{...face,color};
  });
  const qr=volumes?.length?[]:qrPaintOverrides(geometry,recolor);
  const regions=!volumes?.length&&partPaint.has(start)?regionReferences(geometry,partPaint.get(start),filaments):[];
  if(!volumes?.length&&brushBases.get(start)?.length&&!faces[0]?.brushSubdivision)faces.unshift({brushSubdivision:[],brushBaseColors:brushBases.get(start)});
  if(qr.length||regions.length||old.length!==faces.length||faces.some((face,j)=>face!==old[j]))feature={...feature,bodyFaceColors:{...feature.bodyFaceColors,[id]:faces[0]?.brushSubdivision?[faces[0],...qr,...faces.slice(1),...regions]:[...qr,...faces,...regions]}};
  if(next[i]!==feature){next[i]=feature;changed=true;}
 }
 return changed?next:features;
}
