import {colorSurfaceAreas,filamentPalette} from './filament-palette.js';
import {colorChoiceRgb,isColorChoice} from './color-choice.js';

// The UI distinguishes unpainted bodies in the same order as organic-view.
export const partSwatches=['#398987','#e3a05a','#5483b3','#9a82bb','#c5785a','#64985c'];
export function figurePalette(parts,limit=4){
 if(!Number.isInteger(limit)||limit<1||limit>4)throw Error('色数は1〜4を選んでください。');
 const source=parts.map(({materialColor:m},i)=>isColorChoice(m?.color)?colorChoiceRgb(m.color).toLowerCase():partSwatches[i%partSwatches.length]);
 const areas=colorSurfaceAreas(parts.map(({vertices,triangles},i)=>({vertices,triangles,color:source[i]})));
 const mapping=filamentPalette(areas,limit);
 const colors=source.map(c=>mapping.get(c));
 return {colors,source,swatches:[...new Set(colors)],count:areas.size};
}

// Cut the assembly tree at each retained joint. Dependent colours, pins,
// clothing and grandchildren stay with their closest movable ancestor.
export function figureGroups(parts,separate=[]){
 const byKey=new Map(parts.map((p,i)=>[p.key,i]));
 const live=new Set(separate);
 if(!byKey.has('main')||!parts.some(p=>p.joint)||byKey.size!==parts.length)throw Error('球体関節のある作品を選んでください。');
 if(live.size!==separate.length||[...live].some(k=>!parts[byKey.get(k)]?.joint))throw Error('残す関節を選び直してください。');
 const roots=['main',...parts.filter(p=>live.has(p.key)).map(p=>p.key)];
 const groups=roots.map(key=>({key,name:parts[byKey.get(key)].name||key,instances:[]}));
 const at=parts.map((p,i)=>{
  let q=p,n=0;
  while(q.key!=='main'&&!live.has(q.key)){
   q=parts[byKey.get(q.joint?.parent||q.owner||'main')];
   if(!q||++n>=parts.length)throw Error('関節・装飾の取り付け先を確認してください。');
  }
  const index=roots.indexOf(q.key);
  groups[index].instances.push(i);
  return index;
 });
 for(const g of groups){
  if(g.key==='main')continue;
  const p=parts[byKey.get(g.key)],parent=groups[at[byKey.get(p.joint.parent)]];
  if(!parent||parent===g)throw Error('球と受けの組み合わせを確認してください。');
  g.parent=parent.key;
 }
 return {live,groups,at,byKey};
}
