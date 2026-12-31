import {Matrix4,Vector3} from 'three';
import {strFromU8,unzipSync} from 'three/addons/libs/fflate.module.js';

const units={micron:.001,millimeter:1,centimeter:10,meter:1000,inch:25.4,foot:304.8};
const elements=(node,name)=>[...(node?.children||[])].filter(e=>e.localName===name);
const child=(node,name)=>elements(node,name)[0];
const attr=(e,key)=>[...e.attributes].find(a=>a.localName===key)?.value;
const fail=()=>{throw Error('3MF の部品または座標を読み取れません。立体を含む 3MF を選んでください。');};
function xml(data){
 const text=strFromU8(data);
 if(/<!(DOCTYPE|ENTITY)\b/i.test(text))fail();
 const doc=new DOMParser().parseFromString(text,'application/xml');
 if(!doc.documentElement||doc.querySelector('parsererror'))fail();
 return doc.documentElement;
}
function localPath(name,base=''){
 if(!name||/[:?#\\]/.test(name))fail();
 const result=name.startsWith('/')?[]:base.split('/').filter(Boolean).slice(0,-1);
 for(const s of name.split('/')){
  if(s==='..'){if(!result.pop())fail();}
  else if(s&&s!=='.')result.push(s);
 }
 return result.join('/').toLowerCase();
}
// 3MF transforms are row-major 4x3. Convert translations into millimetres
// before composing parent and child instances, including mirrored builds.
function transform(item,scale){
 const s=item.getAttribute('transform');
 if(s==null)return new Matrix4();
 const a=s.trim().split(/\s+/).map(Number);
 if(a.length!==12||a.some(n=>!Number.isFinite(n)))fail();
 const m=new Matrix4().set(a[0],a[3],a[6],a[9]*scale,a[1],a[4],a[7],a[10]*scale,a[2],a[5],a[8],a[11]*scale,0,0,0,1);
 if(Math.abs(m.determinant())<1e-14)fail();
 return m;
}
function numeric(node,key){
 const q=node.getAttribute(key),v=Number(q);
 if(!q?.trim()||!Number.isFinite(v))fail();
 return v;
}
// Standard 3MF material resources and Bambu pigment assignments are both
// scoped to their model. Bambu's paint stream is read from the right.
const hex=value=>/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(value)?value.slice(0,7).toLowerCase():null;
function colorGroups(root){
 const groups=new Map();
 for(const table of child(root,'resources')?.children||[]){
  if(!['colorgroup','basematerials'].includes(table.localName))continue;
  const colors=Array.from(table.children,entry=>hex(entry.getAttribute('color')||entry.getAttribute('displaycolor')));
  groups.set(table.getAttribute('id'),colors);
 }
 return groups;
}
function settings(files){
 const assignments=new Map();
 let palette=[];
 try{
  const data=files.get('metadata/project_settings.config');
  if(data){
   const json=JSON.parse(strFromU8(data));
   const rows=json.filament_colour??json.filament_color;
   if(Array.isArray(rows))palette=rows.map(hex);
  }
 }catch{/* Project settings are optional. */}
 const config=files.get('metadata/model_settings.config');
 if(config){
  const readIndex=element=>Number(elements(element,'metadata').find(m=>m.getAttribute('key')==='extruder')?.getAttribute('value'))-1;
  for(const group of elements(xml(config),'object')){
   const root=group.getAttribute('id'),base=readIndex(group);
   if(palette[base])assignments.set(root,palette[base]);
   for(const part of elements(group,'part')){
    const slot=readIndex(part);
    if(palette[slot])assignments.set(root+'/'+part.getAttribute('id'),palette[slot]);
   }
  }
 }
 return {palette,assignments};
}
export function paintedSlot(code){
 if(code==='4')return 0;
 if(code==='8')return 1;
 if(!code||code.length>70||!/^([0-9a-e])f*c$/i.test(code))return -1;
 return 2+parseInt(code[0],16)+15*(code.length-2);
}
function materialReader(groups,obj,settings){
 const pid=obj.getAttribute('pid'),base=groups.get(pid)?.[Number(obj.getAttribute('pindex'))||0];
 let approx=false;
 return {base,get approx(){return approx;},color(e){
  const paint=e.getAttribute('paint_color');
  const slot=paintedSlot(paint);
  if(settings.palette[slot])return settings.palette[slot];
  const shades=groups.get(e.getAttribute('pid')||pid),first=e.getAttribute('p1');
  let standard;
  if(first!=null&&shades){
   const second=e.getAttribute('p2')??first,third=e.getAttribute('p3')??first;
   if(first!==second||first!==third)approx=true;
   standard=shades[Number(second===third?second:first)];
  }
  if(paint&&paint!=='0'&&slot===-1)approx=true;
  return standard;
 }};
}
function readMesh(mesh,scale,materials){
 const v=child(mesh,'vertices'),t=child(mesh,'triangles');
 if(!v?.childElementCount||!t?.childElementCount||v.childElementCount>900000||t.childElementCount>300000)fail();
 // Never allocate a JS object and an intermediate array for each triangle.
 // Large painted models can contain hundreds of thousands of XML elements.
 const points=new Float64Array(3*v.childElementCount),indices=new Uint32Array(3*t.childElementCount);
 let i=0;
 for(let e=v.firstElementChild;e;e=e.nextElementSibling){
  if(e.localName!=='vertex')fail();
  points[i++]=scale*numeric(e,'x');points[i++]=scale*numeric(e,'y');points[i++]=scale*numeric(e,'z');
 }
 const colors=[];
 i=0;
 for(let e=t.firstElementChild;e;e=e.nextElementSibling){
  if(e.localName!=='triangle')fail();
  colors.push(materials.color(e));
  for(const key of ['v1','v2','v3']){
   const id=numeric(e,key);
   if(!Number.isInteger(id)||id<0||id>=points.length/3)fail();
   indices[i++]=id;
  }
 }
 mesh.replaceChildren();
 return {points,indices,colors,base:materials.base,approx:materials.approx};
}
export function readOrganic3mf(data){
 let size=0,count=0;
 const files=new Map();
 try{
  // Only take the pigment table and slot assignments from optional settings.
  const parts=unzipSync(new Uint8Array(data),{filter:entry=>{
   const settings=/^\/?metadata\/(?:project_settings|model_settings)\.config$/i.test(entry.name);
   if(settings?entry.originalSize>2000000:!/(?:\.model$|^\/?_rels\/\.rels$)/i.test(entry.name))return false;
   size+=entry.originalSize;
   if(++count>512||size>42_000_000)throw Error('large');
   return true;
  }});
  for(const [name,raw] of Object.entries(parts))files.set(localPath(name),raw);
 }catch(e){
  if(e.message==='large')throw Error('3MF の展開後の形状データは 42 MB までです。部品を分けて保存してください。');
  throw Error('3MF を展開できません。別のファイルを選んでください。');
 }
 const links=files.get('_rels/.rels');
 const start=links&&elements(xml(links),'Relationship').find(e=>/\/3dmodel$/i.test(e.getAttribute('Type'))&&e.getAttribute('TargetMode')!=='External');
 const main=start?localPath(start.getAttribute('Target')):files.has('3d/3dmodel.model')?'3d/3dmodel.model':[...files.keys()].find(k=>k.endsWith('.model'));
 const models=new Map(),result=[],pigments=settings(files);
 function load(path){
  if(models.has(path))return models.get(path);
  const raw=files.get(path);
  if(!raw)throw Error('3MF の中に参照先の部品がありません。元データを含めて保存してください。');
  const root=xml(raw),unit=root.getAttribute('unit')||'millimeter';
  if(root.localName!=='model'||!Object.hasOwn(units,unit))fail();
  const objects=new Map();
  for(const obj of elements(child(root,'resources'),'object')){
   const id=obj.getAttribute('id');
   if(!id||objects.has(id))fail();
   objects.set(id,{obj});
  }
  const model={path,objects,groups:colorGroups(root),build:child(root,'build'),scale:units[unit]};
  models.set(path,model);return model;
 }
 let triangles=0,points=0,visited=0;
 function visit(item,owner,parent,stack,name='',assembly=item.getAttribute('objectid')){
  if(stack.size>32||++visited>2048)fail();
  const path=attr(item,'path'),model=path?load(localPath(path,owner.path)):owner;
  const id=item.getAttribute('objectid'),entry=model.objects.get(id);
  if(!entry||stack.has(entry))fail();
  const object=entry.obj,label=(object.getAttribute('name')||name||'部品 '+id).slice(0,80);
  const m=parent.clone().multiply(transform(item,owner.scale));
  const mesh=child(object,'mesh');
  if(mesh){
   const source=entry.shape??=readMesh(mesh,model.scale,materialReader(model.groups,object,pigments));
   points+=source.points.length/3;triangles+=source.indices.length/3;
   if(triangles>300000||points>900000||result.length>=500)throw Error('3MF は合計30万面・500部品までです。');
   const vertices=new Float64Array(source.points.length),p=new Vector3();
   for(let i=0;i<vertices.length;i+=3)p.fromArray(source.points,i).applyMatrix4(m).toArray(vertices,i);
   const indices=source.indices.slice();
   if(m.determinant()<0)for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
   const base=pigments.assignments.get(assembly+'/'+id)||pigments.assignments.get(assembly)||source.base;
   const colors=base||source.colors.some(Boolean)?source.colors.map(c=>c||base||'#a3a197'):null;
   result.push({name:label,vertices,triangles:indices,offset:m.elements.slice(12,15),...(colors?{colors}:{}),...(source.approx?{approx:true}:{})});
   return;
  }
  stack.add(entry);
  for(const c of elements(child(object,'components'),'component'))visit(c,model,m,stack,label,assembly);
  stack.delete(entry);
 }
 const top=load(main);
 for(const item of elements(top.build,'item'))visit(item,top,new Matrix4(),new Set());
 if(!result.length)throw Error('3MF に編集できる部品がありません。スライス前のモデルを選んでください。');
 return result;
}
