import {Vector3,Box3} from 'three';
import {bendKit} from './organic-kit-bend.js';

// Convert the proved sections (possibly split into several colours and
// packed on separate plates) back to one neutral coordinate system.
export function figureParts(data,rest,specs){
 const info=data.analysis.organic,plan=info.articulations;
 const names=new Map(info.partNames.map(p=>[p.id,p]));
 const key=i=>i?'ball'+i:'main',point=new Vector3();
 const primary=new Map(),poses=data.outputs.map((o,i)=>{
  const part=names.get(o.id),section=part?.section||'A';
  const n=section.charCodeAt(0)-65,q=plan[n-1];
  const vs=new Float64Array(o.vertices.length);
  for(let j=0;j<vs.length;j+=3)point.fromArray(o.vertices,j).applyMatrix4(rest[i]).toArray(vs,j);
  const box=new Box3().setFromArray(vs),volume=box.getSize(new Vector3()).toArray().reduce((v,a)=>v*a,1);
  if(!primary.has(n)||primary.get(n).volume<volume)primary.set(n,{i,volume});
  return {n,q,id:o.id,name:part?.name||info.sectionTitles?.[section]||section,box,vertices:vs,triangles:o.triangles,materialColor:o.materialColor};
 });
 return poses.map(({n,q,...p},i)=>{
  if(primary.get(n).i!==i)return {...p,key:'color'+i,owner:key(n)};
  if(!n)return {...p,key:'main',main:true};
  const spec=specs?.[n-1]||q;
  return {...p,key:key(n),name:q.name,group:poses.flatMap((r,k)=>r.n===n?[k]:[]),
   joint:{spec,parent:key(q.parent??q.index)}};
 });
}
export function moveFigure(view,data,rest,specs,angles,index,options={}){
 const layer=document.createElement('div'),parts=figureParts(data,rest,specs);
 layer.className='od-inspect';layer.dataset.handCheck='';
 view.canvas.parentElement.append(layer);
 const pose=Object.fromEntries(angles.map((n,i)=>['ball'+(i+1),[n,0,0]]));
 let moving;
 const close=()=>{if(moving){moving.dispose();moving=null;options.onClose?.();}layer.remove();};
 try{
  moving=bendKit(layer,data,close,{...options,parts,resume:{angles:pose,axis:0,joint:'ball'+(index+1)}});
  const back=layer.querySelector('[data-leave]');back.textContent='元の姿勢に戻る';
  back.title='角度を残すときは「ポーズ保存」で名前を付けます。元の関節の角度は残ります。';
  return close;
 }catch(e){close();throw e;}
}
