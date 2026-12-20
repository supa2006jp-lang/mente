import {closedSurfacePath} from './surface-sketch-data.js';
import * as THREE from 'three';
import {sketchLine} from './sketch-line.js';

export function drawSurfaceSketch(group,feature){
 if(feature.surfaceProjection.hidden)return;
 const segments=[],dots=[];
 for(const path of feature.surfaceProjection.paths){
  if(path.length===1)dots.push(...path[0]);
  for(let i=1;i<path.length;i++)segments.push(...path[i-1],...path[i]);
 }
 for(const [coords,point] of [[segments,false],[dots,true]]){
  if(!coords.length)continue;
  const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
  const obj=point?new THREE.Points(g,new THREE.PointsMaterial({color:0x822cec,size:8,sizeAttenuation:false,depthWrite:false})):
   sketchLine(g,{color:0x822cec,segments:true,order:8});
  obj.userData.surfaceProjectionId=feature.id;
  obj.raycast=()=>{};
  group.add(obj);
 }
}

export function surfaceSketchRow(feature,{toggle,details}){
 const row=document.createElement('div');row.className='tree-row';
 row.dataset.surfaceProjection=feature.id;
 const label=document.createElement('button');label.className='row-label';
 label.textContent='∿ 曲面投影 · '+feature.surfaceProjection.paths.length+' 本';
 label.title='投影した3D曲線を確認';label.onclick=details;
 const eye=document.createElement('button');eye.className='eye';eye.type='button';
 eye.textContent=feature.surfaceProjection.hidden?'表示':'隠す';
 eye.title='曲面投影を'+eye.textContent;eye.onclick=toggle;
 row.append(label,eye);
 return row;
}

export function surfaceSketchDetails(feature,{toggle,remove,pipe,relief}){
 const dialog=document.createElement('dialog');
 dialog.id='surface-sketch-details';
 dialog.style.cssText='width:min(355px,92vw);box-sizing:border-box;background:#172635;color:#edf6ff;padding:18px;border:1px solid #486078;border-radius:12px;font:14px/1.6 system-ui';
 dialog.innerHTML=`<h2 style="font-size:18px;margin:0">曲面投影</h2>
 <p style="margin:6px 0;color:#bdd3e4">元のスケッチや立体から独立した3D曲線です。</p>
 <select aria-label="曲面投影の経路" style="width:100%;padding:8px;background:#253b52;color:white;border:1px solid #486078;border-radius:6px"></select>
 <div style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap">
 <button type="button" data-join style="background:#46c7da;color:#102534">押し出し</button>
 <button type="button" data-cut style="background:#ffd7b8;color:#50220a">切り取り</button>
 <button type="button" data-pipe>パイプの経路にする</button>
 <button type="button" data-visible></button>
 <button type="button" data-delete>削除</button>
 <button type="button" data-close>閉じる</button></div>`;
 const data=feature.surfaceProjection,select=dialog.querySelector('select');
 for(const [i,path] of data.paths.entries()){
  let length=0;
  for(let j=1;j<path.length;j++)length+=Math.hypot(...path[j].map((x,k)=>x-path[j-1][k]));
  const closed=closedSurfacePath(path);
  select.add(new Option((i+1)+'　'+(path.length===1?'点':(closed?'閉じた曲線':'開いた曲線')+'　約 '+length.toFixed(3)+' mm'),i));
 }
 const button=id=>dialog.querySelector('[data-'+id+']');
 select.onchange=()=>{
  const path=data.paths[select.selectedIndex];
  button('pipe').disabled=path.length<2;
  for(const op of ['join','cut']){
   button(op).disabled=!closedSurfacePath(path);
   button(op).title=button(op).disabled?'閉じた曲線を選択してください。':'曲面に沿って加工します。';
   button(op).onclick=()=>{close();relief(select.selectedIndex,op);};
  }
 };
 select.onchange();
 button('visible').textContent=data.hidden?'表示':'隠す';
 button('visible').onclick=()=>{close();toggle();};
 button('pipe').onclick=()=>{close();pipe(feature.id+'-'+select.value);};
 button('delete').onclick=()=>{close();remove();};
 button('close').onclick=()=>close();
 function close(){dialog.close();dialog.remove();}
 dialog.onclose=()=>dialog.remove();
 document.body.append(dialog);dialog.showModal();
}
