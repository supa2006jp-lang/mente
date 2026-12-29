import * as T from 'three';
import {el,row,field,input,group,stack,button,select} from './design-controls.js';
import {rounded} from './trial-core.js';

export function measure(label,value,min=-1e5,max=1e5,step='any'){
 const c=input('number',value,{min,max,step});c.setAttribute('aria-label',label);return c;
}
export function numbers(fields){
 return fields.map(e=>{
  if(!e.value||!e.checkValidity()||!Number.isFinite(e.valueAsNumber)){
   e.focus();throw Error((e.getAttribute('aria-label')||'数値')+' の範囲と単位を確認してください。');
  }
  return e.valueAsNumber;
 });
}
export function vector(label,initial,min=-1e5,max=1e5){
 const controls=initial.map((x,i)=>measure(label+' '+'XYZ'[i],rounded(x,5),min,max));
 return {controls,pane:row(el('strong',label),...controls.map((c,i)=>field('XYZ'[i],c))),
  read:()=>numbers(controls),write:v=>v.forEach((x,i)=>controls[i].value=rounded(x,5))};
}
export const axes=['X','Y','Z'];
export const axisVector=k=>axes.map(x=>Number(x===k));
export function readings(options){
 return group('dd-readings',...options.map(([label,text,cls=''])=>group(cls,el('small',label),el('strong',text))));
}
export function meshPart(g,id,tint,options={}){
 const vertices=Float64Array.from(g.attributes.position.array);
 const triangles=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:vertices.length/3},(_,i)=>i);
 g.dispose();
 return {vertices,triangles,id,tint,pickable:false,...options};
}
export function marker(c,r,id,tint,options){
 return meshPart(new T.SphereGeometry(r,18,12).translate(...c),id,tint,options);
}
export function rod(a,b,r,id,tint,options){
 const start=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(start),mid=start.add(end).multiplyScalar(.5);
 const g=new T.CylinderGeometry(r,r,Math.max(.0001,delta.length()),10);
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));
 return meshPart(g.translate(...mid.toArray()),id,tint,options);
}
export function volumeMarker(r){
 const k=axes.indexOf(r.shape),radius=r.size[(k+1)%3]/2;
 const g=k<0?new T.BoxGeometry(...r.size):new T.CylinderGeometry(radius,radius,r.size[k],64);
 if(k===0)g.rotateZ(-Math.PI/2);
 if(k===2)g.rotateX(Math.PI/2);
 return meshPart(g.translate(...r.center),'zone-'+r.id,0xe27028,{opacity:.36,outline:true});
}
export function targetSelect(items,api){
 return select(items.map(p=>[p.id,p.name]),api.ids()?.find(id=>items.some(p=>p.id===id)));
}
export function details(title,...children){
 const div=el('details');div.append(el('summary',title),stack(...children));return div;
}
export function backTo(scope,label,key){
 return button(label,()=>scope.open('workshop',{tool:key}));
}
